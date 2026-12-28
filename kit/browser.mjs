// A tiny headless Chrome driver. No packages: Node 22+ has WebSocket built in.
import { spawn } from "node:child_process"; import { existsSync, mkdtempSync, rmSync } from "node:fs"; import os from "node:os"; import path from "node:path";
const PLACES = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
export const chromePath = () => PLACES.find((p) => p && existsSync(p));
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function open({ width = 1920, height = 1080, flags = [] } = {}) {
  const exe = chromePath(); if (!exe) throw new Error("Chrome not found. Set CHROME_PATH to its program file.");
  const home = mkdtempSync(path.join(os.tmpdir(), "whiteboard-chrome-"));
  const chrome = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${home}`, "--no-first-run", "--hide-scrollbars", "--allow-file-access-from-files", "--autoplay-policy=no-user-gesture-required", `--window-size=${width},${height}`, ...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((ok, no) => { chrome.stderr.on("data", (d) => { const m = /127\.0\.0\.1:(\d+)/.exec(d); if (m) ok(m[1]); }); setTimeout(() => no(new Error("Chrome did not start")), 20000).unref(); });
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let n = 0; const waiting = new Map(), on = {}, errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d.result ?? { error: d.error }); waiting.delete(d.id); } else { if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); on[d.method]?.(d.params); } };
  const cmd = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
  const js = async (code) => { const r = await cmd("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result?.value; };
  await cmd("Runtime.enable"); await cmd("Page.enable"); await cmd("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  const go = async (url) => { const loaded = new Promise((r) => (on["Page.loadEventFired"] = r)); await cmd("Page.navigate", { url }); await Promise.race([loaded, wait(15000)]); };
  const close = async () => { ws.close(); const gone = new Promise((r) => chrome.once("exit", r)); chrome.kill(); await Promise.race([gone, wait(3000)]); try { rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  return { cmd, js, go, on, errors, close };
}

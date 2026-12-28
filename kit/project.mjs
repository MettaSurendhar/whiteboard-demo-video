// Shared: loads video.mjs, and knows how long every clip is and where it starts.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs"; import { execFileSync } from "node:child_process"; import path from "node:path"; import { pathToFileURL, fileURLToPath } from "node:url";
export const KIT = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.dirname(KIT); process.chdir(ROOT); mkdirSync("out", { recursive: true });
const V = (await import(pathToFileURL(path.join(ROOT, "video.mjs")).href)).default;
export const video = V, lines = V.lines ?? [], limit = V.limit ?? 180;
/** Runs ffmpeg. The result only gets its name once it is complete, so a failed run never leaves a broken file that looks finished. */
export const run = (args) => {
  const out = args.at(-1), tmp = path.join(path.dirname(out), "part-" + path.basename(out));
  try { execFileSync("ffmpeg", ["-y", "-v", "error", ...args.slice(0, -1), tmp], { stdio: ["ignore", "inherit", "inherit"] }); renameSync(tmp, out); }
  catch { rmSync(tmp, { force: true }); console.error(`ffmpeg could not make ${out} (its message is above)`); process.exit(1); }
};
export const probe = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
export const brand = () => { const window = {}; new Function("window", readFileSync("brand.js", "utf8"))(window); return window.BRAND ?? {}; };
export const clips = V.clips.map((c, i) => {
  const secs = c.footage ? (c.to - c.from) / (c.speed ?? 1) : c.secs; if (!(secs > 0)) throw new Error(`clip ${i} (${c.id ?? c.scene ?? c.footage}): give secs, or from and to`);
  return { ...c, i, id: c.id ?? c.scene ?? `clip${i}`, dur: Math.round(secs * 30) / 30, transition: c.transition ?? "fade", overlap: i ? (c.overlap ?? 0.35) : 0 };
});
let t = 0; clips.forEach((c, i) => { c.start = i ? t - c.overlap : 0; t = c.start + c.dur; });
export const total = t;
export const clip = (id) => { const c = clips.find((c) => c.id === id); if (!c) throw new Error(`video.mjs: there is no clip "${id}"`); return c; };
export const voiceFile = () => ["out/voice.wav", "narration.wav", "narration.m4a", "narration.mp3"].find(existsSync);
export const cuts = () => (existsSync("out/cuts.json") ? JSON.parse(readFileSync("out/cuts.json", "utf8")) : []);
export const key = (name) => process.env[name] ?? [".env", "../.env"].filter(existsSync).map((f) => readFileSync(f, "utf8").match(new RegExp(`^${name}=["']?([^"'\\r\\n]+)`, "m"))?.[1]).find(Boolean);

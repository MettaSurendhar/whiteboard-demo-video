// node kit/render.mjs [scene ...] [--workers 2]   draws the scenes frame by frame into out/scenes/<name>.mp4 (all missing ones when none are named)
import { open } from "./browser.mjs"; import { video, clips, run, KIT } from "./project.mjs";
import { mkdirSync, existsSync, writeFileSync, rmSync } from "node:fs"; import { pathToFileURL } from "node:url";
const args = process.argv.slice(2), w = args.indexOf("--workers"), workers = w < 0 ? 2 : Number(args.splice(w, 2)[1]), FPS = 30;
const need = new Map(); for (const c of clips) if (c.scene) need.set(c.scene, Math.max(need.get(c.scene) ?? 0, c.dur)); else if (c.in) for (const [, s] of [].concat(typeof c.in === "string" ? [[0, c.in]] : c.in)) need.set(s, 0); // 0: a loop behind app footage
const todo = args.length ? args : [...need.keys()].filter((s) => !existsSync(`out/scenes/${s}.mp4`)); mkdirSync("out/scenes", { recursive: true });
if (!todo.length) console.log("every scene is already drawn; name a scene to draw it again");
for (const s of todo) {
  if (!need.has(s)) { console.log(`"${s}" is not used by any clip in video.mjs`); process.exitCode = 1; continue; }
  const loop = !need.get(s), n = loop ? 36 : Math.round(need.get(s) * FPS), dir = `out/frames-${s}`, file = (i) => `${dir}/${String(i).padStart(5, "0")}.jpg`, t0 = Date.now(); let next = 0;
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); // always from scratch: old frames would mix with new drawings
  await Promise.all(Array.from({ length: Math.min(workers, n) }, async (_, k) => {
    const p = await open(); await p.go(pathToFileURL(`${KIT}/wb.html`).href); if (p.errors.length) { console.error("scenes.js or brand.js has a mistake:\n" + p.errors[0]); process.exit(1); } await p.js("ready");
    if (!k) writeFileSync(`out/scenes/${s}.json`, JSON.stringify(await p.js(`SCENES[${JSON.stringify(s)}]?.slot ?? null`)));
    while (next < n) { const i = next++; await p.js(`render(${JSON.stringify(s)}, ${i / FPS}, ${loop ? 9 : n / FPS})`); let shot; for (let a = 0; a < 4 && !shot?.data; a++) shot = await p.cmd("Page.captureScreenshot", { format: "jpeg", quality: 92, optimizeForSpeed: true }); writeFileSync(file(i), Buffer.from(shot.data, "base64")); }
    await p.close();
  }));
  run(["-framerate", String(FPS), "-i", `${dir}/%05d.jpg`, "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", `out/scenes/${s}.mp4`]); rmSync(dir, { recursive: true, force: true });
  console.log(`${s}: ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

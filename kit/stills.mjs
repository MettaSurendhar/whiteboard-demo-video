// node kit/stills.mjs scene:seconds ...   one picture (out/stills.png) with the scenes as they look at those moments. Look at this before rendering.
import { open } from "./browser.mjs"; import { clips, run, KIT } from "./project.mjs"; import { writeFileSync, mkdirSync, rmSync } from "node:fs"; import { pathToFileURL } from "node:url";
let S = process.argv.slice(2); if (!S.length) S = clips.filter((c) => c.scene).flatMap((c) => [0.35, 0.95].map((k) => `${c.scene}:${(c.dur * k).toFixed(1)}`));
const dir = "out/stills"; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const p = await open(); await p.go(pathToFileURL(`${KIT}/wb.html`).href); if (p.errors.length) { console.error("scenes.js or brand.js has a mistake:\n" + p.errors[0]); process.exit(1); } await p.js("ready");
for (const [i, s] of S.entries()) { const [name, t] = s.split(":"), D = clips.find((c) => c.scene === name)?.dur ?? 9; try { await p.js(`render(${JSON.stringify(name)}, ${Number(t ?? 0)}, ${D})`); } catch (e) { console.log(s, e.message); } writeFileSync(`${dir}/${String(i).padStart(3, "0")}.jpg`, Buffer.from((await p.cmd("Page.captureScreenshot", { format: "jpeg", quality: 90 })).data, "base64")); }
if (p.errors.length) console.log(p.errors.slice(0, 3)); await p.close();
run(["-i", `${dir}/%03d.jpg`, "-vf", `scale=800:-1,tile=${Math.min(3, S.length)}x${Math.ceil(S.length / 3)}`, "-frames:v", "1", "out/stills.png"]); console.log("out/stills.png:", S.join("  "));

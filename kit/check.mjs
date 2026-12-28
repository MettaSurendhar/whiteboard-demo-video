// node kit/check.mjs          are the tools here?     node kit/check.mjs final   checks out/final.mp4 and makes out/check.png to look at
import { chromePath } from "./browser.mjs"; import { spawnSync } from "node:child_process";
const has = (c) => !spawnSync(c, ["-version"]).error;
if (process.argv[2] !== "final") {
  const { key, video } = await import("./project.mjs"), rows = [["Node 22 or newer", Number(process.versions.node.split(".")[0]) >= 22], ["ffmpeg and ffprobe", has("ffmpeg") && has("ffprobe")], ["Chrome or Edge", !!chromePath()], ["GEMINI_API_KEY (only for a generated voice)", !!key("GEMINI_API_KEY")], ["a voice chosen in video.mjs", !!video.narration?.voice]];
  for (const [n, ok] of rows) console.log(ok ? "ok     " : "MISSING", n);
} else {
  const { probe, limit, run } = await import("./project.mjs"), F = "out/final.mp4"; if (!(await import("node:fs")).existsSync(F)) { console.error("no out/final.mp4 yet: run node kit/build.mjs"); process.exit(1); } const d = probe(F), err = spawnSync("ffmpeg", ["-v", "error", "-threads", "4", "-i", F, "-f", "null", "-"]).stderr.toString(), ebu = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", F, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr.toString();
  console.log(`length ${d.toFixed(1)} s, ${d <= limit ? "under" : "OVER"} the ${limit} s limit\nplays through: ${err ? err.slice(0, 300) : "yes"}\nloudness ${/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:)/.exec(ebu)?.[1]} LUFS (good: -19 to -14), peak ${/Peak:\s+(-?[\d.]+)/.exec(ebu)?.[1]} dB (keep below -0.5)`);
  run(["-i", F, "-vf", `fps=${(12 / d).toFixed(5)},scale=640:-1,tile=4x3`, "-frames:v", "1", "out/check.png"]); console.log("look at out/check.png, then listen to the whole video");
}

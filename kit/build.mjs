// node kit/build.mjs --plan   when every line is spoken, and anything that collides (no video work)
// node kit/build.mjs          joins the scenes and app footage, adds narration, music and captions -> out/final.mp4 and out/final.srt
import { video, lines, clips, clip, total, limit, cuts, voiceFile, run, probe, brand, KIT } from "./project.mjs"; import { existsSync, mkdirSync, statSync, readFileSync, writeFileSync } from "node:fs"; import { createHash } from "node:crypto";
const plan = process.argv.includes("--plan"), B = brand(), C = cuts(), voice = voiceFile(); let bad = 0; const warn = (m) => { bad++; console.log("  !! " + m); };
// 1. Timing
const said = lines.map((l, i) => { const c = clip(l.clip), k = C[i], est = l.text.split(/\s+/).length / 2.5; if (k && k.text !== l.text) warn(`line ${i + 1} changed after the narration was made: run narrate take and align again`); const dur = k ? k.to - k.from : est; return { i, l, c, k, at: c.start + l.at, dur }; });
const sounds = (video.sounds ?? []).map((s) => ({ ...s, start: clip(s.clip).start + s.at, dur: s.for ?? (existsSync(s.file) ? probe(s.file) : 2) }));
const mmss = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
for (const c of clips) { console.log(`${mmss(c.start)}  [${c.id}] ${c.dur.toFixed(1)} s`); for (const s of said.filter((s) => s.c === c)) { console.log(`   ${mmss(s.at)}-${mmss(s.at + s.dur)}${s.k ? "" : " (guess)"}  ${s.l.text}`); } }
const talk = [...said.map((s) => [s.at, s.at + s.dur, s.l.text]), ...sounds.map((s) => [s.start, s.start + s.dur, s.say ?? s.file])].sort((a, b) => a[0] - b[0]);
talk.forEach(([a, b, t], i) => { const n = talk[i + 1]; if (n && b > n[0] + 0.05) warn(`${(b - n[0]).toFixed(1)} s overlap: "${t}" runs into "${n[2]}"`); if (b > total) warn(`"${t}" goes past the end`); });
console.log(`total ${mmss(total)} (limit ${mmss(limit)})`); if (total > limit) warn("the video is too long");
if (plan) process.exit(bad ? 1 : 0);
// 2. Every clip as its own file (kept until something about it changes)
mkdirSync("out/clips", { recursive: true }); const stamp = (f) => { if (!existsSync(f)) { console.error(`missing ${f}${f.startsWith("out/scenes") ? ": run node kit/render.mjs" : ""}`); process.exit(1); } return f + statSync(f).mtimeMs; }, hash = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex").slice(0, 10);
const V = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", "-an"];
const made = clips.map((c) => {
  const places = c.in ? (typeof c.in === "string" ? [[0, c.in]] : c.in) : [], files = c.footage ? [c.footage, ...places.map(([, s]) => `out/scenes/${s}.mp4`)] : [`out/scenes/${c.scene}.mp4`], out = `out/clips/${hash([files.map(stamp), c.from, c.to, c.speed, c.dur, places])}.mp4`; if (existsSync(out)) return out;
  const n = Math.round(c.dur * 30), last = ["-frames:v", String(n), ...V, out];
  if (!c.footage) run(["-i", files[0], "-vf", "fps=30,tpad=stop_mode=clone:stop_duration=5", ...last]);
  else {
    const play = `trim=${c.from}:${c.to},setpts=(PTS-STARTPTS)/${c.speed ?? 1},fps=30,tpad=stop_mode=clone:stop_duration=3`;
    if (!places.length) run(["-i", c.footage, "-vf", `${play},scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:-1:-1:color=white`, ...last]);
    else { // the drawn place loops behind; the recording fills its screen, with rounded corners
      const S = JSON.parse(readFileSync(`out/scenes/${places[0][1]}.json`, "utf8")), r = S.r, mask = `out/clips/mask-${S.w}x${S.h}-${r}.png`;
      if (!existsSync(mask)) run(["-f", "lavfi", "-i", `color=black:s=${S.w}x${S.h}`, "-frames:v", "1", "-vf", `format=gray,geq=lum='255*clip(${r}+0.5-hypot(max(abs(X-${(S.w - 1) / 2})-${S.w / 2 - r},0),max(abs(Y-${(S.h - 1) / 2})-${S.h / 2 - r},0)),0,1)'`, mask]);
      const loops = places.flatMap(([, s]) => ["-stream_loop", "-1", "-i", `out/scenes/${s}.mp4`]), m = places.length + 1; let f = `[1:v]setpts=PTS-STARTPTS[b0];`; places.slice(1).forEach(([t], i) => (f += `[b${i}][${i + 2}:v]overlay=enable='gte(t,${(t - c.from) / (c.speed ?? 1)})'[b${i + 1}];`));
      run(["-i", c.footage, ...loops, "-loop", "1", "-i", mask, "-filter_complex", `[0:v]${play},scale=${S.w}:${S.h}:force_original_aspect_ratio=increase:flags=lanczos,format=yuva444p,crop=${S.w}:${S.h}:(iw-ow)/2:0[v];[${m}:v]format=gray[k];[v][k]alphamerge[a];${f}[b${places.length - 1}][a]overlay=${S.x}:${S.y}[o]`, "-map", "[o]", ...last]);
    }
  }
  console.log("made", c.id); return out;
});
// 3. Join in small groups: opening every clip at once can use up the memory
const join = (files, idx) => { const out = `out/clips/j${hash([files, idx.map((i) => [clips[i].start, clips[i].transition, clips[i].overlap])])}.mp4`; if (existsSync(out)) return out; let f = "", p = "0:v"; for (let k = 1; k < files.length; k++) { const c = clips[idx[k]]; f += `${f ? ";" : ""}[${p}][${k}:v]xfade=transition=${c.transition}:duration=${c.overlap}:offset=${(c.start - clips[idx[0]].start).toFixed(3)}[v${k}]`; p = `v${k}`; }
  run([...files.flatMap((x) => ["-threads", "1", "-i", x]), ...(f ? ["-filter_complex", f, "-map", `[${p}]`] : ["-map", "0:v"]), ...V, "-threads", "4", out]); return out; };
const heads = [], parts = []; for (let i = 0; i < clips.length; i += 6) { const idx = clips.slice(i, i + 6).map((c) => c.i); heads.push(i); parts.push(join(idx.map((k) => made[k]), idx)); } const picture = join(parts, heads); console.log("joined");
// 4. Captions: a line is split at its punctuation when it is too long for one row
const caps = []; const add = (a, dur, text) => { const bits = text.length <= 78 ? [text] : text.match(/[^,;:—.!?]+[,;:—.!?]*\s*/g).reduce((o, b) => { if (o.length && (o.at(-1) + b).length <= 78) o[o.length - 1] += b; else o.push(b); return o; }, []); const n = bits.join("").length; let t = a; bits.forEach((b, i) => { const d = (dur * b.length) / n; caps.push([t, t + d + (i === bits.length - 1 ? 0.25 : 0), b.trim()]); t += d; }); };
said.forEach((s) => add(s.at, s.dur, s.l.text)); sounds.filter((s) => s.say).forEach((s) => add(s.start, s.dur, s.say)); caps.sort((a, b) => a[0] - b[0]); caps.forEach((c, i) => { if (caps[i + 1]) c[1] = Math.min(c[1], caps[i + 1][0] - 0.03); });
const ts = (t, srt) => { const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return srt ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${s.toFixed(3).padStart(6, "0").replace(".", ",")}` : `${h}:${String(m).padStart(2, "0")}:${s.toFixed(2).padStart(5, "0")}`; };
writeFileSync("out/final.srt", caps.map(([a, b, t], i) => `${i + 1}\n${ts(a, 1)} --> ${ts(b, 1)}\n${t}\n`).join("\n")); const ink = (B.colors?.ink ?? "#2a1640").slice(1).match(/../g).reverse().join("");
writeFileSync("out/captions.ass", `[Script Info]\nPlayResX: 1920\nPlayResY: 1080\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV\nStyle: C,Segoe UI Semibold,46,&H00${ink},&H00FFFFFF,&H00FFFFFF,0,1,0,0,5,20,20,0\n[Events]\nFormat: Layer,Start,End,Style,Text\n${caps.map(([a, b, t]) => `Dialogue: 0,${ts(a)},${ts(b)},C,{\\pos(960,1024)}${t}`).join("\n")}\n`);
const tint = (B.colors?.main ?? "#8145b5").slice(1).match(/../g).map((x) => Math.round(255 - (255 - parseInt(x, 16)) * 0.08).toString(16).padStart(2, "0")).join(""), strip = video.captions !== false;
// 5. Sound: the music dips by itself whenever anyone speaks
const inputs = ["-i", picture], f = [], T = total.toFixed(3), voices = []; let n = 1; const L = (video.narration?.volume ?? 5), st = "aresample=48000,aformat=channel_layouts=stereo";
if (voice && C.length) { inputs.push("-i", voice); const q = n++; said.filter((s) => s.k).forEach((s) => { f.push(`[${q}:a]atrim=${s.k.from}:${s.k.to},asetpts=PTS-STARTPTS,${st},afade=t=in:d=0.03,areverse,afade=t=in:d=0.05,areverse,volume=${L}dB,adelay=${Math.round(s.at * 1000)}:all=1[s${s.i}]`); voices.push(`[s${s.i}]`); }); } else console.log("no narration yet: building without it");
sounds.forEach((s, i) => { inputs.push("-i", s.file); f.push(`[${n++}:a]${st},atrim=0:${s.dur},volume=${s.volume ?? 4}dB,adelay=${Math.round(s.start * 1000)}:all=1[x${i}]`); voices.push(`[x${i}]`); });
f.push(voices.length ? `${voices.join("")}amix=inputs=${voices.length}:normalize=0,apad,atrim=0:${T}[talk]` : `anullsrc=r=48000:cl=stereo,atrim=0:${T}[talk]`); const music = video.music?.file?.replace(/^kit\//, KIT + "/");
if (music) { inputs.push("-stream_loop", "-1", "-i", music); f.push(`[talk]asplit[vo][key];[${n++}:a]${st},atrim=0:${T},volume=${video.music.volume ?? -13}dB,afade=t=in:d=1.5,afade=t=out:st=${(total - 4).toFixed(2)}:d=4[mus];[mus][key]sidechaincompress=threshold=0.012:ratio=5:attack=80:release=900[duck];[vo][duck]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=0[ao]`); } else f.push("[talk]alimiter=limit=0.84:level=0[ao]");
f.push(strip ? `[0:v]scale=1728:972:flags=lanczos,pad=1920:1080:96:0:color=0x${tint},ass=out/captions.ass[v]` : "[0:v]null[v]");
run([...inputs, "-filter_complex", f.join(";"), "-map", "[v]", "-map", "[ao]", "-t", T, "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-threads", "4", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "out/final.mp4"]); console.log(`out/final.mp4  ${mmss(probe("out/final.mp4"))}${bad ? `   (${bad} warnings above)` : ""}`);

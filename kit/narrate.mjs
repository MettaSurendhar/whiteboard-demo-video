// Narration with Gemini text-to-speech (GEMINI_API_KEY in .env; the free plan allows about 3 requests a minute and 10 a day).
//   node kit/narrate.mjs voices [en-IN] [male|female]   list the voices
//   node kit/narrate.mjs try <voice> ...                 the first lines in a few voices, to compare by ear
//   node kit/narrate.mjs take                            the whole script in ONE take (separate takes sound like different people)
//   node kit/narrate.mjs align                           finds every line in the take; also works on your own recording, saved as narration.wav/.m4a/.mp3
//   node kit/narrate.mjs pauses                          lists the pauses, to fill in out/cuts.json by hand
import { video, lines, key, voiceFile, run, probe } from "./project.mjs"; import { writeFileSync, readFileSync, mkdirSync } from "node:fs"; import { spawnSync } from "node:child_process"; import { createHash } from "node:crypto";
const API = "https://generativelanguage.googleapis.com/v1beta", N = video.narration ?? {}, [cmd, ...rest] = process.argv.slice(2);
async function call(path, body) {
  const KEY = key("GEMINI_API_KEY"); if (!KEY) { console.error("Add GEMINI_API_KEY=... to .env (free key: https://aistudio.google.com/apikey)"); process.exit(1); }
  for (let i = 0; ; i++) {
    const r = await fetch(API + path, { method: body ? "POST" : "GET", headers: { "x-goog-api-key": KEY, "Content-Type": "application/json" }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(280000) }), j = await r.json().catch(() => ({}));
    if (r.ok) return j; const why = j.error?.message ?? "request failed";
    if (i < 2 && (r.status === 503 || (r.status === 429 && /per minute/i.test(why)))) { console.log("busy or over the limit per minute, trying again in 45 s"); await new Promise((r) => setTimeout(r, 45000)); continue; }
    console.error(`${r.status} ${why}`); process.exit(1);
  }
}
async function speak(text, voice, file) {
  const j = await call("/interactions", { model: N.model ?? "gemini-3.8-flash-tts", input: [{ type: "user_input", content: [{ type: "text", text, annotations: [{ type: "speech_metadata", style: N.style ?? "calm, sincere, explaining their own project to a friend; natural pace, small pauses, never like an advert" }] }] }], response_format: { type: "audio" }, generation_config: { speech_config: [{ voice }] } });
  const a = j.steps?.flatMap((s) => s.content ?? []).filter((c) => c.type === "audio").at(-1); if (!a) throw new Error("no audio came back"); writeFileSync(file, Buffer.from(a.data, "base64")); console.log("saved", file, probe(file).toFixed(1) + " s");
}
const spoken = (l) => l.speak ?? l.text; // `speak`: how to say it, when that differs from the caption
export const textHash = () => createHash("md5").update(lines.map(spoken).join("\n")).digest("hex");
const pauses = (f, min = 0.12) => { const o = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", `loudnorm=I=-18,silencedetect=n=-38dB:d=${min}`, "-f", "null", "-"]).stderr.toString(), s = [...o.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]), e = [...o.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]); return s.map((a, i) => [a, e[i] ?? probe(f)]); };
if (cmd === "voices") { const j = await call(`/voices?language_code=${rest[0] ?? "en-IN"}${rest[1] ? `&gender=${rest[1]}` : ""}`); for (const v of j.voices ?? []) console.log(v.voice ?? v.id ?? v.name, "|", JSON.stringify(v).slice(0, 260)); }
else if (cmd === "try") { mkdirSync("out/voices", { recursive: true }); let t = ""; for (const l of lines) { if (t.length > 220) break; t += spoken(l) + " "; } for (const v of rest) await speak(t.trim(), v, `out/voices/${v}.wav`); }
else if (cmd === "take") { if (!N.voice) { console.error("Set narration.voice in video.mjs first (see: voices, try)"); process.exit(1); } // a blank line between scenes gives a longer pause there
  await speak(lines.map((l, i) => (i ? (l.clip === lines[i - 1].clip ? " " : "\n\n") : "") + spoken(l)).join(""), N.voice, "out/voice.wav"); console.log("next: node kit/narrate.mjs align"); }
else if (cmd === "pauses") console.log(pauses(voiceFile(), 0.25).map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}`).join("  "));
else if (cmd === "align") {
  const f = voiceFile(); if (!f) { console.error("No narration yet: run `take`, or save your own recording as narration.wav"); process.exit(1); }
  const end = probe(f); run(["-i", f, "-ac", "1", "-ar", "16000", "-b:a", "48k", "out/align.mp3"]);
  const j = await call(`/models/${N.listener ?? "gemini-3.5-flash-lite"}:generateContent`, { contents: [{ parts: [{ inlineData: { mimeType: "audio/mp3", data: readFileSync("out/align.mp3").toString("base64") } }, { text: `This recording (${end.toFixed(0)} seconds) should contain these ${lines.length} numbered lines in order:\n${lines.map((l, i) => `${i + 1}. ${spoken(l)}`).join("\n")}\n\nFor each line give when it starts and ends as "m:ss.s" (for example "1:07.4"), and what is really said. JSON array of {"n":number,"start":string,"end":string,"heard":string}, one entry per numbered line.` }] }], generationConfig: { responseMimeType: "application/json", temperature: 0 } });
  const sec = (x) => String(x).split(":").reduce((a, b) => a * 60 + Number(b), 0), got = JSON.parse(j.candidates[0].content.parts.map((p) => p.text ?? "").join("")).map((g) => ({ ...g, start: sec(g.start), end: sec(g.end) }));
  if (got.length !== lines.length) { console.error(`heard ${got.length} lines, expected ${lines.length}; run align again, or use \`pauses\``); process.exit(1); }
  // The listener is right to about half a second. The real pauses in the sound give the exact places to cut.
  const P = pauses(f), out = lines.map((l) => ({ text: l.text })); out[0].from = 0; out.at(-1).to = end; let last = 0;
  for (let i = 1; i < got.length; i++) {
    const mid = (got[i - 1].end + got[i].start) / 2, best = P.filter(([a, b]) => a > last + 0.3 && b < end - 0.2).map((p) => [Math.abs((p[0] + p[1]) / 2 - mid) - Math.min(0.6, p[1] - p[0]), p]).sort((x, y) => x[0] - y[0])[0]; if (!best || best[0] > 1.5) { console.log(`line ${i + 1}: no clear pause before "${lines[i].text}", check it by ear`); }
    const [a, b] = best?.[1] ?? [mid, mid], m = (a + b) / 2; out[i - 1].to = +Math.min(a + 0.22, m).toFixed(2); out[i].from = +Math.max(b - 0.07, m).toFixed(2); last = b;
  }
  const plain = (s) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/);
  got.forEach((g, i) => { const A = plain(spoken(lines[i])), B = plain(g.heard), odd = A.filter((w) => !B.includes(w)); console.log(`${String(i + 1).padStart(2)}  ${out[i].from.toFixed(2)}-${out[i].to.toFixed(2)}  ${lines[i].text}${odd.length ? `   [heard differently: ${odd.join(", ")}]` : ""}`); });
  writeFileSync("out/cuts.json", JSON.stringify(out, null, 1)); console.log("saved out/cuts.json. Next: node kit/build.mjs --plan");
} else console.log("voices | try <voice ...> | take | align | pauses");

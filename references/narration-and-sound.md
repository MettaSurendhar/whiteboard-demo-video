# Narration and sound

## Voice
- Ask for language, accent and kind of voice first; then offer 3-5 samples. Describe them from their catalogue text and say that you have not heard them.
- `style` in `video.mjs` shapes the reading. "A calm, sincere young Indian man explaining his own project to a friend; natural pace, small pauses, never like an advert" worked well with `en-in-storyteller-2`.
- **Always one take.** The same voice made in several clips differed by 16 Hz in pitch and 4.6 dB in volume, and the user heard it at once. One take: 1.2 dB. If one sentence changes, take the whole script again.
- Limits seen in Dec 2026 on the free plan: 3 requests a minute, 10 a day per project. Voices: 1 request per sample. So get the script approved, then 3-5 samples, then the take. Model and limits change: if a call fails, read the message and check Google's current documentation.
- `align` writes `out/cuts.json` and marks words it heard differently. Names are often "heard" oddly even when they are said well, so ask the user. If `align` fails, list the pauses (`narrate.mjs pauses`) and write `out/cuts.json` by hand: one `{ "text", "from", "to" }` per line.
- Never print, commit or send the API key anywhere else.

## The user's own voice
A phone in a quiet room is fine. Read the lines in order with a clear pause between them, all in one go. Save as `narration.wav`, `.m4a` or `.mp3` next to `video.mjs` (remove `out/voice.wav`), then `align`. It needs the key too; otherwise use `pauses`.

## Music
- "Inspired" (Kevin MacLeod) is in the kit: guitar, synths, bright. It must be credited; see `LICENSES.md`.
- Others by the same artist, same licence, at https://incompetech.com/music/royalty-free/: Dreamer (piano, warm), Dream Culture (dreamy, uplifting), Clear Air (acoustic guitar), Reawakening (slow, quiet).
- Let the user choose. No music from films, charts or "no copyright" uploads with unclear terms.
- The music gets quieter by itself whenever anyone speaks. The whole mix should land between -19 and -14 LUFS (`check.mjs final`).

## Other voices
Add them under `sounds` with `say` for the caption, and name the speaker. Different people should sound different; only the narrator must stay the same.

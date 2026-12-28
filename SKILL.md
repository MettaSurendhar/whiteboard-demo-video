---
name: whiteboard-demo-video
description: Makes a finished, narrated whiteboard demo video (1080p MP4 with captions) for a hackathon or product launch. A real hand draws hand-drawn characters and props, real app footage plays inside a drawn laptop, stage or crowd, and one steady Gemini voice narrates over soft music. Use this skill whenever the user wants a demo video, hackathon submission video, pitch or explainer video, launch or walkthrough video, whiteboard or doodle animation, or asks for "the same kind of video" for another project, even if they only say "make the video for this project" or ask just for the script, the narration or the drawings of one.
---

# Whiteboard demo video

One folder per video, made from code: `video.mjs` is the plan (clips, spoken lines, music), `scenes.js` the drawings, `brand.js` the look. Changing a line or a drawing means running one command again, so work in small rounds and show the user something early.

Needs Node 22+, ffmpeg, Chrome or Edge, and a `GEMINI_API_KEY` in `.env` if the voice is generated.

## What good looks like

These come from real feedback on earlier videos. Each one was a round of rework, so start from them. Read `references/taste.md` before drawing.

- **The camera stays still while the hand draws.** A camera that follows the pen looks shaky. At most one gentle zoom in the whole video, made while nothing is being drawn.
- **A real hand that ends at the wrist.** Never a cartoon hand or a long arm. The kit's hand already does this.
- **The product's real logo**, taken from its code, not a lookalike.
- **One voice, one take.** Narration made in separate clips sounds like different people.
- **Each picture is drawn while its line is spoken.** This is what makes the video feel made by a person.
- **App footage is the real app**, never a mock-up presented as real.
- **Captions sit in a strip below the picture**, so they cover nothing.

## Steps

Track these as a to-do list. The order matters: the narration sets the timing, and rendering is the slow part.

### 1. Understand the project
Read the README, the main screens and the hackathon rules. Find: who it is for, the problem in one sentence, the one moment that shows it works, the live address, the logo and colours, the time limit, and any rules about media or disclosure. Ask only what the project cannot tell you.

### 2. Script
Follow `references/script.md`: hook, problem, what it does, real app, impact, close. About 2.3 words per second, and at least 10 seconds under the limit. **Show the user the script and get a yes before drawing.** Words are cheap to change now and expensive later.

### 3. Set up
```bash
node <this skill>/scripts/init.mjs demo-video     # creates the project; never overwrites
cd demo-video && node kit/check.mjs               # are the tools here?
```
Fill in `brand.js` (real logo and colours) and put the approved lines in `video.mjs`. Keep the folder out of git if it holds recordings; the setup adds a `.gitignore`.

### 4. Voice
```bash
node kit/narrate.mjs voices en-IN male            # ask the user which language and kind of voice
node kit/narrate.mjs try <voice> <voice> <voice>  # out/voices/*.wav: the user picks by ear
node kit/narrate.mjs take                         # the whole script in one take
node kit/narrate.mjs align                        # finds every line in it
```
You cannot hear, so say so, and let the user judge the voice and how names are pronounced. If no voice sounds human enough to them, they can record themselves: save it as `narration.wav` and run `align`. Limits and fixes: `references/narration-and-sound.md`.

### 5. Draw
Write `scenes.js` (`references/drawing.md` has every command, person and prop). `node kit/build.mjs --plan` shows when each line is spoken; set the `group(...)` times to match. Check with stills, which take seconds, until they look right:
```bash
node kit/stills.mjs hook:3 hook:8 problem:12
```
Look at `out/stills.png` yourself: text inside its frame, nothing overlapping, people consistent, no empty screen for more than 2-3 seconds.

### 6. Record the app
Write `tours/<name>.mjs` and run `node kit/record.mjs <name>` (`references/app-footage.md`). It prints times for choosing `from` and `to`. Use test data, never real people's information or secrets. Record with a mock or test mode when the app uses paid services.

### 7. Build and check
```bash
node kit/render.mjs            # draws missing scenes; name a scene to redraw it. Slow: run it in the background
node kit/build.mjs --plan      # collisions and total length
node kit/build.mjs             # out/final.mp4 and out/final.srt
node kit/check.mjs final       # length, loudness, and out/check.png to look at
```
Read `out/check.png`. Then tell the user what you could not judge (how it sounds) and ask them to watch it once with sound.

### 8. Hand over
Give the user the video, the `.srt`, the length, and the credit lines to paste in the video's description (`LICENSES.md`). Confirm that the address in the QR code really opens; a dead link in a finished video is the most costly mistake.

## Answering feedback

| They say | Change |
|---|---|
| shaky, too much movement | remove `b.moves` and extra transitions |
| the voice changes | `take` again (one take), then `align`; then re-check the plan |
| picture and voice do not match | move the `group` times in `scenes.js` or `at` in `video.mjs` |
| too long | shorten lines first, then `secs` and `speed` of footage |
| music too loud or quiet | `music.volume` (-13 is the default; steps of 3) |
| a name is said wrong | add `speak: "sigh-guy"` to the line; the caption keeps `text` |
| wrong logo or colours | `brand.js`, then render the scenes again |

After a change to `scenes.js`, render the changed scenes again by name. Only changed clips are rebuilt.

If something fails, see `references/troubleshooting.md`. A complete, real example is in `examples/saigai/` (plan, drawings, brand); read its `video.mjs` and one scene before writing your own.

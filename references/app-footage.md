# App footage

## Recording
A tour opens the app in a headless Chrome, moves a visible pointer and records at 30 frames a second.

```js
export default {
  url: "http://localhost:5173/", view: "laptop", // or "phone"
  run: async (t) => { await t.until("Add your slides"); t.mark("slides"); await t.click("Rehearse"); await t.type("Your name", "Priya"); },
};
```
`t`: `click(q)`, `type(q, text)`, `move(q)`, `until(q)`, `spot(q)` / `spot()` (darken the rest / stop), `scroll(y, ms)`, `wait(ms)`, `mark(text)`, `load(path)`, `js(code)` (with `w` and `d` as the app's window and document), `start()`. `q` is the visible text, label, placeholder or a CSS selector.

- Record the user's own app only. The recorder removes its "no framing" headers for this session.
- Run the app on spare ports with its own test data. Do not disturb a server the user is running, and do not point it at the live database.
- Light theme, clean account, believable content. No emails, keys or real names on screen.
- `manualStart: true` skips sign-in and setup.
- Camera or microphone: `camera: "footage/me.mjpeg"` (`ffmpeg -i me.mp4 -vf scale=1280:-2 -q:v 3 footage/me.mjpeg`), `microphone: "footage/voice.wav"`.
- Paid or limited services: rehearse in mock mode and make one short real recording at the end.
- An ordinary screen recording also works: put the MP4 in `footage/`.

## In the video
```js
{ id: "app", footage: "footage/app.mp4", from: 4.9, to: 14.3, speed: 1.3, in: "desk" }   // desk: laptop("See it work") in scenes.js
{ id: "join", footage: "footage/phone.mp4", from: 6, to: 11, in: "people", transition: "smoothleft", overlap: 0.6 }
```
- Cut waiting and typing. Speeds up to 1.3 look natural; slow down (0.9) where the viewer must read.
- Use several short clips from one recording instead of one long one. Each clip shows one thing.
- To change the surroundings during a clip: `in: [[0, "stageSign"], [35.1, "stageVoice"]]` (times in the recording).
- Without `in`, the footage fills the frame.
- If the app makes sound, save the audio file and add it under `sounds` at the moment it plays.

# Troubleshooting

- **Rendering is slow.** About 5-10 frames a second with 2 workers. Run it in the background; make drawings right with `stills.mjs` first.
- **Out of memory, or Chrome or ffmpeg dies.** Render with `--workers 1`, and do not run other heavy work at the same time. Never use more than 3 workers on a laptop.
- **Disk space.** Frames are deleted after each scene. `out/clips` can be deleted at any time; it is made again.
- **"scenes.js or brand.js has a mistake".** The message gives the first error. All files share one page, so a name such as `title`, `card` or `still` cannot be declared twice.
- **An old drawing shows up.** Scenes are not redrawn by themselves: `node kit/render.mjs <scene>`.
- **A scene is longer than before.** After raising `secs`, render that scene again; otherwise its last frame is held.
- **429 from Gemini.** Per minute: the script waits. Per day: tell the user when it resets, and do everything else meanwhile. Do not look for ways around the limit.
- **`align` finds the wrong number of lines.** Run it again; check that the take contains the current text.
- **Letters look different on another computer.** "Ink Free" exists only on Windows; elsewhere "Patrick Hand" from the kit is used. Set `font` in `brand.js` to `"Patrick Hand"` to get the same look everywhere. Other scripts, such as Tamil, use the system's font.
- **The recorder says "not found on the page".** Use the exact visible text or a CSS selector, and `t.until(...)` before it.
- **The app stays blank in a recording.** It may refuse to run in a frame or need sign-in. Use an ordinary screen recording instead.
- **Chrome not found.** Set `CHROME_PATH`.

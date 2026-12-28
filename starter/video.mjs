// The plan of the video: clips in order, what is said and when, music. All times are in seconds.
export default {
  limit: 180, // the hackathon's limit
  narration: { voice: "en-in-storyteller-2", style: "a calm, sincere young Indian man explaining his own project to a friend; natural pace, small pauses, never like an advert" },
  music: { file: "kit/music/Inspired.mp3", volume: -13 },
  clips: [
    { scene: "hook", secs: 9 },
    { scene: "problem", secs: 13 },
    { scene: "solution", secs: 13 },
    // App footage inside a drawn place (record it with: node kit/record.mjs app)
    // { id: "app", footage: "footage/app.mp4", from: 1.0, to: 13.0, speed: 1, in: "desk" },
    { scene: "close", secs: 9 },
    { scene: "credits", secs: 4 },
  ],
  // One entry per sentence. `at` counts from the start of its clip. Put the line where its picture is being drawn.
  lines: [
    { clip: "hook", at: 0.7, text: "Every team has a meeting nobody remembers." },
    { clip: "hook", at: 5.0, text: "So who writes it all down?" },
    { clip: "problem", at: 0.7, text: "Notes get lost." },
    { clip: "problem", at: 4.4, text: "Decisions get forgotten." },
    { clip: "problem", at: 8.4, text: "And the same meeting happens again." },
    { clip: "solution", at: 0.5, text: "So I built YourApp." },
    { clip: "solution", at: 3.0, text: "You talk, it listens," },
    { clip: "solution", at: 6.4, text: "and everyone gets the plan." },
    { clip: "close", at: 0.6, text: "YourApp is live now, and free to try." },
  ],
  // Other voices or sounds, for example the app's own voice: { clip: "app", at: 4.2, file: "footage/voice.mp3", say: "YourApp's voice: Hello!" }
  sounds: [],
};

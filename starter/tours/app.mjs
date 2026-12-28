// A tour of the real app. Record it with: node kit/record.mjs app   ->   footage/app.mp4
export default {
  url: "http://localhost:5173/", // your app, running
  view: "laptop",                // or "phone"
  theme: "light",                // light shows better on the white board
  // camera: "footage/me.mjpeg", microphone: "footage/question.wav",  // files played as the camera and microphone
  // manualStart: true,          // then call t.start() yourself, after signing in or other setup
  run: async (t) => {
    await t.wait(1200);
    t.mark("home page");         // prints the time, to choose from/to in video.mjs
    // await t.click("Get started");             // by its text, its label, or a CSS selector
    // await t.type("Your name", "Priya");       // by its placeholder or label
    // await t.spot(".result"); await t.wait(1500); await t.spot();   // darken everything else, then stop
    await t.scroll(700);
    await t.wait(1200);
  },
};

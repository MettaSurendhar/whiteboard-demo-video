// The drawings. Every scene is a function that returns a Board; steps are drawn one after another by the hand.
// 1920 x 1080. See references/drawing.md in the skill for every command, person and prop.
const ME = { ...HERO, hair: "ShortVolumed", face: "Smile" };
const MATE = { ...OTHER, face: "Smile" };

const SCENES = {
  hook: () => {
    const b = Board();
    b.group(0.6, 3.6, () => {
      b.art(person(ME), 480, 300, 0.42, BUST, 1.4);
      b.art(person({ ...MATE, face: "Explaining" }), 1040, 300, 0.42, BUST, 1.2);
      b.prop("bubble", 850, 220, 1.1, 0.5);
    });
    b.group(5.0, 7.4, () => { b.write("Who writes it down?", 960, 160, 112, 1.3, { anchor: "middle" }); b.stroke("M600 192Q960 214 1310 188", 0.4, { color: MAIN, width: 8 }); });
    return b;
  },
  problem: () => {
    const b = Board(), W = 540, H = 430, at = [0.6, 4.3, 8.3];
    const cards = [
      ["Notes get lost", tint(MAIN, 8), (x, y) => { b.prop("book", x + 60, y + 70, 1.1, 0.5); b.write("?", x + 380, y + 230, 190, 0.3, { anchor: "middle", color: ACCENT }); }],
      ["Decisions fade", tint(ACCENT, 14), (x, y) => { b.art(person({ ...ME, face: "Concerned" }), x + 40, y + 50, 0.24, BUST, 0.7); b.prop("bubble", x + 280, y + 60, 1.1, 0.4); b.prop("scribble", x + 304, y + 78, 0.92, 0.4); }],
      ["Same meeting, again", tint(SECOND, 10), (x, y) => { b.prop("calendar", x + 60, y + 50, 1.3, 0.7); b.prop("clock", x + 320, y + 80, 0.95, 0.5); }],
    ];
    cards.forEach(([name, colour, draw], i) => { const x = 75 + i * 615, y = 330; b.group(at[i], at[i] + 2.9, () => { card(b, x, y, W, H, colour, b.T); draw(x, y); b.write(name, x + W / 2, y + H - 34, 50, 0.6, { anchor: "middle" }); }); });
    return b;
  },
  solution: () => {
    const b = Board(), Y = 400, X = [380, 960, 1540], at = [2.8, 6.2, 9.0];
    b.art(logo(700, 70, 150), 0, 0, 1, null, 0.5, { mode: "fade", at: 0.1 });
    b.group(0.6, 1.9, () => b.write(BRAND.name, 880, 190, 130, 0.8, { color: MAIN }));
    const steps = [["You talk", (x) => b.art(person(ME), x - 160, Y, 0.32, BUST, 1)], ["It listens", (x) => { b.prop("laptop", x - 150, Y + 30, 1.5, 0.7); b.prop("waves", x + 20, Y - 40, 0.8, 0.3); }], ["Everyone has the plan", (x) => { b.prop("phone", x - 110, Y + 10, 1.7, 0.7); b.prop("check", x - 10, Y + 110, 0.9, 0.3); }]];
    steps.forEach(([name, draw], i) => b.group(at[i], at[i] + 2.3, () => { draw(X[i]); b.write(name, X[i], 880, 56, 0.6, { anchor: "middle" }); if (i < 2) b.prop("arrow", X[i] + 210, Y + 130, 0.8, 0.25); }));
    return b;
  },
  desk: laptop("See it work"), // a drawn laptop; app footage plays on its screen
  close: () => {
    const b = Board();
    b.art(logo(500, 130, 340), 0, 0, 1, null, 0.5, { mode: "fade", at: 0.1 });
    b.group(0.7, 3.6, () => { b.write(BRAND.name, 670, 640, 150, 0.9, { anchor: "middle" }); b.write(BRAND.url.replace("https://", ""), 670, 770, 64, 1.2, { anchor: "middle", color: MAIN }); });
    b.art(qr(1230, 230, 430) + title("Scan to try it", 1445, 740, "middle", 64), 0, 0, 1, null, 0.5, { mode: "fade", at: 4.0 });
    return b;
  },
  credits: () => still(logo(885, 130, 150) + title(BRAND.name, 960, 370, "middle", 60)
    + ["Illustrated people: Open Peeps by Pablo Stanley, CC0", "Hand photo: Kelly Sikkema, CC0, via Wikimedia Commons", "Music: “Inspired” by Kevin MacLeod (incompetech.com), CC BY 4.0", "Narration: Google Gemini text-to-speech"].map((t, i) => label(t, 960, 490 + i * 62)).join("") + label("Code: github.com/you/yourapp", 960, 800, 30, GREY)),
};

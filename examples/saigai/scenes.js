// The Saigai demo video (Dec 2026), as made with this kit: a worked example of pacing, drawing and composition.
const LETTERS=["M8 48A8.5 8.5 0 1 1 16.5 57C10 57 7 50 7 38 7 24 13 15 25 15 38 15 45 25 45 40 45 51 43 57 38 57 33 57 31 51 31 40 31 20 38 9 50 9 62 9 68.5 19 68.5 34V66", "M68.5 34Q68.5 10 80 10 91.5 10 91.5 26V88Q91.5 104.5 75 104.5H26A15 15 0 0 1 26 74.5L108 61.5", "M80 10H95Q108 10 108 23V37"];
const BODY="M20 22L42 12H62L84 12H108V58H98L92 98H18V78L16 60z";
const FISTBODY = `<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="${MAIN}" stroke-width="25">${LETTERS.map((d) => `<path d="${d}"/>`).join("")}<path d="${BODY}" fill="${MAIN}" stroke="none"/></g>`;
const LOGO = `${FISTBODY}<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#fefcff" stroke-width="7">${LETTERS.map((d) => `<path d="${d}"/>`).join("")}</g>`;
const YOU = { body: "PointingUp", hair: "ShortVolumed", ink: MAIN, sign: true }; // the Deaf presenter: always plum, always signing
const TERP = OTHER; // the interpreter: always teal

const CARDS = (b, mini) => [
      ["It comes late", "#f6effb", (x, y) => { mini({ ...YOU, face: "Smile" }, x + 14, y + 26); mini({ ...TERP, face: "Explaining" }, x + 366, y + 26); b.prop("clock", x + 214, y + 44, 0.72, 0.55); b.prop("arrow", x + 226, y + 178, 0.6, 0.25); }],
      ["Names get misheard", "#fdf4e3", (x, y) => { b.prop("book", x + 6, y + 44, 0.86, 0.45); b.write("Kafka", x + 94, y + 168, 32, 0.3, { anchor: "middle", color: "#fff" }); b.prop("arrow", x + 158, y + 110, 0.3, 0.2); mini({ ...TERP, face: "Suspicious" }, x + 200, y + 26); b.prop("cup", x + 392, y + 22, 0.82, 0.45); b.write("“coffee”?", x + 466, y + 226, 46, 0.35, { anchor: "middle", color: BAD }); }],
      ["Jokes land late", "#eaf5f0", (x, y) => { mini({ ...YOU, face: "SmileLol" }, x + 14, y + 26); b.write("ha ha!", x + 270, y + 92, 58, 0.35, { anchor: "middle", color: MAIN }); mini({ hair: "GrayShort", face: "Blank", ink: "#b7683c", skin: "#f6dcc6" }, x + 262, y + 88, { s: 0.165, dur: 0.4 }); mini({ hair: "Afro", face: "Serious", ink: GOOD, skin: "#b9805a" }, x + 392, y + 88, { s: 0.165, dur: 0.4 }); b.write("…", x + 440, y + 78, 80, 0.2, { anchor: "middle", color: GREY }); }],
      ["The feeling gets lost", "#eaf5f0", (x, y) => { mini({ ...YOU, face: "Smile" }, x + 14, y + 26); b.write("Wow!!", x + 270, y + 84, 62, 0.35, { anchor: "middle", color: MAIN }); b.prop("lively", x + 216, y + 100, 0.55, 0.3); mini({ ...TERP, face: "EyesClosed" }, x + 366, y + 26); b.write("wow.", x + 278, y + 222, 40, 0.25, { anchor: "middle", color: GREY }); b.prop("flat", x + 226, y + 186, 0.5, 0.2); }],
      ["Hard to book, and costly", "#f6effb", (x, y) => { b.prop("calendar", x + 40, y + 6, 1.42, 0.8); b.prop("tag", x + 300, y + 30, 1.2, 0.6); }],
      ["No way to check", "#fdf4e3", (x, y) => { mini({ ...YOU, face: "Concerned" }, x + 14, y + 26); b.write("?", x + 238, y + 130, 120, 0.25, { anchor: "middle", color: ACCENT }); b.prop("bubble", x + 300, y + 34, 1.14, 0.45); b.prop("scribble", x + 326, y + 46, 0.96, 0.4); }],
    ];
const WHO = (b) => [
      ["Students", "#fdf1d8", (x, y) => { b.art(person({ hair: "BunCurly", face: "Smile", body: "Whatever", ink: "#c4632f", skin: "#b9805a" }), x + 66, y + 134, 0.305, [-90, -10, 1130, 1230], 0.7); b.prop("backpack", x + 262, y + 330, 0.98, 0.35); }],
      ["Teachers", "#e3f2ec", (x, y) => { b.prop("board", x + 40, y + 6, 1.72, 0.4); b.art(person({ hair: "MediumStraight", face: "Smile", body: "PointingUp", sign: true, ink: GOOD, skin: "#e8b796", acc: "GlassRound" }), x + 34, y + 96, 0.335, BUST, 0.7); }],
      ["Engineers", "#e4eef8", (x, y) => { b.prop("gears", x + 262, y + 6, 0.76, 0.35); b.art(person({ hair: "Twists", face: "Smile", body: "PointingUp", sign: true, ink: "#2f5f9e", skin: "#8f5f44" }), x + 50, y + 60, 0.335, BUST, 0.7); b.prop("laptop", x + 82, y + 318, 1.3, 0.35); }],
      ["Speakers", "#f1e6fa", (x, y) => { b.art(person({ ...YOU, face: "Smile" }), x + 50, y + 40, 0.335, BUST, 0.7); b.prop("podium", x + 76, y + 262, 1.3, 0.4); b.prop("mic", x + 128, y + 188, 0.46, 0.25); }],
    ];
const SCENES = {
  hook: () => {
    const b = Board(); b.moves = [[0, 1.0, 1040, 560, 1.18], [6.75, 7.85, 960, 540, 1]]; // one gentle zoom in, then back
    b.art(theatre(), 0, 0, 1, null, 0.5, { mode: "fade", at: 0 });
    b.art(backs(9, 965), 0, 0, 1, null, 0.5, { mode: "fade", at: 0, z: 9 });
    b.group(0.95, 3.2, () => {
      b.art(person({ ...YOU, face: "Smile" }), 450, 262, 0.46, BUST, 1.5, { face: 1, until: 7.1 });
      b.prop("podium", 484, 640, 1.72, 0.4, { gap: 0.1, front: true });
      b.write("Deaf presenter", 868, 640, 56, 0.6, { color: MAIN });
      b.stroke("M1000 580Q960 530 866 538M894 514L862 538L898 560", 0.35, { color: MAIN, width: 6 });
    });
    b.group(4.35, 6.7, () => {
      b.art(person({ ...TERP, face: "Explaining" }), 1245, 370, 0.4, BUST, 1.0);
      b.prop("handmic", 1478, 560, 0.75, 0.25, { front: true });
      b.art(`<path d="${rough("M0 0H420V175H0Z", 12, 3)}" fill="#fff" stroke="${INK}" stroke-width="5"/>`, 1220, 745, 1, [0, 0, 420, 175], 0.35, { front: true });
      b.write("Interpreter", 1430, 850, 52, 0.45, { anchor: "middle", color: SECOND, front: true });
      b.prop("bubbleR", 1010, 205, 1.62, 0.5); b.prop("scribble", 1035, 235, 1.4, 0.45);
    });
    b.art(person({ ...YOU, face: "Concerned" }), 450, 262, 0.46, BUST, 0.25, { mode: "fade", at: 7.0 });
    b.group(7.9, 10.1, () => {
      b.write("Whose voice is it?", 960, 150, 116, 1.3, { anchor: "middle", halo: true });
      b.stroke("M600 182Q940 204 1322 178", 0.4, { color: MAIN, width: 8 });
      b.write("?", 800, 350, 170, 0.35, { color: ACCENT });
    });
    return b;
  },
  problem: (D) => {
    const b = Board(), W = 560, H = 370, at = [6.6, 10.7, 14.1, 16.9, 19.9, 24.1], len = [3.0, 2.9, 2.4, 2.5, 2.7, 2.9]; // each card is drawn as its line is spoken
    b.group(0.6, 3.4, () => { b.write("Relying on someone else to voice you", 960, 112, 74, 1.3, { anchor: "middle" }); b.stroke("M470 138Q960 156 1452 134", 0.35, { color: MAIN, width: 7 }); });
    const mini = (who, x, y, o = {}) => b.art(person(who), x, y, o.s ?? 0.215, BUST, o.dur ?? 0.6, o);
    const cards = CARDS(b, mini);
    cards.forEach(([label, tint, fn], i) => {
      const x = 60 + (i % 3) * 620, y = 190 + Math.floor(i / 3) * 440, t = at[i];
      b.group(t, t + len[i], () => { card(b, x, y, W, H, tint, b.T); fn(x, y); b.write(label, x + W / 2, y + H - 26, 50, 0.6, { anchor: "middle" }); });
    });
    return b;
  },
  solution: (D) => {
    const b = Board(), Y = 350, X = (i) => 200 + i * 380;
    b.art(LOGO, 640, 40, 1.35, null, 0.5, { mode: "fade", at: 0.1 });
    b.group(0.6, 1.5, () => b.write("Saigai", 850, 170, 130, 0.7, { color: MAIN }));
    b.group(2.4, 4.7, () => b.write("சைகை means “sign, gesture” in Tamil", 960, 268, 54, 1.8, { anchor: "middle", color: "#6b5c78" }));
    const blob = (x, i) => b.art(`<path d="${rough(`M${x} ${Y - 30}A165 165 0 1 1 ${x - 0.1} ${Y - 30}Z`, i + 20, 5)}" fill="${["#f1e6fa", "#fdf1d8", "#f1e6fa", "#e3f2ec", "#fdf1d8"][i]}"/>`, 0, 0, 1, null, 0.4, { mode: "fade", at: b.T });
    const steps = [
      ["You sign", (x) => b.art(person({ ...YOU, face: "Smile" }), x - 134, Y - 25, 0.27, BUST, 0.9)],
      ["IRIS 5 translates", (x) => { b.prop("camera", x - 140, Y - 20, 1.4, 0.6); b.art(person({ ...YOU, face: "Smile" }), x - 52, Y + 44, 0.108, BUST, 0.3); }],
      ["Saigai fixes names", (x) => { b.write("cafka", x, Y + 85, 68, 0.35, { anchor: "middle", color: GREY }); b.stroke(`M${x - 88} ${Y + 72}Q${x} ${Y + 52} ${x + 90} ${Y + 66}`, 0.2, { color: BAD, width: 7 }); b.write("Kafka", x - 12, Y + 192, 92, 0.45, { anchor: "middle", color: MAIN }); b.prop("check", x + 88, Y + 128, 0.4, 0.2); }],
      ["The room hears", (x) => { b.prop("speaker", x - 150, Y - 5, 1.35, 0.7); b.prop("waves", x + 32, Y + 14, 1.15, 0.4); }],
      ["Questions return", (x) => { b.prop("phone", x - 165, Y - 25, 1.55, 0.6); b.prop("bubble", x - 20, Y - 20, 0.92, 0.35); b.write("?", x + 72, Y + 92, 104, 0.2, { anchor: "middle", color: ACCENT }); }],
    ];
    const at = [5.4, 7.7, 11.0, 14.5, 16.8], len = [1.85, 1.9, 2.4, 1.8, 1.6]; // each step is drawn as its line is spoken
    steps.forEach(([label, fn], i) => {
      const x = X(i);
      b.group(at[i], at[i] + len[i], () => { blob(x, i); fn(x); b.write(label, x, 752, 45, 0.5, { anchor: "middle" }); if (i < 4) b.prop("arrow", x + 154, Y + 92, 0.36, 0.2); });
    });
    b.group(18.6, 20.0, () => { b.stroke("M1720 800Q960 1040 210 802M262 790L208 800L236 848", 0.9, { color: MAIN, width: 7 }); b.write("as live captions", 960, 1000, 52, 0.5, { anchor: "middle", color: MAIN }); });
    return b;
  },
  impact: (D) => {
    const b = Board(), W = 420, H = 520, who = WHO(b);
    // Speakers first, then the three promises as they are spoken, then the places they matter.
    const at = [0.4, 7.4, 9.7, 12.0], order = [who[3], who[0], who[1], who[2]];
    order.forEach(([label, tint, fn], i) => {
      const x = 54 + i * 464, y = 330;
      b.group(at[i], at[i] + (i ? 2.0 : 2.5), () => { card(b, x, y, W, H, tint, b.T); fn(x, y); b.write(label, x + W / 2, 948, 66, 0.45, { anchor: "middle" }); });
      if (i) return;
      [["Your words.", 400, 3.3, 4.3], ["Your timing.", 960, 4.55, 5.6], ["Your voice.", 1520, 5.85, 6.7]].forEach(([str, tx, t0, t1], k) => b.group(t0, t1, () => b.write(str, tx, 210, 104, 0.8, { anchor: "middle", ...(k === 2 ? { color: MAIN } : {}) })));
      b.group(6.8, 7.1, () => b.stroke("M1290 242Q1520 262 1750 236", 0.4, { color: MAIN, width: 8 }));
    });
    return b;
  },
  close: () => {
    const b = Board(), s = 4.1, x = 640 - 57.5 * s, y = 90;
    b.art(FISTBODY, x, y, s, null, 0.5, { mode: "fade", at: 0.1 });
    b.group(0.7, 3.2, () => LETTERS.forEach((d, i) => b.stroke(d, [1.3, 0.9, 0.35][i], { x, y, s, color: "#fefcff", width: 7 * s, clean: true, gap: 0.05 })));
    b.group(4.0, 6.1, () => { b.write("Saigai", 640, 740, 150, 0.8, { anchor: "middle" }); b.write("saigai.onrender.com", 640, 860, 80, 1.2, { anchor: "middle", color: MAIN }); });
    b.art(qr(1180, 215, 430) + `<text x="1395" y="720" text-anchor="middle" font-size="64" font-weight="700" fill="${MAIN}">Scan to try it</text><text x="640" y="950" text-anchor="middle" font-size="42" class="label" fill="#6b5c78">Built with Sign-Speak IRIS 5</text>`, 0, 0, 1, null, 0.5, { mode: "fade", at: 6.3 });
    return b;
  },
  credits: () => {
    const b = Board(), L = (t, y, c = INK, z = 34) => `<text x="720" y="${y}" text-anchor="middle" font-size="${z}" class="label" fill="${c}">${t}</text>`;
    b.art(`<g transform="translate(642 130) scale(1.35)">${LOGO}</g>` + L("Saigai", 380, MAIN, 60) + L("ASL footage: Tyler Hetu, “Deaf culture intro”, CC BY 3.0, via Wikimedia Commons", 470) + L("Illustrated people: Open Peeps by Pablo Stanley, CC0", 525) + L("Hand photo: Kelly Sikkema, CC0", 580) + L("Music: “Inspired” by Kevin MacLeod (incompetech.com), CC BY 4.0", 635) + L("Narration: Google Gemini text-to-speech", 690) + L("Recognition: Sign-Speak IRIS 5 (real output)", 780, "#6b5c78", 30) + L("Code: github.com/MettaSurendhar/saigai", 830, "#6b5c78", 30) + qr(1460, 330, 340) + `<text x="1630" y="730" text-anchor="middle" font-size="50" font-weight="700" fill="${MAIN}">Scan to try it</text>`, 0, 0, 1, null, 0.01, { mode: "fade", at: 0 });
    return b;
  },
};
Object.assign(SCENES, {
  venue: (D) => {
    const scr = `<path d="${rough("M700 70H1420V470H700Z", 11, 3)}" fill="#fff" stroke="${INK}" stroke-width="6"/><text x="745" y="185" font-size="62" font-weight="700" fill="${INK}">Deaf culture:</text><text x="745" y="255" font-size="50" font-weight="700" fill="${MAIN}">an introduction</text><text x="745" y="400" font-size="34" font-weight="700" fill="#6b5c78">Scan to join</text>` + qr(1140, 130, 240);
    const lap = `<path d="${rough("M610 588H790V694H610Z", 5, 2)}" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="${rough("M590 696H810L822 712H578Z", 8, 2)}" fill="${SOFT}" stroke="${INK}" stroke-width="5"/><g transform="translate(676 614) scale(.42)">${LOGO}</g>`;
    const phones = [1, 3, 5, 7].map((i) => { const x = 70 + i * 222.5 + 86, y = 905 + (i % 3) * 8; return `<g transform="rotate(${i % 2 ? 8 : -6} ${x} ${y})"><path d="${rough(`M${x} ${y}h54v96h-54Z`, i, 1.5)}" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M${x + 12} ${y + 26}h30M${x + 12} ${y + 42}h30M${x + 12} ${y + 58}h18" stroke="${MAIN}" stroke-width="6" stroke-linecap="round"/></g>`; }).join("");
    const s = still(theatre() + scr + `<g transform="translate(330 330) scale(.42)">${person({ ...YOU, face: "Smile" })}</g><g transform="translate(560 690) scale(1.4 .9)">${prop("podium", 6, 1.2)}</g>` + lap + backs(9, 965) + phones);
    return s;
  },
  stageGo: stage("Go live: share the room code", { who: YOU, name: "Presenter" }), stageSign: stage("The presenter signs, on stage", { who: YOU, name: "Presenter" }), stageVoice: stage("Saigai speaks each line", { who: YOU, name: "Presenter", hear: true }), stageAsk: stage("The question arrives as text", { who: YOU, name: "Presenter", frozen: true }),
  crowdJoin: crowd(["Scan the code to join.", "Nothing to install."], { kicker: "In the crowd" }), crowdHear: crowd(["They hear the voice", "and read every word."], { kicker: "In the crowd", hear: true }), crowdAsk: crowd(["Raise a hand,", "and just ask."], { kicker: "In the crowd", ask: true }),
  rehearse: laptop("Before the talk: rehearse"),
});

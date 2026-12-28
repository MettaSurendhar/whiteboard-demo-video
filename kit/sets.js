// Ready scenery: framed cards, a theatre stage, an audience, and three places to put app footage into.
const tint = (c, p) => `color-mix(in srgb, ${c} ${p}%, white)`, shade = (c, p) => `color-mix(in srgb, ${c} ${p}%, ${INK})`;
const BUST = [0, -10, 960, 1230];
const card = (b, x, y, w, h, tint, at) => {
  b.art(`<path d="${rough(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, x + y, 3)}" fill="${tint}"/>`, 0, 0, 1, null, 0.5, { mode: "fade", at });
  b.stroke(boxPath(x, y, w, h), 0.55, { color: INK, width: 5, twice: true });
};
const backs = (n, y) => { // the audience, seen from behind
  const r = rnd(41); let s = "";
  for (let i = 0; i < n; i++) {
    const x = 70 + i * (1780 / (n - 1)), h = y + r() * 36, k = 52 + r() * 10, c = [shade(MAIN, 30), shade(MAIN, 45), shade(MAIN, 18)][i % 3];
    const bun = i % 3 === 1 ? `M${x} ${h - k - 34}A20 20 0 1 1 ${x - 0.1} ${h - k - 34}Z` : "";
    s += `<path d="${rough(`${bun}M${x} ${h - k}A${k} ${k * 1.08} 0 1 1 ${x - 0.1} ${h - k}Z M${x - 128} 1100Q${x - 120} ${h + 66} ${x} ${h + 44}Q${x + 120} ${h + 66} ${x + 128} 1100V1500H${x - 128}Z`, i + 5, 2)}" fill="${c}"/>`;
  }
  return s;
};
const curtain = (x, dir) => {
  const X = (v) => x + dir * v, folds = [40, 90, 140, 185];
  return `<path d="${rough(`M${X(-700)} -600H${X(420)}Q${X(290)} 300 ${X(120)} 560Q${X(210)} 740 ${X(200)} 905H${X(-700)}Z`, 5 + dir, 4)}" fill="${tint(MAIN, 72)}" stroke="${INK}" stroke-width="5"/>`
    + folds.map((f, i) => `<path d="${rough(`M${X(f * 1.3 + 90)} -590Q${X(f + 30)} 380 ${X(f * 0.55 + 10)} 555Q${X(f + 5)} 740 ${X(f)} 895`, i + 9, 3)}" fill="none" stroke="${shade(MAIN, 88)}" stroke-width="5"/>`).join("")
    + `<path d="${rough(`M${X(-30)} 545Q${X(60)} 590 ${X(132)} 548L${X(128)} 582Q${X(50)} 622 ${X(-30)} 580Z`, 3, 2)}" fill="${ACCENT}" stroke="${INK}" stroke-width="5"/>`;
};

const theatre = () => `<path d="M700 -600L300 890H1040Z" fill="#fff3cf" opacity=".75"/><path d="${rough("M-700 850H2620V1500H-700Z", 8, 3)}" fill="${tint(MAIN, 25)}"/><path d="${rough("M-700 850H2620M-700 905H2620", 4, 3)}" stroke="${INK}" stroke-width="5" fill="none"/>${curtain(0, 1)}${curtain(1920, -1)}`;
const LISTENERS = [
  { hair: "LongBangs", ink: "#c4632f", skin: "#b9805a" }, { hair: "ShortWavy", ink: "#2f5f9e", skin: "#8f5f44" }, { hair: "Bun", ink: GOOD, skin: "#e8b796" },
  { hair: "Turban", ink: "#8a5a2b", skin: "#c98f66" }, { hair: "Afro", ink: SECOND, skin: "#7d523b" }, { hair: "Hijab", ink: "#a8456a", skin: "#e2ae88" }, { hair: "FlatTop", ink: "#4b3563", skin: "#d9a27c" }, { hair: "Medium", ink: "#b7683c", skin: "#f3cfb3" },
];
/** Someone in the audience with a phone in hand and an earbud in; `hear` adds the pulses of sound. */
const listener = (i, x, y, s, hear, face = "Smile") => {
  const p = LISTENERS[i % LISTENERS.length], arcs = hear ? [60, 100, 140].map((r, k) => `<path class="pulse" data-p="${(1 - k * 0.22 + i * 0.13).toFixed(2)}" d="M${290 - r * 0.8} ${352 - r * 0.7}Q${290 - r * 1.35} 352 ${290 - r * 0.8} ${352 + r * 0.7}" fill="none" stroke="${MAIN}" stroke-width="15" stroke-linecap="round"/>`).join("") : "";
  return `<g transform="translate(${x} ${y}) scale(${s})">${person({ body: "Paper", face, ...p })}${p.hair === "Hijab" ? "" : `<path d="M300 352V404" stroke="#fff" stroke-width="22" stroke-linecap="round"/><circle cx="302" cy="350" r="23" fill="#fff" stroke="${INK}" stroke-width="7"/>`}${arcs}</g>`;
};
const heads = (hear) => `<g transform="translate(0 78)">${backs(9, 965)}</g>` + (hear ? [0, 2, 4, 6, 8].map((i) => { const x = 70 + i * 222.5; return [0, 1].map((k) => `<path class="pulse" data-p="${(0.9 - k * 0.25 + i * 0.1).toFixed(2)}" d="M${x + 74 + k * 20} ${1010 - k * 12}Q${x + 92 + k * 26} 1034 ${x + 74 + k * 20} ${1058 + k * 12}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`).join(""); }).join("") : "");


/** A scene that does not draw itself in: `html` is simply there. */
const still = (html, o = {}) => ({ items: [{ kind: "art", html, x: 0, y: 0, s: 1, box: null, mode: "fade", t0: -1, dur: 0.5, seed: 3 }], ...o });
const title = (t, x = 1210, y = 60, a = "middle", size = 50) => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" font-weight="700" fill="${MAIN}">${t}</text>`;
/** Small clean text (credits, notes), not handwriting. */
const label = (t, x, y, size = 34, c = INK, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${size}" class="label" fill="${c}">${t}</text>`;
/** The product's logo, size px high with its top left at x, y. BRAND.logo is SVG markup, BRAND.logoBox its [width, height]. */
const logo = (x, y, size) => {
  const L = window.BRAND?.logo, [, h] = window.BRAND?.logoBox ?? [100, 100];
  return L ? `<g transform="translate(${x} ${y}) scale(${size / h})">${L}</g>` : `<g transform="translate(${x} ${y}) scale(${size / 100})"><rect width="100" height="100" rx="24" fill="${MAIN}"/><text x="50" y="74" text-anchor="middle" font-size="70" font-weight="700" fill="#fff">${(window.BRAND?.name ?? "A")[0]}</text></g>`;
};

// Places for app footage. Each returns a scene with a `slot`: build.mjs puts the recording exactly there.
const place = (slot, html, o) => Object.assign(() => still(html(), o), { slot });
/** One large laptop, for a calm look at the app. */
const laptop = (words) => place({ x: 210, y: 104, w: 1500, h: 879, r: 10 }, () => title(words, 960, 66) + `<rect x="188" y="82" width="1544" height="923" rx="26" fill="${shade(MAIN, 12)}"/><path d="M110 1005H1810L1796 1026Q1790 1034 1776 1034H144Q130 1034 124 1026Z" fill="${tint(INK, 30)}"/>`);
/** The presenter on a stage with a big laptop. who: a person(); hear: sound reaches the audience; frozen: nobody moves. */
const stage = (words, { who = HERO, name = "", hear, frozen } = {}) => place({ x: 590, y: 110, w: 1240, h: 727, r: 8 }, () =>
  `<path d="M300 -10L-60 870H660Z" fill="#fff3cf" opacity=".8"/>${curtain(-150, 1)}${curtain(1990, -1)}<g transform="translate(76 318) scale(.45)">${person({ face: "Smile", ...who })}</g>`
  + `<path d="${rough("M-30 866H1950V1100H-30Z", 6, 3)}" fill="${tint(MAIN, 25)}" stroke="${INK}" stroke-width="5"/><path d="${rough("M566 84H1854V842H566Z", 9, 3)}" fill="${shade(MAIN, 12)}" stroke="${INK}" stroke-width="6"/><path d="${rough("M566 842H1854L1908 896H512Z", 14, 3)}" fill="${SOFT}" stroke="${INK}" stroke-width="6"/><path d="${rough("M1110 846H1310L1300 862H1120Z", 2, 1.5)}" fill="${tint(MAIN, 72)}"/>`
  + title(words) + title(name, 305, 285) + heads(hear), { still: frozen });
/** People using the app on their phones, with one big phone on the right. hear: sound reaches them; ask: one of them has a question. */
const crowd = (lines, { kicker = "", hear, ask } = {}) => place({ x: 1206, y: 62, w: 439, h: 952, r: 46 }, () =>
  `<path d="${rough("M-30 700H1950V1100H-30Z", 6, 3)}" fill="${tint(MAIN, 18)}"/>` + title(kicker, 90, 112, "start") + lines.map((l, i) => `<text x="88" y="${212 + i * 88}" font-size="80" font-weight="700" fill="${INK}">${l}</text>`).join("")
  + (ask ? [3, 4, 5] : [3, 4, 5, 6]).map((i, k) => listener(i, 60 + k * 265, 420, 0.235, hear)).join("") + `<path d="${rough("M-30 706H1160", 4, 3)}" stroke="${INK}" stroke-width="5" fill="none" opacity=".25"/>`
  + [0, 1, 2].map((i, k) => listener(i, 20 + k * 370, 610, 0.4, hear, ask && k === 2 ? "Explaining" : "Smile")).join("")
  + (ask ? `<g transform="translate(935 440)">${prop("bubble", 5, 1)}<text x="100" y="118" text-anchor="middle" font-size="100" font-weight="700" fill="${ACCENT}">?</text></g>` : "")
  + `<rect x="1190" y="46" width="471" height="984" rx="62" fill="${shade(MAIN, 12)}"/>`);

// Hand-drawn look: wobbly strokes, people, and small props.
const C = { ink: "#2a1640", main: "#8145b5", soft: "#c4a1e1", pale: "#efe4f8", accent: "#e0a030", good: "#2f8f6a", grey: "#8a7a99", second: "#2c7f8c", bad: "#c8505a", ...(window.BRAND?.colors?.main ? { soft: `color-mix(in srgb, ${window.BRAND.colors.main} 40%, white)`, pale: `color-mix(in srgb, ${window.BRAND.colors.main} 14%, white)` } : {}), ...window.BRAND?.colors };
const INK = C.ink, MAIN = C.main, SOFT = C.soft, PALE = C.pale, ACCENT = C.accent, GOOD = C.good, GREY = C.grey, SECOND = C.second, BAD = C.bad;
const NS = "http://www.w3.org/2000/svg";
const probe = document.createElementNS(NS, "path");
const rnd = (seed) => { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/** Redraws a path the way a hand would: slow drift, uneven spacing, never a perfect curve. amp is in path units. */
function rough(d, seed, amp) {
  const out = [];
  d.split(/(?=M)/).forEach((sub, si) => {
    if (!sub.trim()) return;
    probe.setAttribute("d", sub);
    const len = probe.getTotalLength(), r = rnd(seed * 97 + si * 13 + 1), n = Math.max(3, Math.round(len / (amp * 9)));
    const wave = () => { const p = r() * 6.3, q = r() * 6.3, f = 1 + r() * 1.5; return (u) => Math.sin(u * f * 5 + p) * 0.65 + Math.sin(u * f * 13 + q) * 0.35; };
    const wx = wave(), wy = wave(), pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n, p = probe.getPointAtLength(len * u); pts.push([p.x + amp * (wx(u * len / (amp * 60)) + (r() - 0.5) * 0.5), p.y + amp * (wy(u * len / (amp * 60)) + (r() - 0.5) * 0.5)]); }
    let s = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; s += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }
    const e = pts[pts.length - 1]; out.push(s + `L${e[0].toFixed(1)} ${e[1].toFixed(1)}`);
  });
  return out.join("");
}
/** A box drawn as four quick strokes that overshoot at the corners. */
const boxPath = (x, y, w, h, o = 9) => `M${x - o} ${y + 3} Q${x + w / 2} ${y - 7} ${x + w + o} ${y + 2} M${x + w - 2} ${y - o} Q${x + w + 6} ${y + h / 2} ${x + w + 1} ${y + h + o} M${x + w + o} ${y + h - 2} Q${x + w / 2} ${y + h + 7} ${x - o} ${y + h + 1} M${x + 2} ${y + h + o} Q${x - 6} ${y + h / 2} ${x + 1} ${y - o}`;

/** A person. Heads and bodies are Open Peeps pieces; `sign` mirrors the raised hand so both hands sign. */
let clipId = 0;
function person({ body = "ShirtFilled", hair = "ShortVolumed", face = "Smile", ink = INK, skin = "#f3cfb3", fill, acc, sign, bodySkin }) {
  const paint = (s, i, f) => s.replaceAll("INK_", i).replaceAll("FILL_", f);
  const b = paint(PEEP.bust[body], ink, fill ?? skin), id = `pc${++clipId}`;
  let torso = b;
  if (sign) {
    const H = "M690 380H920V712H778Q774 672 742 627Q722 600 712 572L690 560Z";
    const half = (cls) => `<circle cx="815" cy="702" r="38" fill="${skin}"/><path d="M690 562L716 574L748 624Q784 668 782 716L730 740L680 640Z" fill="${ink}"/><g clip-path="url(#${id}b)">${b}</g><g class="${cls}"><g clip-path="url(#${id}h)">${b}</g></g>`;
    torso = `<defs><clipPath id="${id}b"><path d="M476 0H1200V1300H476Z${H}" clip-rule="evenodd"/></clipPath><clipPath id="${id}h"><path d="${H}"/></clipPath></defs><path d="M470 625H486V1185H470Z" fill="${ink}"/><g transform="translate(958 0) scale(-1 1)">${half("sgl")}</g>${half("sgr")}`;
  }
  const glasses = acc ? `<g transform="translate(47 241)">${paint(PEEP.accessories[acc], INK, "none")}</g>` : "";
  return `${torso}<g transform="translate(225 0)">${paint(PEEP.hair[hair], INK, skin)}<g transform="translate(159 186)">${paint(PEEP.face[face], INK, skin)}</g>${glasses}</g>`;
}
// Two ready people. Keep one look per role for the whole video, so viewers recognise them. `sign: true` animates both hands (for signing).
const HERO = { body: "ShirtFilled", hair: "ShortVolumed", ink: MAIN };
const OTHER = { body: "Turtleneck", hair: "Bun", ink: SECOND, skin: "#e2ae88" };

// Props: [path, fill, stroke, width] in a 200 x 200 box.
const O = (cx, cy, r) => `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - 0.1} ${cy - r}Z`;
const PROP = {
  clock: [[O(100, 105, 68), "#fff"], ["M100 105V62M100 105L130 122"], ["M100 34V22M84 22H116"], ["M100 48V54M100 156V162M43 105H49M151 105H157"]],
  cup: [["M52 78H138V128Q138 168 95 168Q52 168 52 128Z", "#fff"], ["M138 92Q172 88 170 114Q168 138 136 136"], ["M58 92Q95 104 132 92V126Q132 162 95 162Q58 162 58 126Z", "#b98458", "none"], ["M74 60Q64 46 76 32M96 60Q86 46 98 30M118 60Q108 46 120 32", null, GREY]],
  book: [["M44 34H142Q156 34 156 48V170H58Q44 170 44 156Z", MAIN], ["M44 156Q44 142 58 142H156"], ["M64 58H134M64 78H118", null, "#fff"]],
  calendar: [["M30 46H170V172H30Z", "#fff"], ["M30 46H170V80H30Z", SOFT], ["M66 32V58M134 32V58"], ["M48 96L66 112M66 96L48 112M90 96L108 112M108 96L90 112M132 96L150 112M150 96L132 112M48 132L66 148M66 132L48 148M90 132L108 148M108 132L90 148M132 132L150 148M150 132L132 148", null, BAD]],
  tag: [["M36 84L96 40L176 60L164 142L104 176Z", ACCENT], [O(142, 76, 9), "#fff"], ["M118 100Q92 90 90 108Q92 120 108 124Q122 132 110 146Q98 152 84 140M108 84L94 160"]],
  bulb: [["M74 128Q48 104 54 72Q62 38 100 36Q138 38 146 72Q152 104 126 128V146H74Z", "#ffe08a"], ["M78 160H122M86 174H114"], ["M86 90L96 104L106 90L116 104M96 104V144"], ["M100 22V8M40 44L28 34M160 44L172 34M30 90H14M170 90H186", null, ACCENT]],
  podium: [["M22 30H178L166 58H34Z", "#fff"], ["M44 58H156L148 196H52Z", PALE], ["M66 78H134M70 100H130"]],
  mic: [["M82 40Q82 18 100 18Q118 18 118 40V92Q118 112 100 112Q82 112 82 92Z", SOFT], ["M64 84Q64 130 100 130Q136 130 136 84M100 130V170M70 172H130"], ["M84 50H116M84 68H116"]],
  handmic: [["M70 60Q58 30 86 22Q116 16 118 46Q118 68 96 72Q78 74 70 60Z", GREY], ["M80 74L108 68L116 178L98 182Z", "#4a3a5c"]],
  laptop: [["M44 46H156V130H44Z", "#fff"], ["M24 132H176L186 150H14Z", SOFT]],
  camera: [["M30 40H170V136H30Z", "#fff"], ["M12 138H188L196 156H4Z", SOFT], [O(100, 50, 3), INK]],
  speaker: [["M56 22H144V180H56Z", "#fff"], [O(100, 128, 32), SOFT], [O(100, 128, 12), INK], [O(100, 58, 17), PALE]],
  waves: [["M20 70Q42 100 20 130M46 50Q82 100 46 150M74 30Q122 100 74 170", null, MAIN]],
  phone: [["M58 14H142Q156 14 156 28V174Q156 188 142 188H58Q44 188 44 174V28Q44 14 58 14Z", "#fff"], ["M58 34H142V160H58Z", PALE], ["M92 174H108"]],
  board: [["M8 24H192V140H8Z", "#2f6b57"], ["M30 58L42 34L54 58M34 50H50M70 34V58M70 34Q90 36 72 46Q94 50 70 58M128 38Q108 34 108 48Q110 62 128 56", null, "#fff"], ["M30 86H150M30 106H118", null, "#cfe6dc"], ["M2 142H198"]],
  screen: [["M6 10H194V134H6Z", "#fff"], ["M100 134V160M76 162H124"]],
  gears: [[O(74, 84, 34), ACCENT], [O(74, 84, 12), "#fff"], ["M74 50V38M74 118V130M40 84H28M108 84H120M50 60L41 51M98 108L107 117M98 60L107 51M50 108L41 117"], [O(146, 134, 22), SOFT], ["M146 112V102M146 156V166M124 134H114M168 134H178"]],
  backpack: [["M46 84Q46 34 100 34Q154 34 154 84V178H46Z", ACCENT], ["M62 118H138V160H62Z", "#f0c36c"], ["M84 34Q84 14 100 14Q116 14 116 34"]],
  bubble: [["M34 30H166Q186 30 186 50V114Q186 134 166 134H90L56 168L62 134H34Q14 134 14 114V50Q14 30 34 30Z", "#fff"]],
  bubbleR: [["M166 30H34Q14 30 14 50V114Q14 134 34 134H110L144 168L138 134H166Q186 134 186 114V50Q186 30 166 30Z", "#fff"]],
  scribble: [["M40 60Q52 44 60 62T82 62T104 62T126 62T148 62M40 88Q52 72 60 90T82 90T104 90T126 90", null, GREY]],
  flat: [["M10 100H190", null, GREY]],
  lively: [["M10 100Q22 40 34 100T58 100Q70 10 82 100T106 100Q118 30 130 100T154 100Q166 60 178 100", null, MAIN]],
  arrow: [["M10 100Q96 82 182 100M150 76L184 100L150 126"]],
  check: [["M46 104L84 142L158 54", null, GOOD]],
  spark: [["M100 60V20M136 74L164 46M64 74L36 46", null, ACCENT]],
};
function prop(name, seed, s, strokeW = 5) {
  return PROP[name].map(([d, fill, stroke, w], i) => {
    const amp = 1.7 / s, rd = rough(d, seed * 31 + i, amp);
    const f = fill ? `<path d="${rough(d, seed * 31 + i + 7, amp)}" fill="${fill}" stroke="none" transform="translate(${1.5 / s} ${1.5 / s})"/>` : "";
    return `${f}${stroke === "none" ? "" : `<path d="${rd}" fill="none" stroke="${stroke ?? INK}" stroke-width="${(w ?? strokeW) / s}" stroke-linecap="round" stroke-linejoin="round"/>`}`;
  }).join("");
}

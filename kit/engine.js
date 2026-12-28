// Deterministic: render(name, t, D) draws the scene as it is at t seconds.
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => { x = clamp01(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const el = (tag, at, parent) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); parent?.appendChild(n); return n; };
const cam = document.getElementById("cam"), hand = document.getElementById("hand"), defs = document.getElementById("defs");
let built = null, uid = 0;
function build(name, D) {
  cam.innerHTML = ""; defs.innerHTML = "";
  const scene = SCENES[name](D), back = el("g", {}, cam), front = el("g", {}, cam), top = el("g", {}, cam);
  const nodes = scene.items.map((it) => {
    const g = el("g", { transform: `translate(${it.x ?? 0} ${it.y ?? 0}) scale(${it.s ?? 1})` }, null);
    (it.z ? top : it.front ? front : back).appendChild(g);
    const n = { it, g };
    if (it.kind === "text") {
      g.removeAttribute("transform");
      const id = `t${++uid}`, clip = el("rect", { x: 0, y: it.y - it.size * 1.3, height: it.size * 1.9, width: 0 }, el("clipPath", { id }, defs));
      const t = el("text", { x: it.x, y: it.y, "font-size": it.size, fill: it.color ?? INK, "text-anchor": it.anchor ?? "start", "font-weight": 700, "clip-path": `url(#${id})` }, g);
      if (it.halo) { t.setAttribute("stroke", "#fff"); t.setAttribute("stroke-width", 16); t.setAttribute("paint-order", "stroke"); t.setAttribute("stroke-linejoin", "round"); }
      t.textContent = it.str; const bb = t.getBBox(); Object.assign(n, { clip, bb });
      n.at = (k) => { const w = bb.width * k, wig = Math.sin(w / (it.size * 0.16)); return [bb.x + w, it.y - it.size * (0.2 + 0.2 * wig)]; };
      n.show = (k) => { clip.setAttribute("x", bb.x - 14); clip.setAttribute("width", k <= 0 ? 0 : k >= 1 ? bb.width + 40 : bb.width * k + 14); };
    } else if (it.kind === "path") {
      const s = it.s ?? 1, d = it.clean ? it.d : rough(it.d, it.seed, 2 / s), w = (it.width ?? 6) / s;
      const at = { fill: "none", stroke: it.color ?? INK, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" };
      n.parts = d.split(/(?=M)/).map((p) => { const e = el("path", { d: p, ...at }, g); return { e, len: e.getTotalLength() }; });
      n.total = n.parts.reduce((a, p) => a + p.len, 0);
      if (it.twice) n.second = rough(it.d, it.seed + 50, 3.2).split(/(?=M)/).map((p) => { const e = el("path", { d: p, ...at, "stroke-width": w * 0.45, opacity: 0.7 }, g); return { e, len: e.getTotalLength() }; });
      n.at = (k) => { let left = k * n.total; for (const p of n.parts) { if (left <= p.len) { const q = p.e.getPointAtLength(left); return [q.x * s + (it.x ?? 0), q.y * s + (it.y ?? 0)]; } left -= p.len; } const l = n.parts.at(-1), q = l.e.getPointAtLength(l.len); return [q.x * s + (it.x ?? 0), q.y * s + (it.y ?? 0)]; };
      n.show = (k) => { for (const set of [n.parts, n.second ?? []]) { const total = set.reduce((a, p) => a + p.len, 0); let left = k * total; for (const { e, len } of set) { const v = Math.max(0, Math.min(len, left)); left -= len; e.style.display = v > 0 ? "" : "none"; e.setAttribute("stroke-dasharray", `${v} ${len + 60}`); } } };
    } else {
      g.innerHTML = it.prop ? prop(it.prop, it.seed, it.s) : it.html;
      if (it.mode === "fade") n.show = (k) => { g.style.opacity = k; };
      else { // sketched in: a zigzag brush uncovers the drawing while the hand follows it
        const [x, y, w, h] = it.box.length === 4 ? it.box : [0, 0, ...it.box], rows = 3, id = `m${++uid}`, bw = (h / rows) * 1.9;
        let d = `M${x} ${y + h * 0.04}`; for (let i = 0; i < rows; i++) d += `L${x + w} ${y + h * ((i + 0.35) / rows)}L${x} ${y + h * ((i + 1) / rows)}`; d += `L${x + w} ${y + h * 1.02}`;
        const m = el("mask", { id, maskUnits: "userSpaceOnUse", x: x - w, y: y - h, width: w * 3, height: h * 3 }, defs), p = el("path", { d, fill: "none", stroke: "#fff", "stroke-width": bw, "stroke-linejoin": "round", "stroke-linecap": "round" }, m), len = p.getTotalLength();
        n.at = (k) => { const q = p.getPointAtLength(len * k); return [(it.x ?? 0) + q.x * it.s, (it.y ?? 0) + q.y * it.s]; };
        n.show = (k) => { if (k >= 1) g.removeAttribute("mask"); else g.setAttribute("mask", `url(#${id})`); g.style.display = k > 0 ? "" : "none"; p.setAttribute("stroke-dasharray", `${len * k} ${len + bw * 2}`); };
      }
    }
    n.sign = [...g.querySelectorAll(".sgl,.sgr")];
    return n;
  });
  built = { name, D, scene, nodes, drawn: nodes.filter((n) => n.at).sort((a, b) => a.it.t0 - b.it.t0) };
  built.path = camera(scene, D);
  window.sceneEnd = Math.max(...scene.items.map((i) => i.t0 + i.dur));
}
/** Where the pen is on the board at t, or null when nobody is drawing. */
function penAt(t) {
  const { drawn } = built; let prev = null, next = null;
  for (const n of drawn) { const a = n.it.t0, z = a + n.it.dur; if (t >= a && t < z) return n.at(ease((t - a) / n.it.dur)); if (z <= t) prev = n; else if (!next && a > t) next = n; }
  const pt = prev ? prev.it.t0 + prev.it.dur : 0, nt = next?.it.t0, k = ease((t - pt) / (nt - pt));
  if (prev && next && nt - pt < 0.5) { const p = prev.at(1), q = next.at(0); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }
  return null;
}
/** How far the hand has come onto the board: 0 is out of the picture, 1 is writing. */
function presence(t) {
  let p = 0; const IN = 0.4, OUT = 0.35;
  for (const n of built.drawn) { const a = n.it.t0, z = a + n.it.dur; if (t >= a - IN && t <= z + OUT) p = Math.max(p, t < a ? (t - a + IN) / IN : t > z ? 1 - (t - z) / OUT : 1); }
  return ease(p);
}
/** Camera path: perfectly still, except for a scene's own few slow moves [from, to, x, y, zoom], made while nothing is drawn. */
function camera(scene, D) {
  const smooth = (x) => { x = clamp01(x); return x * x * x * (x * (6 * x - 15) + 10); };
  return Array.from({ length: Math.ceil(D * 60) + 2 }, (_, i) => {
    let c = [960, 540, 1];
    for (const [a, b, ...to] of scene.moves ?? []) { const k = smooth((i / 60 - a) / (b - a)); c = c.map((v, j) => v + (to[j] - v) * k); }
    return c;
  });
}
function render(name, t, D) {
  if (!built || built.name !== name || built.D !== D) build(name, D);
  const { nodes, path, scene } = built, [cx, cy, z] = path[Math.min(path.length - 1, Math.round(t * 60))];
  cam.setAttribute("transform", `translate(960 540) scale(${z}) translate(${-cx} ${-cy})`);
  for (const n of nodes) {
    const k = (t - n.it.t0) / Math.max(0.01, n.it.dur);
    n.show(n.it.mode === "fade" ? clamp01(k) : ease(k));
    n.g.style.visibility = n.it.until !== undefined && t > n.it.until + 0.25 ? "hidden" : "";
    for (const h of n.sign) { const a = scene.still ? 0 : Math.sin(t * 5.23599 + (h.classList.contains("sgl") ? 1.9 : 0)); h.setAttribute("transform", `rotate(${a * 9} 815 712)`); }
    n.g.querySelectorAll?.(".pulse").forEach((e) => { const u = (t / 1.2 + Number(e.dataset.p)) % 1; e.style.opacity = Math.sin(u * Math.PI); });
  }
  const on = presence(t); let p = penAt(t);
  if (!p && on > 0) { const near = built.drawn.reduce((b, n) => { const d = Math.min(Math.abs(n.it.t0 - t), Math.abs(n.it.t0 + n.it.dur - t)); return d < b[0] ? [d, n] : b; }, [9, null])[1]; p = near.at(t < near.it.t0 ? 0 : 1); }
  hand.style.display = p && on > 0 ? "" : "none";
  if (p) { const x = 960 + (p[0] - cx) * z, y = 540 + (p[1] - cy) * z, o = 1 - on; hand.setAttribute("transform", `translate(${x + o * 1000} ${y + o * 1100}) rotate(${-6 + o * 10}) scale(${0.46 * z})`); }
}
window.render = render;

/** Recolours the sleeve (purple in the photo) to the brand colour. Needs Chrome's file access flag, which browser.mjs sets. */
window.ready = (async () => {
  await Promise.all([document.fonts.load("700 40px 'Patrick Hand'"), document.fonts.ready]);
  const image = hand.querySelector("image"), img = new Image(); img.src = image.getAttribute("href"); await img.decode();
  const to = window.BRAND?.sleeve ?? window.BRAND?.colors?.main; if (!to) return;
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true }); g.fillStyle = to; g.fillRect(0, 0, 1, 1);
  const goal = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3); g.clearRect(0, 0, 1, 1); g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height), d = px.data;
  for (let i = 0; i < d.length; i += 4) { const [r, G, b] = [d[i], d[i + 1], d[i + 2]]; if (d[i + 3] && b > G + 18 && r > G + 4 && b > r - 12) { const l = (r * 0.3 + G * 0.59 + b * 0.11) / 104; for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, goal[k] * l * 0.8 + 60 * l * 0.35); } }
  g.putImageData(px, 0, 0); image.setAttribute("href", c.toDataURL()); await new Promise((r) => setTimeout(r, 200));
})();

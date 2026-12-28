function Board() {
  const items = []; let T = 0;
  const add = (it, dur, o = {}) => { const t0 = o.at ?? T; items.push({ t0, dur, seed: items.length + 3, ...it, ...o }); if (o.at === undefined) T = t0 + dur + (o.gap ?? 0.12); return api; };
  const api = {
    items, get T() { return T; }, to(t) { T = Math.max(T, t); return api; },
    /** Draws a group of things between t0 and t1 seconds: the steps inside are stretched or squeezed to fit. */
    group(t0, t1, fn) {
      const from = items.length, a = T; fn(); const k = (t1 - t0) / Math.max(0.1, T - a);
      for (const it of items.slice(from)) { it.t0 = t0 + (it.t0 - a) * k; it.dur *= k; if (it.until !== undefined) it.until = Math.max(it.until, it.t0 + it.dur); }
      T = t1; return api;
    },
    art: (html, x, y, s, box, dur, o) => add({ kind: "art", html, x, y, s, box }, dur, o),
    prop: (name, x, y, s, dur, o = {}) => add({ kind: "art", html: null, prop: name, x, y, s, box: [0, 0, 200, 200] }, dur, o),
    stroke: (d, dur, o) => add({ kind: "path", d }, dur, o),
    write: (str, x, y, size, dur, o) => add({ kind: "text", str, x, y, size }, dur, o),
  };
  return api;
}

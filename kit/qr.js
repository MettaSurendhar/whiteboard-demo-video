// A small QR encoder (bytes, error level M, versions 1-10). qrMatrix(text) -> rows of booleans; qr(x, y, size, text) -> SVG.
function qrMatrix(text) {
  const data = [...new TextEncoder().encode(text)], TOTAL = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346], ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
  const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  let v = 1; const room = (n) => TOTAL[n - 1] - ECC[n - 1] * BLOCKS[n - 1]; while (v <= 10 && data.length + (v > 9 ? 3 : 2) > room(v)) v++; if (v > 10) throw new Error("text too long for this QR encoder");
  const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1); };
  put(4, 4); put(data.length, v > 9 ? 16 : 8); data.forEach((b) => put(b, 8)); const cap = room(v) * 8; for (let i = 0; i < 4 && bits.length < cap; i++) bits.push(0); while (bits.length % 8) bits.push(0);
  const words = []; for (let i = 0; i < bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(""), 2)); for (let p = 0xec; words.length < room(v); p ^= 0xec ^ 0x11) words.push(p);
  const mul = (a, b) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >> 7) * 0x11d); z ^= ((b >> i) & 1) * a; } return z; };
  const deg = ECC[v - 1], gen = Array(deg).fill(0); gen[deg - 1] = 1; for (let i = 0, r = 1; i < deg; i++) { for (let j = 0; j < deg; j++) { gen[j] = mul(gen[j], r); if (j + 1 < deg) gen[j] ^= gen[j + 1]; } r = mul(r, 2); }
  const rem = (d) => { const r = Array(deg).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); gen.forEach((c, i) => (r[i] ^= mul(c, f))); } return r; };
  const nb = BLOCKS[v - 1], short = Math.floor(room(v) / nb), long = room(v) % nb, bl = []; for (let i = 0, at = 0; i < nb; i++) { const n = short + (i >= nb - long ? 1 : 0), d = words.slice(at, at + n); at += n; bl.push([d, rem(d)]); }
  const all = []; for (let i = 0; i <= short; i++) bl.forEach(([d]) => i < d.length && all.push(d[i])); for (let i = 0; i < deg; i++) bl.forEach(([, e]) => all.push(e[i]));
  const n = v * 4 + 17, m = Array.from({ length: n }, () => Array(n).fill(false)), fix = Array.from({ length: n }, () => Array(n).fill(false)), set = (x, y, on) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = !!on; fix[y][x] = true; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const r = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, r !== 2 && r !== 4); }
  const A = ALIGN[v - 1]; A.forEach((cx, i) => A.forEach((cy, j) => { if ((!i && !j) || (!i && j === A.length - 1) || (i === A.length - 1 && !j)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
  const format = (mask) => { let r = mask; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537); const b = ((mask << 10) | r) ^ 0x5412, g = (i) => (b >> i) & 1; for (let i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, 1); };
  format(0); if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >> 11) * 0x1f25); const b = (v << 12) | r; for (let i = 0; i < 18; i++) { const x = n - 11 + (i % 3), y = Math.floor(i / 3); set(x, y, (b >> i) & 1); set(y, x, (b >> i) & 1); } }
  let i = 0; for (let right = n - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - k : k; if (!fix[y][x] && i < all.length * 8) { m[y][x] = !!((all[i >> 3] >> (7 - (i & 7))) & 1); i++; } } }
  const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];
  const flip = (f) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fix[y][x] && !f(x, y)) m[y][x] = !m[y][x]; };
  const cost = () => { let c = 0, dark = 0; for (const get of [(a, b) => m[a][b], (a, b) => m[b][a]]) for (let a = 0; a < n; a++) { let run = 1; for (let b = 1; b <= n; b++) { if (b < n && get(a, b) === get(a, b - 1)) run++; else { if (run >= 5) c += run - 2; run = 1; } } } for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { dark += m[y][x]; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) c += 3; } return c + Math.floor(Math.abs(dark / (n * n) - 0.5) * 20) * 10; };
  let best = [Infinity, 0]; MASK.forEach((f, k) => { flip(f); format(k); const c = cost(); if (c < best[0]) best = [c, k]; flip(f); }); flip(MASK[best[1]]); format(best[1]); return m;
}
/** A clean QR code (never wobbly, so phones can read it) with a white border. */
const qr = (x, y, s, text = window.BRAND?.url ?? "https://example.com") => {
  const m = qrMatrix(text), n = m.length; let d = ""; m.forEach((row, j) => row.forEach((on, i) => { if (on) d += `M${i} ${j}h1v1h-1z`; }));
  return `<g transform="translate(${x} ${y})"><rect width="${s}" height="${s}" rx="${s * 0.06}" fill="#fff" stroke="${INK}" stroke-width="5"/><path transform="translate(${s * 0.12} ${s * 0.12}) scale(${(s * 0.76) / n})" d="${d}" fill="${INK}" shape-rendering="crispEdges"/></g>`;
};

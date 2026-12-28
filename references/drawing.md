# Drawing

The board is 1920 x 1080, with 0,0 at the top left. Each scene in `scenes.js` is a function that returns a `Board()`.

## Steps
Steps run one after another, so the hand always has one place to be. `dur` is in seconds.

```js
b.write(text, x, y, size, dur, { anchor: "middle", color: MAIN, halo: true })  // handwriting; y is the baseline; halo: white edge over a picture
b.stroke("M600 182Q940 204 1322 178", dur, { color: MAIN, width: 8 })          // any SVG path as a pen line: underline, arrow, circle
b.prop(name, x, y, scale, dur)                                                 // a prop in a 200 x 200 box
b.art(person({...}), x, y, scale, BUST, dur)                                   // a person: 960 x 1230 at scale 1, so 0.42 is about 400 wide
b.art(svg, 0, 0, 1, null, 0.5, { mode: "fade", at: 0 })                        // appears softly, without the hand
card(b, x, y, w, h, tint(MAIN, 8), b.T)                                        // a hand-drawn frame with a light fill
b.group(t0, t1, () => { ...steps... })                                         // fits these steps between two moments
b.moves = [[from, to, centreX, centreY, zoom]]                                 // camera; normally leave this out
```
Options for every step: `at` (start at this second instead of after the last step), `gap` (pause after it), `until` (disappears then), `front: true` (above other drawings), `z: 9` (above everything, such as an audience).

**Timing.** Use one `group` per spoken line. Start it 0.2-0.5 s before the line, and end it before the next group. A card with a person and two props needs 2.4-3 s to look natural; a short title 1.3 s. Two groups must not overlap, because there is only one hand.

A finished cartoon person has a flat lower edge: hide it behind a podium, desk or card edge, or let it stand in a frame.

## People
`person({ body, hair, face, ink, skin, acc, sign })`: `ink` is the colour of the clothes, `skin` the skin. `HERO` and `OTHER` are ready-made. Define your cast once at the top and change only `face`.

- **body**: ShirtFilled, Turtleneck, Hoodie, BlazerBlackTee, Geek, Whatever (shrug), Thunder, SweaterDots, DotJacket, PoloSweater, PointingUp, Paper (holds a phone or paper). `sign: true` with PointingUp gives two moving, signing hands.
- **hair**: ShortVolumed, ShortCurly, ShortWavy, Pomp, FlatTop, GrayShort, Medium, MediumStraight, MediumBangsFilled, Long, LongCurly, LongBangs, Bun, BunCurly, Twists, CornRows, Afro, Turban, Hijab.
- **face**: Smile, SmileBig, SmileTeeth, SmileLol, Cute, Calm, Explaining, Concerned, Serious, Suspicious, Blank, Tired, EyesClosed.
- **acc**: GlassRound.
- Skin tones used: #f3cfb3 #e8b796 #e2ae88 #d9a27c #c98f66 #b9805a #8f5f44 #7d523b.

## Props
clock, cup, book, calendar, tag, bulb, podium, mic, handmic, laptop, camera, speaker, waves, phone, board, screen, gears, backpack, bubble, bubbleR, scribble (words in a bubble), flat, lively, arrow, check, spark.

A new prop is a few SVG paths in a 200 x 200 box, added at the top of `scenes.js`:
```js
PROP.house = [["M40 100L100 45L160 100V165H40Z", "#fff"], ["M85 165V125H115V165"]]; // [path, fill or null, line colour, line width]
```
Draw it with few, clean lines; the kit adds the hand-drawn wobble.

## Scenery (kit/sets.js)
- `theatre()` a stage with curtains, `backs(9, 965)` an audience from behind, `curtain(x, dir)`.
- `still(html)` a scene that is simply there; `title(...)`, `label(...)`, `logo(x, y, size)`, `qr(x, y, size)`.
- Places for app footage: `laptop(title)`, `stage(title, { who, name, hear, frozen })`, `crowd([line1, line2], { kicker, hear, ask })`.

## Colours
`MAIN SOFT PALE SECOND ACCENT GOOD BAD GREY INK` come from `brand.js`. `tint(colour, percent)` makes a light version.

## Logo
Put the real SVG markup in `brand.js`. A beautiful close is the hand writing the logo itself: fade in its solid shape, then `b.stroke` its lines with `clean: true` (see `close` in `examples/saigai/scenes.js`).

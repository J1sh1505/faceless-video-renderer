// Ocean Depth revision demo (about 23 s): camera system, run/jump/swim animation, parallax layers, rich creatures, animated UI.
// Usage: node demo.js <timeline.json> <outDir> [frameList|all]   -> frames/*.jpg, cues.json, overlap-report.json
const fs = require('fs'), path = require('path');
const L = require('./lib.js'), M = require('./lib2.js'), R = require('./lib3.js');
const [tlPath, outArg, listArg = 'all'] = process.argv.slice(2);
const out = path.resolve(outArg); fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
const TL = JSON.parse(fs.readFileSync(tlPath, 'utf8')); const FPS = TL.fps, W = 1280, H = 720, TOTAL = TL.total;
const T = {}; TL.lines.forEach((l) => { T[l.id] = { s: l.start, e: l.end, text: l.text }; });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const eio = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2), eout = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const f1 = (n) => +n.toFixed(1);
const kf = (t, pts, ease = eio) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], ease((t - pts[i - 1][0]) / Math.max(1e-6, pts[i][0] - pts[i - 1][0]))); return pts[pts.length - 1][1]; };
const CUES = [];

// ---------- story timeline (seconds)
const JUMP0 = T.L2.s + 0.25, JUMP1 = JUMP0 + 0.25, LAND = JUMP1 + 0.72;            // anticipation, take-off, splash
const SWIM_END = T.L4.s, WHALE_IN = T.L4.s + 0.1, REVEAL = T.reveal.s + 0.5, ZOOM0 = T.L4.s + 1.0, ZOOM1 = T.L5.s + 1.6;
const BUS0 = T.L5.s + 1.9, BUS1 = BUS0 + 0.85, BUS2 = BUS1 + 0.85, BRACE = BUS2 + 0.7;
const END0 = T.L6.s;

// ---------- world geometry
const seabed = (x) => (x < -300 ? -50 : x < 100 ? -50 + (x + 300) * .5 : x < 300 ? 150 + (x - 100) * .03 : 156 + eio(clamp((x - 300) / 1200)) * 1444);
const PH = 61; // presenter head diameter in world px (presenter total height = 2.55 H = about 156 px = 1.75 m => 89 px per metre)
const depthOf = (y) => Math.max(0, y) * 0.045;

// ---------- presenter path + pose
function presenterState(t) {
  const swimTo = (t0, t1, a, b) => [lerp(a[0], b[0], eio(clamp((t - t0) / (t1 - t0)))), lerp(a[1], b[1], eio(clamp((t - t0) / (t1 - t0))))];
  let x, y, pose, face = 'neutral', flip = true, phase = 'run';
  const ground = (px) => Math.min(seabed(px), 0 + 9999) - 1.52 * PH; // neck height when standing on sand
  if (t < JUMP0) { // run along the beach
    x = lerp(-1150, -330, clamp((t - 0.2) / (JUMP0 - 0.2))); y = ground(x) + (t < .2 ? 0 : -Math.abs(Math.sin((t - .2) * 9.5)) * 10);
    const s = Math.sin((t - .2) * 9.5 * 1); const a = t < .2 ? 0 : 1;
    pose = { la: [-(40 + 50 * s) * a - 15, -(70 + 50 * s) * a - 30], ra: [(40 - 50 * s) * a + 15, (70 - 50 * s) * a + 30], ll: [-(35 * s) * a, -(35 * s + 25 * Math.max(0, s)) * a], rl: [(35 * s) * a, (35 * s - 25 * Math.max(0, -s)) * a], lean: -10 };
    phase = 'run';
  } else if (t < JUMP1) { // anticipation: crouch and swing arms back
    const k = eio((t - JUMP0) / (JUMP1 - JUMP0)); x = -330 + 15 * k; y = ground(-330) + 22 * k;
    pose = { la: [-20 - 60 * k, -50 - 60 * k], ra: [20 + 40 * k, 50 + 60 * k], ll: [-20 * k, -50 * k], rl: [10 * k, 40 * k], lean: -6 - 8 * k, crouch: .2 * k }; phase = 'crouch'; face = 'proud';
  } else if (t < LAND) { // jump arc into the water
    const k = (t - JUMP1) / (LAND - JUMP1); x = lerp(-315, -20, k); y = lerp(ground(-330) + 22, 0, k) - Math.sin(Math.PI * k) * 150;
    const arm = Math.min(1, k * 3); pose = { la: [-110 * arm - 40, -150 * arm - 30], ra: [110 * arm + 40, 150 * arm + 30], ll: [-20, -50], rl: [20, 40], body: -(k * k) * 150 - 0, lean: 0 }; phase = 'jump'; face = 'laugh'; flip = true;
  } else { // swimming / hovering
    const A = [-20, 40], B = [1100, 770];
    let [px, py] = swimTo(LAND + 0.15, SWIM_END, A, B);
    let heading; // degrees below horizontal
    if (t < SWIM_END) { const [qx, qy] = swimTo(LAND + 0.15, SWIM_END, A, B); const e = 0.05; const [rx, ry] = swimTo(LAND + 0.15 + 0 + (t - LAND - .15 + e), SWIM_END, A, B); heading = t < LAND + 0.7 ? lerp(75, 38, clamp((t - LAND) / .7)) : 28 + 14 * Math.sin(t * 1.3); }
    else heading = 0;
    x = px; y = py;
    const ph = t * 5.2;
    if (t < SWIM_END) {
      pose = { la: [-168 + 6 * Math.sin(ph), -176], ra: [40 + 10 * Math.sin(ph + 1), 10], ll: [-15 + 20 * Math.sin(ph), -25 + 28 * Math.sin(ph + .6)], rl: [10 - 20 * Math.sin(ph), 30 - 28 * Math.sin(ph + .6)], body: -(90 + heading) };
      phase = 'swim'; face = 'neutral';
    } else if (t < END0) { // float and look up at the whale, then laugh
      const bob = 6 * Math.sin(t * 1.6); y += bob; x += 4 * Math.sin(t * .9);
      const reactSurprise = t < T.L5c.s;
      pose = reactSurprise ? { la: [-100 - 12 * Math.sin(t * 3), -128], ra: [100 + 12 * Math.sin(t * 3 + 1), 128], ll: [-12 + 8 * Math.sin(t * 2), -22], rl: [12 - 8 * Math.sin(t * 2), 22], body: -170 + 8 * Math.sin(t * 1.3) } : { la: [-60, -150 + 20 * Math.sin(t * 6)], ra: [60, 150 - 20 * Math.sin(t * 6)], ll: [-14, -28], rl: [14, 28], body: -168 };
      phase = 'float'; face = reactSurprise ? 'surprised' : 'laugh'; if (t < T.L4.s + .6) face = 'neutral';
    } else { // swim on, deeper
      const k = eio(clamp((t - END0) / (TOTAL - END0)));
      x = lerp(1100, 1260, k); y = lerp(770, 1500, k);
      const ph2 = t * 5.2;
      pose = { la: [-168 + 6 * Math.sin(ph2), -176], ra: [40 + 10 * Math.sin(ph2 + 1), 10], ll: [-15 + 20 * Math.sin(ph2), -25 + 28 * Math.sin(ph2 + .6)], rl: [10 - 20 * Math.sin(ph2), 30 - 28 * Math.sin(ph2 + .6)], body: -(90 + 62 + 6 * Math.sin(t * 1.2)) };
      phase = 'swim'; face = 'neutral';
    }
  }
  // lip flap and blink
  const env = TL.env[Math.min(TL.env.length - 1, Math.round(t * FPS))] || 0;
  if (env > .22 && /^(neutral|proud|laugh)$/.test(face) && phase !== 'jump') face = 'talk';
  if ((t * 1000 % 3300) < 130 && face !== 'surprised') face = 'blink';
  return { x, y, pose, face, flip, phase };
}

// ---------- camera keyframes (world center + zoom)
function camAt(t) {
  const P = presenterState(t);
  let x, y, z;
  if (t < LAND) { x = kf(t, [[0, -520], [JUMP0, -330], [LAND, -120]]); y = kf(t, [[0, -90], [JUMP0, -130], [JUMP1, -150], [LAND, -120]]); z = kf(t, [[0, .82], [JUMP0, 1.1], [LAND, 1.0]]); }
  else if (t < SWIM_END + 0.1) { x = P.x + 140; y = P.y + 70; z = kf(t, [[LAND, 1.0], [LAND + 1, 1.0], [SWIM_END, .95]]); if (t < LAND + 0.9) { y = lerp(-120, P.y + 70, eio((t - LAND) / .9)); x = lerp(-120, P.x + 140, eio((t - LAND) / .9)); } }
  else if (t < END0) { x = kf(t, [[SWIM_END, 1240], [ZOOM1, 1600]]); y = kf(t, [[SWIM_END, 950], [ZOOM1, 760]]); z = kf(t, [[SWIM_END, .95], [ZOOM0, .95], [ZOOM1, .40]]); }
  else { x = kf(t, [[END0, 1600], [TOTAL, 1300]]); y = kf(t, [[END0, 760], [TOTAL, 1500]]); z = kf(t, [[END0, .40], [END0 + 2, .46], [TOTAL, .5]]); }
  return { x, y, z, w: W, h: H };
}
const whaleX = (t) => (t < WHALE_IN ? 6200 : kf(t, [[WHALE_IN, 6200], [T.L5.s + 1.2, 1750]], eout) - 55 * Math.max(0, t - (T.L5.s + 1.2)));
const whaleY = 470;
const toScreen = (cam, wx, wy, p = 1) => [W / 2 + (wx - cam.x * p) * cam.z, H / 2 + (wy - cam.y * p) * cam.z];

// ---------- UI
const NAVY = L.NAVY, GOLD = L.GOLD;
const slide = (t0, t1, dir, svg, tOut) => { const k = tOut != null && t1 > tOut ? 1 - eio(clamp((t1 - tOut) / .35)) : eio(clamp((t1 - t0) / .45)); const dx = dir[0] * (1 - k), dy = dir[1] * (1 - k); return k <= .001 ? '' : `<g transform="translate(${f1(dx)},${f1(dy)})" opacity="${f1(k * 100) / 100}">${svg}</g>`; };
function pill(x, y, w, h, txt, size = 56) {
  return `<defs><clipPath id="pc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#0F73EA" stroke="${NAVY}" stroke-width="5"/><g clip-path="url(#pc)"><path d="M${x},${y + h * .7} q${w / 8},-14 ${w / 4},0 t${w / 4},0 t${w / 4},0 t${w / 4},0 V${y + h} H${x}Z" fill="#35B8FF" opacity=".55"/></g><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="${h / 2 - 5}" fill="none" stroke="#9FE0FF" stroke-opacity=".6" stroke-width="2.5"/><text x="${x + w / 2}" y="${y + h / 2 + size * .34}" text-anchor="middle" class="fr" font-size="${size}" fill="${GOLD}" stroke="${NAVY}" stroke-width="6" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
}
function ui(t, cam, P) {
  let o = ''; const boxes = [];
  const add = (id, r, on = 1) => { if (on) boxes.push({ id, r }); };
  const d = depthOf(P.y), under = t > LAND + 0.1;
  // depth counter pill (top right), animated number
  const cOn = under; const cShown = Math.round(d);
  if (cOn) { o += slide(LAND + .1, t, [0, -120], pill(900, 22, 340, 82, `${cShown} m`, 58)); add('counter', [900, 22, 340, 82]); }
  // depth scale (left): linear 0..200 m, marker follows the presenter
  if (cOn) { o += slide(LAND + .2, t, [-260, 0], M.depthScale2(20, 118, 500, { mode: 'zoom', max: 200, ticks: [0, 50, 100, 150, 200], d, pins: t > T.L5.s + 1 ? [{ d: 40, label: 'You', color: '#FFD34A' }] : [] })); add('scale', [20, 74, 220, 544]); }
  // zone chip
  const zOn = under && t < T.L3b.e + .4;
  if (zOn) { o += slide(LAND + .5, t, [0, -120], L.panel(300, 24, 250, 82, 'Zone', { tabw: 90 }) + L.small(318, 70, 'Sunlight Zone', 26) + L.small(318, 96, '0 – 200 m', 21), T.L3b.e); if (t < T.L3b.e + .75) add('zone', [300, 6, 250, 100]); }
  // size comparison card with counting number + staged reveal
  const cardT = T.L5.s + 1.5, cardOut = END0 - .1;
  if (t > cardT && t < cardOut + .4) {
    const n = Math.round(30 * eout(clamp((t - cardT - .3) / .9)));
    let c = L.panel(900, 128, 340, 196, 'Size Comparison', { tabw: 250 }) + `<text x="920" y="214" class="nu" font-size="26" fill="#fff">Blue whale</text>` + L.bigNum(920, 268, `≈ ${n} m`, 60);
    if (t > BRACE) { const k = back(clamp((t - BRACE) / .5)); c += `<g transform="translate(920,${f1(304 - (1 - k) * 10)})" opacity="${f1(k * 100) / 100}"><text x="0" y="14" class="nu" font-size="26" fill="#fff">=</text><text x="30" y="16" class="fr" font-size="40" fill="${GOLD}" stroke="${NAVY}" stroke-width="4" paint-order="stroke">2.5</text><text x="100" y="14" class="nu" font-size="26" fill="#fff">school buses</text></g>`; }
    o += slide(cardT, t, [420, 0], c, cardOut); add('card', [892, 106, 356, 226]);
  }
  // teaser chip at the end
  const tT = END0 + .9;
  if (t > tT) { o += slide(tT, t, [0, 140], L.panel(870, 398, 370, 150, 'Up Next', { tabw: 140 }) + L.small(890, 452, 'The Twilight Zone', 30) + L.small(890, 486, '200 – 1,000 m down', 24) + `<path d="M1168,468 l22,16 l-22,16" stroke="${GOLD}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`); add('next', [862, 376, 386, 180]); }
  // caption: current line, 2 lines max, key words highlighted
  const cur = TL.lines.find((l) => !l.pause && t >= l.start - .02 && t <= l.end + .25);
  if (cur) {
    const words = cur.text.split(' '); const lines = []; let line = '';
    const nl = Math.ceil(cur.text.length / 40), tgt = Math.ceil(cur.text.length / nl); words.forEach((w) => { if ((line + ' ' + w).trim().length > tgt && lines.length < nl - 1) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) lines.push(line);
    const hi = /^(thirty|metres\.?|school|buses|blue|whale\.?|two|half|twilight|zone\.?|deep|ocean|tiny!?)$/i; const h = 16 + lines.length * 40;
    o += `<rect x="${W / 2 - 400}" y="${H - 20 - h}" width="800" height="${h}" rx="20" fill="#0B1030" fill-opacity=".66"/>`;
    lines.forEach((ln, i) => { o += `<text x="${W / 2}" y="${H - 20 - h + 40 + i * 40}" text-anchor="middle" class="nu" font-size="32" fill="#fff">${ln.split(' ').map((w) => (hi.test(w) ? `<tspan fill="${GOLD}">${w.replace(/&/g, '&amp;')}</tspan>` : w.replace(/&/g, '&amp;'))).join(' ')}</text>`; });
    add('caption', [W / 2 - 400, H - 20 - h, 800, h]);
  }
  return { svg: o, boxes };
}

// ---------- world rendering
function world(t, cam, P) {
  const surfaceVisible = true; let o = '';
  const under = cam.y + (H / 2) / cam.z;
  // sky + sun + clouds (far, slow parallax)
  o += R.layer(cam, .08, `<rect x="-6000" y="-3000" width="12000" height="9000" fill="url(#sky)"/><circle cx="-200" cy="-520" r="260" fill="url(#sunG)"/><circle cx="-200" cy="-520" r="62" fill="#FFE45C"/>${[[-900, -520, 1.4], [500, -640, 1], [1500, -470, 1.2], [-1900, -600, 1.1]].map((c) => `<g transform="translate(${c[0]},${c[1]}) scale(${c[2]})" fill="#fff" opacity=".92"><ellipse rx="130" ry="44"/><ellipse cx="-70" cy="-26" rx="70" ry="42"/><ellipse cx="50" cy="-34" rx="80" ry="48"/></g>`).join('')}<path d="M-2600,-40 C-2200,-140 -1800,-100 -1500,-40Z" fill="#59B07F" opacity=".7"/>`);
  // sea body
  o += R.layer(cam, 1, `<rect x="-6000" y="0" width="12000" height="3200" fill="url(#sea)"/>`);
  // far layer: distant ridges + silhouettes + glow of something deep
  const glow = .5 + .5 * Math.sin(t * 2.2);
  o += R.layer(cam, 1, `<g clip-path="url(#uw)"><g transform="translate(${f1(cam.x * .72)},${f1(cam.y * .72)})">${R.ridge(-3400, 4200, 1180, 260, 21, 'url(#rockB)', .55, 160)}${R.silhouetteFish(900, 700, 1.6, false, '#17338F', .38)}${R.silhouetteFish(2200, 880, 1.2, true, '#17338F', .34)}</g></g>`);
  // light rays (soft, fade with depth)
  o += R.layer(cam, 1, `<g clip-path="url(#uw)"><g transform="translate(${f1(cam.x * .45)},${f1(cam.y * .45)})" opacity="${f1(clamp(1 - cam.y / 1700))}">${R.rays(t, cam.x * .55 - 1700, cam.x * .55 + 1700)}</g></g>`);
  // mid layer: reef mounds, rocks
  o += R.layer(cam, 1, `<g clip-path="url(#uw)"><g transform="translate(${f1(cam.x * .38)},${f1(cam.y * .38)})">${R.ridge(-1800, 4200, 1280, 200, 33, 'url(#rockA)', .9, 130)}${R.reef(-800, 3900, 1290, 41, 1.4, t, .45)}</g></g>`);
  // main layer: waves, beach, seabed, reef, fish, creatures, presenter
  let main = R.waves(t, -400, 5200, 0);
  const pts = Array.from({ length: 80 }, (_, i) => -300 + i * 70);
  main += `<path d="M-2600,-50 L-300,-50 ${pts.map((x) => `L${x},${f1(seabed(x))}`).join(' ')} L5000,${f1(seabed(5000))} L5000,3200 L-2600,3200Z" fill="url(#bed)"/>`;
  main += `<path d="M-2600,-50 L-300,-50 L100,150 L700,3200 L-2600,3200Z" fill="url(#sand)"/>`;
  main += `<path d="M-2600,-50 L-300,-50 ${pts.map((x) => `L${x},${f1(seabed(x))}`).join(' ')} ${pts.slice().reverse().map((x) => `L${x},${f1(seabed(x) + 55 + 12 * Math.sin(x * .04))}`).join(' ')} L-300,${f1(seabed(-300) + 55)} L-2600,5Z" fill="url(#sand)"/>`;
  main += R.palm(-640, -50, 1.1) + R.palm(-1180, -50, .9);
  // beach props
  main += R.starfish(-120, seabed(-120) - 4, .8, 12);
  main += L.duck({ x: 430, y: -6 + 3 * Math.sin(t * 2), s: .8 });
  // reef on the slope + wall
  for (let x = 40; x < 4200; x += 1) { /* placeholder to keep loop cheap */ break; }
  const reefPts = [[330, 1.0], [420, 1.3], [640, 1.1], [820, 1.2], [980, 1.3], [1180, 1.5], [1420, 1.6], [1700, 1.8], [2000, 1.9], [2400, 2.0], [2900, 2.0], [3400, 2.0]];
  reefPts.filter(([x]) => x >= 330).forEach(([x, s], i) => { main += R.reef(Math.max(x - 300, 220), x + 300, seabed(x) + 20, 100 + i, s * .85, t) + R.reef(Math.max(x - 200, 220), x + 200, seabed(x) + 40, 300 + i, s * .55, t); });
  // schools of fish
  main += R.school({ x: 1000 + 40 * Math.sin(t * .3), y: 360, n: 14, t, s: 1.4, seed: 4 }) + R.school({ x: 520, y: 220, n: 9, t, s: 1.2, seed: 8, c1: '#8BE3FF', c2: '#2BA8E0' }) + R.school({ x: 2500 + 60 * Math.sin(t * .2), y: 700, n: 16, t, s: 1.6, seed: 12, dir: -1 });
  // sea turtle (swims through the reef shot) and clownfish near anemone coral
  const tx = 700 + (t - LAND) * 70; main += R.turtleRich({ x: tx, y: 420 + 18 * Math.sin(t * .8), s: 1.35, t });
  main += R.clownRich({ x: 300 + 20 * Math.sin(t * 1.1), y: seabed(300) - 90 + 8 * Math.sin(t * 1.7), s: 1.1, t }) + R.clownRich({ x: 372 + 14 * Math.sin(t * 1.3 + 1), y: seabed(300) - 60, s: .75, t, ph: 2, flip: true });
  // blue whale: silhouette -> colour reveal, tail/flipper animate
  const wx = whaleX(t) - (t > END0 ? 420 * (t - END0) * (t - END0) : 0); const wk = clamp((t - REVEAL + .4) / .9);
  if (wx < 5400) main += `<g style="filter:brightness(${f1(.18 + .82 * eio(wk)) })  saturate(${f1(.35 + .65 * eio(wk))})">${R.whaleRich({ x: wx, y: whaleY, s: 6.58, t, flip: true })}</g>`;
  // buses (scale: 12 m = 1068 px), pop in one by one along the whale
  const nose = wx - 208 * 6.58, busY = 905;
  [[BUS0, 0, 1], [BUS1, 1068, 1], [BUS2, 2136, .5]].forEach(([tb, off, part]) => {
    if (t < tb || t > END0 + .6) return; const k = back(clamp((t - tb) / .45)) * (1 - eio(clamp((t - END0 + .1) / .6))), bx = nose + off;
    main += `<g transform="translate(${f1(bx + 534 * part)},${busY + 410}) scale(${f1(k * 100) / 100}) translate(${f1(-bx - 534 * part)},${-(busY + 410)})">${part < 1 ? `<clipPath id="half"><rect x="${f1(bx)}" y="${busY - 20}" width="${f1(1068 * part)}" height="480"/></clipPath><g clip-path="url(#half)">${R.busRich(bx, busY, 1068)}</g>` : R.busRich(bx, busY, 1068)}</g>`;
  });
  if (t > BRACE && t < END0 + .5) { const k = clamp((t - BRACE) / .5) * (1 - eio(clamp((t - END0) / .5))); main += `<g opacity="${f1(k * 100) / 100}"><path d="M${f1(nose)},${busY - 40} V${busY - 70} H${f1(nose + 2670)} V${busY - 40}" stroke="${GOLD}" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
  if (t > END0 + .8) { const gk = clamp((t - END0 - .8) / 2); main += `<g opacity="${f1(gk * 100) / 100}">${R.silhouetteFish(2050, 1430, 3.4, false, '#0A0838', .95)}<circle cx="1760" cy="1290" r="${f1(120 + 30 * glow)}" fill="url(#snow)" opacity=".8"/><circle cx="1760" cy="1290" r="11" fill="#CFFFFF"/><path d="M1760,1290 q-10,50 40,110" stroke="#0A0838" stroke-width="6" fill="none"/></g>`; }
  // presenter (world px) with the size marker
  main += L.stickman({ x: P.x, y: P.y, H: PH, pose: P.pose, face: P.face, acc: 'goggles', fins: P.phase === 'swim' || P.phase === 'float' || P.phase === 'jump', flip: P.flip, glow: depthOf(P.y) > 15, id: 'pr' });
  main += R.splash(-20, 0, t - LAND, 1.4);
  o += R.layer(cam, 1, main);
  // foreground layer: big kelp / coral at the screen edges (parallax 1.35) + bubbles + particles
  if (t > LAND + .3) { const k = 1 / cam.z, p = 1.4, lx = cam.x * p - (W / 2 - 40) * k, rx = cam.x * p + (W / 2 - 40) * k, by = cam.y * p + (H / 2 + 30) * k; o += R.layer(cam, p, `${R.fgCoral(lx, by, k * .55, -1, t)}${R.fgCoral(rx, by, k * .5, 1, t)}`); }
  o += R.layer(cam, 1, `<g>${R.bubbles(cam, t, 40, 2, -200, 2400)}</g>`);
  o += R.layer(cam, 1.1, R.snow(cam, t, 36, 9, clamp(.25 + cam.y / 1800)));
  // bubble trail behind the swimmer
  if (P.phase === 'swim' || P.phase === 'float' || t > LAND) { let b = ''; for (let i = 0; i < 9; i++) { const k = ((t * 1.6 + i / 9) % 1); b += `<circle cx="${f1(P.x - 70 * k + 12 * Math.sin(i + t * 3))}" cy="${f1(P.y - 20 - 120 * k)}" r="${f1(3 + 5 * (1 - k))}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity="${f1(.8 * (1 - k))}" stroke-width="1.6"/>`; } if (t > LAND + .2) o += R.layer(cam, 1, b); }
  // depth darkening overlay
  const dark = clamp((t - END0) / 4) * .35; if (dark > .01) o += `<rect width="${W}" height="${H}" fill="#0B0A47" opacity="${f1(dark * 100) / 100}"/>`;
  return o;
}

function frame(t) {
  const cam = camAt(t), P = presenterState(t); const u = ui(t, cam, P);
  // splash/jump cues
  const [sx, sy] = toScreen(cam, P.x, P.y + PH * .6); const half = PH * 1.6 * cam.z;
  const pr = [sx - half, sy - half * 1.1, half * 2, half * 2.2];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${R.DEFS}${world(t, cam, P)}${u.svg}</svg>`;
  return { svg, boxes: u.boxes, pr };
}
// cues for audio
const hit = (t, type, extra = {}) => CUES.push({ t: +t.toFixed(3), type, ...extra });
for (let s = .2; s < JUMP0; s += 0.33) hit(s, 'step');
hit(JUMP0, 'crouch'); hit(JUMP1, 'jump'); hit(LAND, 'splash'); hit(WHALE_IN + .2, 'whoosh'); hit(ZOOM0, 'whoosh'); hit(REVEAL, 'reveal');
hit(T.L5.s + 1.5, 'card'); hit(BUS0, 'pop'); hit(BUS1, 'pop'); hit(BUS2, 'pop'); hit(BRACE, 'ding'); hit(T.L6.s + .9, 'card'); hit(T.L6.s, 'whoosh');
hit(LAND + .1, 'card'); hit(LAND + .2, 'bubbles'); hit(T.L3b.s + .2, 'pop');

function check(boxes, pr) {
  const bad = []; const hitB = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (hitB(boxes[i].r, boxes[j].r)) bad.push(boxes[i].id + ' x ' + boxes[j].id);
  boxes.forEach((b) => { if (hitB(b.r, pr)) bad.push('presenter x ' + b.id); }); return bad;
}
const viol = {}; for (let i = 0; i < TOTAL * FPS; i++) { const t = i / FPS, fr = frame(t); check(fr.boxes, fr.pr).forEach((k) => (viol[k] = viol[k] || []).push(+t.toFixed(2))); }
Object.keys(viol).forEach((k) => console.log('OVERLAP', k, viol[k][0], '->', viol[viol.length], viol[k].length, 'frames'));
console.log(Object.keys(viol).length ? Object.keys(viol).length + ' overlapping pair(s)' : 'No overlaps in any frame');
fs.writeFileSync(path.join(out, 'overlap-report.json'), JSON.stringify(viol, null, 1)); fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify(CUES));
if (listArg === 'check') process.exit(0);
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  fs.writeFileSync(path.join(out, 'host.html'), `<html><body style="margin:0;background:#000"><style>${L.FONT_CSS('file://' + __dirname)}</style><div id="c"></div></body></html>`);
  await p.goto('file://' + path.join(out, 'host.html')); await p.evaluate(() => document.fonts.load('700 20px Fredoka').then(() => document.fonts.load('700 20px Nunito'))); await p.waitForTimeout(300);
  const only = listArg === 'all' ? null : listArg.split(',').map(Number); const N = Math.ceil(TOTAL * FPS), t0 = Date.now();
  for (let i = 0; i < N; i++) { if (only && !only.includes(i)) continue; const fr = frame(i / FPS); await p.evaluate((s) => { document.getElementById('c').innerHTML = s; }, fr.svg); await p.screenshot({ path: path.join(out, 'frames', String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 }); if (i % 60 === 0) console.log('frame', i, '/', N, Math.round((Date.now() - t0) / 1000) + 's'); }
  await b.close();
})();

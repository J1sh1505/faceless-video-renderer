// Ocean Depth Part 4 (The Abyss) from approved illustrated plates: persistent <image> layers + code-drawn presenter, UI and effects.
// Usage: node part4_plates.js <timeline.json> <assetsDir> <outDir> [check | all | a-b | i,j,k]
const fs = require('fs'), path = require('path');
const L = require('./lib.js'), R = require('./lib3.js'), U = require('./lib4.js');
const [tlPath, assetsArg, outArg, listArg = 'all'] = process.argv.slice(2);
const A = path.resolve(assetsArg), out = path.resolve(outArg); fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
const TL = JSON.parse(fs.readFileSync(tlPath, 'utf8')); const FPS = TL.fps, W = 1280, H = 720, TOTAL = TL.total;
const T = {}; TL.lines.forEach((l) => { T[l.id] = { s: l.start, e: l.end, text: l.text }; });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const eio = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2), eout = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const f1 = (n) => +n.toFixed(1), seg = (t, a, b) => clamp((t - a) / (b - a));
const kf = (t, pts, ease = eio) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], ease((t - pts[i - 1][0]) / Math.max(1e-6, pts[i][0] - pts[i - 1][0]))); return pts[pts.length - 1][1]; };
const NAVY = U.NAVY, GOLD = U.GOLD, fmt = (n) => Math.round(n).toLocaleString('en-US');

// ---------- image layers
const SZ = {}; const size = (n) => (SZ[n] = SZ[n] || (() => { const b = fs.readFileSync(path.join(A, n + '.png')); return [b.readUInt32BE(16), b.readUInt32BE(20)]; })());
const I = (n, cx, cy, w, o = {}) => { const [nw, nh] = size(n); return { k: 'img', n, cx, cy, w, h: o.h != null ? o.h : w * nh / nw, rot: o.rot || 0, op: o.op == null ? 1 : o.op, fx: !!o.fx, px: o.px == null ? .5 : o.px, py: o.py == null ? .5 : o.py, flt: o.flt || '' }; };
const S = (s) => ({ k: 'svg', s });
const NAMES = fs.readdirSync(A).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4));


// ---------- timeline of scenes
const Z = { arrive: [0, T.B.s], floor: [T.B.s, T.C.s], life: [T.C.s, T.F.s], fall: [T.F.s, T.H.s], press: [T.H.s, T.I.s], wreck: [T.I.s, T.J.s], trench: [T.J.s, T.K.s], end: [T.K.s, TOTAL] };
const sceneOf = (t) => Object.keys(Z).find((k) => t >= Z[k][0] && t < Z[k][1]) || 'end';
const CUES = []; const hit = (t, type, e = {}) => CUES.push({ t: +t.toFixed(3), type, ...e });
// ---------- presenter helpers
const PHs = (x, y, Hh, pose, face, o = {}) => L.stickman({ x, y, H: Hh, pose, face, acc: o.acc === undefined ? 'goggles' : o.acc, fins: !!o.fins, flip: o.flip !== false, glow: false, id: o.id || 'pr' });
function faceAt(t, base = 'neutral') {
  const env = TL.env[Math.min(TL.env.length - 1, Math.round(t * FPS))] || 0; let f = base;
  if (env > .22 && /^(neutral|proud|laugh)$/.test(f)) f = 'talk'; if ((t * 1000 % 3300) < 130 && f !== 'surprised') f = 'blink'; return f;
}
const runPose = (t, t0) => { const s = Math.sin((t - t0) * 9.5), a = 1; return { la: [-(40 + 50 * s) - 15, -(70 + 50 * s) - 30], ra: [(40 - 50 * s) + 15, (70 - 50 * s) + 30], ll: [-(35 * s), -(35 * s + 25 * Math.max(0, s))], rl: [(35 * s), (35 * s - 25 * Math.max(0, -s))], lean: -10 }; };
const swimPose = (t, heading) => { const ph = t * 5.2; return { la: [-168 + 6 * Math.sin(ph), -176], ra: [40 + 10 * Math.sin(ph + 1), 10], ll: [-15 + 20 * Math.sin(ph), -25 + 28 * Math.sin(ph + .6)], rl: [10 - 20 * Math.sin(ph), 30 - 28 * Math.sin(ph + .6)], body: -(90 + heading) }; };
const floatPose = (t, mode) => (mode === 'wow' ? { la: [-100 - 12 * Math.sin(t * 3), -128], ra: [100 + 12 * Math.sin(t * 3 + 1), 128], ll: [-12 + 8 * Math.sin(t * 2), -22], rl: [12 - 8 * Math.sin(t * 2), 22], body: -170 + 8 * Math.sin(t * 1.3) } : { la: [-60, -150 + 20 * Math.sin(t * 6)], ra: [60, 150 - 20 * Math.sin(t * 6)], ll: [-14, -28], rl: [14, 28], body: -168 });
const wrapWorld = (cam, p, svg) => `<g transform="translate(${f1(W / 2)},${f1(H / 2)}) scale(${cam.z}) translate(${f1(-cam.x * p)},${f1(-cam.y * p)})">${svg}</g>`;

// ---------- UI helpers
const slide = (t0, t, dir, svg, tOut) => { const k = tOut != null && t > tOut ? 1 - eio(clamp((t - tOut) / .35)) : eio(clamp((t - t0) / .45)); const dx = dir[0] * (1 - k), dy = dir[1] * (1 - k); return k <= .001 ? '' : `<g transform="translate(${f1(dx)},${f1(dy)})" opacity="${f1(k * 100) / 100}">${svg}</g>`; };
const KEYW = new Set('abyss black freezing four hundred dumbo octopus tripod fish sea pigs grenadier whale skeleton bone-eating worms decades six thousand pressure seven deepest shipwreck explored hadal mariana trench earth'.split(" "));
function caption(t) {
  const cur = TL.lines.find((l) => !l.pause && t >= l.start - .02 && t <= l.end + .25); if (!cur) return { svg: '', box: null };
  const words = cur.text.split(' '); const lines = []; let line = ''; const nl = Math.ceil(cur.text.length / 40), tgt = Math.ceil(cur.text.length / nl);
  words.forEach((w) => { if ((line + ' ' + w).trim().length > tgt && lines.length < nl - 1) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) lines.push(line);
  const h = 16 + lines.length * 40; let o = `<rect x="${W / 2 - 370}" y="${H - 20 - h}" width="740" height="${h}" rx="20" fill="#0B1030" fill-opacity=".68"/>`;
  lines.forEach((ln, i) => { o += `<text x="${W / 2}" y="${H - 20 - h + 40 + i * 40}" text-anchor="middle" class="nu" font-size="32" fill="#fff">${ln.split(' ').map((w) => { const e = w.replace(/&/g, '&amp;'); return KEYW.has(w.toLowerCase().replace(/[^a-z0-9-]/g, '')) ? `<tspan fill="${GOLD}">${e}</tspan>` : e; }).join(' ')}</text>`; });
  return { svg: o, box: ['caption', [W / 2 - 370, H - 20 - h, 740, h]] };
}
const counterUI = (t0, t, txt, tOut) => slide(t0, t, [0, -120], U.counter(900, 22, 340, 84, txt), tOut);
const scaleUI = (t0, t, d, max, ticks, tOut) => slide(t0, t, [-300, 0], U.scale(18, 128, 480, max, d, ticks), tOut);
const tabPill = (x, y, w, txt) => `<rect x="${x}" y="${y}" width="${w}" height="46" rx="23" fill="url(#uTab)" stroke="${NAVY}" stroke-width="4.5"/><rect x="${x + 7}" y="${y + 5}" width="${w - 14}" height="16" rx="8" fill="#fff" opacity=".28"/><text x="${x + w / 2}" y="${y + 33}" text-anchor="middle" class="fr" font-size="25" fill="#fff" stroke="${NAVY}" stroke-width="3" paint-order="stroke">${txt}</text>`;
const glowC = (x, y, r, col, op = .6) => `<defs><radialGradient id="g${col.slice(1)}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#g${col.slice(1)})"/>`;
function motes(t, camX, n, seed) {
  const st = []; for (let i = 0; i < n; i++) { const r = ((i * 7 + seed) % 4), c = ((i * 3 + seed) % 5), w = 14 + ((i * 11 + seed) % 5) * 7; const x = ((i * 173 + seed * 59 - t * (8 + i % 5 * 3) - camX * .3) % 1400 + 1400) % 1400 - 60, y = ((i * 97 + seed * 31 - t * (10 + i % 4 * 4)) % 760 + 760) % 760 - 20; st.push(I(`gp_r${r}_c${c}`, x, y, w, { op: .5 + .4 * Math.sin(t * 2 + i) * Math.sin(t * 2 + i) })); }
  return st;
}

// ===================================================================== frame
function snow(t, camX, n) {
  const st = []; for (let i = 0; i < n; i++) { const r = (i * 3) % 4, c = (i * 7) % 3, w = 10 + ((i * 5) % 6) * 4; const x = ((i * 181 + 40 - t * (3 + i % 3 * 2) - camX * .35) % 1400 + 1400) % 1400 - 60, y = ((i * 131 + t * (14 + i % 4 * 6)) % 800 + 800) % 800 - 40; st.push(I(`ms_r${r}_c${c}`, x, y, w, { op: .4 + .35 * Math.abs(Math.sin(t * .8 + i)) })); }
  return st;
}
const pillBig = (x, y, w, txt, fs = 34) => `<rect x="${x}" y="${y}" width="${w}" height="62" rx="31" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="${x + w / 2}" y="${y + 44}" text-anchor="middle" class="fr" font-size="${fs}" fill="${GOLD}" stroke="${NAVY}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
const SUBW = 380, SUBS = SUBW / 1179;
const depAt = (t) => kf(t, [[0, 4000], [T.B.s, 4150], [T.C.s, 4600], [T.F.s, 5200], [T.H.s - .5, 5400], [T.H.s, 5450], [T.I.s - .3, 6000], [T.I.s + 3.5, 6900], [T.K.s - .5, 6900], [T.K.s + 1, 7000], [TOTAL, 7000]]);
const vAt = (t) => (depAt(t + .15) - depAt(t - .15)) / .3;
const ROT = (dx, dy, a) => { const r = a * Math.PI / 180; return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; };
function frame(t) {
  const sc = sceneOf(t); const st = []; let ui = ''; const boxes = []; const pres = []; const late = [];
  const addUI = (id, r, svg) => { if (svg) { ui += svg; boxes.push([id, r]); } };
  const cap = caption(t); if (cap.box) { ui += cap.svg; boxes.push(cap.box); }
  const camX = t * 22; const d = depAt(t), v = vAt(t); const drive = eio(clamp(v / 55));
  const pitch = 15 * drive + 1.2 * Math.sin(t * .8);
  // backgrounds: seabed rises into view as we descend
  const kRidge = 1 - eio(seg(t, 0, 3)), kTr = eio(seg(t, T.J.s, T.J.s + 2.2));
  const rise = 240 * (1 - eio(seg(t, 0, T.C.s))), riseBg = Math.min(rise, 125); const bgy = 380 + riseBg - 40 * (1 - kTr);
  st.push(I('deep_floor_ridge', 640 - camX * .04, 360 + riseBg, 1500, { op: 1 }));
  st.push(I('abyss_deep', 640 - camX * .04, bgy, 1500, { op: eio(seg(t, 0, 3)) * (1 - kTr) }));
  if (kTr > .01) st.push(I('trench_edge', 640 - camX * .04, 360, 1500, { op: kTr }));
  const mk = 1 - kTr;
  if (mk > .01) { const off = (((camX * .5) % 1500) + 1500) % 1500; for (let i = -1; i < 3; i++) st.push(I('abyss_mid', i * 1500 + 750 - off, 700 + rise * 1.1, 1500, { op: mk * eio(seg(t, 0, 3)) })); }
  // marine snow drifts up as the sub descends
  for (let i = 0; i < 24; i++) { const r = (i * 3) % 4, c = (i * 7) % 3, w = 10 + ((i * 5) % 6) * 4; const x = ((i * 181 + 40 - t * (3 + i % 3 * 2) - camX * .35) % 1400 + 1400) % 1400 - 60, y = (((i * 131 + t * (8 + i % 4 * 3) - (d - 4000) * (.5 + (i % 3) * .25)) % 800) + 800) % 800 - 40; st.push(I(`ms_r${r}_c${c}`, x, y, w, { op: .4 + .35 * Math.abs(Math.sin(t * .8 + i)) })); }
  if (['floor', 'life', 'fall', 'press'].includes(sc)) for (let i = 0; i < 7; i++) { const x = ((i * 233 + 90 - camX * .8) % 1500 + 1500) % 1500 - 100; st.push(I(`nod_r${1 + i % 3}_c${(i * 2) % 5}`, x, 706 + rise * 1.1 - (i % 3) * 4, 34 + (i % 3) * 12, { px: .5, py: 1, op: mk * .95 })); }
  // sub
  const sx = 500, sy = 355 + 9 * Math.sin(t * 1.2);
  const [ox, oy] = ROT(250.5 * SUBS, 96 * SUBS, pitch); const domeX = sx + ox, domeY = sy + oy, domeR = 215 * SUBS;
  const [bx, by] = ROT(470.5 * SUBS + 8, 226 * SUBS, pitch);
  let face = faceAt(t, 'neutral'); const inPose = { la: [-30, -50 + 10 * Math.sin(t * 2)], ra: [30, 50 - 10 * Math.sin(t * 2.3)], ll: [-8, -12], rl: [8, 12], lean: 0 };
  const FLOOR = 700;
  if (sc === 'arrive') { face = faceAt(t, 'surprised'); ui += slide(.2, t, [0, -140], tabPill(W / 2 - 235, 112, 470, 'Part 4: The Abyss'), T.B.s - .1); boxes.push(['title', [W / 2 - 235, 112, 470, 46]]); }
  if (sc === 'floor') { st.push(I('abyss_fish_school', lerp(250, 1500, seg(t, T.B.s, T.C.s + 1)), 250 + 10 * Math.sin(t * 1.3), 430, { op: .75 })); face = faceAt(t, 'neutral'); ui += slide(T.B.s + .3, t, [0, -140], tabPill(W / 2 - 200, 112, 400, 'Near-freezing, no light'), T.C.s - .1); boxes.push(['tab', [W / 2 - 200, 112, 400, 46]]); }
  if (sc === 'life') {
    const k1 = seg(t, T.C.s, T.D.s + .3); if (k1 > 0 && k1 < 1) { const fl = 1 + .06 * Math.sin(t * 9); st.push(I('dumbo_octopus', lerp(1500, 960, eio(seg(t, T.C.s, T.C.s + 1.8))) + lerp(0, 600, eio(seg(t, T.D.s - .4, T.D.s + .3))), 330 + 22 * Math.sin(t * 1.7) - 14 * Math.sin(t * 9) * .3, 330 * fl, { rot: 3 * Math.sin(t * 1.5), h: 292 / fl })); }
    const k2 = seg(t, T.D.s - .2, T.E.s + .2); if (k2 > 0 && k2 < 1) st.push(I('tripod_fish', lerp(1500, 960, eio(seg(t, T.D.s - .2, T.D.s + 1.4))) + lerp(0, 520, eio(seg(t, T.E.s - .6, T.E.s + .2))), FLOOR - 20 + 3 * Math.sin(t * 1.5), 480, { px: .5, py: 1, rot: 1.2 * Math.sin(t * 1.3) }));
    const k3 = seg(t, T.E.s, T.F.s + .3); if (k3 > 0) { const sxp = lerp(1450, 900, eio(seg(t, T.E.s, T.E.s + 2.4))) - 120 * seg(t, T.E.s + 2.4, T.F.s); st.push(I('sea_pig', sxp, FLOOR - 12 + 3 * Math.abs(Math.sin(t * 3)), 400, { px: .5, py: 1, rot: .8 * Math.sin(t * 3) })); const gx = lerp(-400, 1500, eio(seg(t, T.E.s + 2.6, T.F.s + .3))); if (gx > -400) st.push(I('rattail_grenadier', gx, 330 + 12 * Math.sin(t * 1.6), 440, { rot: 2 * Math.sin(t * 1.4) })); }
    const nm = t < T.D.s ? 'Dumbo octopus' : t < T.E.s ? 'Tripod fish' : t < T.E.s + 2.6 ? 'Sea pig' : 'Grenadier', ww = nm === 'Dumbo octopus' ? 290 : nm === 'Tripod fish' ? 250 : 220, t0 = t < T.D.s ? T.C.s + .3 : t < T.E.s ? T.D.s + .1 : t < T.E.s + 2.6 ? T.E.s + .2 : T.E.s + 2.7, t1 = t < T.D.s ? T.D.s - .1 : t < T.E.s ? T.E.s - .1 : t < T.E.s + 2.6 ? T.E.s + 2.5 : T.F.s - .1;
    ui += slide(t0, t, [0, -140], tabPill(W / 2 - ww / 2, 112, ww, nm), t1); boxes.push(['tab', [W / 2 - ww / 2, 112, ww, 46]]);
    face = faceAt(t, 'surprised');
  }
  if (sc === 'fall') {
    const k = back(seg(t, T.F.s, T.F.s + 1.6)); const wx = lerp(1700, 930, eio(seg(t, T.F.s - .0, T.F.s + 1.8)));
    st.push(I('whale_fall_skeleton', wx, FLOOR + 14, 780, { px: .5, py: 1 }));
    if (t > T.G.s + .8) late.push(I('hagfish', lerp(1400, 380, eio(seg(t, T.G.s + .8, T.H.s - .2))), 592 + 5 * Math.sin(t * 4), 300, { px: .5, py: 1, rot: 2 * Math.sin(t * 4) }));
    if (t > T.G.s - .2) { const W0 = [[.22, .55, 0, 0], [.4, .42, 1, 1], [.55, .5, 0, 2], [.7, .6, 2, 3], [.82, .68, 1, 4], [.32, .62, 2, 1], [.6, .4, 3, 2]]; W0.forEach(([fx, fy, rr, cc], i) => { const g = back(seg(t, T.G.s + i * .35, T.G.s + .6 + i * .35)); if (g > .01) st.push(I(`bw_r${rr}_c${cc}`, wx - 390 + fx * 780, FLOOR + 14 - 228 * (1 - fy) - 60 * 0 - 120 + 150 * (fy - .4), (rr === 0 ? 70 : rr === 1 ? 52 : rr === 2 ? 40 : 30) * g, { px: .5, py: 1, rot: 6 * Math.sin(t * 2 + i) })); }); }
    ui += slide(T.F.s + .5, t, [0, -140], tabPill(W / 2 - 150, 112, 300, 'Whale fall'), T.H.s - .1); boxes.push(['tab', [W / 2 - 150, 112, 300, 46]]);
    if (t > T.G.s) addUI('panel', [930, 150, 310, 200], slide(T.G.s + .2, t, [380, 0], `${U.panel(940, 170, 290, 170, 'One whale fall')}${U.num(1085, 262, 'Decades', 50, 'middle')}${U.label(1085, 304, 'of food for a community', 21, '#fff', 'middle')}`));
    face = faceAt(t, 'surprised');
  }
  if (sc === 'press') {
    const ck = back(seg(t, T.H.s + 2.5, T.H.s + 3.5)); if (ck > .01) { late.push(S(glowC(1080, FLOOR - 70, 130, '#FFB347', .35 * Math.min(1, ck)))); late.push(I('treasure_chest', 1090, FLOOR + 8, 200 * ck, { px: .5, py: 1 })); ui += slide(T.H.s + 3.2, t, [0, 80], tabPill(1020, 500, 190, 'Treasure?!'), T.I.s - .1); boxes.push(['tab2', [1020, 500, 190, 46]]); }
    st.push(I('dumbo_octopus', 1000 + 50 * Math.sin(t * .6), 520 - (t - T.H.s) * 10, 190, { rot: 4 * Math.sin(t), op: .9 }));
    const atm = 1 + d / 10.1, ang = -120 + 240 * clamp(atm / 700), gx = 1060, gy = 345, gr = 105; let g = `${U.panel(850, 150, 380, 330, 'Pressure')}<circle cx="${gx}" cy="${gy}" r="${gr}" fill="#EAF8FF" stroke="${NAVY}" stroke-width="6"/>`;
    for (let i = 0; i <= 10; i++) { const a = (-120 + 24 * i) * Math.PI / 180; g += `<line x1="${f1(gx + Math.sin(a) * (gr - 8))}" y1="${f1(gy - Math.cos(a) * (gr - 8))}" x2="${f1(gx + Math.sin(a) * (gr - 24))}" y2="${f1(gy - Math.cos(a) * (gr - 24))}" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>`; }
    g += `<g transform="rotate(${f1(ang)} ${gx} ${gy})"><path d="M${gx - 6},${gy} L${gx},${gy - gr + 22} L${gx + 6},${gy}Z" fill="#E8332A" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/></g><circle cx="${gx}" cy="${gy}" r="11" fill="${NAVY}"/>${U.num(gx, gy + 60, '\u00D7' + fmt(atm), 46, 'middle')}${U.label(gx, 462, 'times the surface pressure', 18, '#BFEFFF', 'middle')}`;
    addUI('gauge', [840, 120, 400, 370], slide(T.H.s + .2, t, [400, 0], g)); face = faceAt(t, 'neutral');
  }
  if (sc === 'wreck') {
    const sr = back(seg(t, T.I.s + 2.0, T.I.s + 3.4)); late.push(I('deepest_wreck', 960, 664, 860 * sr, { px: .5, py: 1, flt: 'brightness(1.4) saturate(1.15)' })); face = faceAt(t, 'surprised');
    ui += slide(T.I.s + 2.2, t, [0, -140], pillBig(W / 2 - 250, 112, 500, 'Deepest shipwreck \u2248 6,900 m', 32), T.J.s - .1); boxes.push(['pill', [W / 2 - 250, 112, 500, 62]]);
    ui += slide(T.I2.s + .3, t, [0, -140], tabPill(W / 2 - 200, 182, 400, 'Explored in 2022'), T.J.s - .1); boxes.push(['tab2', [W / 2 - 200, 182, 400, 46]]);
  }
  if (sc === 'trench') { face = faceAt(t, 'surprised'); ui += slide(T.J.s + .5, t, [0, -140], tabPill(W / 2 - 200, 112, 400, 'Hadal zone below 6,000 m'), T.K.s - .1); boxes.push(['tab', [W / 2 - 200, 112, 400, 46]]); }
  if (sc === 'end') {
    const tT = T.K.s + .6; if (!process.env.MERGED && t > tT) addUI('next', [862, 370, 386, 200], slide(tT, t, [0, 140], U.panel(870, 390, 370, 170, 'Up Next', 150) + U.label(894, 450, 'The Mariana Trench', 29) + U.label(894, 486, '6,000 \u2013 11,000 m down', 23, '#BFEFFF') + U.label(894, 518, 'the deepest place on Earth', 23, '#BFEFFF') + `<path d="M1190,450 l22,17 l-22,17" stroke="${GOLD}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`));
    face = faceAt(t, 'laugh');
  }
  // sub, beam, presenter
  const bub = []; for (let i = 0; i < 7; i++) { const kk = ((t * .8 + i / 7) % 1); bub.push(`<circle cx="${f1(sx - 190 - 28 * kk)}" cy="${f1(sy + 28 - (30 + 90 * drive) * kk + 6 * Math.sin(t * 3 + i))}" r="${f1(2 + 4 * (1 - kk))}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity="${f1(.6 * (1 - kk))}" stroke-width="1.5"/>`); }
  st.push(S(bub.join('')));
  st.push(I('sub_lights', sx + bx, sy + by, 520, { px: 0, py: .5, op: .5, rot: 1.5 + pitch }));
  st.push(I('mini_sub', sx, sy, SUBW, { rot: pitch }));
  st.push(I('sub_lights', sx + bx, sy + by, 520, { px: 0, py: .5, op: .2, rot: 1.5 + pitch }));
  const pr = PHs(domeX, domeY + 4, 30, inPose, face, { fins: false });
  st.push(S(`<defs><clipPath id="dome"><circle cx="${f1(domeX)}" cy="${f1(domeY)}" r="${f1(domeR - 3)}"/></clipPath></defs><g transform="rotate(${f1(pitch)} ${f1(domeX)} ${f1(domeY)})"><g clip-path="url(#dome)">${pr}</g></g><path d="M${f1(domeX - domeR * .62)},${f1(domeY - domeR * .5)} q${f1(domeR * .22)},${f1(-domeR * .42)} ${f1(domeR * .68)},${f1(-domeR * .5)}" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round" transform="rotate(${f1(pitch)} ${f1(domeX)} ${f1(domeY)})"/>`));
  pres.push([domeX - domeR, domeY - domeR, domeR * 2, domeR * 2]);
  const fo = (1 - kTr) * eio(seg(t, 0, 3)) * (sc === 'wreck' ? .35 : 1); if (fo > .01) { st.push(I('abyss_fore_left', 215, 722 - 190 + rise * 1.3, 430, { op: fo, flt: 'brightness(.85)' })); st.push(I('abyss_fore_right', 1030, 722 - 150 + rise * 1.3, 520, { op: fo, flt: 'brightness(.85)' })); }
  st.push(...late);
  const dk = .12 + .15 * seg(d, 4000, 7000); st.push(S(`<rect width="${W}" height="${H}" fill="#03041F" opacity="${f1(dk * 100) / 100}"/>`));
  // persistent UI
  const hadal = t > T.I.s - .2; const pins = []; if (t > T.I.s + 3.5) pins.push({ d: 6900, label: 'Wreck', color: '#FFB36B' });
  addUI('counter', [900, 22, 340, 84], slide(-1, t, [0, -120], U.counter(900, 22, 340, 84, `${fmt(d)} m`)));
  addUI('scale', [14, 54, 250, 580], slide(-1, t, [-300, 0], U.scale(18, 128, 480, 7000, d, [0, 2000, 4000, 6000], pins)));
  addUI('zone', [330, 22, 290, 84], slide(.1, t, [0, -120], hadal ? U.zoneChip(330, 22, 290, 84, 'Hadal Zone', '6,000 \u2013 11,000 m') : U.zoneChip(330, 22, 290, 84, 'Abyssal Zone', '4,000 \u2013 6,000 m')));
  return { st, ui, boxes, pres };
}
// ---------- audio cues
const C = (t, ty) => hit(t, ty);
C(.45, 'whoosh'); C(.9, 'card'); C(T.B.s + .3, 'card'); C(T.C.s + .3, 'reveal'); C(T.D.s + .1, 'whoosh'); C(T.E.s + .2, 'whoosh'); C(T.E.s + 2.7, 'whoosh'); C(T.F.s + .3, 'reveal'); C(T.F.s + .6, 'card'); C(T.G.s + .2, 'card'); C(T.H.s + .2, 'card'); C(T.I.s - .3, 'ding'); C(T.I.s + 2.2, 'reveal'); C(T.I.s + 2.3, 'card'); C(T.I2.s + .3, 'pop'); C(T.J.s + .5, 'whoosh'); C(T.K.s, 'reveal'); C(T.K.s + .6, 'card');
CUES.sort((a, b) => a.t - b.t);
// ---------- overlap check
const hitB = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
function check(fr) { const bad = []; for (let i = 0; i < fr.boxes.length; i++) for (let j = i + 1; j < fr.boxes.length; j++) if (hitB(fr.boxes[i][1], fr.boxes[j][1])) bad.push(fr.boxes[i][0] + ' x ' + fr.boxes[j][0]); fr.pres.forEach((p) => fr.boxes.forEach((b) => { if (hitB(p, b[1])) bad.push('presenter x ' + b[0]); })); return bad; }
const N = Math.ceil(TOTAL * FPS);
let only = null; if (listArg !== 'all' && listArg !== 'check') only = listArg.includes('-') ? (() => { const [x, y] = listArg.split('-').map(Number); return Array.from({ length: y - x + 1 }, (_, i) => x + i); })() : listArg.split(',').map(Number);
if (listArg === 'check' || listArg === 'all') {
  const viol = {}; for (let i = 0; i < N; i++) { const t = i / FPS, fr = frame(t); check(fr).forEach((k) => (viol[k] = viol[k] || []).push(+t.toFixed(2))); }
  Object.keys(viol).forEach((k) => console.log('OVERLAP', k, viol[k][0], '->', viol[k][viol[k].length - 1], viol[k].length, 'frames'));
  console.log(Object.keys(viol).length ? Object.keys(viol).length + ' overlapping pair(s)' : 'No overlaps in any frame'); fs.writeFileSync(path.join(out, 'overlap-report.json'), JSON.stringify(viol, null, 1));
}
fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify(CUES)); fs.writeFileSync(path.join(out, 'scenes.json'), JSON.stringify(Z));
if (listArg === 'check') process.exit(0);
if (process.env.VERT) { require('./vert.js').run({ frame, N, only, out, A, NAMES, L, R, U, TL, FPS, KEYW }).then(() => process.exit(0)); return; }
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  const imgsHtml = NAMES.map((n) => `<image id="im_${n}" href="file://${A}/${n}.png" preserveAspectRatio="none"/>`).join('');
  fs.writeFileSync(path.join(out, 'host.html'), `<html><body style="margin:0;background:#000"><style>${L.FONT_CSS('file://' + __dirname)}</style><svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs id="d">${R.DEFS}${U.GRADS}</defs><g id="store" style="display:none">${imgsHtml}</g><g id="root"></g><g id="ui"></g></svg></body></html>`);
  await p.goto('file://' + path.join(out, 'host.html')); await p.evaluate(() => document.fonts.load('700 20px Fredoka').then(() => document.fonts.load('700 20px Nunito')));
  await p.evaluate(async () => { const ims = [...document.querySelectorAll('#store image')]; await Promise.all(ims.map((e) => new Promise((res) => { const i = new Image(); i.onload = res; i.onerror = res; i.src = e.getAttribute('href'); }))); }); await p.waitForTimeout(500);
  const NS = 'http://www.w3.org/2000/svg';
  await p.exposeFunction('noop', () => {});
  const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    if (only && !only.includes(i)) continue; const fr = frame(i / FPS);
    await p.evaluate(async ({ st, ui }) => {
      const root = document.getElementById('root'); root.replaceChildren(); const NS = 'http://www.w3.org/2000/svg';
      for (const it of st) {
        if (it.k === 'img') { const el = document.getElementById('im_' + it.n).cloneNode(true); el.removeAttribute('id'); el.setAttribute('width', it.w); el.setAttribute('height', it.h); el.setAttribute('transform', `translate(${it.cx},${it.cy}) rotate(${it.rot}) scale(${it.fx ? -1 : 1},1) translate(${-it.px * it.w},${-it.py * it.h})`); if (it.op !== 1) el.setAttribute('opacity', it.op); if (it.flt) el.style.filter = it.flt; root.appendChild(el); }
        else { const g = document.createElementNS(NS, 'g'); g.innerHTML = it.s; root.appendChild(g); }
      }
      document.getElementById('ui').innerHTML = ui; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, { st: fr.st, ui: fr.ui });
    await p.screenshot({ path: path.join(out, 'frames', String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 });
    if (i % 60 === 0) console.log('frame', i, '/', N, Math.round((Date.now() - t0) / 1000) + 's');
  }
  await b.close();
})();

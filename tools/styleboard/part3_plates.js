// Ocean Depth Part 3 (Midnight Zone) from approved illustrated plates: persistent <image> layers + code-drawn presenter, UI and effects.
// Usage: node part3_plates.js <timeline.json> <assetsDir> <outDir> [check | all | a-b | i,j,k]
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
const Z = { arrive: [0, T.B.s], sub: [T.B.s, T.C.s], hunt: [T.C.s, T.E.s], whale: [T.E.s, T.G.s], vent: [T.G.s, T.I.s], wreck: [T.I.s, T.J.s], squid: [T.J.s, T.K.s], press: [T.K.s, T.L.s], end: [T.L.s, TOTAL] };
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
const KEYW = new Set('midnight zone sunlight submarine anglerfish fangtooths gulper eels three thousand metres hours breath hydrothermal vents three hundred degrees celsius tube worms yeti crabs shrimp titanic eight colossal squid ten four pressure abyss deepest shipwreck'.split(' '));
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
const depAt = (t) => kf(t, [[0, 1000], [T.B.s, 1060], [T.C.s, 1500], [T.E.s, 1900], [T.G.s, 2500], [T.I.s, 3000], [T.J.s - 1, 3800], [T.K.s, 3860], [T.L.s, 4000], [TOTAL, 4000]]);
function snow(t, camX, n) {
  const st = []; for (let i = 0; i < n; i++) { const r = (i * 3) % 4, c = (i * 7) % 3, w = 10 + ((i * 5) % 6) * 4; const x = ((i * 181 + 40 - t * (3 + i % 3 * 2) - camX * .35) % 1400 + 1400) % 1400 - 60, y = ((i * 131 + t * (14 + i % 4 * 6)) % 800 + 800) % 800 - 40; st.push(I(`ms_r${r}_c${c}`, x, y, w, { op: .4 + .35 * Math.abs(Math.sin(t * .8 + i)) })); }
  return st;
}
const pillBig = (x, y, w, txt, fs = 34) => `<rect x="${x}" y="${y}" width="${w}" height="62" rx="31" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="${x + w / 2}" y="${y + 44}" text-anchor="middle" class="fr" font-size="${fs}" fill="${GOLD}" stroke="${NAVY}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${txt}</text>`;
const SUBW = 380, SUBS = SUBW / 1179;
function frame(t) {
  const sc = sceneOf(t); const st = []; let ui = ''; const boxes = []; const pres = [];
  const addUI = (id, r, svg) => { if (svg) { ui += svg; boxes.push([id, r]); } };
  const cap = caption(t); if (cap.box) { ui += cap.svg; boxes.push(cap.box); }
  const camX = t * 22; const d = depAt(t);
  const kVent = eio(seg(t, T.G.s, T.G.s + 1.5)) * (1 - eio(seg(t, T.I.s, T.I.s + 1.5))), kFloor = eio(seg(t, T.I.s, T.I.s + 1.5)), kAny = Math.max(kVent, kFloor);
  // backgrounds
  const kDeep = eio(seg(t, 0, 3));
  st.push(I('midnight_far', 640 - camX * .05, 360, 1500)); st.push(I('midnight_deep', 640 - camX * .05, 380, 1500, { op: kDeep }));
  if (kVent > .01) st.push(I('vent_field_far', 640 - camX * .04, 360, 1500, { op: kVent }));
  if (kFloor > .01) st.push(I('deep_floor_ridge', 640 - camX * .04, 360, 1500, { op: kFloor }));
  if (kAny < .99) { const off = (((camX * .5) % 1500) + 1500) % 1500; for (let i = -1; i < 3; i++) st.push(I('midnight_mid', i * 1500 + 750 - off, 722 - 108, 1500, { op: 1 - kAny })); }
  st.push(...snow(t, camX, 22));
  // sub + presenter state
  const subIn = sc === 'arrive' ? 0 : eio(seg(t, T.B.s, T.B.s + 1.5));
  const sx = lerp(1500, 500, subIn) + (t > T.J.s + 1 && t < T.K.s ? 0 : 0), sy = 365 + 9 * Math.sin(t * 1.2);
  const domeX = sx + 250.5 * SUBS, domeY = sy + (520 - 424) * SUBS, domeR = 215 * SUBS;
  let pxx = lerp(430, 470, seg(t, 0, T.B.s)), pyy = 330 + 16 * Math.sin(t * 1.4), Hh = 58, pose = swimPose(t, 22 + 8 * Math.sin(t * 1.3)), face = faceAt(t, 'neutral'); let inDome = false;
  if (sc === 'arrive') { pyy = lerp(230, 330, eio(seg(t, 0, 2.2))) + 6 * Math.sin(t * 1.4); pxx = lerp(520, 430, eio(seg(t, 0, 2.2))); pose = swimPose(t, lerp(64, 22, eio(seg(t, 0, 2.2)))); }
  const kIn = eio(seg(t, T.B.s + 1.0, T.B.s + 2.6));
  if (t >= T.B.s) {
    const inPose = { la: [-30, -50 + 10 * Math.sin(t * 2)], ra: [30, 50 - 10 * Math.sin(t * 2.3)], ll: [-8, -12], rl: [8, 12], lean: 0 };
    pxx = lerp(430 + 40 * seg(t, T.B.s, T.B.s + 1), domeX, kIn); pyy = lerp(330, domeY + 4, kIn); Hh = lerp(58, 30, kIn); pose = kIn < .98 ? swimPose(t, 22 + 8 * Math.sin(t * 1.3)) : inPose; inDome = kIn >= .98;
  }
  const sceneT = t - Z[sc][0];
  // creatures
  const beamOn = eio(seg(t, T.B.s + 1.2, T.B.s + 2.2));
  const faceFish = (n, x, y, w, o = {}) => st.push(I(n, x, y, w, o));
  if (sc === 'sub') { ui += slide(T.B.s + 1.4, t, [0, -140], tabPill(W / 2 - 190, 112, 380, 'Submarine on'), T.C.s - .1); boxes.push(['tab', [W / 2 - 190, 112, 380, 46]]); }
  if (sc === 'hunt') {
    const a = eio(seg(t, T.C.s, T.C.s + 1.6)) * (1 - eio(seg(t, T.D.s - .3, T.D.s + 1.0))); const ax = lerp(1500, 990, eio(seg(t, T.C.s, T.C.s + 1.8))) + lerp(0, 500, eio(seg(t, T.D.s - .3, T.D.s + 1.2))), ay = 370 + 14 * Math.sin(t * 1.3);
    if (a > .01) { const lx = ax - 260 + 520 * .94, ly = ay - 142 + 284 * .35; st.push(S(glowC(lx, ly, 120, '#FFE27A', .55 + .25 * Math.sin(t * 5)))); st.push(I('anglerfish_side', ax, ay, 520, { rot: 2 * Math.sin(t * 1.1) })); }
    if (t > T.C.s + 3 && t < T.D.s) { const k = seg(t, T.C.s + 3, T.D.s + .5); st.push(I('viperfish', lerp(-300, 1500, eio(k)), 520 + 16 * Math.sin(t * 2), 320, { rot: 2 * Math.sin(t * 2) })); }
    if (t > T.D.s - .2) { const k1 = seg(t, T.D.s, T.D.s + 3.4); if (k1 < 1) st.push(I('fangtooth', lerp(1500, 600, eio(k1)) + (t > T.D.s + 3.2 ? 0 : 0), 360 + 12 * Math.sin(t * 1.4), 430, { rot: 2 * Math.sin(t * 1.2) })); }
    const k2 = seg(t, T.D.s + 3.2, T.E.s + .3); if (k2 > 0 && k2 < 1) { const gx = lerp(1700, -500, k2); st.push(S(glowC(gx - 330, 420, 110, '#FF4FD8', .3))); st.push(I('gulper_eel', gx, 420 + 26 * Math.sin(t * 1.5), 760, { rot: 3 * Math.sin(t * 1.3) })); }
    const nm = t < T.D.s ? 'Anglerfish' : t < T.D.s + 3.2 ? 'Fangtooth' : 'Gulper eel', ww = t < T.D.s ? 240 : t < T.D.s + 3.2 ? 240 : 260, tt = t < T.D.s ? T.C.s + .3 : t < T.D.s + 3.2 ? T.D.s + .2 : T.D.s + 3.3;
    ui += slide(tt, t, [0, -140], tabPill(W / 2 - ww / 2, 112, ww, nm), t < T.D.s ? T.D.s - .1 : t < T.D.s + 3.2 ? T.D.s + 3.1 : T.E.s - .1); boxes.push(['tab', [W / 2 - ww / 2, 112, ww, 46]]);
    if (t < T.D.s) face = faceAt(t, 'surprised');
  }
  if (sc === 'whale') {
    const k = seg(t, T.E.s, T.G.s + .5), wx = lerp(-500, 1750, k), wy = lerp(250, 330, k) + 8 * Math.sin(t * .9);
    st.push(I('cuvier_beaked_whale', wx, wy, 850, { rot: 3 * Math.sin(t * .8) })); face = faceAt(t, 'surprised');
    ui += slide(T.E.s + .3, t, [0, -140], tabPill(W / 2 - 215, 112, 430, 'Cuvier\u2019s beaked whale'), T.F.s - .1); boxes.push(['tab', [W / 2 - 215, 112, 430, 46]]);
    const first = t < T.F.s; addUI('panel', [900, 150, 340, 230], slide(T.E2.s + .2, t, [380, 0], `${U.panel(910, 170, 320, 200, first ? 'Deepest dive' : 'Longest dive')}${U.num(1070, 266, first ? '2,992 m' : '222 min', 56, 'middle')}${U.label(1070, 308, first ? 'by any mammal' : 'on a single breath', 24, '#fff', 'middle')}${U.label(1070, 338, first ? 'recorded' : '(over 3 hours)', 24, '#fff', 'middle')}`));
  }
  if (sc === 'vent') {
    const rise = back(seg(t, T.G.s + .4, T.G.s + 1.6));
    const smoke = (x, y) => S(glowC(x, y, 150, '#3A2A55', .35));
    st.push(I('hydrothermal_vent', 830 - camX * .0, 650, 250 * rise, { px: .5, py: 1 })); st.push(I('hydrothermal_vent', 1110, 662, 150 * rise, { px: .5, py: 1, op: .95 }));
    st.push(S(glowC(830, 330, 120 + 20 * Math.sin(t * 3), '#FF7A2A', .22)));
    if (t < T.H.s) { addUI('panel', [940, 150, 300, 200], slide(T.G.s + 1.2, t, [380, 0], `${U.panel(950, 170, 280, 170, 'Vent water')}${U.num(1090, 262, '300+ \u00B0C', 54, 'middle')}${U.label(1090, 304, 'hotter than a pizza oven', 21, '#fff', 'middle')}`, T.H.s - .1)); face = faceAt(t, 'surprised'); }
    if (t >= T.H.s - .3) {
      const g = back(seg(t, T.H.s, T.H.s + 1)); st.push(I('tube_worms', 1060, 664, 200 * g, { px: .5, py: 1 }));
      const cx = lerp(1300, 980, eio(seg(t, T.H.s + .5, T.H.s + 3))); st.push(I('yeti_crab', cx, 670 + 3 * Math.sin(t * 6), 230, { px: .5, py: 1, rot: 1.5 * Math.sin(t * 6) }));
      for (let i = 0; i < 9; i++) { const rr = i % 3, cc = i % 5; const x = 760 + 150 * ((i * .37) % 1) + 120 * Math.sin(t * .8 + i * 1.7), y = 380 + ((i * 53) % 170) + 28 * Math.sin(t * 1.3 + i); st.push(I(`vs_r${rr}_c${cc}`, x, y, 62 + (i % 3) * 14, { rot: 4 * Math.sin(t * 2 + i), fx: Math.cos(t * .8 + i * 1.7) < 0, op: clamp(seg(t, T.H.s + .3 + i * .15, T.H.s + 1 + i * .15)) })); }
      ui += slide(T.H.s + .3, t, [0, -140], tabPill(W / 2 - 280, 112, 560, 'Energy from chemistry, not sunlight'), T.I.s - .1); boxes.push(['tab', [W / 2 - 280, 112, 560, 46]]);
      ['Tube worms', 'Yeti crabs', 'Shrimp'].forEach((w, i) => { const t0 = T.H.s + 1.6 + i * 1.4; if (t > t0) addUI('pill' + i, [1010, 180 + i * 72, 230, 56], slide(t0, t, [300, 0], `<rect x="1010" y="${180 + i * 72}" width="230" height="56" rx="28" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="1125" y="${180 + i * 72 + 40}" text-anchor="middle" class="fr" font-size="30" fill="${GOLD}" stroke="${NAVY}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${w}</text>`, T.I.s - .1)); });
      face = faceAt(t, 'laugh');
    }
  }
  if (sc === 'wreck') {
    const sr = back(seg(t, T.I.s + .6, T.I.s + 1.8)); st.push(I('shipwreck_bow', 900, 440, 700 * sr, { rot: -3, py: .5 })); face = faceAt(t, 'surprised');
    ui += slide(T.I.s + .8, t, [0, -140], pillBig(W / 2 - 220, 112, 440, 'Shipwreck \u2248 3,800 m', 34), T.J.s - .1); boxes.push(['pill', [W / 2 - 220, 112, 440, 62]]);
    ui += slide(T.I.s + 3.2, t, [0, -140], tabPill(W / 2 - 250, 182, 500, 'Average ocean depth: 3,700 m'), T.J.s - .1); boxes.push(['tab2', [W / 2 - 250, 182, 500, 46]]);
    const sk = seg(t, T.I2.e - 2.6, T.I2.e - .8); if (sk > 0) { st.push(I('sunken_sock', lerp(1450, 1130, eio(sk)), 470 + 20 * Math.sin(t * 1.6) + 30 * sk, 110, { rot: 14 * Math.sin(t * 1.5) })); ui += slide(T.I2.e - 1.6, t, [200, 0], tabPill(1020, 560, 220, 'One lost sock'), T.J.s - .1); boxes.push(['sock', [1020, 560, 220, 46]]); }
  }
  if (sc === 'squid') {
    const k = eio(seg(t, T.J.s, T.J.s + 3)), qx = lerp(1550, 880, k), qy = 400 + 14 * Math.sin(t * 1.1);
    st.push(S(glowC(qx - 40, qy, 260, '#FF4FD8', .16))); st.push(I('colossal_squid', qx, qy, 760, { rot: 1.5 * Math.sin(t * .9) })); face = faceAt(t, 'surprised');
    const bk = back(seg(t, T.J2.s + .2, T.J2.s + .9)); if (bk > .5) ui += `<g opacity="${f1(Math.min(1, bk))}"><path d="M${qx - 380},${222} V${202} H${qx + 380} V${222}" stroke="${GOLD}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    ui += slide(T.J2.s + .2, t, [0, -140], pillBig(W / 2 - 220 + 120, 112, 440, 'Up to \u2248 10 m (estimate)', 30), T.K.s - .1); boxes.push(['pill', [W / 2 - 100, 112, 440, 62]]);
  }
  if (sc === 'press') {
    const k = seg(t, T.K.s, T.L.s); st.push(I('viperfish', lerp(-300, 1500, eio(k)), 520 + 16 * Math.sin(t * 2), 300, { rot: 2 * Math.sin(t * 2), op: .9 }));
    const atm = 1 + d / 10.1, ang = -120 + 240 * clamp(atm / 440), gx = 1060, gy = 345, gr = 105; let g = `${U.panel(850, 150, 380, 330, 'Pressure')}<circle cx="${gx}" cy="${gy}" r="${gr}" fill="#EAF8FF" stroke="${NAVY}" stroke-width="6"/>`;
    for (let i = 0; i <= 11; i++) { const a = (-120 + 21.8 * i) * Math.PI / 180; g += `<line x1="${f1(gx + Math.sin(a) * (gr - 8))}" y1="${f1(gy - Math.cos(a) * (gr - 8))}" x2="${f1(gx + Math.sin(a) * (gr - 24))}" y2="${f1(gy - Math.cos(a) * (gr - 24))}" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>`; }
    g += `<g transform="rotate(${f1(ang)} ${gx} ${gy})"><path d="M${gx - 6},${gy} L${gx},${gy - gr + 22} L${gx + 6},${gy}Z" fill="#E8332A" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/></g><circle cx="${gx}" cy="${gy}" r="11" fill="${NAVY}"/>${U.num(gx, gy + 60, '\u00D7' + fmt(atm), 46, 'middle')}${U.label(gx, 462, 'times the surface pressure', 18, '#BFEFFF', 'middle')}`;
    addUI('gauge', [840, 120, 400, 370], slide(T.K.s + .2, t, [400, 0], g)); face = faceAt(t, 'neutral');
  }
  if (sc === 'end') {
    const tT = T.L.s + .6; if (!process.env.MERGED && t > tT) addUI('next', [862, 370, 386, 200], slide(tT, t, [0, 140], U.panel(870, 390, 370, 170, 'Up Next', 150) + U.label(894, 450, 'The Abyss', 31) + U.label(894, 486, '4,000 \u2013 6,000 m down', 23, '#BFEFFF') + U.label(894, 518, '+ the deepest shipwreck', 23, '#BFEFFF') + `<path d="M1170,450 l24,18 l-24,18" stroke="${GOLD}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`));
    face = faceAt(t, 'laugh');
  }
  // sub (drawn over the world, under the presenter)
  if (t >= T.B.s) {
    const bub = []; for (let i = 0; i < 6; i++) { const kk = ((t * .8 + i / 6) % 1); bub.push(`<circle cx="${f1(sx - 195 - 30 * kk)}" cy="${f1(sy + 30 - 90 * kk + 6 * Math.sin(t * 3 + i))}" r="${f1(2 + 4 * (1 - kk))}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity="${f1(.6 * (1 - kk))}" stroke-width="1.5"/>`); }
    st.push(S(bub.join('')));
    st.push(I('sub_lights', sx + 470.5 * SUBS - 189 * 0 + 8, sy + (650 - 424) * SUBS, 520, { px: 0, py: .5, op: .5 * beamOn, rot: 1.5 }));
    st.push(I('mini_sub', sx, sy, SUBW, { rot: 1.2 * Math.sin(t * .8) }));
    if (sc === 'hunt' || sc === 'whale' || sc === 'vent' || sc === 'wreck' || sc === 'squid') { /* beam over creatures */ st.push(I('sub_lights', sx + 470.5 * SUBS + 8, sy + (650 - 424) * SUBS, 520, { px: 0, py: .5, op: .22 * beamOn, rot: 1.5 })); }
  }
  const pr = PHs(pxx, pyy, Hh, pose, face, { fins: !inDome && kIn < .98 });
  if (t >= T.B.s && inDome) st.push(S(`<defs><clipPath id="dome"><circle cx="${f1(domeX)}" cy="${f1(domeY)}" r="${f1(domeR - 3)}"/></clipPath></defs><g clip-path="url(#dome)">${pr}</g><path d="M${f1(domeX - domeR * .62)},${f1(domeY - domeR * .5)} q${f1(domeR * .22)},${f1(-domeR * .42)} ${f1(domeR * .68)},${f1(-domeR * .5)}" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>`));
  else st.push(S(pr));
  pres.push(inDome ? [domeX - domeR, domeY - domeR, domeR * 2, domeR * 2] : [pxx - Hh * 1.7, pyy - Hh * 1.2, Hh * 3.4, Hh * 3.1]);
  const fo = 1 - kAny; if (fo > .01) { st.push(I('midnight_fore_left', 235, 722 - 150, 520, { op: fo, flt: 'brightness(.62) saturate(.85)' })); st.push(I('midnight_fore_right', 1020, 722 - 165, 600, { op: fo, flt: 'brightness(.62) saturate(.85)' })); }
  const dk = .1 + .22 * seg(d, 1000, 4000); st.push(S(`<rect width="${W}" height="${H}" fill="#03041F" opacity="${f1(dk * 100) / 100}"/>`));
  // persistent UI
  const pins = []; if (t > T.E.s + 6 && t < T.G.s + 2) pins.push({ d: 2992, label: 'Whale', color: '#BFEFFF' }); if (t > T.I.s + 1 && t < T.K.s) pins.push({ d: 3800, label: 'Wreck', color: '#FFB36B' });
  addUI('counter', [900, 22, 340, 84], slide(-1, t, [0, -120], U.counter(900, 22, 340, 84, `${fmt(d)} m`)));
  addUI('scale', [14, 54, 250, 580], slide(-1, t, [-300, 0], U.scale(18, 128, 480, 4000, d, [0, 1000, 2000, 3000, 4000], pins)));
  addUI('zone', [330, 22, 290, 84], slide(.1, t, [0, -120], U.zoneChip(330, 22, 290, 84, 'Midnight Zone', '1,000 \u2013 4,000 m')));
  if (sc === 'arrive') { ui += slide(.2, t, [0, -140], tabPill(W / 2 - 235, 112, 470, 'Part 3: The Midnight Zone'), T.B.s - .1); boxes.push(['title', [W / 2 - 235, 112, 470, 46]]); }
  return { st, ui, boxes, pres };
}
// ---------- audio cues
const C = (t, ty) => hit(t, ty);
C(.45, 'whoosh'); C(.9, 'card'); C(T.B.s + .3, 'whoosh'); C(T.B.s + 2.0, 'pop'); C(T.B.s + 2.2, 'bubbles'); C(T.C.s + .3, 'reveal'); C(T.D.s + .2, 'whoosh'); C(T.D.s + 3.3, 'whoosh'); C(T.E.s + .3, 'reveal'); C(T.E2.s + .2, 'card'); C(T.F.s, 'pop'); C(T.G.s + .3, 'reveal'); C(T.G.s + 1.2, 'card'); C(T.H.s + .3, 'card'); [0, 1, 2].forEach((i) => C(T.H.s + 1.6 + i * 1.4, 'pop')); C(T.I.s + .8, 'card'); C(T.I.s + 3.2, 'ding'); C(T.I2.e - 1.6, 'pop'); C(T.J.s + .3, 'reveal'); C(T.J2.s + .2, 'card'); C(T.K.s + .2, 'card'); C(T.L.s, 'reveal'); C(T.L.s + .6, 'card');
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

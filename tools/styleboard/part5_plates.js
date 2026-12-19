// Ocean Depth Part 5 (The Hadal Zone) from approved illustrated plates: persistent <image> layers + code-drawn presenter, UI and effects.
// Usage: node part5_plates.js <timeline.json> <assetsDir> <outDir> [check | all | a-b | i,j,k]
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
const I = (n, cx, cy, w, o = {}) => { const [nw, nh] = size(n); return { k: 'img', n, cx, cy, w, h: o.h != null ? o.h : w * nh / nw, rot: o.rot || 0, op: o.op == null ? 1 : o.op, fx: !!o.fx, px: o.px == null ? .5 : o.px, py: o.py == null ? .5 : o.py, flt: o.flt || '', mask: o.mask || '' }; };
const S = (s) => ({ k: 'svg', s });
const NAMES = fs.readdirSync(A).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4));


// ---------- timeline of scenes
const Z = { arrive: [0, T.B.s], walls: [T.B.s, T.C.s], life: [T.C.s, T.E.s], press: [T.E.s, T.F.s], everest: [T.F.s, T.G.s], who: [T.G.s, T.I.s], bottom: [T.I.s, T.K.s], end: [T.K.s, TOTAL] };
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
const KEYW = new Set('hadal hades mariana trench snailfish deepest eight thousand amphipods xenophyophores sea cucumbers pressure one thousand everest eleven kilometres two thousand bathyscaphe alone hundred bottom ten nine plastic oceans earth centre series'.split(" "));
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
const depAt = (t) => kf(t, [[0, 7000], [T.B.s, 7400], [T.C.s, 8000], [T.D.s, 8350], [T.E.s, 9300], [T.F.s, 10300], [T.G.s, 10400], [T.I.s, 10600], [T.I.s + 3.5, 10935], [TOTAL, 10935]]);
const vAt = (t) => (depAt(t + .15) - depAt(t - .15)) / .3;
const ROT = (dx, dy, a) => { const r = a * Math.PI / 180; return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; };
const bar = (x, y, w, txt) => tabPill(x, y, w, txt);
function frame(t) {
  const sc = sceneOf(t); const st = []; let ui = ''; const boxes = []; const pres = []; const late = [];
  const addUI = (id, r, svg) => { if (svg) { ui += svg; boxes.push([id, r]); } };
  const cap = caption(t); if (cap.box) { ui += cap.svg; boxes.push(cap.box); }
  const camX = t * 22; const d = depAt(t), v = vAt(t); const drive = eio(clamp(v / 55));
  const pitch = 15 * drive + 1.2 * Math.sin(t * .8);
  const kDeep = eio(seg(t, 0, 3)), kFloor = eio(seg(t, T.I.s - 1.5, T.I.s + 1.5));
  const rise = 240 * (1 - eio(seg(t, T.I.s - 3, T.I.s + 1))), riseBg = Math.min(rise, 125);
  st.push(I('trench_edge', 640 - camX * .04, 360, 1500, { op: 1 }));
  st.push(I('hadal_deep', 640 - camX * .04, 380, 1500, { op: kDeep * (1 - kFloor) }));
  if (kFloor > .01) st.push(I('challenger_floor', 640 - camX * .04, 380 + riseBg, 1500, { op: kFloor }));
  const off = (((camX * .5) % 1500) + 1500) % 1500; if (kFloor < .99) for (let i = -1; i < 3; i++) st.push(I('hadal_mid', i * 1500 + 750 - off, 722 - 175, 1500, { op: .8 * (1 - kFloor) * kDeep }));
  for (let i = 0; i < 24; i++) { const r = (i * 3) % 4, c = (i * 7) % 3, w = 10 + ((i * 5) % 6) * 4; const x = ((i * 181 + 40 - t * (3 + i % 3 * 2) - camX * .35) % 1400 + 1400) % 1400 - 60, y = (((i * 131 + t * (8 + i % 4 * 3) - (d - 7000) * (.5 + (i % 3) * .25)) % 800) + 800) % 800 - 40; st.push(I(`ms_r${r}_c${c}`, x, y, w, { op: .4 + .35 * Math.abs(Math.sin(t * .8 + i)) })); }
  const sx = 500, sy = 355 + 9 * Math.sin(t * 1.2);
  const [ox, oy] = ROT(250.5 * SUBS, 96 * SUBS, pitch); const domeX = sx + ox, domeY = sy + oy, domeR = 215 * SUBS;
  const [bx, by] = ROT(470.5 * SUBS + 8, 226 * SUBS, pitch);
  let face = faceAt(t, 'neutral'); const inPose = { la: [-30, -50 + 10 * Math.sin(t * 2)], ra: [30, 50 - 10 * Math.sin(t * 2.3)], ll: [-8, -12], rl: [8, 12], lean: 0 };
  const sn = (t0, t1, svg) => ui += slide(t0, t, [0, -140], svg, t1);
  const tab = (id, x, y, w, txt, t0, t1) => { if (t > t0 - .05 && t < t1 + .4) { sn(t0, t1, tabPill(x, y, w, txt)); boxes.push([id, [x, y, w, 46]]); } };
  if (sc === 'arrive') { face = faceAt(t, 'surprised'); tab('title', W / 2 - 235, 112, 470, 'Part 5: The Hadal Zone', .2, T.B.s - .1); if (t > 5.4) tab('hades', W / 2 - 200, 182, 400, 'Named after Hades', 5.4, T.B.s - .1); }
  if (sc === 'walls') { face = faceAt(t, 'surprised'); tab('tab', W / 2 - 180, 112, 360, 'The Mariana Trench', T.B.s + .3, T.C.s - .1); }
  if (sc === 'life') {
    if (t < T.D.s + .6) { const k = eio(seg(t, T.C.s, T.C.s + 2.2)); late.push(I('snailfish', lerp(1500, 900, k) + (t > T.D.s - 1 ? lerp(0, 700, eio(seg(t, T.D.s - 1, T.D.s + .6))) : 0), 440 + 14 * Math.sin(t * 1.6), 400, { rot: 2 * Math.sin(t * 2) })); }
    const pin = t < T.D.s; if (pin) addUI('panel', [950, 150, 290, 200], slide(T.C.s + 1.8, t, [380, 0], `${U.panel(960, 170, 270, 170, 'Deepest fish filmed')}${U.num(1095, 262, '8,336 m', 52, 'middle')}${U.label(1095, 304, 'a snailfish, off Japan', 21, '#fff', 'middle')}`, T.D.s - .1));
    const nm = t < T.C.s + 7.2 ? 'Mariana snailfish' : t < T.D.s + 3 ? 'Amphipod' : t < T.D.s + 6 ? 'Xenophyophore' : 'Sea cucumber';
    const a = T.D.s; if (t > a - .3) {
      const k1 = seg(t, a, a + 3.2); if (k1 > 0 && k1 < 1) late.push(I('amphipod', lerp(1450, 880, eio(Math.min(1, k1 * 1.5))) + 20 * Math.sin(t * 2), 300 + 10 * Math.sin(t * 3), 330, { rot: 2 * Math.sin(t * 2) }));
      const g = back(seg(t, a + 3, a + 4)); if (t > a + 3 && t < a + 6.2) late.push(I('xenophyophore', 960, 690, 300 * g, { px: .5, py: 1 }));
      const k3 = seg(t, a + 6, T.E.s + .3); if (k3 > 0) late.push(I('hadal_cucumber', lerp(1450, 960, eio(Math.min(1, k3 * 2))), 470 + 14 * Math.sin(t * 1.4), 430, { rot: 1.5 * Math.sin(t * 1.4) }));
    }
    const nm0 = t < T.D.s ? 'Mariana snailfish' : nm; const nw = nm0 === 'Mariana snailfish' ? 340 : nm0 === 'Amphipod' ? 220 : nm0 === 'Xenophyophore' ? 300 : 260;
    const t0 = t < T.D.s ? T.C.s + .3 : t < T.D.s + 3 ? T.D.s + .1 : t < T.D.s + 6 ? T.D.s + 3.1 : T.D.s + 6.1, t1 = t < T.D.s ? T.D.s - .1 : t < T.D.s + 3 ? T.D.s + 2.9 : t < T.D.s + 6 ? T.D.s + 5.9 : T.E.s - .1;
    tab('tab', W / 2 - nw / 2, 112, nw, nm0, t0, t1); face = faceAt(t, 'surprised');
  }
  if (sc === 'press') {
    const atm = 1 + d / 10.1, ang = -120 + 240 * clamp(atm / 1200), gx = 1060, gy = 345, gr = 105; let g = `${U.panel(850, 150, 380, 330, 'Pressure')}<circle cx="${gx}" cy="${gy}" r="${gr}" fill="#EAF8FF" stroke="${NAVY}" stroke-width="6"/>`;
    for (let i = 0; i <= 10; i++) { const a = (-120 + 24 * i) * Math.PI / 180; g += `<line x1="${f1(gx + Math.sin(a) * (gr - 8))}" y1="${f1(gy - Math.cos(a) * (gr - 8))}" x2="${f1(gx + Math.sin(a) * (gr - 24))}" y2="${f1(gy - Math.cos(a) * (gr - 24))}" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>`; }
    g += `<g transform="rotate(${f1(ang)} ${gx} ${gy})"><path d="M${gx - 6},${gy} L${gx},${gy - gr + 22} L${gx + 6},${gy}Z" fill="#E8332A" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/></g><circle cx="${gx}" cy="${gy}" r="11" fill="${NAVY}"/>${U.num(gx, gy + 60, '\u00D7' + fmt(atm), 46, 'middle')}${U.label(gx, 462, 'times the surface pressure', 18, '#BFEFFF', 'middle')}`;
    addUI('gauge', [840, 120, 400, 370], slide(T.E.s + .2, t, [400, 0], g)); face = faceAt(t, 'neutral');
  }
  if (sc === 'everest') {
    const k = back(seg(t, T.F.s + 2.2, T.F.s + 3.6)); late.push(I('everest_mountain', 1010, 705, 397 * k, { px: .5, py: 1, h: 430 * k }));
    const sl = clamp(seg(t, T.F.s + .4, T.F.s + 1.4)); if (sl > 0) ui += `<g opacity="${f1(sl)}"><path d="M690,175 q22,-12 44,0 t44,0 t44,0 t44,0 t44,0 t44,0 t44,0 t44,0 t44,0 t44,0 t44,0 t44,0" fill="none" stroke="#9FE8FF" stroke-width="5" stroke-linecap="round"/></g>`;
    if (k > .5) { ui += `<g opacity="${f1(Math.min(1, k))}"><path d="M1075,180 V272" stroke="${GOLD}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M1060,180 H1090 M1060,272 H1090" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/></g>`; }
    tab('tab', W / 2 - 250, 112, 500, 'Everest: 8,849 m  vs  Trench: 10,935 m', T.F.s + .3, T.G.s - .1);
    if (t > T.F.s + 4.2) { ui += slide(T.F.s + 4.2, t, [200, 0], tabPill(1100, 205, 160, 'Over 2,000 m'), T.G.s - .1); boxes.push(['gap', [1100, 205, 160, 46]]); }
    face = faceAt(t, 'surprised');
  }
  if (sc === 'who') {
    const g = seg(t, T.G.s, T.H.s); const s1 = lerp(-150, 300, eio(Math.min(1, g * 1.4))) + 8 * Math.sin(t * 1.2);
    if (t < T.H.s + .3) late.push(I('vertical_sub', 1010 + 14 * Math.sin(t * .9), s1, 290, { rot: 3 * Math.sin(t * .8) }));
    if (t > T.H.s - .2) { const k2 = eio(seg(t, T.H.s - .2, T.H.s + 2.4)); late.push(I('tall_sub', 1100, lerp(-200, 330, k2), 115 * 1.0, { h: 380, rot: 180 + 2 * Math.sin(t * 1.1) })); }
    if (t < T.H.s) tab('t1', W / 2 - 220, 112, 440, '1960: two men, one bathyscaphe', T.G.s + .3, T.H.s - .1); else { tab('t2', W / 2 - 190, 112, 380, '2012: a solo dive', T.H.s + .1, T.I.s - .1); tab('t3', W / 2 - 250, 182, 500, 'Fewer than 100 people so far', T.H.s + 2.6, T.I.s - .1); }
    face = faceAt(t, 'surprised');
  }
  if (sc === 'bottom') {
    face = faceAt(t, t < T.J.s ? 'laugh' : 'neutral');
    if (t > T.I.s + 2.2) { ui += slide(T.I.s + 2.2, t, [0, -140], pillBig(W / 2 - 250, 112, 500, 'Challenger Deep \u2248 10,935 m', 32), T.K.s - .1); boxes.push(['pill', [W / 2 - 250, 112, 500, 62]]); }
    if (t > T.J.s - .3) { const k = seg(t, T.J.s - .3, T.K.s + .5); late.push(I('plastic_bag', lerp(1450, 780, eio(Math.min(1, k * 1.2))) , 470 - 60 * k + 12 * Math.sin(t * 1.6), 210, { rot: 8 * Math.sin(t * 1.3), op: .92 })); tab('plastic', W / 2 - 180, 182, 360, 'Plastic litter found here', T.J.s + .3, T.K.s - .1); }
  }
  if (sc === 'end') {
    const k = eio(seg(t, T.K.s + .2, T.K.s + 1.6)); if (k > .01) { late.push(S(glowC(1050, 212, 170, '#FFB347', .25 * k))); late.push(I('earth_core_teaser', 1050, 212 + 5 * Math.sin(t * 1.1), 215 * (.7 + .3 * k), { op: k, mask: 'radial-gradient(circle closest-side at 50% 50%, #000 94%, transparent 96%)', rot: 4 * Math.sin(t * .6) })); }
    const tT = T.K.s + 1.4; if (t > tT) addUI('next', [862, 332, 386, 170], slide(tT, t, [0, 140], U.panel(870, 345, 370, 140, 'Next Series', 170) + U.label(894, 407, 'Centre of the Earth', 28) + U.label(894, 443, 'what lies beneath?', 24, '#BFEFFF') + `<path d="M1200,405 l22,17 l-22,17" stroke="${GOLD}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`));
    face = faceAt(t, 'laugh');
  }
  const bub = []; for (let i = 0; i < 7; i++) { const kk = ((t * .8 + i / 7) % 1); bub.push(`<circle cx="${f1(sx - 190 - 28 * kk)}" cy="${f1(sy + 28 - (30 + 90 * drive) * kk + 6 * Math.sin(t * 3 + i))}" r="${f1(2 + 4 * (1 - kk))}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity="${f1(.6 * (1 - kk))}" stroke-width="1.5"/>`); }
  st.push(S(bub.join('')));
  st.push(I('sub_lights', sx + bx, sy + by, 520, { px: 0, py: .5, op: .5, rot: 1.5 + pitch }));
  st.push(I('mini_sub', sx, sy, SUBW, { rot: pitch }));
  st.push(I('sub_lights', sx + bx, sy + by, 520, { px: 0, py: .5, op: .2, rot: 1.5 + pitch }));
  const pr = PHs(domeX, domeY + 4, 30, inPose, face, { fins: false });
  st.push(S(`<defs><clipPath id="dome"><circle cx="${f1(domeX)}" cy="${f1(domeY)}" r="${f1(domeR - 3)}"/></clipPath></defs><g transform="rotate(${f1(pitch)} ${f1(domeX)} ${f1(domeY)})"><g clip-path="url(#dome)">${pr}</g></g><path d="M${f1(domeX - domeR * .62)},${f1(domeY - domeR * .5)} q${f1(domeR * .22)},${f1(-domeR * .42)} ${f1(domeR * .68)},${f1(-domeR * .5)}" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round" transform="rotate(${f1(pitch)} ${f1(domeX)} ${f1(domeY)})"/>`));
  pres.push([domeX - domeR, domeY - domeR, domeR * 2, domeR * 2]);
  const foR = (sc === 'everest' || sc === 'who' || sc === 'end') ? 0 : 1, fo = kDeep;
  st.push(I('hadal_fore_left', 215 - 20, 722 - 205, 460, { op: fo * .9, flt: 'brightness(.8)' })); if (foR) st.push(I('hadal_fore_right', 1060, 722 - 180, 430, { op: fo * .9, flt: 'brightness(.8)' }));
  st.push(...late);
  const dk = .1 + .12 * seg(d, 7000, 10935); st.push(S(`<rect width="${W}" height="${H}" fill="#03041F" opacity="${f1(dk * 100) / 100}"/>`));
  const pins = []; if (t > T.C.s + 2) pins.push({ d: 8336, label: 'Fish', color: '#BFEFFF' }); if (t > T.I.s + 3.5) pins.push({ d: 10935, label: 'Bottom', color: '#FFB36B' });
  addUI('counter', [900, 22, 340, 84], slide(-1, t, [0, -120], U.counter(900, 22, 340, 84, `${fmt(d)} m`)));
  addUI('scale', [14, 54, 250, 580], slide(-1, t, [-300, 0], U.scale(18, 128, 480, 11000, d, [0, 2000, 4000, 6000, 8000, 10000], pins)));
  addUI('zone', [330, 22, 290, 84], slide(.1, t, [0, -120], U.zoneChip(330, 22, 290, 84, 'Hadal Zone', '6,000 \u2013 11,000 m')));
  return { st, ui, boxes, pres };
}
// ---------- audio cues
const C = (t, ty) => hit(t, ty);
C(.45, 'whoosh'); C(.9, 'card'); C(5.5, 'card'); C(T.B.s + .3, 'reveal'); C(T.C.s + .3, 'whoosh'); C(T.C.s + 1.8, 'card'); C(T.D.s + .1, 'pop'); C(T.D.s + 3.1, 'pop'); C(T.D.s + 6.1, 'pop'); C(T.E.s + .2, 'card'); C(T.E.e - .5, 'ding'); C(T.F.s + .4, 'whoosh'); C(T.F.s + 2.3, 'reveal'); C(T.F.s + 4.2, 'card'); C(T.G.s + .3, 'whoosh'); C(T.H.s - .2, 'whoosh'); C(T.H.s + 2.6, 'card'); C(T.I.s + .2, 'reveal'); C(T.I.s + 2.2, 'card'); C(T.J.s + .3, 'pop'); C(T.K.s + .3, 'reveal'); C(T.K.s + 1.4, 'card');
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
        if (it.k === 'img') { const el = document.getElementById('im_' + it.n).cloneNode(true); el.removeAttribute('id'); el.setAttribute('width', it.w); el.setAttribute('height', it.h); el.setAttribute('transform', `translate(${it.cx},${it.cy}) rotate(${it.rot}) scale(${it.fx ? -1 : 1},1) translate(${-it.px * it.w},${-it.py * it.h})`); if (it.op !== 1) el.setAttribute('opacity', it.op); if (it.flt) el.style.filter = it.flt; if (it.mask) { el.style.webkitMaskImage = it.mask; el.style.maskImage = it.mask; } root.appendChild(el); }
        else { const g = document.createElementNS(NS, 'g'); g.innerHTML = it.s; root.appendChild(g); }
      }
      document.getElementById('ui').innerHTML = ui; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, { st: fr.st, ui: fr.ui });
    await p.screenshot({ path: path.join(out, 'frames', String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 90 });
    if (i % 60 === 0) console.log('frame', i, '/', N, Math.round((Date.now() - t0) / 1000) + 's');
  }
  await b.close();
})();

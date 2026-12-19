// Ocean Depth Part 2 (Twilight Zone) from approved illustrated plates: persistent <image> layers + code-drawn presenter, UI and effects.
// Usage: node part2_plates.js <timeline.json> <assetsDir> <outDir> [check | all | a-b | i,j,k]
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
const Z = { arrive: [0, T.B.s], red: [T.B.s, T.C.s], glow: [T.C.s, T.E.s], sword: [T.E.s, T.F.s], squid: [T.F.s, T.H.s], seal: [T.H.s, T.I.s], vamp: [T.I.s, T.J.s], press: [T.J.s, T.K.s], ufo: [T.K.s, T.L.s], dark: [T.L.s, T.M.s], end: [T.M.s, TOTAL] };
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
const KEYW = new Set('three hundred eighty twilight red bioluminescence thirteen giant squid twenty-seven centimetres fifteen hundred vampire oxygen thousand midnight pitch black pressure swordfish seventy ninety-seven percent hundred school buses eleven kilometres thousand blue whale thirty metres forty two fourteen sunlight eighty twilight zone deep ocean tiny everest mariana trench pressure biggest'.split(' '));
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

// ---------- beach plate (1536x1024 plate coordinates)
const beach = (cx0, cy0, z0) => { const z = Math.max(z0, .84), cx = clamp(cx0, 640 / z, 1536 - 640 / z), cy = clamp(cy0, 360 / z, 1024 - 360 / z); return { cx, cy, z, S: (px, py) => [W / 2 + (px - cx) * z, H / 2 + (py - cy) * z] }; };
const BEACH_Y = 470, SURF_Y = 512;

// ---------- reef base layers (parallax with camX)
function reefBase(t, camX, o = {}) {
  const st = []; const far = o.far || 'reef_far'; const dk = o.dark || 0;
  st.push(I(far, 640 - camX * .06, 360 + (o.fy || 0), 1500));
  st.push(I('light_rays', 640 - camX * .12, 250, 1500, { op: (o.rays == null ? .55 : o.rays) }));
  for (let i = -1; i < 4; i++) { const x0 = i * 1180 - (((camX * .5) % 1180) + 1180) % 1180; st.push(I('reef_mid', x0 + 590 + 1180, 722 - 190 - (o.my || 0), 1180)); }
  return st;
}
// mid strip tiles need to cover the screen: tiles are at x0+590+1180 for i from -1..3 -> compute again below
function midTiles(camX, by, w = 1180) { const st = []; const off = (((camX * .5) % w) + w) % w; for (let i = -1; i < 3; i++) st.push(I('reef_mid', i * w + w / 2 - off, by - (w * 496 / 1536) / 2, w)); return st; }
function fish(t, camX, seed = 1) {
  const st = []; const kinds = ['fish_r0_c4', 'fish_r1_c4', 'fish_r2_c4', 'fish_r0_c3', 'fish_r1_c3', 'fish_r2_c3'];
  for (let i = 0; i < 12; i++) { const k = kinds[i % kinds.length], sp = 38 + (i % 4) * 9, x0 = (i * 211 + seed * 97) % 1700, x = ((x0 + t * sp - camX * .75) % 1700 + 1700) % 1700 - 210, y = 150 + ((i * 97 + seed * 31) % 330) + 18 * Math.sin(t * 1.3 + i), w = 52 + (i % 3) * 20; st.push(I(k, x, y, w, { rot: 4 * Math.sin(t * 2 + i) })); }
  return st;
}
function reefScene(t, camX, o = {}) {
  const st = []; st.push(I(o.far || 'reef_far', 640 - camX * .06, 360, 1500));
  st.push(I('light_rays', 640 - camX * .12, 250, 1500, { op: o.rays == null ? .5 : o.rays }));
  st.push(...midTiles(camX, 722));
  return st;
}
function foreground(t, camX) { return [I('reef_fore_left', 330 - camX * .08, 740 - 231 + 6 * Math.sin(t * 1.2), 700), I('reef_fore_right', 960 - camX * .08, 740 - 224, 690, { op: 1 })]; }
const clownS = (t, camX) => [I('clown_big', 880 - camX * .55, 520 + 10 * Math.sin(t * 1.7), 118, { rot: 3 * Math.sin(t * 2.2) }), I('clown_small', 960 - camX * .55, 548 + 8 * Math.sin(t * 1.3 + 1), 64, { rot: 3 * Math.sin(t * 2.5) })];

// ---------- the whale rig (local frame faces right; dir=-1 mirrors)
function whaleRig(wx, wy, sc, t, dir, bright) {
  const st = []; const flt = `brightness(${f1(.2 + .8 * bright)}) saturate(${f1(.3 + .7 * bright)})`;
  const bob = 7 * Math.sin(t * .9) * sc, tailA = 13 * Math.sin(t * 1.5), flipA = 12 + 8 * Math.sin(t * 1.2 + 1);
  const P = (lx, ly) => [wx + dir * lx * sc, wy + ly * sc + bob];
  const [tx, ty] = P(-734 + 40, 15); st.push(I('whale_tail', tx, ty, 503 * sc, { fx: dir < 0, px: 1, py: .5, rot: dir * tailA, flt }));
  const [bx, by] = P(0, 0); st.push(I('whale_body', bx, by, 1468 * sc, { fx: dir < 0, flt }));
  const [fx_, fy_] = P(300, 62); st.push(I('whale_flipper', fx_, fy_, 318 * sc, { fx: dir < 0, px: .97, py: .25, rot: dir * (flipA - 10), flt }));
  return st;
}

// ---------- globe
function globe(cx, cy, r, t, k71) {
  const ring = 2 * Math.PI * (r + 24); let o = `<defs><clipPath id="gcl"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><radialGradient id="gsh" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#021a5a" stop-opacity=".45"/></radialGradient></defs>`;
  o += `<circle cx="${cx}" cy="${cy}" r="${r + 24}" fill="none" stroke="${NAVY}" stroke-width="30" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${r + 24}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="22"/>`;
  o += `<circle cx="${cx}" cy="${cy}" r="${r + 24}" fill="none" stroke="${GOLD}" stroke-width="22" stroke-linecap="round" stroke-dasharray="${f1(ring * .71 * k71)} ${f1(ring)}" transform="rotate(-90 ${cx} ${cy})"/>`;
  o += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1A74EA"/><g clip-path="url(#gcl)">`;
  const sh = ((t * 26) % (r * 3.2)); [0, -r * 3.2].forEach((d) => { o += `<g transform="translate(${f1(cx - r + sh + d)},${cy - r})" fill="#3DBE5A" stroke="#1E8B3E" stroke-width="3"><path d="M${r * .3},${r * .55} q${r * .25},-${r * .5} ${r * .6},-${r * .2} q${r * .35},${r * .1} ${r * .2},${r * .5} q-${r * .1},${r * .5} -${r * .4},${r * .55} q-${r * .45},-${r * .1} -${r * .4},-${r * .85}Z"/><path d="M${r * 1.25},${r * 1.05} q${r * .35},-${r * .25} ${r * .55},${r * .05} q${r * .1},${r * .5} -${r * .25},${r * .7} q-${r * .3},-${r * .1} -${r * .3},-${r * .75}Z"/><path d="M${r * 1.65},${r * .35} q${r * .3},-${r * .2} ${r * .5},${r * .1} q-${r * .1},${r * .45} -${r * .45},${r * .35}Z"/></g>`; });
  o += `</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gsh)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${NAVY}" stroke-width="6"/>`; return o;
}
const wave = (x, y, w, t) => `<path d="M${x},${y} q${w / 8},-12 ${w / 4},0 t${w / 4},0 t${w / 4},0 t${w / 4},0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>`;

// ===================================================================== frame
const depAt = (t) => kf(t, [[0, 380], [T.B.s, 400], [T.E.s, 480], [T.F.s, 560], [T.H.s, 640], [T.I.s, 700], [T.J.s, 820], [T.J.e, 1000], [TOTAL, 1000]]);
const glowC = (x, y, r, col, op = .6) => `<defs><radialGradient id="g${col.slice(1)}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#g${col.slice(1)})"/>`;
function bgLayers(t, camX, mid) {
  const st = []; const k = eio(seg(t, T.L.s, T.L.s + 2.5));
  st.push(I('twilight_far', 640 - camX * .05, 360, 1500)); if (k > .01) st.push(I('midnight_far', 640, 360, 1500, { op: k }));
  const off = (((camX * .5) % 1500) + 1500) % 1500; for (let i = -1; i < 3; i++) st.push(I('twilight_mid', i * 1500 + 750 - off, 722 - 113, 1500, { op: 1 - .85 * k }));
  return st;
}
function motes(t, camX, n, seed) {
  const st = []; for (let i = 0; i < n; i++) { const r = ((i * 7 + seed) % 4), c = ((i * 3 + seed) % 5), w = 14 + ((i * 11 + seed) % 5) * 7; const x = ((i * 173 + seed * 59 - t * (8 + i % 5 * 3) - camX * .3) % 1400 + 1400) % 1400 - 60, y = ((i * 97 + seed * 31 - t * (10 + i % 4 * 4)) % 760 + 760) % 760 - 20; st.push(I(`gp_r${r}_c${c}`, x, y, w, { op: .5 + .4 * Math.sin(t * 2 + i) * Math.sin(t * 2 + i) })); }
  return st;
}
function frame(t) {
  const sc = sceneOf(t); const st = []; let ui = ''; const boxes = []; const pres = []; const afterFg = [];
  const addUI = (id, r, svg) => { if (svg) { ui += svg; boxes.push([id, r]); } };
  const cap = caption(t); if (cap.box) { ui += cap.svg; boxes.push(cap.box); }
  const prBox = (sx, sy, Hh, w = 1.7) => pres.push([sx - Hh * w, sy - Hh * 1.2, Hh * w * 2, Hh * 3.1]);
  const camX = t * 22; const d = depAt(t);
  st.push(...bgLayers(t, camX)); st.push(...motes(t, camX, 16, 3));
  // presenter state
  let pxx = lerp(430, 470, seg(t, 0, TOTAL)), pyy = 330 + 16 * Math.sin(t * 1.4), Hh = 58, pose = swimPose(t, 22 + 8 * Math.sin(t * 1.3)), face = faceAt(t, 'neutral');
  const lookUp = () => { face = faceAt(t, 'surprised'); };
  if (sc === 'arrive') { pyy = lerp(250, 330, eio(seg(t, 0, 2.2))) + 6 * Math.sin(t * 1.4); pxx = lerp(520, 430, eio(seg(t, 0, 2.2))); pose = swimPose(t, lerp(64, 22, eio(seg(t, 0, 2.2)))); }
  if (sc === 'red') {
    const k = seg(t, T.B.s + 1.6, T.C.s - .5); st.push(I('red_fish', lerp(1050, 840, eio(seg(t, T.B.s, T.B.s + 1.2))), 330 + 10 * Math.sin(t * 1.6), 270, { op: 1 - .85 * k, flt: `saturate(${f1(1 - .9 * k)}) brightness(${f1(1 - .45 * k)}) hue-rotate(${f1(k * 190)}deg)`, rot: 2 * Math.sin(t * 2) }));
    ui += slide(T.B.s + .2, t, [0, -140], tabPill(W / 2 - 190, 112, 380, 'Red light vanishes first'), T.C.s - .2); boxes.push(['tab', [W / 2 - 190, 112, 380, 46]]);
  }
  if (sc === 'glow') {
    const lf = ['lf_r0_c5', 'lf_r1_c5', 'lf_r2_c5', 'lf_r0_c4', 'lf_r1_c4', 'lf_r2_c4'];
    for (let i = 0; i < 10; i++) { const x = ((i * 240 + t * (36 + i % 3 * 10) - camX * .4) % 1700 + 1700) % 1700 - 200, y = 170 + (i * 83) % 330 + 14 * Math.sin(t * 1.2 + i), w = 96 + (i % 3) * 28; st.push(S(glowC(x, y, w * .9, '#2FE6D0', .38 + .22 * Math.sin(t * 3 + i)))); st.push(I(lf[i % lf.length], x, y, w, { rot: 3 * Math.sin(t * 2 + i) })); }
    st.push(S(glowC(1040, lerp(520, 270, eio(seg(t, Z.glow[0], Z.glow[1]))), 230, '#FF4FD8', .35))); st.push(I('jellyfish_big', 1040, lerp(520, 270, eio(seg(t, Z.glow[0], Z.glow[1]))) + 10 * Math.sin(t * 1.4), 330, { rot: 4 * Math.sin(t * .9) }));
    ['jf_r0_c3', 'jf_r1_c3', 'jf_r2_c3', 'jf_r0_c2'].forEach((n, i) => st.push(I(n, 640 + i * 170 + 20 * Math.sin(t + i), 480 - i * 40 - 12 * Math.sin(t * 1.3 + i) - (t - Z.glow[0]) * 6, 70 + i * 6)));
    if (t < T.D.s) ui += slide(T.C.s + .3, t, [0, -140], tabPill(W / 2 - 160, 112, 320, 'Bioluminescence'), T.D.s - .1), boxes.push(['tab', [W / 2 - 160, 112, 320, 46]]);
    else ['Hide', 'Hunt', 'Talk'].forEach((w, i) => { const t0 = T.D.s + .6 + i * 1.3; if (t > t0) { ui += slide(t0, t, [300, 0], `<rect x="1030" y="${190 + i * 76}" width="210" height="58" rx="29" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="1135" y="${190 + i * 76 + 41}" text-anchor="middle" class="fr" font-size="34" fill="${GOLD}" stroke="${NAVY}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${w}</text>`); boxes.push(['pill' + i, [1030, 190 + i * 76, 210, 58]]); } });
    if (t > T.C.s + 1.5) face = faceAt(t, 'laugh');
  }
  if (sc === 'sword') {
    [[T.E.s + .3, 1.2, 210, 420], [T.E.s + 1.8, 1.4, 470, 380]].forEach(([t0, dur, y, w]) => { if (t > t0 - .2 && t < t0 + dur + .2) { const k = seg(t, t0, t0 + dur); const x = lerp(-w, 1280 + w, k); st.push(S(`<g opacity="${f1(.5 * Math.sin(Math.PI * k))}">${[0, 1, 2].map((i) => `<line x1="${f1(x - w - 40 - i * 60)}" y1="${y - 40 + i * 40}" x2="${f1(x - w * .6)}" y2="${y - 40 + i * 40}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`).join('')}</g>`)); st.push(I('swordfish', x, y + 6 * Math.sin(k * 12), w, { rot: 2 * Math.sin(k * 10) })); } });
    ui += slide(T.E.s + .2, t, [0, -140], tabPill(W / 2 - 110, 112, 220, 'Swordfish'), T.F.s - .1); boxes.push(['tab', [W / 2 - 110, 112, 220, 46]]); lookUp();
  }
  if (sc === 'squid') {
    const k = eio(seg(t, T.F.s, T.F.s + 3)), eye = t > T.G.s - .2; const sx = lerp(-420, 600, k) + (eye ? -300 * eio(seg(t, T.G.s - .2, T.G.s + .8)) : 0), sy = 300 + 12 * Math.sin(t * 1.1);
    pxx = 1090; pyy = 190 + 10 * Math.sin(t * 1.4); Hh = 40; lookUp();
    st.push(S(glowC(sx - 80, sy - 20, 230, '#FF4FD8', .18))); st.push(I('giant_squid', sx, sy, 760, { rot: 1.5 * Math.sin(t * .9) }));
    const bk = back(seg(t, T.F.s + 3.2, T.F.s + 3.8)) * (t > T.G.s - .3 ? 1 - seg(t, T.G.s - .3, T.G.s + .2) : 1);
    if (bk > .01) afterFg.push(S(`<g transform="translate(${f1(sx)},${f1(sy + 280)}) scale(${f1(bk)}) translate(${f1(-sx)},${f1(-sy - 280)})">${R.busRich(sx - 350, sy + 150, 700)}</g>`));
    if (bk > .5) { ui += `<g opacity="${f1(bk)}"><path d="M${f1(sx - 350)},${f1(sy + 135)} V${f1(sy + 115)} H${f1(sx + 350)} V${f1(sy + 135)}" stroke="${GOLD}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; }
    if (t < T.G.s - .3) ui += slide(T.F.s + 2.6, t, [0, -140], `<rect x="${W / 2 - 150}" y="112" width="300" height="62" rx="31" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="${W / 2}" y="156" text-anchor="middle" class="fr" font-size="36" fill="${GOLD}" stroke="${NAVY}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">Up to ≈ 13 m</text>`, T.G.s - .3), boxes.push(['pill', [W / 2 - 150, 112, 300, 62]]);
    if (eye) { const ek = back(seg(t, T.G.s, T.G.s + .6)); st.push(I('giant_squid_eye', 1030, 420, 300 * ek)); ui += slide(T.G.s + .3, t, [0, 80], `<rect x="900" y="${500}" width="260" height="56" rx="28" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="1030" y="540" text-anchor="middle" class="fr" font-size="32" fill="${GOLD}" stroke="${NAVY}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">Eye ≈ 27 cm</text>`); boxes.push(['pill', [900, 500, 260, 56]]); }
  }
  if (sc === 'seal') {
    const k = eio(seg(t, T.H.s + .2, T.I.s - .5)); const x = lerp(-250, 1500, k), y = lerp(110, 640, k); st.push(I('elephant_seal', x, y, 520, { rot: 24 })); lookUp();
    for (let i = 0; i < 8; i++) { const kk = ((t * 1.4 + i / 8) % 1); st.push(S(`<circle cx="${f1(x - 140 - 60 * kk)}" cy="${f1(y - 40 - 60 * kk)}" r="${f1(3 + 6 * (1 - kk))}" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity="${f1(.7 * (1 - kk))}" stroke-width="2"/>`)); }
    ui += slide(T.H.s + .3, t, [0, -140], tabPill(W / 2 - 200, 112, 400, 'Dives past 1,500 m'), T.I.s - .1); boxes.push(['tab', [W / 2 - 200, 112, 400, 46]]);
  }
  if (sc === 'vamp') {
    const br = 1 + .03 * Math.sin(t * 2); st.push(S(glowC(720, 360, 280, '#2FE6D0', .14))); st.push(I('vampire_squid', 720 + 14 * Math.sin(t * .8), 350 + 12 * Math.sin(t * 1.1), 430 * br, { rot: 4 * Math.sin(t * .9) })); st.push(...['jf_r1_c2', 'jf_r0_c1'].map((n, i) => I(n, 1000 + i * 90, 460 - (t - Z.vamp[0]) * 10 + i * 40, 56)));
    addUI('panel', [920, 150, 320, 250], slide(T.I.s + .8, t, [380, 0], `${U.panel(930, 170, 300, 220, 'Vampire squid')}${U.num(1080, 262, '600–900 m', 52, 'middle')}${U.label(1080, 304, 'lives where oxygen', 22, '#fff', 'middle')}${U.label(1080, 332, 'is almost gone', 22, '#fff', 'middle')}`)); lookUp();
  }
  if (sc === 'press') {
    ['jf_r0_c3', 'jf_r1_c3', 'jf_r2_c2'].forEach((n, i) => st.push(I(n, 560 + i * 120 + 20 * Math.sin(t + i), 250 + i * 90 - (t - Z.press[0]) * 5, 80 + i * 10)));
    const atm = 1 + d / 10.1, ang = -120 + 240 * clamp(atm / 110), gx = 1060, gy = 345, gr = 105; let g = `${U.panel(850, 150, 380, 330, 'Pressure')}<circle cx="${gx}" cy="${gy}" r="${gr}" fill="#EAF8FF" stroke="${NAVY}" stroke-width="6"/>`;
    for (let i = 0; i <= 10; i++) { const a = (-120 + 24 * i) * Math.PI / 180; g += `<line x1="${f1(gx + Math.sin(a) * (gr - 8))}" y1="${f1(gy - Math.cos(a) * (gr - 8))}" x2="${f1(gx + Math.sin(a) * (gr - 24))}" y2="${f1(gy - Math.cos(a) * (gr - 24))}" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>`; }
    g += `<g transform="rotate(${f1(ang)} ${gx} ${gy})"><path d="M${gx - 6},${gy} L${gx},${gy - gr + 22} L${gx + 6},${gy}Z" fill="#E8332A" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/></g><circle cx="${gx}" cy="${gy}" r="11" fill="${NAVY}"/>${U.num(gx, gy + 60, '×' + fmt(atm), 46, 'middle')}${U.label(gx, 462, 'times the surface pressure', 18, '#BFEFFF', 'middle')}`;
    addUI('gauge', [840, 120, 400, 370], slide(T.J.s + .2, t, [400, 0], g));
  }
  if (sc === 'ufo') {
    const k = seg(t, T.K.s + .5, T.K.s + 2.6); const x = lerp(1450, -200, eio(k)), y = 230 + 26 * Math.sin(k * 14); if (k > 0 && k < 1) { st.push(S(glowC(x, y + 60, 150, '#2FE6D0', .3))); st.push(I('uso_sign', x, y, 250, { rot: -8 + 8 * Math.sin(k * 16) })); }
    face = faceAt(t, 'surprised'); pose = { la: [-20, -30], ra: [100 + 14 * Math.sin(t * 5), 96], ll: [-14, -20], rl: [14, 20], lean: 3 }; pxx = 420; pyy = 360; Hh = 58;
    if (t > T.K.s + .7) ui += slide(T.K.s + .7, t, [0, -140], `<rect x="300" y="112" width="760" height="54" rx="27" fill="url(#uChip)" stroke="#2DB6EE" stroke-width="4"/><text x="680" y="149" text-anchor="middle" class="fr" font-size="26" fill="${NAVY}">USO: Unidentified Submerged Object. (Not real. Probably.)</text>`), boxes.push(['tab', [300, 112, 760, 54]]);
  }
  if (sc === 'dark') { face = faceAt(t, 'neutral'); }
  if (sc === 'end') {
    const k = seg(t, T.M.s, TOTAL - .6); st.push(I('greenland_shark', lerp(-420, 1500, eio(k)), 440 + 14 * Math.sin(t * 1.1), 600, { op: clamp(seg(t, T.M.s, T.M.s + .8)) }));
    const tT = T.M.s + .8; if (!process.env.MERGED && t > tT) addUI('next', [862, 380, 386, 180], slide(tT, t, [0, 140], U.panel(870, 410, 370, 140, 'Up Next', 150) + U.label(894, 470, 'The Midnight Zone', 31) + U.label(894, 506, '1,000 – 4,000 m down', 23, '#BFEFFF') + `<path d="M1170,470 l24,18 l-24,18" stroke="${GOLD}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`));
  }
  st.push(...afterFg.slice(0, 0));
  st.push(S(PHs(pxx, pyy, Hh, pose, face, { fins: true }))); prBox(pxx, pyy + 40, Hh, 1.7); st.push(...afterFg);
  st.push(I('twilight_fore_left', 235, 722 - 194, 470, { op: 1 - seg(t, T.L.s, T.L.s + 3) * .9 })); st.push(I('twilight_fore_right', 1010, 722 - 176, 560, { op: 1 - seg(t, T.L.s, T.L.s + 3) * .9 }));
  const dk = .12 + .3 * seg(d, 380, 1000) + .25 * seg(t, T.L.s, T.L.s + 3); st.push(S(`<rect width="${W}" height="${H}" fill="#03041F" opacity="${f1(dk * 100) / 100}"/>`));
  // persistent UI
  addUI('counter', [900, 22, 340, 84], counterUI(-1, t, `${fmt(d)} m`)); addUI('scale', [14, 54, 250, 580], scaleUI(-1, t, d, 1000, [0, 200, 400, 600, 800, 1000]));
  const mid = t > T.L.s + 1.5;
  if (!(sc === 'arrive' && t < T.B.s - .2)) addUI('zone', [330, 22, 290, 84], slide(.1, t, [0, -120], mid ? U.zoneChip(330, 22, 290, 84, 'Midnight Zone', '1,000 – 4,000 m') : U.zoneChip(330, 22, 290, 84, 'Twilight Zone', '200 – 1,000 m')));
  if (sc === 'arrive') { ui += slide(.2, t, [0, -140], tabPill(W / 2 - 235, 112, 470, 'Part 2: The Twilight Zone'), T.B.s - .1); boxes.push(['title', [W / 2 - 235, 112, 470, 46]]); }
  return { st, ui, boxes, pres };
}
// ---------- audio cues
const C = (t, ty) => hit(t, ty);
C(.45, 'whoosh'); C(T.B.s + .3, 'card'); C(T.B.s + 1.6, 'ding'); C(T.C.s, 'reveal'); [0, 1, 2].forEach((i) => C(T.D.s + .6 + i * 1.3, 'pop')); C(T.E.s + .3, 'whoosh'); C(T.E.s + 1.8, 'whoosh'); C(T.F.s + .3, 'reveal'); C(T.F.s + 2.6, 'card'); C(T.F.s + 3.2, 'pop'); C(T.G.s, 'card'); C(T.H.s + .3, 'whoosh'); C(T.I.s + .3, 'bubbles'); C(T.I.s + .8, 'card'); C(T.J.s + .2, 'card'); C(T.J.e - .5, 'ding'); C(T.K.s + .5, 'whoosh'); C(T.K.s + .7, 'pop'); C(T.L.s, 'whoosh'); C(T.M.s, 'reveal'); C(T.M.s + .8, 'card');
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

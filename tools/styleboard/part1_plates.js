// Ocean Depth Part 1 from approved illustrated plates: persistent <image> layers + code-drawn presenter, UI and effects.
// Usage: node part1_plates.js <timeline.json> <assetsDir> <outDir> [check | all | a-b | i,j,k]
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
const Z = { hook: [0, T.B.s], prev: [T.B.s, T.C.s], ev: [T.C.s, T.D.s], jump: [T.D.s, T.E1.s], globe: [T.E1.s, T.F1.s], bus: [T.F1.s, T.F3.s], trench: [T.F3.s, T.J1.s], cup: [T.J1.s, T.G0.s], top: [T.G0.s, T.G1.s], reef: [T.G1.s, T.H1.s], whale: [T.H1.s, T.I1.s], dive: [T.I1.s, T.K.s], fade: [T.K.s, T.L.s], end: [T.L.s, TOTAL] };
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
const KEYW = new Set('seventy ninety-seven percent hundred school buses eleven kilometres thousand blue whale thirty metres forty two fourteen sunlight eighty twilight zone deep ocean tiny everest mariana trench pressure biggest'.split(' '));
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
function frame(t) {
  const sc = sceneOf(t); const st = []; let ui = ''; const boxes = []; const pres = []; let flash = 0;
  const addUI = (id, r, svg) => { if (svg) { ui += svg; boxes.push([id, r]); } };
  const cap = caption(t); if (cap.box) { ui += cap.svg; boxes.push(cap.box); }
  const prBox = (sx, sy, Hh, w = 1.7) => pres.push([sx - Hh * w, sy - Hh * 1.2, Hh * w * 2, Hh * 3.1]);
  const bgFlash = () => '';

  if (sc === 'hook' || sc === 'jump' || sc === 'top') {
    let b, Hs, px, py, pose, face = 'neutral', acc = null;
    if (sc === 'hook') {
      const u = t / Z.hook[1]; b = beach(kf(t, [[0, 600], [Z.hook[1], 520]]), kf(t, [[0, 470], [Z.hook[1], 450]]), kf(t, [[0, .9], [Z.hook[1], 1.08]]));
      px = lerp(60, 330, eio(clamp((t - .15) / (Z.hook[1] - .3)))); py = BEACH_Y - Math.abs(Math.sin((t - .15) * 9.5)) * 8; pose = runPose(t, .15); face = faceAt(t, 'proud'); Hs = 66;
    } else if (sc === 'jump') {
      const c0 = T.D.s + .25, j0 = T.D.s + .5, land = T.D.s + 1.2, e = T.E1.s; acc = 'goggles';
      b = beach(kf(t, [[Z.jump[0], 500], [land, 470], [e, 520]]), kf(t, [[Z.jump[0], 450], [land, 470], [e, 560]]), kf(t, [[Z.jump[0], 1.1], [land, 1.15], [e, 1.0]]));
      Hs = 66; px = 345; py = BEACH_Y; pose = 'stand'; face = faceAt(t, 'proud');
      if (t >= c0 && t < j0) { const k = eio(seg(t, c0, j0)); pose = { la: [-20 - 60 * k, -50 - 60 * k], ra: [20 + 40 * k, 50 + 60 * k], ll: [-20 * k, -50 * k], rl: [10 * k, 40 * k], lean: -6 - 8 * k, crouch: .2 * k }; py = BEACH_Y + 12 * k; }
      else if (t >= j0 && t < land) { const k = seg(t, j0, land); px = lerp(345, 590, k); py = lerp(BEACH_Y + 12, SURF_Y + 6, k) - Math.sin(Math.PI * k) * 170; const arm = Math.min(1, k * 3); pose = { la: [-110 * arm - 40, -150 * arm - 30], ra: [110 * arm + 40, 150 * arm + 30], ll: [-20, -50], rl: [20, 40], body: -(k * k) * 150, lean: 0 }; face = 'laugh'; }
      else if (t >= land) { const k = seg(t, land, e); px = lerp(590, 640, k); py = lerp(SURF_Y + 6, SURF_Y + 160, eio(k)); pose = swimPose(t, 62); face = 'neutral'; }
    } else { // 'top': back at the surface, treading water, then dive
      const e = Z.top[1]; b = beach(kf(t, [[Z.top[0], 620], [e, 700]]), kf(t, [[Z.top[0], 470], [e, 640]]), kf(t, [[Z.top[0], 1.1], [e, 1.0]]));
      Hs = 66; px = 700; py = lerp(SURF_Y + 4, SURF_Y + 4, 1) + 5 * Math.sin(t * 3); pose = { la: [-16, -20], ra: [100 + 22 * Math.sin(t * 8), 168 - 12 * Math.sin(t * 8)], ll: [-12, -18], rl: [12, 18] }; face = faceAt(t, 'laugh'); acc = 'goggles';
      if (t > e - .7) { const k = eio(seg(t, e - .7, e)); py += 120 * k; pose = swimPose(t, 70); }
    }
    st.push(I('beach_surface', ...b.S(768, 512), 1536 * b.z));
    const [sx, sy] = b.S(px, py); const Hh = Hs * b.z;
    const wobble = (t > T.D.s + 1.2 && sc === 'jump') ? 1 : 0;
    st.push(S(PHs(sx, sy - 1.52 * Hh * (sc === 'jump' && t >= T.D.s + .5 && t < T.D.s + 1.2 || t >= T.D.s + 1.2 ? 0 : 1) , Hh, pose, face, { acc, fins: (sc === 'jump' && t >= T.D.s + .5) })));
    if (sc === 'jump' && t > T.D.s + 1.2) { const [wx, wy] = b.S(600, SURF_Y); st.push(S(`<g transform="translate(${f1(wx)},${f1(wy)}) scale(${f1(b.z)})">${R.splash(0, 0, t - T.D.s - 1.2, 1.3)}</g>`)); }
    if (sc === 'hook') { ui += slide(.2, t, [0, 140], tabPill(W / 2 - 170, 24, 340, 'How deep does it go?')); boxes.push(['title', [W / 2 - 170, 0, 340, 70]]); }
    if (sc === 'jump' && t > T.D.s + 1.25) addUI('counter', [900, 22, 340, 84], counterUI(T.D.s + 1.25, t, `${Math.round(clamp((t - T.D.s - 1.2) / .3) * 2)} m`));
    prBox(sx, sy - 1.52 * Hh + Hh * 1.2, Hh);
  } else if (sc === 'prev') {
    const names = ['prev_whale', 'prev_titanic', 'prev_angler', 'prev_trench']; const d = (Z.prev[1] - Z.prev[0]) / 4, k = Math.min(3, Math.floor((t - Z.prev[0]) / d)); const u = ((t - Z.prev[0]) - k * d) / d;
    const z = lerp(1.0, 1.14, u) * (1 + .1 * (1 - back(clamp(u * 4))) * 0); const dx = (k % 2 ? 1 : -1) * 40 * (u - .5);
    st.push(I(names[k], 640 + dx, 360 - 40 * (u - .5), 1536 * .84 * z)); flash = Math.max(0, 1 - u * 6) * .75;
    ui += slide(Z.prev[0], t, [0, -140], tabPill(W / 2 - 150, 24, 300, 'Coming up…')); boxes.push(['title', [W / 2 - 150, 0, 300, 70]]);
    const lab = ['Giant whales', 'Sunken ships', 'Glowing fish', 'Dark trenches'][k]; const kk = back(clamp(u * 3));
    ui += `<g transform="translate(640,${f1(560 + (1 - kk) * 40)}) scale(${f1(kk)})"><rect x="-190" y="-34" width="380" height="68" rx="34" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="0" y="13" text-anchor="middle" class="fr" font-size="40" fill="${GOLD}" stroke="${NAVY}" stroke-width="6" paint-order="stroke" stroke-linejoin="round">${lab}</text></g>`;
    boxes.push(['label', [450, 520, 380, 80]]);
  } else if (sc === 'ev') {
    const [a, e] = Z.ev; const z = .833, cy = 520;
    st.push(I('everest_trench', 640, 360 - (cy - 512) * z, 1536 * z));
    const k = eio(seg(t, a + .35, e - .25)); const mw = 440, mh = mw * 866 / 800; const baseY = lerp(60, 915, k); const my = baseY - mh / 2;
    const sy = (py) => 360 + (py - cy) * z; const mx = 768;
    st.push(I('everest_mountain', 640 + (mx - 768) * z, sy(my), mw * z, { flt: k > .3 ? `brightness(${f1(1 - .25 * seg(k, .25, .8))}) saturate(${f1(1 - .2 * seg(k, .25, .8))})` : '' }));
    ui += slide(a + .3, t, [0, -140], tabPill(W / 2 - 150, 24, 300, 'Mount Everest')); boxes.push(['title', [W / 2 - 150, 0, 300, 70]]);
    if (t > e - .8) ui += `<g opacity="${f1(seg(t, e - .8, e - .3))}"><rect x="880" y="300" width="360" height="62" rx="31" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="1060" y="344" text-anchor="middle" class="fr" font-size="38" fill="${GOLD}" stroke="${NAVY}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">Fully underwater!</text></g>`, boxes.push(['sub', [880, 300, 360, 62]]);
  } else if (sc === 'globe' || sc === 'bus' || sc === 'trench' || sc === 'cup') {
    // vertical column of plates: sunlight, twilight, trench; camera pans down
    const [a, e] = sc === 'globe' ? Z.globe : sc === 'bus' ? Z.bus : sc === 'trench' ? Z.trench : Z.cup;
    const col = [['zone_sunlight_deep', 0], ['zone_twilight', 853], ['prev_trench', 1706]];
    const camY = sc === 'globe' ? 360 : sc === 'cup' ? 360 + 1706 * eio(seg(t, T.J2.s, T.J3.s)) : kf(t, [[Z.bus[0], 360], [T.F2.e, 1130], [T.F3.s + .5, 1280], [Z.trench[1], 2066 - 0]]);
    if (sc === 'globe') { st.push(I('reef_far', 640 - 20 * Math.sin(t * .3), 360, 1500)); st.push(I('light_rays', 640, 250, 1500, { op: .45 })); }
    else col.forEach(([n, y0]) => { const cyc = y0 + 426 - (camY - 360); if (cyc > -460 && cyc < 1180) st.push(I(n, 640, cyc, 1280)); });
    // blend colour grade with depth (darken over the descent)
    const dk = sc === 'cup' ? .35 * eio(seg(t, T.J2.s, T.J3.s)) : sc === 'globe' ? 0 : .3 * seg(t, Z.bus[0], Z.trench[1]); if (dk > .01) st.push(S(`<rect width="${W}" height="${H}" fill="#050830" opacity="${f1(dk * 100) / 100}"/>`));
    st.push(S(R.layer({ x: 640, y: 360 + t * 20, z: 1, w: W, h: H }, 1, R.snow({ x: 640, y: 360 + t * 20, z: 1, w: W, h: H }, t, 30, 8, .5))));
    // presenter
    let pxx = 300, pyy = 370 + 14 * Math.sin(t * 1.4), Hh = 60, pose, face;
    if (sc === 'globe') { pxx = 190; pyy = 330 + 10 * Math.sin(t * 1.4); Hh = 62; pose = { la: [-20, -30], ra: [100 + 10 * Math.sin(t * 3), 96], ll: [-14, -20 + 8 * Math.sin(t * 2)], rl: [14, 20 - 8 * Math.sin(t * 2)], lean: 3 }; face = faceAt(t, 'laugh'); }
    else if (sc === 'cup') { pxx = 190; Hh = 62; pyy = 330 + 10 * Math.sin(t * 1.4); pose = floatPose(t, 'wow'); face = t > T.J2.s ? faceAt(t, 'surprised') : faceAt(t, 'neutral'); if (t < T.J2.s) { pose = { ...floatPose(t, 'laugh'), body: -168 }; } }
    else { pose = swimPose(t, 64 + 6 * Math.sin(t * 1.2)); face = faceAt(t, 'neutral'); }
    st.push(S(PHs(pxx, pyy, Hh, pose, face, { fins: sc !== 'globe' && sc !== 'cup' || sc === 'cup' })));
    if (sc !== 'globe') { // bubble trail
      let b = ''; for (let i = 0; i < 8; i++) { const k = ((t * 1.5 + i / 8) % 1); b += `<circle cx="${f1(pxx - 60 * k + 10 * Math.sin(i + t * 3))}" cy="${f1(pyy - 20 - 100 * k)}" r="${f1(3 + 5 * (1 - k))}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity="${f1(.8 * (1 - k))}" stroke-width="1.6"/>`; } st.push(S(b));
    }
    prBox(pxx + 20, pyy + 40, Hh, 1.7);
    // UI by scene
    if (sc === 'globe') {
      const k71 = eio(seg(t, T.E1.s + .6, T.E1.e)); st.push(S(globe(720, 355, 160, t, k71)));
      addUI('counter', [900, 22, 340, 84], counterUI(Z.globe[0], t, `${3 + Math.round(2 * Math.sin(t))} m`));
      const e2 = t > T.E2.s - .1;
      const panelSvg = e2 ? `${U.panel(930, 170, 300, 270, 'Ocean water')}${U.num(1080, 290, '97%', 96, 'middle')}${U.label(1080, 328, 'of all the water on Earth', 22, '#fff', 'middle')}<rect x="960" y="360" width="240" height="30" rx="15" fill="#0A3FB5" stroke="${NAVY}" stroke-width="4"/><rect x="964" y="364" width="${f1(232 * .97 * eio(seg(t, T.E2.s, T.E2.s + 1)))}" height="22" rx="11" fill="#35B8FF"/>${U.label(1080, 420, 'lakes, rivers and ice: just 3%', 19, '#BFEFFF', 'middle')}` : `${U.panel(930, 170, 300, 270, 'Ocean')}${U.num(1080, 290, Math.round(71 * k71) + '%', 96, 'middle')}${U.label(1080, 330, 'of Earth is covered', 23, '#fff', 'middle')}${U.label(1080, 360, 'by the ocean', 23, '#fff', 'middle')}`;
      ui += slide(T.E1.s + .5, t, [380, 0], panelSvg); boxes.push(['panel', [920, 140, 320, 310]]);
    }
    if (sc === 'bus') {
      const n = Math.round(300 * eio(seg(t, T.F1.e - .5, T.F2.e - .3))), rows = Math.floor(n / 30);
      const dv = kf(t, [[Z.bus[0], 0], [T.F1.e, 3700], [Z.bus[1], 3700]]);
      addUI('counter', [900, 22, 340, 84], counterUI(Z.bus[0], t, `${fmt(dv)} m`));
      ui += slide(Z.bus[0] + .2, t, [0, -120], `<rect x="330" y="22" width="210" height="46" rx="23" fill="url(#uChip)" stroke="#2DB6EE" stroke-width="4"/><text x="435" y="54" text-anchor="middle" class="fr" font-size="23" fill="${NAVY}">Fast-forward</text>`); boxes.push(['chip', [330, 22, 210, 46]]);
      let bs = ''; for (let i = 0; i < rows; i++) bs += R.busRich(970, 520 - i * 36 - 36, 118);
      ui += slide(T.F1.e - .5, t, [380, 0], `${U.panel(920, 150, 320, 420, 'School buses')}${bs}${U.num(1080, 215, n ? '≈ ' + n : '0', 64, 'middle')}${U.label(1080, 246, 'each row = 30 buses', 18, '#BFEFFF', 'middle')}${U.label(1080, 552, 'one bus ≈ 12 m (example)', 18, '#BFEFFF', 'middle')}`, T.F2.e + .2); if (t < T.F2.e + .6) boxes.push(['panel', [910, 120, 340, 460]]);
    }
    if (sc === 'trench' || (sc === 'bus' && t > T.F3.s - .1)) { /* trench label handled below */ }
    if (sc === 'trench') {
      const dv = kf(t, [[Z.trench[0], 3700], [T.F3.e - .4, 10935]]);
      addUI('counter', [900, 22, 340, 84], counterUI(Z.trench[0] - 1, t, `${fmt(dv)} m`));
      ui += slide(Z.trench[0] + .3, t, [380, 0], `${U.panel(930, 170, 300, 200, 'Mariana Trench')}${U.num(1080, 280, '≈ 11 km', 74, 'middle')}${U.label(1080, 322, 'the deepest place known', 22, '#fff', 'middle')}`); boxes.push(['panel', [920, 140, 320, 250]]);
    }
    if (sc === 'cup') {
      const d0 = seg(t, T.J2.s, T.J3.s), dv = 10935 * eio(d0) * (t > T.J3.s ? 1 : 1), shr = 1 - .7 * (1 - Math.exp(-dv / 3200)), atm = 1 + dv / 10.1;
      addUI('counter', [900, 22, 340, 84], counterUI(Z.cup[0], t, `${fmt(dv)} m`));
      const ch = 320 * shr, cw = 320 * 629 / 821 * shr; st.push(I('foam_cup', 560, 560 - ch / 2 - 10 * 0, cw * 1.0, { h: ch })); st.push(S(`<ellipse cx="560" cy="${f1(570)}" rx="${f1(cw * .55)}" ry="10" fill="#000" opacity=".18"/>`));
      const ang = -120 + 240 * clamp(atm / 1100), gx = 1060, gy = 345, gr = 105; let g = `${U.panel(850, 150, 380, 330, 'Pressure')}<circle cx="${gx}" cy="${gy}" r="${gr}" fill="#EAF8FF" stroke="${NAVY}" stroke-width="6"/>`;
      for (let i = 0; i <= 10; i++) { const a = (-120 + 24 * i) * Math.PI / 180; g += `<line x1="${f1(gx + Math.sin(a) * (gr - 8))}" y1="${f1(gy - Math.cos(a) * (gr - 8))}" x2="${f1(gx + Math.sin(a) * (gr - 24))}" y2="${f1(gy - Math.cos(a) * (gr - 24))}" stroke="${NAVY}" stroke-width="4" stroke-linecap="round"/>`; }
      g += `<g transform="rotate(${f1(ang)} ${gx} ${gy})"><path d="M${gx - 6},${gy} L${gx},${gy - gr + 22} L${gx + 6},${gy}Z" fill="#E8332A" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/></g><circle cx="${gx}" cy="${gy}" r="11" fill="${NAVY}"/>${U.num(gx, gy + 60, '×' + fmt(atm), 46, 'middle')}${U.label(gx, 462, 'times the surface pressure', 18, '#BFEFFF', 'middle')}`;
      ui += slide(Z.cup[0] + .2, t, [400, 0], g); boxes.push(['gauge', [840, 120, 400, 370]]);
      ui += `<rect x="330" y="22" width="190" height="46" rx="23" fill="url(#uChip)" stroke="#2DB6EE" stroke-width="4"/><text x="425" y="54" text-anchor="middle" class="fr" font-size="23" fill="${NAVY}">Illustration</text>`; boxes.push(['chip', [330, 22, 190, 46]]);
    }
  } else if (sc === 'reef' || sc === 'whale') {
    const camX = sc === 'reef' ? (t - Z.reef[0]) * 46 : (Z.reef[1] - Z.reef[0]) * 46 + (t - Z.whale[0]) * 14;
    const dep = sc === 'reef' ? lerp(3, 18, seg(t, Z.reef[0], Z.reef[1])) : lerp(18, 24, seg(t, Z.whale[0], Z.whale[1]));
    st.push(...reefScene(t, camX)); st.push(...fish(t, camX, 3));
    if (sc === 'reef') {
      st.push(...clownS(t, camX)); const tx = lerp(-250, 980, eio(seg(t, Z.reef[0] + 1.2, Z.reef[1] - .3))), ty = 300 + 24 * Math.sin(t * .8); st.push(I('turtle', tx, ty, 300, { rot: 5 * Math.sin(t * 1.1) }));
    }
    // presenter
    const afterFg = []; let pxx = sc === 'reef' ? 560 : 300, pyy = 330 + 14 * Math.sin(t * 1.5), Hh = 58, pose = swimPose(t, 18 + 10 * Math.sin(t * 1.3)), face = faceAt(t, 'neutral');
    if (sc === 'reef') { pxx = lerp(460, 640, seg(t, Z.reef[0], Z.reef[1])); pyy = lerp(250, 330, seg(t, Z.reef[0], Z.reef[1])) + 14 * Math.sin(t * 1.5); }
    if (sc === 'whale') {
      const w0 = Z.whale[0]; const camZ = kf(t, [[w0, 1.0], [T.H1.s + 2.6, 1.0], [T.H1b.e + .5, .56], [Z.whale[1], .56]]); const camCX = kf(t, [[w0, 500], [T.H1.s + 2.6, 600], [T.H1b.e + .5, 400], [Z.whale[1], 400]]);
      const wdir = -1, reveal = eio(seg(t, T.H1.s + 1.6, T.H1.s + 2.5)); const wx = kf(t, [[w0, 3300], [T.H1.s + 2.6, 1100], [T.H2.s, 170]], eout);
      const cam = { x: camCX, y: kf(t, [[T.H1.s + 2.6, 0], [T.H1b.e + .5, 110]]), z: camZ }; const toS = (x, y) => [W / 2 + (x - cam.x) * camZ, H / 2 + (y - cam.y) * camZ];
      st.length = 0; st.push(...reefScene(t, camX - 120 * (camZ - 1) * 0, { rays: .5 })); st.push(...fish(t, camX, 5));
      // whale rig in world coordinates (scaled by camera)
      const [wsx, wsy] = toS(wx, 20); const rig = whaleRig(wsx, wsy, camZ * 1.0, t, wdir, reveal); st.push(...rig);
      // presenter true to scale: whale 30 m = 1960 px, presenter 1.75 m ~ 114 px tall (H = 45 world px)
      const psx = lerp(520, 470, seg(t, Z.whale[0], T.H1b.e)) + 10 * Math.sin(t * .9), psy = lerp(250, 175, seg(t, T.H1.s + 2, T.H1b.e + .5)) + 8 * Math.sin(t * 1.5); const HhW = 45 * camZ * 1.0;
      const look = t < T.H2.s ? floatPose(t, 'wow') : { ...floatPose(t, 'laugh'), body: -168 };
      pxx = psx; pyy = psy; Hh = HhW; pose = look; face = t < T.H2.s ? faceAt(t, 'surprised') : faceAt(t, 'laugh');
      // buses to scale beside the whale (12 m = 783 px) for H3
      if (t > T.H3.s + .3) { const bw = 783; let bs = ''; [0, 1, 2].forEach((i) => { const k = back(clamp((t - T.H3.s - .3 - i * .5) / .45)); const half = i === 2 ? .5 : 1; const bx = wx - 734 + i * bw; if (k > .01) bs += `<g transform="translate(${f1(bx + bw * half / 2)},${f1(270 + 150)}) scale(${f1(k)}) translate(${f1(-bx - bw * half / 2)},${f1(-270 - 150)})">${half < 1 ? `<clipPath id="hb"><rect x="${f1(bx)}" y="240" width="${f1(bw * half)}" height="340"/></clipPath><g clip-path="url(#hb)">${R.busRich(bx, 270, bw)}</g>` : R.busRich(bx, 270, bw)}</g>`; }); afterFg.push(S(wrapWorld({ x: cam.x, y: cam.y, z: camZ }, 1, bs))); }
      st.push(S(PHs(pxx, pyy, Hh, pose, face, { fins: true })));
      if (t > T.H2.s - .2) st.push(S(`<g transform="translate(${f1(pxx + 40)},${f1(pyy - 50 + 4 * Math.sin(t * 4))})"><rect x="-4" y="-26" width="62" height="32" rx="16" fill="url(#uGold)" stroke="${NAVY}" stroke-width="3.5"/><text x="27" y="-4" text-anchor="middle" class="fr" font-size="21" fill="${NAVY}">Me!</text><path d="M10,6 l-12,16 l20,-8Z" fill="url(#uGold)" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/></g>`));
      if (t > T.H1.s + 1.5 && t < T.H1.s + 1.6) hit(t, 'noop');
      // size card
      const cT = T.H1.s + 2.3; if (t > cT) { const n = Math.round(30 * eout(seg(t, cT + .3, cT + 1.2))); if (t < T.H2.s + .6) addUI('card', [872, 112, 376, 258], slide(cT, t, [420, 0], U.sizeCard(880, 140, 360, 220, n, 0), T.H2.s - .1)); if (t > T.H3.s) addUI('pill', [880, 118, 360, 66], slide(T.H3.s, t, [420, 0], `<rect x="880" y="118" width="360" height="66" rx="33" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5"/><text x="1060" y="162" text-anchor="middle" class="fr" font-size="34" fill="${GOLD}" stroke="${NAVY}" stroke-width="5" paint-order="stroke" stroke-linejoin="round">30 m ≈ 2.5 buses</text>`)); }
      prBox(pxx, pyy + Hh * 1.2, Math.max(Hh, 20), 1.7);
    } else { st.push(S(PHs(pxx, pyy, Hh, pose, face, { fins: true }))); prBox(pxx, pyy + 40, Hh, 1.7); }
    st.push(...foreground(t, camX)); st.push(...afterFg);
    st.push(S(R.layer({ x: 640, y: 360, z: 1, w: W, h: H }, 1, R.snow({ x: 640 + camX * .3, y: 360, z: 1, w: W, h: H }, t, 28, 7, .4))));
    addUI('counter', [900, 22, 340, 84], counterUI(Z.reef[0] - .5, t, `${Math.round(dep)} m`));
    addUI('scale', [14, 54, 250, 580], scaleUI(Z.reef[0] - .3, t, dep, 200, [0, 50, 100, 150, 200]));
    if (t < T.H1.s + .5) addUI('zone', [330, 22, 290, 84], slide(T.G1.s, t, [0, -120], U.zoneChip(330, 22, 290, 84, 'Sunlight Zone', '0 – 200 m'), T.H1.s));
  } else if (sc === 'dive') {
    const [a, e] = Z.dive; st.push(I('zone_sunlight_deep', 640, 360, 1280 * 1.0)); st.push(I('light_rays', 640, 230, 1400, { op: .35 * (1 - seg(t, a, e)) }));
    const fd = kf(t, [[a, 0], [T.I2.s, 0], [e - .6, 214]], eio), sd = kf(t, [[a, 0], [T.I1.s + 2.4, 40]], eio); const dmax = 220;
    const sx0 = 640 - 15, y0 = 108, hh = 400; const fy = (d) => y0 + 14 + (hh - 28) * d / dmax;
    st.push(S(slide(a, t, [0, -80], U.scale(sx0 - 100, y0, hh, dmax, fd, [0, 50, 100, 150, 200]))));
    const stand = (x, d, tank) => { const yy = fy(d); const Hh = 34; let s = ''; if (tank) s += `<g transform="translate(${x - 38},${yy + 30})"><rect x="-8" y="0" width="20" height="62" rx="10" fill="#7BA5C9" stroke="${NAVY}" stroke-width="3.5"/><rect x="-8" y="8" width="20" height="10" fill="#C9DCEC" opacity=".6"/></g>`; s += PHs(x, yy, Hh, swimPose(t, tank ? 70 : 80 + 6 * Math.sin(t * 2)), tank ? faceAt(t, 'neutral') : 'neutral', { fins: true, acc: 'goggles', id: tank ? 'sc' : 'fd' }); return s; };
    st.push(S(stand(450, sd, true))); st.push(S(stand(790, fd, false)));
    [450, 790].forEach((x, i) => prBox(x, fy(i ? fd : sd) + 30, 34, 1.2));
    const lc = (x, y, ttl, big, sub, tin) => slide(a + tin, t, [x < 640 ? -380 : 380, 0], `${U.panel(x, y, 300, 190, ttl)}${U.num(x + 150, y + 105, big, 62, 'middle')}${U.label(x + 150, y + 150, sub, 20, '#BFEFFF', 'middle')}`);
    addUI('card1', [50, 150, 320, 230], lc(60, 190, 'Scuba divers', '≈ 40 m', 'usual recreational limit', .6));
    addUI('card2', [890, 150, 320, 230], lc(900, 190, 'Free-dive record', '214 m', 'Herbert Nitsch, 2007', 3.2));
    addUI('counter', [900, 22, 340, 84], counterUI(a, t, `${Math.round(fd)} m`));
    st.push(S(`<rect width="${W}" height="${H}" fill="#06083A" opacity="${f1(.35 * fd / 214 * 100) / 100}"/>`));
  } else if (sc === 'fade' || sc === 'end') {
    const a = Z.fade[0], e = Z.end[1]; const dd = kf(t, [[a, 40], [T.K.e, 200], [T.K2.e, 230], [T.L.s + 1, 260], [e, 380]]);
    const tw = eio(seg(t, T.K.s + .4, T.K.e + .3)); st.push(I('zone_sunlight_deep', 640, 360, 1280)); st.push(I('zone_twilight', 640, 360, 1280, { op: tw })); st.push(I('light_rays', 640, 230, 1400, { op: .35 * (1 - tw) }));
    st.push(S(R.layer({ x: 640, y: 360, z: 1, w: W, h: H }, 1, R.snow({ x: 640, y: 360 + t * 10, z: 1, w: W, h: H }, t, 30, 8, .45))));
    // lost sock gag
    const sk0 = T.K2.s + .2; if (t > sk0 && t < sk0 + 2.2) { const k = seg(t, sk0, sk0 + 2.2); st.push(I('sock', lerp(1380, -120, k), 220 + 40 * Math.sin(k * 6), 110, { rot: lerp(-30, 40, k) + 10 * Math.sin(t * 3) })); }
    // anglerfish glides in at L
    if (t > T.L.s - .3) { const k = eio(seg(t, T.L.s - .3, T.L.s + 2.2)); const ax = lerp(1500, 900, k) + 14 * Math.sin(t * 1.2), ay = 400 + 18 * Math.sin(t * 1.6); st.push(S(`<circle cx="${f1(ax - 190)}" cy="${f1(ay - 72)}" r="${f1(110 + 26 * Math.sin(t * 3))}" fill="url(#snow)" opacity=".7"/>`)); st.push(I('anglerfish', ax, ay, 400, { rot: 2 * Math.sin(t * 1.3) })); }
    const ufo0 = T.M.s + .3; if (t > ufo0 && t < ufo0 + 1.1) { const k = seg(t, ufo0, ufo0 + 1.1); st.push(I('ufo', lerp(-100, 1380, k), 130 + 20 * Math.sin(k * 9), 150, { rot: 8 * Math.sin(k * 12) })); }
    // presenter descends
    const pxx = lerp(420, 520, seg(t, a, e)), pyy = lerp(210, 400, eio(seg(t, a, e))), Hh = 56; st.push(S(PHs(pxx, pyy, Hh, swimPose(t, 64 + 6 * Math.sin(t * 1.2)), faceAt(t, t > T.K.s + 1.5 ? 'surprised' : 'neutral'), { fins: true }))); prBox(pxx, pyy + 40, Hh, 1.7);
    st.push(S(`<rect width="${W}" height="${H}" fill="#04052E" opacity="${f1(.25 * seg(t, a, e) * 100) / 100}"/>`));
    addUI('counter', [900, 22, 340, 84], counterUI(a - .3, t, `${Math.round(dd)} m`)); addUI('scale', [14, 54, 250, 580], scaleUI(a - .2, t, dd, 400, [0, 100, 200, 300, 400]));
    addUI('zone', [330, 22, 290, 84], slide(a, t, [0, -120], tw > .5 ? U.zoneChip(330, 22, 290, 84, 'Twilight Zone', '200 – 1,000 m') : U.zoneChip(330, 22, 290, 84, 'Sunlight Zone', '0 – 200 m')));
    const tT = T.M.s + .6; if (!process.env.MERGED && t > tT) addUI('next', [862, 380, 386, 180], slide(tT, t, [0, 140], U.panel(870, 410, 370, 140, 'Up Next', 150) + U.label(894, 470, 'The Twilight Zone', 31) + U.label(894, 506, '200 – 1,000 m down', 23, '#BFEFFF') + `<path d="M1170,470 l24,18 l-24,18" stroke="${GOLD}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`));
  }
  if (flash > 0) ui += `<rect width="${W}" height="${H}" fill="#fff" opacity="${f1(flash * 100) / 100}"/>`;
  return { st, ui, boxes, pres };
}

// ---------- audio cues
const C = (t, ty) => hit(t, ty);
for (let s = .2; s < T.D.s + .2; s += .33) C(s, 'step');
C(T.D.s + .25, 'crouch'); C(T.D.s + .5, 'jump'); C(T.D.s + 1.2, 'splash'); C(T.B.s, 'whoosh'); [0, 1, 2, 3].forEach((i) => C(T.B.s + i * (T.C.s - T.B.s) / 4, 'pop')); C(T.C.s + .3, 'whoosh'); C(T.D.s - .6, 'ding');
C(T.E1.s, 'bubbles'); C(T.E1.s + .5, 'card'); C(T.E2.s, 'pop'); C(T.F1.s, 'whoosh'); C(T.F1.e - .5, 'card'); for (let i = 1; i <= 10; i++) C(T.F1.e - .5 + (T.F2.e - T.F1.e + .2) * i / 10, 'pop'); C(T.F3.s, 'whoosh'); C(T.F3.s + .3, 'card'); C(T.J1.s, 'whoosh'); C(T.J1.s + .2, 'card'); C(T.J2.s, 'reveal'); C(T.J3.s, 'ding');
C(T.G0.s, 'whoosh'); C(T.G1.s, 'bubbles'); C(T.G3.s, 'pop'); C(T.H1.s + 1.6, 'reveal'); C(T.H1.s + 2.3, 'card'); C(T.H3.s + .3, 'pop'); C(T.H3.s + .8, 'pop'); C(T.H3.s + 1.3, 'pop'); C(T.I1.s, 'whoosh'); C(T.I1.s + 1, 'card'); C(T.I2.s - .2, 'card'); C(T.K.s, 'whoosh'); C(T.K2.s + .2, 'whoosh'); C(T.L.s, 'reveal'); C(T.M.s + .6, 'card'); C(T.M.s + .3, 'whoosh');
CUES.splice(0, CUES.length, ...CUES.filter((c) => c.type !== 'noop').sort((a, b) => a.t - b.t));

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

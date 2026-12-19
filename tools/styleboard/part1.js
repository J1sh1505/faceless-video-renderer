// Ocean Depth part 1 renderer. Usage: node part1.js <script.json> <timeline.json> <outDir> [fps|--check] [frameList]
// Draws every frame as SVG from the audio timeline, screenshots with Playwright, and runs an automatic UI overlap check.
const fs = require('fs'), path = require('path');
const L = require('./lib.js'), M = require('./lib2.js');
const [scriptPath, tlPath, outArg, mode = '30', listArg] = process.argv.slice(2);
const out = path.resolve(outArg); fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
const TL = JSON.parse(fs.readFileSync(tlPath, 'utf8')); const FPS = TL.fps, W = 1280, H = 720, TOTAL = TL.total;
const T = {}; TL.lines.forEach((l) => { T[l.id] = { s: l.start, e: l.end, text: l.text }; });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const f2 = (n) => +n.toFixed(2);
const kf = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], easeInOut((t - pts[i - 1][0]) / Math.max(1e-6, pts[i][0] - pts[i - 1][0]))); return pts[pts.length - 1][1]; };
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
const BG = [[0, '#59D3F0', '#1479C8'], [200, '#2E8BD8', '#154FA8'], [1000, '#27409A', '#08052E']];
const bgAt = (d) => { for (let i = 1; i < BG.length; i++) if (d <= BG[i][0]) { const k = (d - BG[i - 1][0]) / (BG[i][0] - BG[i - 1][0]); return [mix(BG[i - 1][1], BG[i][1], k), mix(BG[i - 1][2], BG[i][2], k)]; } return [BG[2][1], BG[2][2]]; };

// ---- layout slots (x,y,w,h). Every UI element lives in exactly one slot and slots never overlap.
const SLOT = { scale: [20, 86, 210, 540], counter: [240, 8, 320, 112], zone: [580, 8, 300, 116], gauge: [990, 8, 150, 190], card: [880, 408, 380, 200], caption: [232, 622, 828, 88], source: [20, 640, 196, 64], title: [300, 30, 680, 150] };
const rectOf = (s) => [s[0], s[1], s[0] + s[2], s[1] + s[3]];
const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
{ const k = Object.keys(SLOT); for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (hit(rectOf(SLOT[k[i]]), rectOf(SLOT[k[j]]))) { if (!(k[i] === 'title' || k[j] === 'title')) throw new Error(`slots overlap: ${k[i]} / ${k[j]}`); } }
const pop = (t, a, b) => { if (t < a || t > b) return 0; const i = easeOutBack(clamp((t - a) / 0.45)), o = clamp((b - t) / 0.28); return Math.max(0.001, i * Math.min(1, o)); };
const wrap = (svg, s, slot) => { if (s <= 0) return ''; const cx = slot[0] + slot[2] / 2, cy = slot[1] + slot[3] / 2; return `<g transform="translate(${cx},${cy}) scale(${f2(s)}) translate(${-cx},${-cy})" opacity="${f2(Math.min(1, s * 1.6))}">${svg}</g>`; };

// ---- timeline of the story
const splashT = T.S1.s + 1.6;
const DEPTH = [[0, 0], [splashT, 0], [T.S3.s, 3], [T.S5.s, 3], [T.S5.e, 30], [T.S6.s + 3.5, 40], [T.S7.s + 8.8, 214], [T.S8.s + 3, 232], [TOTAL, 236]];
const depthAt = (t) => kf(t, DEPTH);
const holdStart = TL.marks.hold_start, holdEnd = T.H6.s;
const zoneOf = (d) => (d < 200 ? ['Sunlight Zone', '0 – 200 m'] : ['Twilight Zone', '200 – 1,000 m']);
const envAt = (t) => { const i = Math.floor(t * FPS); let m = 0; for (let k = -1; k <= 1; k++) m = Math.max(m, TL.env[i + k] || 0); return m; };
const activeLine = (t) => TL.lines.find((l) => !l.pause && t >= l.start && t <= l.end);

// ---- captions (max 2 lines of ~46 chars, paged within a line)
function captionFor(t) {
  const l = activeLine(t); if (!l) return null;
  const words = l.text.split(' '), lines = []; let cur = '';
  words.forEach((w) => { if ((cur + ' ' + w).trim().length > 46) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) lines.push(cur);
  const pages = []; for (let i = 0; i < lines.length; i += 2) pages.push(lines.slice(i, i + 2));
  const total = lines.join('').length; let acc = 0; const marks = pages.map((p) => { const a = acc / total; acc += p.join('').length; return a; });
  const frac = (t - l.start) / (l.end - l.start); let pi = 0; marks.forEach((m, i) => { if (frac >= m) pi = i; });
  return pages[pi];
}

// ---- background: sky + sea + sand scroll up as the depth grows
function backdrop(t, d) {
  const s = d * 10, wy = 330 - s; let o = '';
  const [top, bot] = bgAt(d);
  o += `<defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6CCBFF"/><stop offset="1" stop-color="#DDF6FF"/></linearGradient></defs>`;
  o += `<rect width="${W}" height="${H}" fill="url(#sea)"/>`;
  if (wy > 0) {
    o += `<rect width="${W}" height="${f2(Math.min(H, wy + 2))}" fill="url(#sky)"/>` + M.sun(1070, 120 - s * 0, 46).replace(/cy="120"/g, `cy="${f2(120 - s)}"`) + M.cloud(220 + Math.sin(t * .1) * 30, 120 - s, 1) + M.cloud(760 + t * 3 % 200, 80 - s, .8);
    // simpler: re-draw sun at scrolled position
    let w = `M0,${f2(wy)} `; for (let x = 0; x <= W; x += 20) w += `L${x},${f2(wy + Math.sin(x * .03 + t * 2) * 5)} `; w += `L${W},${H} L0,${H}Z`;
    o += `<path d="${w}" fill="url(#sea)"/><path d="${w.replace(/L\d+,720 L0,720Z/, '')}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4"/>`;
  }
  const sandA = t < splashT ? 1 : clamp(1 - (d - 2) / 10); if (sandA > 0.01) o += `<g opacity="${f2(sandA)}"><path d="M-60,${f2(780 - s)} L-60,${f2(580 - s)} C80,${f2(540 - s)} 250,${f2(526 - s)} 400,${f2(526 - s)} C540,${f2(526 - s)} 620,${f2(600 - s)} 700,${f2(650 - s)} L780,${f2(780 - s)}Z" fill="#F3D9A0"/><path d="M80,${f2(540 - s)} C250,${f2(526 - s)} 330,${f2(524 - s)} 400,${f2(524 - s)} C520,${f2(526 - s)} 560,${f2(560 - s)} 600,${f2(580 - s)}" stroke="#E2BE7B" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
  return o;
}
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const BUB = Array.from({ length: 30 }, () => ({ x: rnd() * W, sp: 25 + rnd() * 60, r: 3 + rnd() * 8, o: rnd() * 800, ph: rnd() * 6 }));
function bubbles(t, d) { if (d < 0.5) return ''; const wy = 330 - d * 10, a = clamp(d / 3); let o = ''; BUB.forEach((b) => { const y = H + 20 - ((t * b.sp + b.o) % (H + 40)); if (y < wy + 10) return; const x = b.x + Math.sin(t * 1.3 + b.ph) * 10; o += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(b.r)}" fill="none" stroke="#CFF3FF" stroke-opacity="${f2(.5 * a)}" stroke-width="2"/>`; }); return o; }
function splash(t) { const u = t - splashT; if (u < 0 || u > 1.4) return ''; let o = ''; const k = clamp(u / 1.4); for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 11), v = 120 + (i % 3) * 40; o += `<circle cx="${f2(540 + Math.cos(a) * v * u * 1.2)}" cy="${f2(330 + Math.sin(a) * v * u * 1.4 + 420 * u * u)}" r="${f2(8 * (1 - k) + 2)}" fill="#fff" fill-opacity="${f2(.9 * (1 - k))}"/>`; } o += `<ellipse cx="540" cy="332" rx="${f2(30 + 150 * k)}" ry="${f2(8 + 14 * k)}" fill="none" stroke="#fff" stroke-width="5" stroke-opacity="${f2(1 - k)}"/>`; return o; }

const PH = 112, RECT = (x, y) => [x - 104, y - 122, x + 104, y + 182];
// ---- presenter: returns {svg, rect}
function presenter(t, d) {
  const sp = activeLine(t), talking = sp && envAt(t) > 0.18; const bob = Math.sin(t * 2.1) * 6;
  let pose = 'stand', face = 'neutral', x = 400, y = 351, glow = false, flip = false, extra = '';
  const swimW = t * 5;
  if (t < splashT - 0.9) { // on the beach
    y = 351 + Math.sin(t * 2) * 1.5;
    if (t < T.H1.s + 2.4) { pose = 'celebrate'; face = 'proud'; }
    else if (t < T.H2.s + 1.2) { pose = 'stand'; face = 'neutral'; }
    else if (t < T.H2.s + 2.6) { pose = 'point'; face = 'proud'; }
    else if (t < T.H2.e + 0.2) { pose = 'surprised'; face = 'proud'; }
    else if (t < holdEnd) { pose = 'stand'; face = 'hold'; const sh = clamp((t - holdStart - 22) / 14); x += Math.sin(t * 40) * 3 * sh; y += Math.cos(t * 37) * 2 * sh; }
    else if (t < T.B1.s) { pose = 'celebrate'; face = 'laugh'; }
    else if (t < T.B2.s) { pose = 'point'; face = 'proud'; }
    else if (t < T.B3.s) { pose = 'shrug'; face = 'neutral'; }
    else if (t < T.guess.e) { pose = 'stand'; face = 'confused'; extra = `<text x="${x + 76}" y="${y - 66}" class="fr" font-size="70" fill="${L.GOLD}" stroke="${L.NAVY}" stroke-width="8" paint-order="stroke">?</text>`; }
    else if (t < T.S1.s) { pose = 'celebrate'; face = 'proud'; }
    else { pose = 'stand'; face = 'proud'; }
    if (talking && face !== 'hold' && face !== 'laugh' && face !== 'confused') face = 'talk';
    return { svg: L.stickman({ x, y, H: PH, pose, face, acc: 'goggles', id: 'pr' }) + extra, rect: RECT(x, y) };
  }
  if (t < splashT + 1.2) { // jump into the water
    const u = clamp((t - (splashT - 0.9)) / 1.0); x = lerp(400, 540, u); y = 351 - 150 * Math.sin(Math.PI * Math.min(1, u)) + (u > 0.5 ? 0 : 0) + (u >= 1 ? lerp(0, 60, clamp((t - splashT) / 1.2)) : 0);
    pose = u < 1 ? 'celebrate' : { la: [-170, -176], ra: [40, 10], ll: [-15 + 14 * Math.sin(swimW), -25], rl: [10 - 14 * Math.sin(swimW), 30], body: -78 }; face = 'laugh';
    if (u >= 1) { const v = clamp((t - splashT) / 1.2); x = lerp(540, 440, easeInOut(v)); y = lerp(330, 432, easeInOut(v)); }
    return { svg: L.stickman({ x, y, H: PH, pose, face, acc: 'goggles', id: 'pr' }), rect: RECT(x, y) };
  }
  // underwater, upright and floating
  x = 440 + Math.sin(t * .8) * 14; y = 432 + bob; glow = d > 120; const flut = Math.sin(t * 6);
  const custom = (p) => ({ la: [-20, -20], ra: [20, 20], ll: [-9 + 5 * flut, -9 + 4 * flut], rl: [9 - 5 * flut, 9 - 4 * flut], ...p });
  pose = custom({}); face = 'proud';
  if (t < T.S2.s) { pose = custom({}); face = 'proud'; }
  else if (t < T.S3.s) { face = 'proud'; pose = custom({ ra: [95, 100] }); }
  else if (t < T.S4.s) { face = 'surprised'; pose = custom({ ra: [105, 96] }); extra = ''; }
  else if (t < T.S5.s) { face = 'confused'; pose = 'shrug'; }
  else if (t < T.S6.s) { face = 'surprised'; pose = 'surprised'; }
  else if (t < T.S7.s) { face = 'proud'; pose = custom({ ra: [90, 92] }); }
  else if (t < T.S8.s) { face = 'proud'; pose = custom({ la: [-150, -160] }); }
  else { face = 'surprised'; pose = custom({ ra: [150, 160] }); extra = `<text x="${x + 78}" y="${y - 70}" class="fr" font-size="64" fill="${L.GOLD}" stroke="${L.NAVY}" stroke-width="7" paint-order="stroke">!</text>`; }
  if (talking && face !== 'surprised' && face !== 'confused') face = 'talk';
  return { svg: L.stickman({ x, y, H: PH, pose, face, acc: 'goggles', glow, id: 'pr' }) + extra, rect: RECT(x, y) };
}

const CUES = [];
// ---- frame
function frame(t) {
  const d = depthAt(t), boxes = []; const ui = (id, slot, s) => { if (s > 0.05) boxes.push({ id, rect: rectOf(slot) }); };
  const act = (id, rect) => boxes.push({ id, rect, actor: true });
  let o = backdrop(t, d) + bubbles(t, d) + splash(t);
  const wy = 330 - d * 10;
  // reef (background) while shallow
  if (t > T.S1.s + 1.2 && d < 60) { const a = clamp(1 - (d - 2) / 14) * clamp((t - splashT) / 1); o += `<g opacity="${f2(a)}" transform="translate(0,${f2(Math.max(0, d * 6))})"><path d="M0,720 L0,650 C120,630 300,670 460,650 C620,630 780,670 880,640 L880,720Z" fill="#E9C98A" opacity=".9"/>${M.coral({ x: 270, y: 665, s: 1.2, kind: 0 })}${M.coral({ x: 340, y: 668, s: 1.0, c: '#FFA94D', c2: '#FFD08A', kind: 1 })}${M.coral({ x: 560, y: 662, s: 1.3, c: '#C77DFF', c2: '#E3B8FF', kind: 2 })}${M.coral({ x: 690, y: 664, s: 1.1, kind: 0, c: '#FF8A6B', c2: '#FFB59B' })}${M.coral({ x: 790, y: 660, s: 1.2, kind: 1, c: '#FF6B8E', c2: '#FF9BB0' })}</g>`; }
  // creatures per scene
  if (t >= T.S2.s && t < T.S3.s - 0.2) { const k = fade(t, T.S2.s, T.S3.s - 0.2); const cx = lerp(760, 690, (t - T.S2.s) / (T.S3.e - T.S2.s)), ty = 500 + Math.sin(t) * 6; o += op(M.clownfish({ x: cx, y: 255 + Math.sin(t * 2) * 8, s: 1.1, flip: true }) + L.label(cx - 62, 318, 'Clownfish') + M.turtle({ x: lerp(800, 700, (t - T.S2.s) / 8), y: ty, s: .95, flip: false }) + L.label(660, 566, 'Sea turtle'), k); act('clownfish', [cx - 90, 215, cx + 90, 345]); act('turtle', [620, ty - 70, 860, 595]); }
  if (t >= T.S3.s && t < T.S5.s) { const k = fade(t, T.S3.s, T.S5.s - 0.2); const wyD = 330 - d * 10; o += op(L.duck({ x: 780, y: wyD + 4 + Math.sin(t * 2) * 3, s: 1.3 }) + L.label(730, wyD + 72, 'Rubber duck', 'easter egg'), k); act('duck', [725, wyD - 50, 870, wyD + 110]); }
  if (t >= T.S5.s - 0.5 && t < T.S6.s) { const u = clamp((t - (T.S5.s - 0.5)) / (T.S5.e - T.S5.s + 1.2)); const wx = lerp(1180, 470, easeInOut(u)); o += M.whale({ x: wx, y: 200 + Math.sin(t * 1.5) * 5, s: .85 }) + L.label(wx - 60, 282, 'Blue whale'); act('whale', [wx - 190, 126, wx + 200, 304]); }
  if (t >= T.S8.s + 1.0) { const a = fade(t, T.S8.s + 1.0, TOTAL, 1.2, .1); o += op(`${L.halo(760, 560, 90, '#35C8F5', .55)}<circle cx="760" cy="560" r="12" fill="#6FE0FF"/><circle cx="760" cy="560" r="5" fill="#fff"/>`, a * (.6 + .4 * Math.sin(t * 5))); act('glow', [680, 500, 840, 620]); }
  // presenter
  const P = presenter(t, d); o += P.svg; act('presenter', P.rect);
  // globe actor in basics
  if (t >= T.B1.s && t < T.B2.s) { const k = fade(t, T.B1.s, T.B2.s); o += op(L.globe(660, 300, 80) + L.small(660, 410, 'Planet Earth', 22, 'middle'), k); act('globe', [570, 205, 750, 430]); }
  if (t >= T.B3.s && t < T.S1.s - 0.3) { const k = fade(t, T.B3.s, T.S1.s - 0.3); const n = t < T.guess.e ? 0 : clamp((t - T.B4.s) / 5); o += op(M.busIcon(600, 300, 1.6) + (n > 0.02 ? M.busIcon(600, 250, 1.6) + M.busIcon(600, 200, 1.6) : ''), k); act('buses', [595, n > 0.02 ? 195 : 295, 710, 380]); }
  // ---------- UI
  const full = t < T.S1.s - 0.3; // basics use the full-range scale, sunlight the zoomed one
  const sc1 = pop(t, T.B1.s, T.S1.s - 0.3), sc2 = pop(t, T.S1.s - 0.1, 999);
  if (sc1 > 0) { const pins = []; if (t >= T.B2.s) pins.push({ d: 3688, label: 'Average 3,700' }); if (t >= T.B4.s - 0.5) pins.push({ d: 10935, label: 'Deepest 10,935', color: '#FFD34A' }); o += wrap(M.depthScale2(20, 130, 480, { mode: 'full', pins }), sc1, SLOT.scale); ui('scale', SLOT.scale, sc1); }
  if (sc2 > 0) { const pins = []; if (t >= T.S4.s) pins.push({ d: 3, label: 'Pool 3 m', color: '#8BE3FF' }); if (t >= T.S6.s) pins.push({ d: 40, label: 'Scuba ~40 m', color: '#BDF29A' }); if (t >= T.S7.s) pins.push({ d: 214, label: 'Record 214 m', color: '#FFD34A' }); if (t >= T.S2.s) pins.push({ d: 200, label: 'Zone ends', color: '#FFFFFF' }); o += wrap(M.depthScale2(20, 130, 480, { mode: 'zoom', max: 250, d, pins }), sc2, SLOT.scale); ui('scale', SLOT.scale, sc2); }
  const cp = pop(t, splashT + 1.0, 999); if (cp > 0) { o += wrap(L.depthCounter(250, 30, Math.round(d), 300), cp, SLOT.counter); ui('counter', SLOT.counter, cp); }
  const zi = d < 200 ? 0 : 1, zt = zi === 0 ? splashT + 1.5 : T.S7.s + 9.5; const zname = zoneOf(d);
  const zp = zi === 0 ? pop(t, zt, T.S7.s + 9.5) : pop(t, zt, 999); if (zp > 0) { o += wrap(L.panel(590, 30, 280, 90, 'Zone', { tabw: 90 }) + L.small(610, 80, zname[0], 26).replace('class="nu"', 'class="fr"') + L.small(610, 106, zname[1], 19), zp, SLOT.zone); ui('zone', SLOT.zone, zp); }
  const gp = pop(t, T.S6.s, 999); if (gp > 0) { o += wrap(L.gauge(1000, 30, 'Pressure', `~${Math.round(1 + d / 10)}x`, clamp(.08 + .87 * Math.log10(1 + d) / Math.log10(11000))), gp, SLOT.gauge); ui('gauge', SLOT.gauge, gp); }
  // cards share one slot; windows never overlap
  const cards = [
    [T.H2.e, holdEnd - 0.05, () => M.cardTimer(Math.max(0, t - holdStart), t >= T.H5.s, t >= T.H5.e - 3), 'timer'],
    [holdEnd, T.B1.s - 0.05, () => M.cardText('Your turn!', ['How long did you last?', 'Tell us in the comments!'], { icon: 'star' }), 'comment'],
    [T.B1.s, T.B2.s - 0.05, () => M.cardText('Ocean Facts', ['Over 70% of Earth\'s surface', 'About 97% of Earth\'s water'], { icon: 'bulb' }), 'facts'],
    [T.B2.s, T.B3.s - 0.05, () => M.cardText('Average Depth', ['About 3,700 m', 'Nearly 4 kilometres!'], { icon: 'trophy', big: '' }), 'avg'],
    [T.B3.s, T.guess.e - 0.05, () => M.cardText('Guess!', ['How many school buses', 'to reach the bottom?'], { icon: 'warn' }) + M.ring(1190, 560, 34, clamp((t - T.guess.s) / (T.guess.e - T.guess.s)), String(Math.max(1, Math.ceil(T.guess.e - t)))), 'guess'],
    [T.B4.s, T.S1.s - 0.05, () => M.cardText('Answer', ['3,688 m ÷ 12 m per bus'], { icon: 'trophy', big: '~300 buses' }), 'answer'],
    [T.S3.s, T.S4.s - 0.05, () => M.cardText('Fun Fact!', ['1992: ~29,000 bath toys', 'spilled into the Pacific'], { icon: 'star' }) + L.duck({ x: 1190, y: 566, s: .8 }), 'duckfact'],
    [T.S4.s, T.S5.s - 0.05, () => M.cardText('Your turn!', ['How deep have you swum?', 'A pool is ~3 m. Tell us!'], { icon: 'star' }), 'swim'],
    [T.S5.s, T.S6.s - 0.05, () => M.cardText('Size Comparison', ['Blue whale: around 30 m', 'School bus: about 12 m'], { icon: 'bulb' }) + M.busIcon(1170, 552, .8), 'whalecard'],
    [T.S6.s, T.S7.s - 0.05, () => M.cardText('Scuba Divers', ['Usually stop at about 40 m'], { icon: 'warn', big: '~40 m' }), 'scuba'],
    [T.S7.s, T.S8.s + 1.5, () => M.cardText('One-Breath Record', ['Herbert Nitsch, 2007', 'No air tank at all!'], { icon: 'trophy', big: '214 m' }), 'record'],
    [T.S8.s + 1.55, TOTAL, () => M.cardText('Up Next', ['Part 2: the Twilight Zone', '200 to 1,000 metres down'], { icon: 'star' }), 'next'],
  ];
  cards.forEach(([a, b, fn, id]) => { CUES.push({ t: a, type: 'card', id }); const s = pop(t, a, b); if (s > 0) { o += wrap(fn(), s, SLOT.card); ui('card:' + id, SLOT.card, s); } });
  // title card
  if (t < 3) { const k = clamp(Math.min((t - .2) / .4, (3 - t) / .5)); if (k > 0.02) { o += `<g opacity="${f2(k)}"><text x="640" y="104" text-anchor="middle" class="fr" font-size="76" fill="#fff" stroke="${L.NAVY}" stroke-width="9" paint-order="stroke">Ocean Depth</text><text x="640" y="150" text-anchor="middle" class="fr" font-size="32" fill="${L.GOLD}" stroke="${L.NAVY}" stroke-width="5" paint-order="stroke">Part 1: From the beach to 214 m</text></g>`; ui('title', SLOT.title, k); } }
  // caption + source
  const cap = captionFor(t); if (cap) { o += M.caption(cap); ui('caption', SLOT.caption, 1); }
  const srcOn = t > T.B1.s; if (srcOn) { o += `<rect x="14" y="646" width="168" height="62" rx="12" fill="#0B1030" fill-opacity=".55"/><text x="26" y="662" class="nu" font-size="18" fill="#E6F2FF">Sources:</text><text x="26" y="682" class="nu" font-size="18" fill="#E6F2FF">NOAA, Guinness,</text><text x="26" y="700" class="nu" font-size="18" fill="#E6F2FF">Smithsonian</text>`; ui('source', SLOT.source, 1); }
  return { svg: o, boxes };
}
function fade(t, a, b, fi = .5, fo = .5) { return clamp(Math.min((t - a) / fi, (b - t) / fo)); }
function op(svg, o) { return o > 0.01 ? `<g opacity="${f2(o)}">${svg}</g>` : ''; }

// ---- overlap check (runs on every frame, no screenshots needed)
function check(t, boxes) { const bad = []; for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i], b = boxes[j]; if (a.actor && b.actor && /^(globe|buses|glow)$/.test(a.id + '|' + b.id) ) continue; if (hit(a.rect, b.rect)) bad.push([a.id, b.id]); } return bad; }
if (mode === '--check') {
  const viol = {}; for (let i = 0; i < TOTAL * FPS; i += 1) { const t = i / FPS, fr = frame(t); check(t, fr.boxes).forEach((p) => { const k = p.join(' x '); (viol[k] = viol[k] || []).push(+t.toFixed(2)); }); }
  const keys = Object.keys(viol); keys.forEach((k) => console.log('OVERLAP', k, 'from', viol[k][0], 's to', viol[k][viol[k].length - 1], 's (', viol[k].length, 'frames)'));
  console.log(keys.length ? `${keys.length} overlapping pair(s)` : 'No overlaps in any frame'); fs.writeFileSync(path.join(out, 'overlap-report.json'), JSON.stringify(viol, null, 1)); const seen = {}; const cues = CUES.filter((c) => (seen[c.id] ? false : (seen[c.id] = true))); cues.push({ t: splashT, type: 'splash' }, { t: holdStart, type: 'holdstart' }, { t: holdEnd, type: 'holdend' }, { t: T.guess.s, type: 'guess', end: T.guess.e }, { t: T.S8.s + 1.0, type: 'glow' }); fs.writeFileSync(path.join(out, 'cues.json'), JSON.stringify(cues)); process.exit(keys.length ? 1 : 0);
}
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  fs.writeFileSync(path.join(out, 'host.html'), `<html><body style="margin:0;background:#000"><style>${L.FONT_CSS('file://' + __dirname)}</style><div id="c"></div></body></html>`);
  await p.goto('file://' + path.join(out, 'host.html')); await p.evaluate(() => document.fonts.load('700 20px Fredoka').then(() => document.fonts.load('700 20px Nunito'))); await p.waitForTimeout(300);
  const only = listArg ? listArg.split(',').map(Number) : null; const N = Math.ceil(TOTAL * FPS), t0 = Date.now();
  for (let i = 0; i < N; i++) { if (only && !only.includes(i)) continue; const fr = frame(i / FPS); await p.evaluate((s) => { document.getElementById('c').innerHTML = s; }, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${fr.svg}</svg>`); await p.screenshot({ path: path.join(out, 'frames', String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 88 }); if (i % 300 === 0) console.log('frame', i, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  await b.close();
})();

// 20 s animated UI demo. Usage: node clip.js <outDir> [fps]   -> frames/*.jpg + blips.json (ffmpeg step is in clip.sh)
const fs = require('fs'), path = require('path'), L = require('./lib.js');
const out = path.resolve(process.argv[2] || '../../out/clip'); const FPS = +(process.argv[3] || 30), DUR = 20, W = 1280, H = 720;
fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const kf = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], easeInOut((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]))); return pts[pts.length - 1][1]; };
const DEPTH = [[0, 0], [3, 200], [7, 1000], [12, 4000], [15.5, 6000], [19, 10935]];
const depthAt = (t) => kf(t, DEPTH);
const MARKS = [[0, 0], [200, .12], [1000, .36], [4000, .62], [6000, .82], [10935, 1]];
const fracAt = (d) => { for (let i = 1; i < MARKS.length; i++) if (d <= MARKS[i][0]) return lerp(MARKS[i - 1][1], MARKS[i][1], (d - MARKS[i - 1][0]) / (MARKS[i][0] - MARKS[i - 1][0])); return 1; };
const mix = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
const BG = [[0, '#7FF0F5', '#1479C8'], [200, '#2E8BD8', '#154FA8'], [1000, '#27409A', '#08052E'], [4000, '#1D1458', '#05031F'], [10935, '#2B1E70', '#040015']];
const bgAt = (d) => { for (let i = 1; i < BG.length; i++) if (d <= BG[i][0]) { const k = (d - BG[i - 1][0]) / (BG[i][0] - BG[i - 1][0]); return [mix(BG[i - 1][1], BG[i][1], k), mix(BG[i - 1][2], BG[i][2], k)]; } return [BG[4][1], BG[4][2]]; };
const zone = (d) => (d < 200 ? ['Sunlight Zone', '0 – 200 m'] : d < 1000 ? ['Twilight Zone', '200 – 1,000 m'] : d < 4000 ? ['Midnight Zone', '1,000 – 4,000 m'] : d < 6000 ? ['Abyssal Zone', '4,000 – 6,000 m'] : ['Hadal Zone', '6,000 – 10,935 m']);
const tempAt = (d) => kf(d, [[0, 20], [200, 12], [1000, 4], [4000, 2], [10935, 1]]); // piecewise by depth via kf (x is depth)
const BLIPS = [];
function pop(t, t0, t1, mark = true) { if (t < t0 || t > t1) return 0; const a = easeOutBack(clamp((t - t0) / 0.45)), b = clamp((t1 - t) / 0.3); return Math.max(0.001, a * Math.min(1, b)); }
const wrap = (svg, s, cx, cy) => (s > 0 ? `<g transform="translate(${cx},${cy}) scale(${f2(s)}) translate(${-cx},${-cy})" opacity="${f2(Math.min(1, s * 1.6))}">${svg}</g>` : '');
const f2 = (n) => +n.toFixed(3);
const fade = (t, a, b, fi = .5, fo = .5) => clamp(Math.min((t - a) / fi, (b - t) / fo));
const op = (svg, o) => (o > 0.01 ? `<g opacity="${f2(o)}">${svg}</g>` : '');

// deterministic bubbles / marine snow
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const BUB = Array.from({ length: 34 }, () => ({ x: rnd() * W, s: 30 + rnd() * 70, r: 3 + rnd() * 9, o: rnd() * 800, ph: rnd() * 6 }));
const SNOW = Array.from({ length: 60 }, () => ({ x: rnd() * W, y: rnd() * H, r: 1 + rnd() * 2.2, s: 10 + rnd() * 30 }));
[0.3, 0.9, 3.9, 7.4, 8.1, 12.1, 16.4, 5.1].forEach((b) => BLIPS.push(b));

function frame(t) {
  const d = depthAt(t), [top, bot] = bgAt(d);
  let o = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bg)"/>`;
  // light rays fade with depth
  const rays = clamp(1 - d / 700); if (rays > .01) o += `<g opacity="${f2(.14 * rays)}">${[250, 520, 760].map((x, i) => `<path d="M${x + Math.sin(t * .4 + i) * 20},0 L${x + 140},0 L${x + 330},720 L${x - 120},720Z" fill="#fff"/>`).join('')}</g>`;
  // bubbles rising (we are descending)
  const bc = d < 1000 ? '#CFF3FF' : '#9FB8FF';
  BUB.forEach((b) => { const y = H + 20 - ((t * b.s + b.o) % (H + 40)), x = b.x + Math.sin(t * 1.3 + b.ph) * 10; o += `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(b.r)}" fill="none" stroke="${bc}" stroke-opacity=".5" stroke-width="2"/><circle cx="${f2(x - b.r * .3)}" cy="${f2(y - b.r * .3)}" r="${f2(b.r * .25)}" fill="${bc}" fill-opacity=".35"/>`; });
  if (d > 600) SNOW.forEach((p) => { const y = (p.y - t * p.s * 1.2) % H; o += `<circle cx="${p.x}" cy="${f2(y < 0 ? y + H : y)}" r="${p.r}" fill="#fff" fill-opacity=".35"/>`; });
  // seabed rising at the end
  const sea = clamp((t - 15.8) / 3.5); if (sea > 0) { const y = lerp(300, 0, easeInOut(sea)); o += `<g transform="translate(0,${f2(y)})"><path d="M0,720 C100,600 220,560 330,630 C400,670 430,700 460,720Z" fill="#2A2F7A" opacity=".8"/><path d="M820,720 C900,610 1030,560 1130,610 C1200,640 1250,690 1280,720Z" fill="#2A2F7A" opacity=".8"/></g>`; }
  // ----- creatures
  o += L.GHOST_DEFS;
  if (t > 6 && t < 18) o += op(L.ghost(L.angler({ x: 260 + Math.sin(t * .3) * 20, y: 180, s: .6 }) + L.grenadier({ x: 1000 - t * 8, y: 470, s: .8, flip: true })), fade(t, 6, 18, 1, 1) * (d > 800 ? 1 : 0));
  // duck rises away
  if (t < 3.8) o += op(L.duck({ x: 860 - t * 14, y: lerp(70, -90, easeInOut(clamp((t - .8) / 3))), s: 1.3 }) + (t < 2.2 ? L.label(790 - t * 14, 150, 'Rubber duck', 'easter egg') : ''), fade(t, 0, 3.8, .1, .5));
  // blue reef fish across
  if (t < 4.6) o += op(L.smallfish({ x: lerp(1000, 230, clamp((t - .3) / 4)), y: 480 + Math.sin(t * 3) * 10, s: 1.0, flip: true }), fade(t, .3, 4.6));
  // jellyfish
  if (t > 3.4 && t < 8.6) o += op(L.jelly({ x: 1010, y: 520 - (t - 3.4) * 40 + Math.sin(t * 2) * 8, s: 1.4 }) + L.jelly({ x: 190, y: 560 - (t - 3.4) * 30, s: .9 }), fade(t, 3.4, 8.6));
  // UFO easter egg
  if (t > 4.8 && t < 7.4) o += op(L.ufo({ x: lerp(1020, 880, clamp((t - 4.8) / 2.5)), y: 300 + Math.sin(t * 4) * 8, s: 1.3 }) + L.label(900, 372, 'USO?', 'easter egg'), fade(t, 4.8, 7.4, .4, .4));
  // anglerfish
  if (t > 7.2 && t < 12.8) { const x = lerp(1500, 860, easeInOut(clamp((t - 7.2) / 1.6))) + Math.sin(t * 2) * 6; o += op(L.angler({ x, y: 400 + Math.sin(t * 1.6) * 10, s: 1.4 }) + L.label(x + 50, 575, 'Anglerfish', 'Midnight Zone'), fade(t, 7.2, 12.8, .3, .6)); }
  // dumbo octopus
  if (t > 11.8 && t < 16.8) { const x = lerp(1420, 700, easeInOut(clamp((t - 11.8) / 1.8))); o += op(L.dumbo({ x, y: 200 + Math.sin(t * 2) * 12, s: 1.2 }) + L.label(x - 30, 390, 'Dumbo Octopus', 'Abyssal Zone'), fade(t, 11.8, 16.8, .3, .6)); }
  // grenadier + crabs at bottom
  if (t > 15) o += op(L.grenadier({ x: lerp(-200, 190, easeInOut(clamp((t - 15) / 2.5))), y: 560 + Math.sin(t * 2) * 8, s: 1.0 }) + L.label(120, 635, 'Grenadier Fish', 'Deep sea') + L.crab({ x: 1180, y: 560, s: 1.1 }), fade(t, 15, 20, .6, .1));
  // ----- presenter
  const w = t * 5, bob = Math.sin(t * 2) * 10;
  let pose, face, px = 430, py = 340 + bob, glow = d > 500, id = 'pr';
  if (t < 7.4) { pose = { la: [-170, -176], ra: [40 + 10 * Math.sin(w), 10], ll: [-15 + 14 * Math.sin(w), -25 + 14 * Math.sin(w - .6)], rl: [10 - 14 * Math.sin(w), 30 - 14 * Math.sin(w - .6)], body: -78 + 3 * Math.sin(w) }; face = t < 3.4 ? 'proud' : (t > 5 ? 'confused' : 'neutral'); py = 330 + bob; px = 430 + Math.sin(t) * 30; }
  else if (t < 12) { pose = 'surprised'; face = t < 9 ? 'surprised' : 'panic'; px = 420; }
  else if (t < 16.3) { pose = 'shrug'; face = (Math.floor(t * 6) % 2) ? 'talk' : 'neutral'; px = 400; }
  else { pose = 'point'; face = 'worried'; px = 380; }
  o += L.stickman({ x: px, y: py, H: 120, pose, face, acc: 'goggles', glow, id });
  if (t > 7.4 && t < 8.6) o += `<text x="${px + 70}" y="${py - 70}" class="fr" font-size="64" fill="${L.GOLD}" stroke="${L.NAVY}" stroke-width="7" paint-order="stroke" transform="rotate(${f2(Math.sin(t * 30) * 6)} ${px + 70} ${py - 70})">!</text>`;
  // ----- UI
  const ui = clamp((t - .15) / .5);
  const sc = pop(t, .1, 99); o += wrap(L.depthScale(34, 130, 480, fracAt(d)), sc, 60, 370) + wrap(`<rect x="24" y="86" width="100" height="38" rx="19" fill="#0A6BE0" stroke="${L.NAVY}" stroke-width="4"/><text x="74" y="113" text-anchor="middle" class="fr" font-size="23" fill="#fff">Depth</text>`, sc, 74, 105);
  o += wrap(L.depthCounter(150, 30, Math.round(d), 320), pop(t, .3, 99), 310, 75);
  const [zn, zr] = zone(d); const zi = t >= 15.5 ? 4 : t >= 12 ? 3 : t >= 7 ? 2 : t >= 3.6 ? 1 : 0, zt0 = [0.6, 3.6, 7.5, 12.1, 15.6][zi];
  o += wrap(L.panel(500, 30, 290, 94, 'Zone', { tabw: 90 }) + L.small(520, 82, zn, 26, 'start').replace('class="nu"', 'class="fr"') + L.small(520, 108, zr, 19), pop(t, zt0, [3.6, 7.5, 12.1, 15.6, 99][zi]), 645, 77);
  if (t > 3.2) { o += wrap(L.gauge(1000, 30, 'Pressure', `~${Math.round(1 + d / 10).toLocaleString('en-US')}x`, clamp(.08 + .87 * Math.log10(1 + d) / Math.log10(11000))) + L.thermo(1138, 30, `~${Math.round(tempAt(d))}°C`, clamp((tempAt(d) - 1) / 20)), pop(t, 3.2, 99), 1130, 120); }
  // info cards
  o += wrap(L.factCard(910, 500, 340, 170, 'Ocean Facts', 'The ocean covers about', '71%', 'bulb') + L.globe(1180, 600, 44) + L.small(1020, 650, 'of our planet', 18), pop(t, .9, 3.6), 1080, 585);
  o += wrap(L.factCard(910, 500, 340, 170, 'Pressure!', 'About +1 atmosphere', '', 'warn') + L.small(930, 590, 'every 10 m you go down', 20) + L.sub(1150, 635, 1.1), pop(t, 8.4, 11.8), 1080, 585);
  const sizeCard = `<g>${L.panel(780, 470, 470, 220, 'Size Comparison', { tabw: 200 })}<g transform="translate(800,520) scale(.9)"><path d="M0,26 C10,-14 80,-30 160,-10 C200,0 230,-20 266,-46 C270,-22 262,-2 240,8 C262,16 272,34 280,50 C250,36 220,26 196,30 C140,52 30,60 0,26Z" fill="#7FB4FF"/><path d="M6,30 C40,56 140,52 196,30 C150,38 60,40 6,30Z" fill="#BFD9FF"/><circle cx="32" cy="14" r="5" fill="#0B1030"/></g><rect x="800" y="620" width="96" height="36" rx="7" fill="#FFC82E" stroke="${L.NAVY}" stroke-width="4"/><circle cx="820" cy="660" r="8" fill="#333"/><circle cx="878" cy="660" r="8" fill="#333"/>${L.stickman({ x: 1200, y: 625, H: 26, pose: 'stand', id: 'sz' })}<rect x="1030" y="500" width="205" height="30" rx="13" fill="#fff"/>${L.small(1132, 521, 'Blue whale: up to ~30 m', 16, 'middle', '#0A2A6C')}<rect x="925" y="612" width="190" height="30" rx="13" fill="#fff"/>${L.small(1020, 633, 'School bus: ~12 m', 16, 'middle', '#0A2A6C')}<rect x="1100" y="662" width="140" height="28" rx="13" fill="#fff"/>${L.small(1170, 682, 'You: ~1.8 m', 16, 'middle', '#0A2A6C')}</g>`;
  o += wrap(sizeCard, pop(t, 12.6, 16), 1015, 580);
  o += wrap(L.factCard(900, 480, 350, 190, 'Deepest Point', 'Challenger Deep, Mariana Trench', '~10,935 m', 'trophy'), pop(t, 16.6, 99), 1075, 575);
  o += wrap(L.locationMap(940, 200, 310, 130, 'Mariana Trench', .76, .5), pop(t, 17.2, 99), 1095, 265);
  // source tag
  o += `<text x="34" y="708" class="nu" font-size="17" fill="#CFE7FF" fill-opacity=".85">Draft figures to verify · NOAA Ocean Exploration</text>`;
  // title card in first second
  if (t < 2.4) o += op(`<text x="${W / 2}" y="${H / 2 + 20}" text-anchor="middle" class="fr" font-size="76" fill="#fff" stroke="${L.NAVY}" stroke-width="9" paint-order="stroke">Ocean Depth</text><text x="${W / 2}" y="${H / 2 + 62}" text-anchor="middle" class="fr" font-size="30" fill="${L.GOLD}" stroke="${L.NAVY}" stroke-width="5" paint-order="stroke">How deep does it go?</text>`, fade(t, 0, 2.4, .01, .8));
  return o;
}

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: H } });
  const base = 'file://' + __dirname;
  fs.writeFileSync(path.join(out, 'host.html'), `<html><body style="margin:0;background:#000"><style>${L.FONT_CSS(base)}</style><div id="c"></div></body></html>`);
  await p.goto('file://' + path.join(out, 'host.html')); await p.evaluate(() => document.fonts.load('700 20px Fredoka').then(() => document.fonts.load('700 20px Nunito'))); await p.waitForTimeout(300);
  const only = process.argv[4] ? process.argv[4].split(',').map(Number) : null;
  const N = DUR * FPS; const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    if (only && !only.includes(i)) continue;
    const t = i / FPS; const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${frame(t)}</svg>`;
    await p.evaluate((s) => { document.getElementById('c').innerHTML = s; }, svg);
    await p.screenshot({ path: path.join(out, 'frames', String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 88 });
    if (i % 60 === 0) console.log('frame', i, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  fs.writeFileSync(path.join(out, 'blips.json'), JSON.stringify(BLIPS)); await b.close();
})();

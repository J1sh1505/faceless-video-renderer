// Usage: node build.js <outDir>   -> writes style board PNGs (needs the pre-installed Playwright)
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const out = path.resolve(process.argv[2] || '../../out/styleboard');
fs.mkdirSync(out, { recursive: true });
const BASE = 'file://' + __dirname;
const svg = (w, h, body, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>${L.FONT_CSS(BASE)}</style>${bg}${body}</svg>`;
const cap = (x, y, t, c = '#555', s = 18) => `<text x="${x}" y="${y}" class="nu" font-size="${s}" fill="${c}" text-anchor="middle">${t}</text>`;
const bar = (w, t, c = '#222') => `<text x="30" y="46" class="fr" font-size="30" fill="${c}">${t}</text>`;
const sheets = {};

// ---- 1. presenter sheet
{
  const W = 1920, Hh = 1560; let o = `<rect width="${W}" height="${Hh}" fill="#F9FBFA"/>` + bar(W, 'Presenter sheet: master stick-man, accessories, expressions, poses');
  [['plain', null, 'Base'], ['goggles', 'goggles', 'Ocean: goggles'], ['helmet', 'helmet', 'Space: helmet + visor']].forEach(([n, a, t], i) => {
    const x = 400 + i * 560; o += L.stickman({ x, y: 200, H: 140, acc: a, id: 'v' + i }) + `<rect x="${x - 190}" y="416" width="380" height="14" fill="#C5B5A5"/><line x1="${x - 190}" y1="416" x2="${x + 190}" y2="416" stroke="#0A0A0A" stroke-width="7"/>` + cap(x, 465, t, '#333', 22);
  });
  o += `<text x="30" y="520" class="fr" font-size="24" fill="#444">Expressions (face only changes)</text>`;
  L.FACES.forEach((fk, i) => { const x = 130 + i * 235; o += L.stickman({ x, y: 620, H: 100, face: fk, id: 'f' + i }) + cap(x, 800, fk, '#333', 20); });
  o += `<text x="30" y="880" class="fr" font-size="24" fill="#444">Poses (same limbs, new angles)</text>`;
  const poses = [['stand', 'neutral'], ['point', 'talk'], ['surprised', 'surprised'], ['shrug', 'confused'], ['walk', 'neutral'], ['swim', 'neutral'], ['celebrate', 'laugh'], ['hide', 'panic']];
  poses.forEach(([p, fk], i) => { const x = 130 + i * 235, sw = p === 'swim'; o += L.stickman({ x: x, y: sw ? 1160 : 1030, H: 100, pose: p, face: fk, acc: sw ? 'goggles' : null, id: 'p' + i }) + cap(x, 1290, p); });
  o += cap(960, 1420, 'Line weight 0.06 H everywhere. No hands, feet, hair or colour on the body. Head 40% of height.', '#777', 16);
  sheets.presenter = [W, Hh, o];
}

// ---- 2. creature sheet (dark, ref 2 palette)
{
  const W = 1920, Hh = 1080; const g = '<defs><linearGradient id="bgc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#37286B"/><stop offset=".5" stop-color="#1A1050"/><stop offset="1" stop-color="#040015"/></linearGradient></defs>';
  let o = g + `<rect width="${W}" height="${Hh}" fill="url(#bgc)"/>`;
  o += `<path d="M0,900 C200,760 330,850 480,780 C560,740 640,820 700,1080 L0,1080Z" fill="#2A2F7A" opacity=".7"/><path d="M1300,1080 C1380,860 1500,800 1620,760 C1760,730 1850,860 1920,820 L1920,1080Z" fill="#2A2F7A" opacity=".7"/>`;
  o += L.GHOST_DEFS + L.ghost(L.angler({ x: 160, y: 160, s: 0.9 }) + L.grenadier({ x: 1000, y: 220, s: 1.1, flip: true }) + L.angler({ x: 1500, y: 790, s: 0.9, flip: true })) + L.trail('M1050,380 C900,470 1000,560 800,600 S640,520 560,640') + L.trail('M1250,560 C1330,660 1180,760 1100,880', '#7C8CFF') + L.angler({ x: 1180, y: 330, s: 2.0 }) + L.label(1220, 590, 'Anglerfish', '1,000 – 4,000 m');
  o += L.dumbo({ x: 330, y: 560, s: 2.3 }) + L.label(290, 800, 'Dumbo Octopus', '3,000 – 4,000 m');
  o += L.grenadier({ x: 800, y: 820, s: 2.3 }) + L.label(900, 900, 'Grenadier Fish', '400 – 4,800 m');
  o += L.crab({ x: 340, y: 230, s: 1.7 }) + L.crab({ x: 520, y: 330, s: 1.3 }) + L.jelly({ x: 800, y: 270, s: 1.7 }) + L.label(760, 420, 'Jellyfish');
  [[640, 640, 9], [690, 690, 6], [1000, 450, 12], [1120, 820, 7], [60, 400, 6], [1560, 880, 8], [1700, 460, 10], [940, 140, 5]].forEach(([x, y, r]) => o += `<circle cx="${x}" cy="${y}" r="${r}" fill="#221B5E" stroke="#3B3490" stroke-width="2"/>`);
  o += L.ufo({ x: 1700, y: 150, s: 1.1 }) + L.label(1640, 220, 'USO?', 'easter egg') + L.duck({ x: 1650, y: 960, s: 1.1 });
  o += `<text x="30" y="46" class="fr" font-size="30" fill="#fff">Creature sheet: outline-free colourful shapes, soft edges, glow (reference 2)</text>`;
  sheets.creatures = [W, Hh, o];
}

// ---- 3. scenes with adaptive UI
function bgDefs(id, stops) { return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`; }
const bubbles = (n, seed, W, Hh, c = '#CFF3FF') => { let s = seed, r = () => (s = (s * 16807) % 2147483647) / 2147483647, o = ''; for (let i = 0; i < n; i++) { const rr = 3 + r() * 10; o += `<circle cx="${r() * W}" cy="${r() * Hh}" r="${rr}" fill="none" stroke="${c}" stroke-opacity=".5" stroke-width="2"/><circle cx="${r() * W}" cy="${r() * Hh}" r="${rr * .35}" fill="${c}" fill-opacity=".25"/>`; } return o; };
{ // A: sunlight zone
  const W = 1280, Hh = 720; let o = bgDefs('sa', [[0, '#7FF0F5'], [.4, '#2FC1E8'], [1, '#1479C8']]) + `<rect width="${W}" height="${Hh}" fill="url(#sa)"/>`;
  [[250, '#FFFFFF', .12], [520, '#FFFFFF', .09], [760, '#FFFFFF', .1]].forEach(([x, c, op]) => o += `<path d="M${x},0 L${x + 140},0 L${x + 330},720 L${x - 120},720Z" fill="${c}" opacity="${op}"/>`);
  o += `<path d="M0,640 C150,590 260,650 420,610 C560,575 640,640 800,620 C960,600 1080,660 1280,610 L1280,720 L0,720Z" fill="#1F6FB8" opacity=".6"/>`;
  [[900, '#FF6B8E'], [1010, '#FFA94D'], [1140, '#FF6B8E']].forEach(([x, c], i) => { o += `<path d="M${x},720 q-30,-90 -10,-150 q20,50 6,90 q30,-90 20,-140 q30,80 -6,200Z" fill="${c}"/>`; });
  o += bubbles(26, 11, W, Hh) + `<path d="M0,40 C200,10 400,70 640,35 C860,5 1080,70 1280,30 L1280,0 L0,0Z" fill="#E6FFFF" opacity=".45"/>`;
  o += L.duck({ x: 860, y: 70, s: 1.3 }) + `<path d="M800,100 q60,16 120,0" stroke="#fff" stroke-opacity=".7" stroke-width="4" fill="none" stroke-linecap="round"/>` + L.label(790, 150, 'Rubber duck', 'easter egg');
  o += L.smallfish({ x: 330, y: 500, s: 1.1, flip: true }) + L.label(260, 570, 'Blue reef fish');
  o += L.stickman({ x: 640, y: 300, H: 120, pose: 'swim', face: 'proud', acc: 'goggles', id: 'sa' });
  o += L.depthScale(34, 120, 480, 0.03) + L.depthCounter(990, 24, 5, 250) + L.panel(34, 28, 130, 56, 'Zone', { tabw: 70 }) + L.small(52, 68, 'Sunlight', 17);
  sheets.scene_sunlight = [W, Hh, o];
}
{ // B: twilight / midnight
  const W = 1280, Hh = 720; let o = bgDefs('sb', [[0, '#27409A'], [.5, '#1A1470'], [1, '#08052E']]) + `<rect width="${W}" height="${Hh}" fill="url(#sb)"/>`;
  o += `<path d="M0,690 C200,600 320,670 520,620 C700,580 820,680 1280,640 L1280,720 L0,720Z" fill="#14186A" opacity=".8"/>` + L.jelly({ x: 1000, y: 150, s: 1.3 }) + L.jelly({ x: 180, y: 430, s: 0.9 }) + bubbles(22, 5, W, Hh, '#9FB8FF');
  o += L.angler({ x: 880, y: 380, s: 1.45, flip: false }) + L.label(930, 560, 'Anglerfish', '1,000 – 4,000 m');
  o += L.stickman({ x: 420, y: 340, H: 120, pose: 'surprised', face: 'surprised', acc: 'goggles', glow: true, id: 'sb' });
  o += L.depthScale(34, 120, 480, 0.4) + L.depthCounter(34 + 80, 24, 1500, 255) + L.gauge(1010, 24, 'Pressure', '~151x', .52) + L.thermo(1140, 24, '~4°C', .22);
  sheets.scene_twilight = [W, Hh, o];
}
{ // C: hadal, ref 2 palette, hero fact
  const W = 1280, Hh = 720; let o = bgDefs('sc', [[0, '#2B1E70'], [.55, '#150C4A'], [1, '#040015']]) + `<rect width="${W}" height="${Hh}" fill="url(#sc)"/>`;
  o += `<path d="M0,720 C100,560 220,520 330,600 C400,650 430,700 460,720Z" fill="#2A2F7A" opacity=".75"/><path d="M820,720 C900,610 1030,560 1130,600 C1200,630 1250,690 1280,720Z" fill="#2A2F7A" opacity=".75"/>` + bubbles(18, 9, W, Hh, '#7C86FF');
  o += L.GHOST_DEFS + L.ghost(L.angler({ x: 300, y: 200, s: .6 }) + L.grenadier({ x: 1000, y: 470, s: .8, flip: true })) + L.dumbo({ x: 690, y: 250, s: 1.25 }) + L.label(660, 440, 'Dumbo Octopus', '3,000 – 4,000 m') + L.grenadier({ x: 190, y: 610, s: 1.1 }) + L.label(230, 676, 'Grenadier Fish') + L.crab({ x: 1180, y: 520, s: 1.1 });
  o += L.stickman({ x: 470, y: 340, H: 110, pose: 'point', face: 'worried', acc: 'goggles', glow: true, id: 'sc', flip: false });
  o += L.depthScale(34, 120, 480, 0.96) + L.depthCounter(114, 24, 10935, 290) + L.factCard(980, 24, 270, 130, 'Deepest Point', 'Challenger Deep', '10,935 m', 'trophy') + L.locationMap(980, 190, 270, 120, 'Mariana Trench', .76, .5);
  sheets.scene_hadal = [W, Hh, o];
}

// ---- 4. UI sheet
{
  const W = 1920, Hh = 1080; let o = bgDefs('ub', [[0, '#1A6AE6'], [1, '#0A3FB0']]) + `<rect width="${W}" height="${Hh}" fill="url(#ub)"/>` + `<text x="30" y="46" class="fr" font-size="30" fill="#fff">Educational UI components (reference 3), drawn in code</text>`;
  o += L.depthScale(50, 110, 900, 0.4);
  const zones = [['Sunlight Zone', '0 – 200 m', 130], ['Twilight Zone', '200 – 1,000 m', 290], ['Midnight Zone', '1,000 – 4,000 m', 470], ['Abyssal Zone', '4,000 – 6,000 m', 650], ['Hadal Zone', '6,000 – 10,935 m', 850]];
  zones.forEach(([n, r, y], i) => { o += `<rect x="176" y="${y}" width="270" height="78" rx="16" fill="${['#2E9AF0', '#4A6AE8', '#5A3FD8', '#4A25B8', '#35158A'][i]}" stroke="${L.NAVY}" stroke-width="4"/>` + `<text x="190" y="${y + 30}" class="fr" font-size="21" fill="#fff">${n}</text>` + L.small(190, y + 56, r, 16, 'start', '#CFE7FF'); });
  o += L.jelly({ x: 406, y: 322, s: .36 }) + L.angler({ x: 366, y: 515, s: .2 }) + L.dumbo({ x: 356, y: 675, s: .24 }) + L.grenadier({ x: 326, y: 895, s: .2 }) + L.panel(60, 60, 90, 0, 'Depth', { tabw: 90 }).replace(/<rect x="60" y="60" width="90" height="0"[^>]*\/>/, '').replace(/<rect x="74"/, '<rect x="60"').replace(/<text x="[^"]+" y="68"/, '<text x="105" y="68"');
  o += L.depthCounter(450, 90, 3688, 300) + L.gauge(790, 90, 'Pressure', '~369x', .7) + L.thermo(930, 90, '~4°C', .22) + L.locationMap(1060, 90, 260, 150, 'Ocean');
  o += L.factCard(450, 330, 380, 170, 'Ocean Facts', 'The ocean covers...', '71%', 'bulb') + L.globe(740, 430, 52) + L.small(560, 487, 'of our planet!', 17) + L.factCard(870, 330, 260, 170, 'Fun Fact!', 'Placeholder fact text', '', 'star') + L.duck({ x: 1000, y: 430, s: 1.0 });
  o += L.factCard(450, 560, 380, 170, 'Deepest Point', 'Challenger Deep (Mariana Trench)', '10,935 m', 'trophy') + L.factCard(450, 780, 380, 150, 'Extreme Pressure!', 'Placeholder pressure fact', '', 'warn') + L.sub(700, 880, 1.3) + L.chips(1190, 330, ['Marine Life', 'Landmarks', 'Shipwrecks', 'More Facts']);
  // size comparison
  const whale = `<g transform="translate(900,622)"><path d="M0,26 C10,-14 80,-30 160,-10 C200,0 230,-20 266,-46 C270,-22 262,-2 240,8 C262,16 272,34 280,50 C250,36 220,26 196,30 C140,52 30,60 0,26Z" fill="#7FB4FF"/><path d="M6,30 C40,56 140,52 196,30 C150,38 60,40 6,30Z" fill="#BFD9FF"/><path d="M110,36 q20,26 44,28 q-6,-20 -14,-30Z" fill="#6A9FF0"/><circle cx="32" cy="14" r="5" fill="#0B1030"/></g>`;
  o += L.panel(870, 560, 480, 250, 'Size Comparison', { tabw: 190 }) + whale + `<rect x="900" y="700" width="120" height="44" rx="8" fill="#FFC82E" stroke="${L.NAVY}" stroke-width="4"/>` + [0, 1, 2, 3].map((i) => `<rect x="${910 + i * 26}" y="708" width="18" height="14" rx="3" fill="#CFEFFF"/>`).join('') + `<circle cx="925" cy="748" r="9" fill="#333"/><circle cx="1000" cy="748" r="9" fill="#333"/>` + L.stickman({ x: 1250, y: 735, H: 34, pose: 'stand', id: 'sz' }) +
    `<rect x="1050" y="596" width="190" height="28" rx="12" fill="#fff"/>` + L.small(1145, 616, 'Blue whale (about 30 m)', 14, 'middle', '#0A2A6C') + `<rect x="1040" y="708" width="170" height="28" rx="12" fill="#fff"/>` + L.small(1125, 728, 'School bus (about 12 m)', 14, 'middle', '#0A2A6C') + `<rect x="1170" y="772" width="150" height="26" rx="12" fill="#fff"/>` + L.small(1245, 790, 'You (about 1.8 m)', 14, 'middle', '#0A2A6C');
  o += L.label(1400, 600, 'Animal label', 'depth range and size on line two');
  o += L.panel(1400, 700, 330, 110, 'Source', { tabw: 90 }) + L.small(1420, 760, 'NOAA Ocean Exploration', 17) + L.small(1420, 785, 'tiny corner tag, full list in description', 13, 'start', '#CFE7FF');
  o += `<text x="450" y="1000" class="nu" font-size="16" fill="#CFE7FF">All numbers are layout placeholders. Real values come from the verified source list.</text>`;
  sheets.ui = [W, Hh, o];
}

const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ deviceScaleFactor: 1 });
  for (const [name, [w, h, body]] of Object.entries(sheets)) {
    const html = `<html><body style="margin:0">${svg(w, h, body)}</body></html>`;
    fs.writeFileSync(path.join(out, name + '.html'), html);
    const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: h });
    await p.goto('file://' + path.join(out, name + '.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(out, name + '.png') }); await p.close(); console.log('wrote', name);
  }
  await b.close();
})();

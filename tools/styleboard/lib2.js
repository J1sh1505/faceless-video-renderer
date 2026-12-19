// Extra assets and UI for Ocean Depth part 1 (same cartoon language as lib.js).
const L = require('./lib.js');
const { NAVY, GOLD, panel, bigNum, small, lin, rad, eyeBall, halo } = L;
const f = (n) => +n.toFixed(2);
let id2 = 0; const nid = (s) => `${s}x${++id2}`;

function whale({ x = 0, y = 0, s = 1, flip = false }) {
  const g = nid('wh');
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})"><defs>${lin(g, '#7FB8FF', '#3F7DDB')}</defs>
  <path d="M-150,10 C-140,-40 -40,-62 60,-40 C110,-28 150,-40 190,-78 C198,-48 190,-20 168,-4 C192,8 206,30 218,58 C180,36 150,22 120,26 C50,60 -100,64 -150,10Z" fill="url(#${g})"/>
  <path d="M-146,16 C-110,58 40,62 118,28 C60,42 -80,44 -146,16Z" fill="#CFE4FF"/>
  <g stroke="#9CC7FF" stroke-width="3" opacity=".7" fill="none"><path d="M-110,34 q40,10 90,6"/><path d="M-90,44 q40,8 90,2"/><path d="M-60,50 q40,6 80,0"/></g>
  <path d="M-20,30 q20,36 66,44 q-8,-26 -22,-46Z" fill="#5E97EC"/>
  <path d="M-130,-14 C-110,-34 -70,-44 -30,-44" stroke="#C2DDFF" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>
  <circle cx="-110" cy="4" r="6" fill="#102040"/><circle cx="-108" cy="2" r="2" fill="#fff"/></g>`;
}
function clownfish({ x = 0, y = 0, s = 1, flip = false }) {
  const g = nid('cf');
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})"><defs>${lin(g, '#FF9A3C', '#F2641B')}</defs>
  <path d="M40,0 L72,-20 C66,-6 66,6 72,20Z" fill="#F2641B"/><path d="M-44,0 C-30,-32 24,-34 44,0 C24,34 -30,32 -44,0Z" fill="url(#${g})"/>
  <path d="M-8,-30 C-14,-10 -14,10 -8,30 L2,30 C-4,10 -4,-10 2,-30Z" fill="#fff"/><path d="M22,-24 C18,-8 18,8 22,24 L28,20 C25,8 25,-8 28,-20Z" fill="#fff"/>
  <path d="M-16,-30 L0,-44 L18,-30Z" fill="#F2641B"/>${eyeBall(-28, -5, 7, '#fff', '#12204A')}</g>`;
}
function turtle({ x = 0, y = 0, s = 1, flip = false }) {
  const g = nid('tu');
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})"><defs>${lin(g, '#7AD36E', '#2E9A5B')}</defs>
  <path d="M-30,10 C-60,26 -70,40 -52,44 C-44,30 -34,24 -20,22Z" fill="#6AC165"/><path d="M30,10 C60,26 70,40 52,44 C44,30 34,24 20,22Z" fill="#6AC165"/>
  <path d="M-40,-12 C-70,-30 -84,-50 -64,-52 C-54,-38 -44,-30 -28,-26Z" fill="#6AC165"/><path d="M40,-12 C70,-30 84,-50 64,-52 C54,-38 44,-30 28,-26Z" fill="#6AC165"/>
  <ellipse cx="0" cy="0" rx="56" ry="38" fill="url(#${g})"/><path d="M-30,-20 C-10,-36 20,-36 36,-20" stroke="#BFF3B0" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>
  <g stroke="#2E7F4B" stroke-width="3" fill="none" opacity=".7"><path d="M-30,-4 l20,-12 l22,4 l22,16 l-14,20 l-30,2Z"/></g>
  <circle cx="64" cy="-6" r="16" fill="#8ADB7C"/>${eyeBall(70, -10, 5, '#fff', '#102040')}</g>`;
}
function coral({ x = 0, y = 0, s = 1, c = '#FF6B8E', c2 = '#FF9BB0', kind = 0 }) {
  const b = kind % 3;
  const body = b === 0 ? `<path d="M-30,0 q-10,-70 6,-100 q10,50 18,60 q4,-60 16,-90 q14,60 4,130Z" fill="${c}"/><path d="M-14,0 q-4,-50 4,-80" stroke="${c2}" stroke-width="6" stroke-linecap="round" fill="none"/>`
    : b === 1 ? `<path d="M-50,0 C-50,-40 -20,-70 0,-70 C20,-70 50,-40 50,0Z" fill="${c}"/>${[-30, -10, 12, 32].map((k, i) => `<circle cx="${k}" cy="${-32 - (i % 2) * 14}" r="7" fill="${c2}"/>`).join('')}`
      : `<path d="M0,0 V-90 M0,-40 L-28,-74 M0,-58 L26,-92 M0,-24 L30,-50" stroke="${c}" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M0,-90 V-70" stroke="${c2}" stroke-width="5" stroke-linecap="round"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">${body}</g>`;
}
function sun(x, y, r = 46) { return `${halo(x, y, r * 3, '#FFF3A0', .6)}<circle cx="${x}" cy="${y}" r="${r}" fill="#FFE45C"/><circle cx="${x - r * .25}" cy="${y - r * .25}" r="${r * .55}" fill="#FFF3A0" opacity=".7"/>`; }
function cloud(x, y, s = 1) { return `<g transform="translate(${x},${y}) scale(${s})" fill="#fff" opacity=".92"><ellipse cx="0" cy="0" rx="50" ry="22"/><ellipse cx="-28" cy="-14" rx="26" ry="20"/><ellipse cx="14" cy="-22" rx="30" ry="24"/><ellipse cx="42" cy="-6" rx="24" ry="16"/></g>`; }

// ----- UI additions
// Depth scale: bar at x+64, tick numbers on the left, pins (flag labels) on the right. mode 'zoom' uses 0..max linearly; 'full' uses the ocean marks.
const FULL = [[0, 0], [200, .12], [1000, .36], [4000, .62], [6000, .82], [10935, 1]];
const fracFull = (d) => { for (let i = 1; i < FULL.length; i++) if (d <= FULL[i][0]) return FULL[i - 1][1] + (FULL[i][1] - FULL[i - 1][1]) * (d - FULL[i - 1][0]) / (FULL[i][0] - FULL[i - 1][0]); return 1; };
function depthScale2(x, y, h, { d = null, mode = 'full', max = 250, ticks, pins = [] }) {
  const g = nid('ds'), bx = x + 64, frac = mode === 'zoom' ? (v) => Math.min(1, v / max) : fracFull;
  ticks = ticks || (mode === 'zoom' ? [0, 50, 100, 150, 200, 250] : [0, 200, 1000, 4000, 6000]);
  let o = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00D3FE"/><stop offset="${mode === 'zoom' ? .8 : .45}" stop-color="#2F7BEF"/><stop offset="1" stop-color="#5F1EEC"/></linearGradient></defs>`;
  o += `<rect x="${bx}" y="${y}" width="16" height="${h}" rx="8" fill="url(#${g})" stroke="${NAVY}" stroke-width="4"/>`;
  ticks.forEach((t) => { const yy = y + frac(t) * h; o += `<line x1="${bx - 16}" y1="${yy}" x2="${bx}" y2="${yy}" stroke="#fff" stroke-width="4" stroke-linecap="round"/><text x="${bx - 20}" y="${yy + 6}" text-anchor="end" class="nu" font-size="20" fill="#fff" stroke="${NAVY}" stroke-width="3.5" paint-order="stroke">${t.toLocaleString('en-US')}</text>`; });
  pins.forEach((p) => { const yy = y + frac(p.d) * h; o += `<line x1="${bx + 16}" y1="${yy}" x2="${bx + 34}" y2="${yy}" stroke="${p.color || GOLD}" stroke-width="5" stroke-linecap="round"/><circle cx="${bx + 8}" cy="${yy}" r="7" fill="${p.color || GOLD}" stroke="${NAVY}" stroke-width="3"/><text x="${bx + 40}" y="${yy + 6}" class="nu" font-weight="700" font-size="21" fill="${p.color || '#fff'}" stroke="${NAVY}" stroke-width="4" paint-order="stroke">${p.label}</text>`; });
  if (d != null) { const my = y + frac(d) * h; o += `<circle cx="${bx + 8}" cy="${my}" r="12" fill="${GOLD}" stroke="${NAVY}" stroke-width="4"/>`; }
  return o + `<rect x="${x + 6}" y="${y - 44}" width="${mode === 'zoom' ? 160 : 150}" height="36" rx="18" fill="#0A6BE0" stroke="${NAVY}" stroke-width="4"/><text x="${x + 6 + (mode === 'zoom' ? 80 : 75)}" y="${y - 19}" text-anchor="middle" class="fr" font-size="22" fill="#fff">Depth (m)</text>`;
}

// card slot content (panel 360x170 at 890,448 with tab at y 430)
const CX = 890, CY = 430, CW = 360, CH = 170;
function cardTimer(sec, showFree, showPeople) {
  const mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return panel(CX, CY, CW, CH, 'Hold your breath!', { tabw: 240 }) + bigNum(CX + 22, CY + 78, `${mm}:${String(ss).padStart(2, '0')}`, 70) +
    (showPeople ? small(CX + 22, CY + 118, 'Most people: 30 s to 2 min', 20) : '') + (showFree ? small(CX + 22, CY + 148, 'Freedivers: 4 to 8 min', 20) : '');
}
function cardText(title, lines, { icon = '', big = '', tabw } = {}) {
  let o = panel(CX, CY, CW, CH, title, { tabw: tabw || Math.max(120, title.length * 13 + 44) });
  if (L.ICONS[icon]) o = o.replace(`<rect x="${CX + 14}"`, `<rect x="${CX + 34}"`).replace(`<text x="${CX + 14 + (tabw || Math.max(120, title.length * 13 + 44)) / 2}"`, `<text x="${CX + 34 + (tabw || Math.max(120, title.length * 13 + 44)) / 2}"`) + L.ICONS[icon](CX + 22, CY + 2);
  lines.forEach((t, i) => { o += small(CX + 20, CY + 54 + i * 30, t, 23); });
  if (big) o += bigNum(CX + 20, CY + CH - 24, big, 54);
  return o;
}
function pool(x, y) { return `<rect x="${x}" y="${y}" width="86" height="46" rx="8" fill="#8BE3FF" stroke="${NAVY}" stroke-width="4"/><path d="M${x + 6},${y + 14} q10,-8 20,0 t20,0 t20,0 t14,0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="${x + 64}" y="${y - 14}" width="7" height="26" rx="3" fill="#ddd" stroke="${NAVY}" stroke-width="2.5"/>`; }
function busIcon(x, y, s = 1) { return `<g transform="translate(${x},${y}) scale(${s})"><rect x="0" y="0" width="64" height="28" rx="6" fill="#FFC82E" stroke="${NAVY}" stroke-width="3.5"/>${[0, 1, 2].map((i) => `<rect x="${8 + i * 17}" y="5" width="12" height="9" rx="2" fill="#CFEFFF"/>`).join('')}<circle cx="14" cy="30" r="6" fill="#333"/><circle cx="50" cy="30" r="6" fill="#333"/></g>`; }
function commentIcon(x, y) { return `<path d="M${x - 24},${y - 18} h48 a8,8 0 0 1 8,8 v22 a8,8 0 0 1 -8,8 h-26 l-12,12 v-12 h-10 a8,8 0 0 1 -8,-8 v-22 a8,8 0 0 1 8,-8Z" fill="#fff" stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"/><circle cx="${x - 12}" cy="${y + 2}" r="3.5" fill="${NAVY}"/><circle cx="${x}" cy="${y + 2}" r="3.5" fill="${NAVY}"/><circle cx="${x + 12}" cy="${y + 2}" r="3.5" fill="${NAVY}"/>`; }
function caption(lines) { // up to 2 lines centred in slot [220,640,840,56]
  const n = lines.length, h = 14 + n * 36;
  let o = `<rect x="${220 + (840 - 800) / 2}" y="${640 + (56 - h) / 2 - (n === 2 ? 0 : 0)}" width="800" height="${h}" rx="18" fill="#0B1030" fill-opacity=".62"/>`;
  lines.forEach((t, i) => { o += `<text x="620" y="${640 + (56 - h) / 2 + 32 + i * 36}" text-anchor="middle" class="nu" font-size="30" fill="#fff">${t.replace(/&/g, '&amp;')}</text>`; });
  return o;
}
function ring(cx, cy, r, frac, label) { return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#0A3F9E" stroke-width="14"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${GOLD}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${f(2 * Math.PI * r * frac)} 999" transform="rotate(-90 ${cx} ${cy})"/>` + (label ? `<text x="${cx}" y="${cy + 16}" text-anchor="middle" class="fr" font-size="44" fill="${GOLD}" stroke="${NAVY}" stroke-width="6" paint-order="stroke">${label}</text>` : ''); }
module.exports = { whale, clownfish, turtle, coral, sun, cloud, depthScale2, cardTimer, cardText, pool, busIcon, commentIcon, caption, ring, CX, CY, CW, CH };

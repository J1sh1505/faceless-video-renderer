// UI kit v3: glossy rounded panels, tabs, pills and a capsule depth scale, matching the reference images
// (Cartoon Diver and Blue Whale boards). Fonts: Fredoka for headings and numbers, Nunito for labels.
const R = require('./lib3.js');
const NAVY = '#0B2A78', GOLD = '#FFD11F', CY = '#5CE0FF';
const f = (n) => +n.toFixed(1);
const GRADS = `<linearGradient id="uPanel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1F78F0"/><stop offset="1" stop-color="#0A3FB5"/></linearGradient>
<linearGradient id="uTab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43C4FF"/><stop offset="1" stop-color="#1273EA"/></linearGradient>
<linearGradient id="uChip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4FBFF"/><stop offset="1" stop-color="#A9E9FB"/></linearGradient>
<linearGradient id="uBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27E1FF"/><stop offset=".45" stop-color="#2F8BF4"/><stop offset="1" stop-color="#6B2EEA"/></linearGradient>
<linearGradient id="uGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEE63"/><stop offset="1" stop-color="#FFB400"/></linearGradient>
<linearGradient id="uShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

// glossy panel: navy outline, cyan inner rim, top sheen, optional floating title tab
function panel(x, y, w, h, title, tabw) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="url(#uPanel)" fill-opacity=".94" stroke="${NAVY}" stroke-width="5"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="21" fill="none" stroke="${CY}" stroke-opacity=".75" stroke-width="2.5"/><path d="M${x + 14},${y + 10} h${w - 28} a12,12 0 0 1 12,12 v${h * .22} h-${w - 4} v-${h * .22} a12,12 0 0 1 12,-12Z" fill="url(#uShine)" opacity=".45"/>`;
  if (title) { tabw = tabw || title.length * 15 + 52; o += `<rect x="${x + 22}" y="${y - 24}" width="${tabw}" height="46" rx="23" fill="url(#uTab)" stroke="${NAVY}" stroke-width="4.5"/><rect x="${x + 28}" y="${y - 19}" width="${tabw - 12}" height="16" rx="8" fill="#fff" opacity=".28"/><text x="${x + 22 + tabw / 2}" y="${y + 9}" text-anchor="middle" class="fr" font-size="27" fill="#fff" stroke="${NAVY}" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${title}</text>`; }
  return o;
}
const num = (x, y, txt, size = 60, anchor = 'start') => `<text x="${x}" y="${y}" class="fr" font-size="${size}" fill="url(#uGold)" stroke="${NAVY}" stroke-width="${f(size / 7)}" paint-order="stroke" stroke-linejoin="round" text-anchor="${anchor}">${txt}</text>`;
const label = (x, y, txt, size = 26, fill = '#fff', anchor = 'start') => `<text x="${x}" y="${y}" class="nu" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${txt}</text>`;

// big counter pill with water wave
function counter(x, y, w, h, txt) {
  return `<defs><clipPath id="ucp"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}"/></clipPath></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#uPanel)" stroke="${NAVY}" stroke-width="5.5"/><g clip-path="url(#ucp)"><path d="M${x},${y + h * .68} q${w / 8},-16 ${w / 4},0 t${w / 4},0 t${w / 4},0 t${w / 4},0 V${y + h} H${x}Z" fill="#46C6FF" opacity=".6"/><rect x="${x}" y="${y}" width="${w}" height="${h * .42}" fill="url(#uShine)" opacity=".55"/></g><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="${h / 2 - 5}" fill="none" stroke="${CY}" stroke-opacity=".8" stroke-width="2.5"/>${num(x + w / 2, y + h / 2 + 22, txt, 66, 'middle')}`;
}
// zone chip: light, translucent, sun icon (as in the Blue Whale board)
function zoneChip(x, y, w, h, name, range) {
  const sx = x + w - 46, sy = y + h / 2; let rays = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rays += `<line x1="${f(sx + Math.cos(a) * 20)}" y1="${f(sy + Math.sin(a) * 20)}" x2="${f(sx + Math.cos(a) * 29)}" y2="${f(sy + Math.sin(a) * 29)}" stroke="#FFC400" stroke-width="5" stroke-linecap="round"/>`; }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="url(#uChip)" fill-opacity=".94" stroke="#2DB6EE" stroke-width="4"/><text x="${x + 24}" y="${y + 36}" class="fr" font-size="29" fill="${NAVY}">${name}</text><text x="${x + 24}" y="${y + 62}" class="nu" font-size="21" fill="#1B4C98">${range}</text>${rays}<circle cx="${sx}" cy="${sy}" r="15" fill="#FFE45C" stroke="#FFC400" stroke-width="3"/>`;
}
// capsule depth scale with a yellow marker pill (linear 0..max)
function scale(x, y, h, max, d, ticks, pins = []) {
  const bx = x + 96, bw = 30, fy = (v) => y + 14 + (h - 28) * Math.min(1, v / max); let o = '';
  o += `<rect x="${x + 6}" y="${y - 70}" width="160" height="48" rx="24" fill="url(#uTab)" stroke="${NAVY}" stroke-width="4.5"/><rect x="${x + 14}" y="${y - 65}" width="144" height="16" rx="8" fill="#fff" opacity=".28"/><text x="${x + 86}" y="${y - 36}" text-anchor="middle" class="fr" font-size="29" fill="#fff" stroke="${NAVY}" stroke-width="3" paint-order="stroke">Depth</text>`;
  o += `<rect x="${bx}" y="${y}" width="${bw}" height="${h}" rx="15" fill="url(#uBar)" stroke="${NAVY}" stroke-width="5"/><rect x="${bx + 5}" y="${y + 8}" width="8" height="${h - 16}" rx="4" fill="#fff" opacity=".4"/>`;
  ticks.forEach((t) => { const yy = fy(t); o += `<line x1="${bx - 12}" y1="${yy}" x2="${bx}" y2="${yy}" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><text x="${bx - 18}" y="${yy + 9}" text-anchor="end" class="fr" font-size="27" fill="#fff" stroke="${NAVY}" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`; });
  pins.forEach((p) => { const yy = fy(p.d); o += `<circle cx="${bx + bw / 2}" cy="${yy}" r="9" fill="${p.color || '#fff'}" stroke="${NAVY}" stroke-width="3.5"/><text x="${bx + bw + 14}" y="${yy + 8}" class="nu" font-size="22" fill="${p.color || '#fff'}" stroke="${NAVY}" stroke-width="4" paint-order="stroke">${p.label}</text>`; });
  const my = fy(d);
  o += `<g transform="translate(${bx + bw + 6},${f(my)})"><path d="M0,0 l22,-18 v36Z" fill="url(#uGold)" stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"/><rect x="16" y="-22" width="${p0(d)}" height="44" rx="22" fill="url(#uGold)" stroke="${NAVY}" stroke-width="4"/><text x="${16 + p0(d) / 2}" y="9" text-anchor="middle" class="fr" font-size="26" fill="${NAVY}">≈ ${Math.round(d)} m</text></g>`;
  return o;
}
const p0 = () => 92;
// whale + bus icons for the size card (whale drawn small with the real asset)
function sizeCard(x, y, w, h, nShown, showBuses, kBus) {
  let o = panel(x, y, w, h, 'Size Comparison', 262);
  o += `<g transform="translate(${x + 12},${y + 30}) scale(.27)">${R.whaleRich({ x: 200, y: 70, s: 1, t: 0 })}</g>`;
  o += label(x + 122, y + 70, 'Blue whale', 25) + num(x + 122, y + 124, `≈ ${nShown} m`, 58);
  if (showBuses > 0) {
    const k = Math.min(1, showBuses); o += `<g opacity="${f(k)}" transform="translate(0,${f((1 - k) * 12)})">`;
    for (let i = 0; i < 3; i++) o += `<g transform="translate(${x + 24 + i * 58},${y + 142}) scale(${i === 2 ? 1 : 1})">${i === 2 ? `<clipPath id="uhb"><rect x="0" y="-4" width="26" height="60"/></clipPath><g clip-path="url(#uhb)">${R.busRich(0, 0, 52)}</g>` : R.busRich(0, 0, 52)}</g>`;
    o += `<path d="M${x + 24},${y + 136} v-8 h${52 * 2.5} v8" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += `${num(x + 186, y + 168, '≈ 2.5', 40)}${label(x + 270, y + 164, 'buses', 22)}</g>`;
  }
  return o;
}
module.exports = { GRADS, panel, num, label, counter, zoneChip, scale, sizeCard, NAVY, GOLD };

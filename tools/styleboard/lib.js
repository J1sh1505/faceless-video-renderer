// Style board drawing library. Everything is plain SVG strings so it can be reused by Remotion or Blender later.
const INK = '#0A0A0A', SKIN = '#F4DEC6';
const f = (n) => +n.toFixed(2);
const pt = (a) => `${f(a[0])},${f(a[1])}`;
const polar = (o, len, deg) => { const r = deg * Math.PI / 180; return [o[0] + len * Math.sin(r), o[1] + len * Math.cos(r)]; };
const rot = (p, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

// ---------- presenter (reference 1). Unit H = head diameter. Angles: 0 = down, +90 = screen right, 180 = up.
const POSES = {
  stand:     { la: [-20, -20], ra: [20, 20], ll: [-9, -9], rl: [9, 9] },
  point:     { la: [-14, -14], ra: [100, 92], ll: [-8, -8], rl: [8, 8], lean: 4 },
  surprised: { la: [-112, -140], ra: [112, 140], ll: [-10, -10], rl: [10, 10] },
  shrug:     { la: [-55, -150], ra: [55, 150], ll: [-8, -8], rl: [8, 8] },
  walk:      { la: [-30, -30], ra: [30, 30], ll: [-26, -10], rl: [24, 12], lean: 3 },
  swim:      { la: [-170, -176], ra: [40, 10], ll: [-15, -25], rl: [10, 30], body: -78 },
  celebrate: { la: [-125, -152], ra: [125, 152], ll: [-16, -16], rl: [16, 16], hop: 0.12 },
  hide:      { la: [-60, 20], ra: [60, -20], ll: [-30, 5], rl: [30, -5], lean: -8, crouch: 0.15 },
};
const FACES = ['neutral', 'talk', 'surprised', 'confused', 'laugh', 'panic', 'worried', 'proud'];

function face(H, kind) {
  const w = 0.045 * H, ex = 0.135 * H, ey = -0.07 * H;
  const eye = (x, h, y = ey) => `<rect x="${f(x - 0.035 * H)}" y="${f(y - h / 2)}" width="${f(0.07 * H)}" height="${f(h)}" rx="${f(0.035 * H)}" fill="${INK}"/>`;
  const arcEye = (x) => `<path d="M${f(x - 0.06 * H)},${f(ey + 0.04 * H)} Q${f(x)},${f(ey - 0.08 * H)} ${f(x + 0.06 * H)},${f(ey + 0.04 * H)}" fill="none" stroke="${INK}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
  const stroke = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const h = 0.17 * H, y = 0.2 * H;
  switch (kind) {
    case 'talk': return eye(-ex, h) + eye(ex, h) + `<ellipse cx="0" cy="${f(y + 0.03 * H)}" rx="${f(0.09 * H)}" ry="${f(0.065 * H)}" fill="${INK}"/>`;
    case 'blink': return stroke(`M${f(-ex - 0.05 * H)},${f(ey)} h${f(0.1 * H)}`) + stroke(`M${f(ex - 0.05 * H)},${f(ey)} h${f(0.1 * H)}`) + stroke(`M${f(-0.15 * H)},${f(y)} Q0,${f(0.31 * H)} ${f(0.15 * H)},${f(y)}`);
    case 'surprised': return eye(-ex, 0.23 * H) + eye(ex, 0.23 * H) + `<ellipse cx="0" cy="${f(0.26 * H)}" rx="${f(0.045 * H)}" ry="${f(0.055 * H)}" fill="${INK}"/>`;
    case 'confused': return eye(-ex, h) + eye(ex, 0.11 * H, ey + 0.02 * H) + stroke(`M${f(-0.15 * H)},${f(y + 0.03 * H)} q${f(0.05 * H)},${f(-0.05 * H)} ${f(0.1 * H)},0 t${f(0.1 * H)},0 t${f(0.1 * H)},0`);
    case 'laugh': return arcEye(-ex) + arcEye(ex) + `<path d="M${f(-0.17 * H)},${f(0.14 * H)} Q0,${f(0.14 * H)} ${f(0.17 * H)},${f(0.14 * H)} Q0,${f(0.4 * H)} ${f(-0.17 * H)},${f(0.14 * H)}Z" fill="${INK}" stroke="${INK}" stroke-width="${f(w * 0.6)}" stroke-linejoin="round"/>`;
    case 'panic': return eye(-ex, 0.25 * H) + eye(ex, 0.25 * H) + `<ellipse cx="0" cy="${f(0.27 * H)}" rx="${f(0.1 * H)}" ry="${f(0.09 * H)}" fill="${INK}"/>`;
    case 'worried': return eye(-ex, h) + eye(ex, h) + stroke(`M${f(-0.13 * H)},${f(0.27 * H)} Q0,${f(0.17 * H)} ${f(0.13 * H)},${f(0.27 * H)}`);
    case 'hold': return arcEye(-ex) + arcEye(ex) + `<circle cx="0" cy="${f(0.24 * H)}" r="${f(0.075 * H)}" fill="none" stroke="${INK}" stroke-width="${f(w)}"/>`;
    case 'proud': return eye(-ex, h) + eye(ex, h) + stroke(`M${f(-0.2 * H)},${f(0.17 * H)} Q0,${f(0.36 * H)} ${f(0.2 * H)},${f(0.17 * H)}`);
    default: return eye(-ex, h) + eye(ex, h) + stroke(`M${f(-0.15 * H)},${f(y)} Q0,${f(0.31 * H)} ${f(0.15 * H)},${f(y)}`);
  }
}

function accessoryUnder(H, acc) {
  if (acc === 'goggles') {
    const w = 1.0 * H, h = 0.5 * H, y = -0.06 * H;
    return `<rect x="${f(-w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(0.2 * H)}" fill="#E8F6E4" stroke="#737373" stroke-width="${f(0.02 * H)}"/>` +
      `<rect x="${f(-w / 2 + 0.06 * H)}" y="${f(y - h / 2 + 0.06 * H)}" width="${f(w - 0.12 * H)}" height="${f(h - 0.12 * H)}" rx="${f(0.14 * H)}" fill="#B8EC8A"/>` +
      `<path d="M${f(-w / 2 + 0.12 * H)},${f(y - 0.12 * H)} q${f(0.12 * H)},${f(-0.1 * H)} ${f(0.3 * H)},${f(-0.1 * H)}" stroke="#fff" stroke-opacity=".7" stroke-width="${f(0.03 * H)}" stroke-linecap="round" fill="none"/>`;
  }
  if (acc === 'helmet') {
    return `<path d="M${f(-0.5 * H)},0 A${f(0.5 * H)},${f(0.5 * H)} 0 0 1 ${f(0.5 * H)},0 Z" fill="#44546A"/>` +
      `<path d="M${f(-0.5 * H)},0 A${f(0.5 * H)},${f(0.5 * H)} 0 0 0 ${f(0.5 * H)},0 Z" fill="#44546A"/>` +
      `<rect x="${f(-0.4 * H)}" y="${f(-0.27 * H)}" width="${f(0.8 * H)}" height="${f(0.62 * H)}" rx="${f(0.2 * H)}" fill="#FFFDFF" stroke="#B8EC8A" stroke-width="${f(0.05 * H)}"/>`;
  }
  return '';
}

// opts: x,y = neck position; H; pose; face; acc; glow
function stickman({ x = 0, y = 0, H = 128, pose = 'stand', face: fk = 'neutral', acc = null, glow = false, flip = false, id = 'm', fins = false }) {
  const p = typeof pose === 'object' ? { ...POSES.stand, ...pose } : (POSES[pose] || POSES.stand), w = f(0.06 * H);
  const N = [0, 0], torso = 0.75 * H, hip0 = [Math.sin((p.lean || 0) * Math.PI / 180) * torso, torso * (1 - (p.crouch || 0))];
  const sh = [0, 0.1 * H], seg = 0.5 * H, leg = 0.4 * H;
  const arm = (a) => { const e = polar(sh, seg, a[0]); return [sh, e, polar(e, seg, a[1])]; };
  const lg = (a) => { const e = polar(hip0, leg, a[0]); return [hip0, e, polar(e, leg, a[1])];};
  const parts = [arm(p.la), arm(p.ra), lg(p.ll), lg(p.rl), [N, hip0]];
  const line = (pts) => `<polyline points="${pts.map(pt).join(' ')}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const C = [0, -0.5 * H];
  const finSvg = fins ? [p.ll, p.rl].map((a) => { const e = polar(hip0, leg, a[0]), t2 = polar(e, leg, a[1]); return `<g transform="translate(${pt(t2)}) rotate(${f(-a[1])})"><path d="M0,0 C${f(-0.14 * H)},${f(0.12 * H)} ${f(-0.2 * H)},${f(0.34 * H)} ${f(-0.07 * H)},${f(0.42 * H)} L${f(0.07 * H)},${f(0.42 * H)} C${f(0.2 * H)},${f(0.34 * H)} ${f(0.14 * H)},${f(0.12 * H)} 0,0Z" fill="#7ED957" stroke="#2D7A2D" stroke-width="${f(0.02 * H)}"/><path d="M0,${f(0.05 * H)} V${f(0.38 * H)}" stroke="#B8EC8A" stroke-width="${f(0.03 * H)}" stroke-linecap="round"/></g>`; }).join('') : '';
  const body = parts.map(line).join('') + finSvg;
  const hr = p.body ? -p.body * 0.85 : 0;
  const head = `<g transform="rotate(${hr} 0 0) translate(${pt(C)})"><circle r="${f(0.5 * H)}" fill="${acc === 'helmet' ? '#44546A' : SKIN}" stroke="${INK}" stroke-width="${w}"/>${accessoryUnder(H, acc)}${face(H, fk)}</g>`;
  const halo = glow ? `<radialGradient id="g${id}"><stop offset="0" stop-color="#EAFBFF" stop-opacity=".34"/><stop offset=".6" stop-color="#CFF3FF" stop-opacity=".13"/><stop offset="1" stop-color="#CFF3FF" stop-opacity="0"/></radialGradient><ellipse cx="0" cy="${f(0.3 * H)}" rx="${f(1.5 * H)}" ry="${f(1.7 * H)}" fill="url(#g${id})"/>` : '';
  const hop = p.hop ? -p.hop * H : 0;
  return `<g transform="translate(${f(x)},${f(y + hop)}) ${flip ? 'scale(-1,1)' : ''}">${halo}<g transform="rotate(${p.body || 0} 0 ${f(torso)})">${body}${head}</g></g>`;
}

// ---------- creatures (reference 2): colourful shaded shapes, soft edges, NO black outlines.
let uid = 0; const nid = (s) => `${s}${++uid}`;
const lin = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const rad = (id, a, b) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const eyeBall = (cx, cy, r, ring, pupil = '#2B1030') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${ring}"/><circle cx="${cx}" cy="${cy}" r="${f(r * 0.62)}" fill="${pupil}"/><circle cx="${f(cx - r * 0.2)}" cy="${f(cy - r * 0.22)}" r="${f(r * 0.2)}" fill="#fff"/>`;
const glowDot = (cx, cy, r, c) => { const g = nid('gl'); return `<defs>${rad(g, c, c.replace(/./, (m) => m))}</defs>` ; };
const halo = (cx, cy, r, c, o = 0.55) => { const g = nid('h'); return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>`; };
const tent = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

function taper(p0, c, p1, w0, w1, fill) { // filled, tapering arm along a quadratic bezier
  const N = 28, L = [], R = [];
  for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1];
    const dx = 2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), dy = 2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]), m = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * Math.pow(t, 0.8)) / 2; L.push([x - dy / m * w, y + dx / m * w]); R.push([x + dy / m * w, y - dx / m * w]); }
  return `<path d="M${L.map(pt).join(' L')} L${R.reverse().map(pt).join(' L')}Z" fill="${fill}" stroke="${fill}" stroke-width="2" stroke-linejoin="round"/>`;
}
function dumbo({ x = 0, y = 0, s = 1, flip = false }) {
  const a = nid('do'), b = nid('do');
  let o = `<defs>${lin(a, '#FFB23C', '#E8681B')}${lin(b, '#F7A83A', '#D8601A')}</defs>`;
  // arms (drawn first, behind head), curling right
  const arms = [[[55, 8], [120, -50], [210, -48], 46, 6], [[58, 28], [170, -10], [235, 30], 48, 6], [[56, 48], [160, 90], [236, 60], 48, 6], [[48, 62], [110, 150], [200, 128], 44, 6], [[36, 66], [60, 160], [140, 168], 40, 6]];
  arms.forEach(([p0, c, p1, w0, w1], i) => { o += taper(p0, c, p1, w0, w1, '#D8601A') + taper([p0[0], p0[1] - 3], [c[0], c[1] - 4], [p1[0] - 6, p1[1] - 3], w0 - 9, w1, '#F28A17'); });
  o += `<path d="M150,-26 q30,-10 50,-6" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M160,70 q34,10 56,-2" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M120,118 q32,6 60,-4" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  // ear fins and head
  o += `<ellipse cx="22" cy="-28" rx="30" ry="46" transform="rotate(-25 22 -28)" fill="url(#${b})"/><ellipse cx="22" cy="-28" rx="18" ry="34" transform="rotate(-25 22 -28)" fill="#E86A2A" opacity=".55"/>`;
  o += `<path d="M-10,40 C-30,-10 10,-60 60,-45 C95,-35 90,30 60,70 C30,100 -2,85 -10,40Z" fill="url(#${a})"/>`;
  o += `<path d="M5,5 C0,-25 20,-45 45,-42" stroke="#FFD890" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>`;
  [[30, 10, 5], [48, 28, 4], [18, 38, 4], [58, -10, 3.5], [42, 56, 3.5], [10, 60, 3]].forEach(([cx, cy, r]) => o += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFD28A" opacity=".85"/>`);
  o += eyeBall(48, 32, 17, '#FFD27A', '#2A1230');
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${o}</g>`;
}

function angler({ x = 0, y = 0, s = 1, flip = false }) {
  const a = nid('an'), c = nid('an');
  let o = `<defs>${lin(a, '#C5278F', '#5E1E7E')}${lin(c, '#F08BC8', '#B21A7E')}</defs>`;
  // glowing lure
  o += `<path d="M20,-30 C-10,-95 -60,-100 -85,-70" fill="none" stroke="#8E2AA8" stroke-width="6" stroke-linecap="round"/>`;
  o += halo(-88, -66, 46, '#35C8F5', 0.55);
  o += `<circle cx="-88" cy="-66" r="11" fill="#6FE0FF"/><circle cx="-88" cy="-66" r="5" fill="#fff"/>`;
  // tail + fins
  o += `<path d="M150,10 C190,-30 215,-20 230,-45 C225,-5 225,25 235,55 C205,40 185,50 150,35Z" fill="url(#${c})"/>`;
  o += `<g stroke="#8E2AA8" stroke-width="3" opacity=".6"><path d="M185,10 L224,-30"/><path d="M185,22 L228,10"/><path d="M185,32 L228,40"/></g>`;
  o += `<path d="M95,-45 L110,-95 L135,-50Z" fill="url(#${c})"/><path d="M120,-40 L150,-85 L160,-35Z" fill="url(#${c})"/>`;
  // head/body
  o += `<path d="M-60,10 C-70,-50 -10,-90 60,-70 C130,-50 165,-5 150,30 C135,75 50,100 -5,85 C-40,75 -58,50 -60,10Z" fill="url(#${a})"/>`;
  o += `<path d="M-30,-20 C-20,-52 20,-70 55,-62" stroke="#E774C0" stroke-width="7" stroke-linecap="round" fill="none" opacity=".7"/>`;
  [[40, 40, 5], [75, 30, 4], [95, 52, 4], [20, 60, 3.5], [120, 20, 3.5]].forEach(([cx, cy, r]) => o += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#9A2C98" opacity=".8"/>`);
  // jaw + teeth
  o += `<path d="M-62,12 C-40,62 20,70 70,48 C30,52 -10,42 -62,12Z" fill="#3A1052"/>`;
  o += `<g fill="#FFFFFF">${[-52, -38, -24, -10, 6, 22, 38].map((tx, i) => `<path d="M${tx},${20 + i * 3.2 - 0} l6,-24 l6,24Z" transform="translate(0,${i * 2.1 - 4})"/>`).join('')}${[-48, -32, -16, 0, 16, 32].map((tx, i) => `<path d="M${tx},${24 + i * 4.4} l5,20 l5,-20Z"/>`).join('')}</g>`;
  o += eyeBall(8, -20, 19, '#4FA8E8', '#1B1040');
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${o}</g>`;
}

function grenadier({ x = 0, y = 0, s = 1, flip = false }) {
  const a = nid('gr'), t = nid('gr');
  let o = `<defs>${lin(a, '#BFE6F2', '#7FC1DB')}${lin(t, '#12B79A', '#017161')}</defs>`;
  o += `<path d="M100,-4 L150,-34 L155,-6 L215,-3 L158,10 L150,30Z" fill="#14B7A0" opacity=".9"/>`; // fan tail/fin
  o += `<path d="M16,-12 C28,-58 56,-78 84,-70 C74,-52 68,-34 62,-14Z" fill="url(#${t})"/>`; // dorsal fin
  o += `<path d="M-15,0 C0,-28 40,-34 90,-14 C150,6 210,4 250,12 C210,20 150,26 90,24 C40,30 0,28 -15,0Z" fill="url(#${a})"/>`;
  o += `<path d="M30,18 C80,24 150,28 250,12 C170,26 90,36 30,28Z" fill="url(#${t})"/>`;
  o += `<path d="M20,-14 C50,-24 90,-18 120,-6" stroke="#E7F7FB" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>`;
  o += `<path d="M30,20 L10,56 L45,26Z" fill="url(#${t})"/>`;
  o += `<path d="M-16,2 q-8,6 2,12 q10,-2 14,-8Z" fill="#F4A86A"/>`;
  o += eyeBall(10, -8, 11, '#FFC24A', '#1A1A3A');
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})">${o}</g>`;
}

function crab({ x = 0, y = 0, s = 1 }) {
  let o = '';
  [[-1, 0], [-1, 1], [-1, 2], [1, 0], [1, 1], [1, 2]].forEach(([d, i]) => o += tent(`M${d * 10},${4 + i * 6} q${d * 22},${-6 + i * 2} ${d * 30},${14 + i * 4}`, 5, '#6FB8B0'));
  o += tent('M-12,-8 q-16,-16 -8,-28', 5, '#6FB8B0') + tent('M12,-8 q16,-16 8,-28', 5, '#6FB8B0');
  o += `<circle cx="-20" cy="-38" r="9" fill="#9ECEB6"/><circle cx="20" cy="-38" r="9" fill="#9ECEB6"/><ellipse cx="0" cy="8" rx="22" ry="17" fill="#9ECEB6"/><ellipse cx="-4" cy="2" rx="12" ry="7" fill="#CFEFE0" opacity=".7"/>`;
  o += `<circle cx="-6" cy="-6" r="3.5" fill="#1D3050"/><circle cx="6" cy="-6" r="3.5" fill="#1D3050"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">${o}</g>`;
}

const GHOST_DEFS = `<filter id="ghost" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0.12 0 0 0 0.05  0 0.1 0 0 0.04  0 0 0.35 0 0.22  0 0 0 0.55 0"/><feGaussianBlur stdDeviation="1.5"/></filter>`;
const ghost = (inner) => `<g filter="url(#ghost)">${inner}</g>`;
const trail = (d, c = '#4CC9FF') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="46 40" opacity=".75"/><path d="${d}" fill="none" stroke="${c}" stroke-width="14" stroke-linecap="round" stroke-dasharray="46 40" opacity=".18"/>`;
const globe = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2F8BFF" stroke="${NAVY}" stroke-width="4"/><path d="M${x - r * .5},${y - r * .5} q${r * .4},-${r * .2} ${r * .6},${r * .1} q-${r * .1},${r * .5} -${r * .4},${r * .6} q-${r * .3},-${r * .1} -${r * .2},-${r * .7}Z" fill="#38B04A"/><path d="M${x + r * .15},${y + r * .2} q${r * .5},-${r * .1} ${r * .6},${r * .2} q-${r * .3},${r * .5} -${r * .6},${r * .3}Z" fill="#38B04A"/>`;
const sub = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-36" y="-16" width="72" height="34" rx="17" fill="#FFC82E" stroke="${NAVY}" stroke-width="4"/><circle cx="-12" cy="0" r="9" fill="#9FE8FF" stroke="${NAVY}" stroke-width="3"/><circle cx="14" cy="0" r="9" fill="#9FE8FF" stroke="${NAVY}" stroke-width="3"/><rect x="-6" y="-26" width="14" height="12" rx="4" fill="#FFC82E" stroke="${NAVY}" stroke-width="3"/><path d="M36,0 l12,-8 v16Z" fill="#F2413A" stroke="${NAVY}" stroke-width="3"/></g>`;
function smallfish({ x = 0, y = 0, s = 1, flip = false, c1 = '#38A8FF', c2 = '#1B5FD8' }) {
  const g = nid('sf');
  return `<g transform="translate(${x},${y}) scale(${flip ? -s : s},${s})"><defs>${lin(g, c1, c2)}</defs><path d="M60,0 L100,-26 C92,-8 92,8 100,26Z" fill="#FFC93C"/><path d="M-60,0 C-40,-40 30,-44 60,0 C30,44 -40,40 -60,0Z" fill="url(#${g})"/><path d="M-30,-18 C-5,-30 25,-24 40,-8" stroke="#BFEBFF" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/><path d="M-10,-36 L10,-52 L30,-34Z" fill="#FFC93C"/><path d="M20,-26 C28,-10 28,10 20,26" stroke="#0F3FA8" stroke-width="5" fill="none" opacity=".5"/>${eyeBall(-34, -6, 9, '#fff', '#12204A')}</g>`;
}
function jelly({ x = 0, y = 0, s = 1 }) {
  const g = nid('je');
  let o = `<defs>${lin(g, '#E6A8FF', '#8F5CE0')}</defs>${halo(0, 0, 70, '#C98BFF', .35)}`;
  [-22, -8, 6, 20].forEach((tx, i) => o += tent(`M${tx},18 q${i % 2 ? 12 : -12},24 0,46 t0,46`, 5, '#C9A0FF'));
  o += `<path d="M-40,22 C-40,-34 40,-34 40,22 C25,14 -25,14 -40,22Z" fill="url(#${g})" opacity=".95"/><path d="M-28,2 C-24,-18 -4,-26 14,-24" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})">${o}</g>`;
}

function duck({ x = 0, y = 0, s = 1 }) {
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse cx="0" cy="12" rx="34" ry="22" fill="#FDD100"/><ellipse cx="-4" cy="20" rx="22" ry="10" fill="#F0B800" opacity=".7"/><circle cx="20" cy="-14" r="17" fill="#FDD100"/><path d="M33,-12 q18,0 18,8 q-12,4 -18,-2Z" fill="#FF8A1E"/><circle cx="24" cy="-19" r="3.4" fill="#1D2540"/><path d="M-30,6 q-14,-12 -4,-20 q8,10 18,14Z" fill="#FDD100"/><path d="M-8,-4 q14,-6 24,6" stroke="#FFF08A" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/></g>`;
}

function ufo({ x = 0, y = 0, s = 1 }) {
  return `<g transform="translate(${x},${y}) scale(${s})">${halo(0, 10, 90, '#7CFFB8', .3)}<ellipse cx="0" cy="-12" rx="22" ry="20" fill="#B9F5FF" opacity=".85"/><ellipse cx="0" cy="6" rx="52" ry="15" fill="#7F8FB8"/><ellipse cx="0" cy="2" rx="46" ry="8" fill="#A9B7DD"/>${[-30, -10, 10, 30].map((c) => `<circle cx="${c}" cy="9" r="4" fill="#7CFFB8"/>`).join('')}</g>`;
}

// ---------- UI (reference 3): rounded outlined panels, gold numbers, Fredoka titles, Nunito small text.
const NAVY = '#002A7C', GOLD = '#FDD100';
let pid = 0;
function panel(x, y, w, h, title, { tint = ['#0F73EA', '#0650BE'], tab = true, tabw } = {}) {
  const g = `pg${++pid}`; tabw = tabw || Math.max(90, title.length * 13 + 40);
  let sd = (x * 7 + y * 13 + w) | 0; const rnd = () => (sd = (sd * 16807 + 11) % 2147483647) / 2147483647;
  let bub = ''; for (let i = 0; i < Math.max(4, Math.round(w * h / 9000)); i++) bub += `<circle cx="${f(x + 14 + rnd() * (w - 28))}" cy="${f(y + 14 + rnd() * (h - 28))}" r="${f(2 + rnd() * 5)}" fill="none" stroke="#7FD4FF" stroke-opacity=".35" stroke-width="2"/>`;
  let o = `<defs>${lin(g, tint[0], tint[1])}</defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="url(#${g})" stroke="${NAVY}" stroke-width="5"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" rx="20" fill="none" stroke="#5CC4FF" stroke-opacity=".6" stroke-width="3"/><path d="M${x + 20},${y + 12} h${w - 40}" stroke="#fff" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/>${bub}`;
  if (tab && title) o += `<rect x="${x + 14}" y="${y - 18}" width="${tabw}" height="38" rx="19" fill="#0A6BE0" stroke="${NAVY}" stroke-width="4"/><text x="${x + 14 + tabw / 2}" y="${y + 9}" text-anchor="middle" class="fr" font-size="23" fill="#fff">${title}</text>`;
  return o;
}
const bigNum = (x, y, txt, size = 54, anchor = 'start') => `<text x="${x}" y="${y}" class="fr" font-size="${size}" fill="${GOLD}" stroke="${NAVY}" stroke-width="${size / 9}" paint-order="stroke" stroke-linejoin="round" text-anchor="${anchor}">${txt}</text>`;
const small = (x, y, txt, size = 19, anchor = 'start', fill = '#fff') => `<text x="${x}" y="${y}" class="nu" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${txt}</text>`;

function depthCounter(x, y, depth, w = 280) {
  return panel(x, y, w, 90, 'Current Depth:', { tabw: 190 }) + bigNum(x + 22, y + 72, `${depth.toLocaleString('en-US')} m`, 56) + `<path d="M${x + w - 38},${y + 50} l10,0 l0,-4 l12,16 l-12,16 l0,-4 l-10,0Z" fill="#6FE0FF" stroke="${NAVY}" stroke-width="2" transform="rotate(0)" opacity="0"/>` + `<path d="M${x + w - 30},${y + 42} v26 m-9,-9 l9,10 l9,-10" fill="none" stroke="#6FE0FF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function gauge(x, y, label, reading, pct = 0.7) {
  const cx = x + 60, cy = y + 80, ang = -130 + pct * 260, n = polar([0, 0], 38, 180 - ang + 0), tip = [cx + 38 * Math.sin(ang * Math.PI / 180), cy - 38 * Math.cos(ang * Math.PI / 180)];
  const arc = (a0, a1, c) => { const p0 = [cx + 46 * Math.sin(a0 * Math.PI / 180), cy - 46 * Math.cos(a0 * Math.PI / 180)], p1 = [cx + 46 * Math.sin(a1 * Math.PI / 180), cy - 46 * Math.cos(a1 * Math.PI / 180)]; return `<path d="M${pt(p0)} A46,46 0 0 1 ${pt(p1)}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="butt"/>`; };
  return panel(x, y, 120, 164, label, { tabw: 108, tint: ['#0F6FE0', '#0A4FC0'] }) + `<circle cx="${cx}" cy="${cy}" r="56" fill="#E9F6FF" stroke="${NAVY}" stroke-width="5"/>` + `<circle cx="${cx}" cy="${cy}" r="50" fill="#fff" opacity=".0"/>` + arc(-130, -40, '#2CCBF0') + arc(-40, 30, '#8BE05A') + arc(30, 80, '#FDD100') + arc(80, 130, '#F2413A') +
    `<line x1="${cx}" y1="${cy}" x2="${f(tip[0])}" y2="${f(tip[1])}" stroke="${NAVY}" stroke-width="7" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="#F2413A" stroke="${NAVY}" stroke-width="3"/>` + bigNum(cx, y + 164 - 8, reading, reading.length > 6 ? 17 : 21, 'middle').replace('fill="#FDD100"', 'fill="#fff"').replace(/stroke-width="[^"]*"/, 'stroke-width="2.5"');
}
function thermo(x, y, reading, warm = 0.25) {
  const top = y + 34, bot = y + 110, fill = bot - (bot - top) * warm;
  return panel(x, y, 110, 164, 'Temp', { tabw: 70, tint: ['#0F6FE0', '#0A4FC0'] }) +
    `<rect x="${x + 48}" y="${top}" width="14" height="${bot - top}" rx="7" fill="#EAF6FF" stroke="${NAVY}" stroke-width="3.5"/><rect x="${x + 51.5}" y="${fill}" width="7" height="${bot - fill}" rx="3.5" fill="#F2413A"/><circle cx="${x + 55}" cy="${bot + 8}" r="14" fill="#F2413A" stroke="${NAVY}" stroke-width="4"/><circle cx="${x + 51}" cy="${bot + 4}" r="4" fill="#fff" opacity=".7"/>` +
    `<text x="${x + 55}" y="${y + 157}" text-anchor="middle" class="fr" font-size="22" fill="#fff" stroke="${NAVY}" stroke-width="3.5" paint-order="stroke">${reading}</text>`;
}
function depthScale(x, y, h, depthFrac, zones = true) {
  const g = `ds${++pid}`; const marks = [[0, '0 m'], [0.12, '200 m'], [0.36, '1,000 m'], [0.62, '4,000 m'], [0.82, '6,000 m'], [1, '10,935 m']];
  let o = `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00D3FE"/><stop offset=".45" stop-color="#2F7BEF"/><stop offset="1" stop-color="#5F1EEC"/></linearGradient></defs>`;
  o += `<rect x="${x}" y="${y}" width="16" height="${h}" rx="8" fill="url(#${g})" stroke="${NAVY}" stroke-width="4"/>`;
  marks.forEach(([m, t]) => { const yy = y + m * h; o += `<line x1="${x + 16}" y1="${yy}" x2="${x + 34}" y2="${yy}" stroke="#fff" stroke-width="4" stroke-linecap="round"/><text x="${x + 40}" y="${yy + 5}" class="nu" font-size="19" fill="#fff" stroke="${NAVY}" stroke-width="3.5" paint-order="stroke">${t}</text>`; });
  const my = y + depthFrac * h; o += `<circle cx="${x + 8}" cy="${my}" r="12" fill="${GOLD}" stroke="${NAVY}" stroke-width="4"/>`;
  return o;
}
function label(x, y, name, sub) {
  return `<text x="${x}" y="${y}" class="nu" font-size="22" fill="#fff" stroke="#0B1030" stroke-opacity=".4" stroke-width="3" paint-order="stroke">${name}</text>` + (sub ? `<text x="${x}" y="${y + 23}" class="nu" font-size="17" fill="#CFE7FF" stroke="#0B1030" stroke-opacity=".4" stroke-width="3" paint-order="stroke">${sub}</text>` : '');
}
const ICONS = {
  bulb: (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="${GOLD}" stroke="${NAVY}" stroke-width="3.5"/><rect x="${x - 6}" y="${y + 11}" width="12" height="9" rx="3" fill="#C8CED8" stroke="${NAVY}" stroke-width="3"/>`,
  star: (x, y) => `<path d="M${x},${y - 15} l4.5,10 l11,1 l-8.3,7.2 l2.6,10.7 l-9.8,-5.8 l-9.8,5.8 l2.6,-10.7 l-8.3,-7.2 l11,-1Z" fill="${GOLD}" stroke="${NAVY}" stroke-width="3" stroke-linejoin="round"/>`,
  trophy: (x, y) => `<path d="M${x - 12},${y - 12} h24 v10 a12,12 0 0 1 -24,0Z" fill="${GOLD}" stroke="${NAVY}" stroke-width="3.5" stroke-linejoin="round"/><rect x="${x - 4}" y="${y + 4}" width="8" height="8" fill="${GOLD}" stroke="${NAVY}" stroke-width="3"/><rect x="${x - 10}" y="${y + 11}" width="20" height="6" rx="2" fill="${GOLD}" stroke="${NAVY}" stroke-width="3"/>`,
  warn: (x, y) => `<circle cx="${x}" cy="${y}" r="14" fill="#E0283C" stroke="${NAVY}" stroke-width="3.5"/><rect x="${x - 2.5}" y="${y - 8}" width="5" height="10" rx="2.5" fill="#fff"/><circle cx="${x}" cy="${y + 7}" r="2.8" fill="#fff"/>`,
};
function factCard(x, y, w, h, title, line, big, icon = '') {
  const tw = Math.max(110, title.length * 12 + 40);
  return panel(x, y, w, h, title, { tabw: tw }).replace(`<rect x="${x + 14}"`, `<rect x="${x + 34}"`).replace(`<text x="${x + 14 + tw / 2}"`, `<text x="${x + 34 + tw / 2}"`) + (ICONS[icon] ? ICONS[icon](x + 22, y + 2) : '') + small(x + 18, y + 50, line, 20) + (big ? bigNum(x + 18, y + h - 22, big, 52) : '');
}
function locationMap(x, y, w, h, tag, pinx = 0.66, piny = 0.55) {
  return panel(x, y, w, h, 'Location', { tabw: 100, tint: ['#1496F7', '#0A6AE0'] }) + `<g transform="translate(${x + 12},${y + 24}) scale(${(w - 24) / 150})"><path d="M10,22 q12,-14 30,-6 q10,8 4,18 q-8,10 -4,22 q-4,10 -16,4 q-8,-12 -20,-14 q-6,-12 6,-24Z" fill="#35B04A"/><path d="M70,18 q16,-10 34,-2 q10,10 18,8 q6,10 -4,16 q-10,2 -8,12 q-12,14 -22,2 q-4,-14 -16,-20 q-4,-8 -2,-16Z" fill="#35B04A"/><path d="M100,62 q20,-4 32,4 q4,10 -10,14 q-18,4 -24,-6Z" fill="#35B04A"/></g>` +
    `<path d="M${x + w * pinx},${y + h * piny + 14} c-12,-12 -12,-22 0,-24 c12,2 12,12 0,24Z" fill="#F2413A" stroke="${NAVY}" stroke-width="2.5"/>` + `<rect x="${x + w / 2 - 75}" y="${y + h - 32}" width="150" height="26" rx="13" fill="#0A4FC0" stroke="${NAVY}" stroke-width="3"/><text x="${x + w / 2}" y="${y + h - 13}" text-anchor="middle" class="fr" font-size="18" fill="#fff" stroke="${NAVY}" stroke-width="3" paint-order="stroke">${tag}</text>`;
}
function chips(x, y, items) {
  let o = panel(x, y, 190, 36 + items.length * 34, 'Quick Jump', { tabw: 140 });
  items.forEach((t, i) => o += `<rect x="${x + 16}" y="${y + 28 + i * 34}" width="158" height="26" rx="10" fill="#1B6FD0" stroke="${NAVY}" stroke-width="3"/>` + small(x + 52, y + 48 + i * 34, t, 18, 'start') + `<circle cx="${x + 36}" cy="${y + 41 + i * 34}" r="7" fill="${['#8BD3FF', '#FFD34A', '#FF9A5A', '#B9A5FF'][i % 4]}"/>`);
  return o;
}

const FONT_CSS = (base) => `@font-face{font-family:Fredoka;font-weight:600;src:url(${base}/node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2)}@font-face{font-family:Fredoka;font-weight:700;src:url(${base}/node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2)}@font-face{font-family:Nunito;font-weight:700;src:url(${base}/node_modules/@fontsource/nunito/files/nunito-latin-700-normal.woff2)}.fr{font-family:Fredoka;font-weight:700}.nu{font-family:Nunito;font-weight:700}`;

module.exports = { GHOST_DEFS, ghost, trail, globe, sub, smallfish, ICONS, taper, INK, SKIN, FACES, POSES, stickman, dumbo, angler, grenadier, crab, jelly, duck, ufo, halo, lin, rad, eyeBall, tent, panel, bigNum, small, depthCounter, gauge, thermo, depthScale, label, factCard, locationMap, chips, FONT_CSS, NAVY, GOLD };

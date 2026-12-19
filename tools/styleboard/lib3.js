// Rich illustrated assets for the Ocean Depth revision (layered, animatable parts, no thick outlines on creatures).
// All shapes are original SVG drawn in code. Gradients are defined once in DEFS and referenced by id.
const f = (n) => +n.toFixed(1);
const rngOf = (seed) => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const stops = (a) => a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ''}/>`).join('');
const G = (id, a, v = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">${stops(a)}</linearGradient>`;

const DEFS = `<defs>
${G('sea', [[0, '#46D6F4'], [.16, '#22A0E8'], [.38, '#1760CC'], [.62, '#1A3399'], [1, '#0B0A47']]).replace('x1="0" y1="0" x2="0" y2="1"', 'gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="2600"')}
${G('sky', [[0, '#69CFFF'], [1, '#C9F0FF']])}
${G('whBack', [[0, '#2B5FCB'], [1, '#4C8AE4']])}${G('whBelly', [[0, '#9CC4F2'], [1, '#D5E8FB']])}${G('whFin', [[0, '#3A76D8'], [1, '#79AEF2']])}
${G('cPink', [[0, '#FF86B0'], [1, '#C2268A']])}${G('cOrange', [[0, '#FFC962'], [1, '#EE6D17']])}${G('cPurple', [[0, '#B88AFF'], [1, '#5527A6']])}
${G('cGreen', [[0, '#9BEE74'], [1, '#22984C']])}${G('cTeal', [[0, '#5BEADB'], [1, '#17869F']])}${G('cYellow', [[0, '#FFF08A'], [1, '#F5A91B']])}
${G('shell', [[0, '#F0A24C'], [1, '#98561F']])}${G('skin', [[0, '#A4E884'], [1, '#3AA05A']])}${G('clown', [[0, '#FFAE3A'], [1, '#EE5A0A']])}
${G('bus', [[0, '#FFE066'], [1, '#F2A200']])}${G('sand', [[0, '#F8E3AB'], [1, '#E0B56C']])}
${G('rockA', [[0, '#6577BA'], [1, '#2D3A80']])}${G('rockB', [[0, '#3F54A2'], [1, '#1B2768']])}${G('rockC', [[0, '#6E5BB0'], [1, '#3A2A7E']])}
${G('bed', [[0, '#3E66BC'], [1, '#18286E']])}${G('ray', [[0, '#FFFFFF', .55], [1, '#FFFFFF', 0]])}${G('pillL', [[0, '#1AB6F0'], [1, '#6A2CF0']])}
<clipPath id="uw"><rect x="-8000" y="0" width="16000" height="6000"/></clipPath><radialGradient id="snow"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="sunG"><stop offset="0" stop-color="#FFF6B0"/><stop offset=".35" stop-color="#FFE45C"/><stop offset="1" stop-color="#FFE45C" stop-opacity="0"/></radialGradient>
</defs>`;

// ---- layered world helpers
const layer = (cam, p, svg) => `<g transform="translate(${f(cam.w / 2)},${f(cam.h / 2)}) scale(${f(cam.z * 1000) / 1000}) translate(${f(-cam.x * p)},${f(-cam.y * p)})">${svg}</g>`;

function rays(t, x0, x1, n = 9) {
  let o = ''; const r = rngOf(7);
  for (let i = 0; i < n; i++) {
    const cx = x0 + (x1 - x0) * (i + r() * .6) / n + 40 * Math.sin(t * .35 + i), w = 70 + r() * 90, drift = 260 + r() * 160;
    o += `<polygon points="${f(cx - w * .4)},-40 ${f(cx + w * .4)},-40 ${f(cx + w + drift)},1500 ${f(cx - w + drift)},1500" fill="url(#ray)" opacity="${f(.28 + .12 * Math.sin(t * .8 + i * 2))}"/>`;
  }
  return o;
}
function ridge(x0, x1, y, amp, seed, fill, op = 1, step = 90) {
  const r = rngOf(seed); let d = `M${x0},${y + 900} L${x0},${y}`; let x = x0, yy = y;
  while (x < x1) { x += step; yy = y - r() * amp; d += ` Q${f(x - step / 2)},${f(y - r() * amp * 1.2)} ${f(x)},${f(yy)}`; }
  return `<path d="${d} L${x1},${y + 900}Z" fill="${fill}" opacity="${op}"/>`;
}
function branchCoral(x, y, s, seed, c1, c2) {
  const r = rngOf(seed); let a = '', b = '';
  const go = (px, py, ang, len, w, dep) => {
    const nx = px + Math.sin(ang) * len, ny = py - Math.cos(ang) * len;
    a += `<path d="M${f(px)},${f(py)} L${f(nx)},${f(ny)}" stroke="${c1}" stroke-width="${f(w)}" stroke-linecap="round"/>`;
    b += `<path d="M${f(px - w * .15)},${f(py)} L${f(nx - w * .15)},${f(ny)}" stroke="${c2}" stroke-width="${f(w * .35)}" stroke-linecap="round" opacity=".75"/>`;
    if (dep > 0) { go(nx, ny, ang - .5 - r() * .3, len * .72, w * .72, dep - 1); go(nx, ny, ang + .45 + r() * .3, len * .72, w * .72, dep - 1); if (r() < .5) go(nx, ny, ang + (r() - .5) * .3, len * .6, w * .6, dep - 1); }
    else { a += `<circle cx="${f(nx)}" cy="${f(ny)}" r="${f(w * .8)}" fill="${c2}"/>`; }
  };
  go(0, 0, (r() - .5) * .3, 70, 16, 3);
  return `<g transform="translate(${x},${y}) scale(${s})" fill="none">${a}${b}</g>`;
}
function tubeCoral(x, y, s, grad = 'cOrange', seed = 3) {
  const r = rngOf(seed); let o = '';
  for (let i = 0; i < 5; i++) {
    const bx = -50 + i * 26 + r() * 8, h = 70 + r() * 70, w = 26 + r() * 6;
    o += `<path d="M${f(bx - w / 2)},0 L${f(bx - w / 2 + 2)},${-h} L${f(bx + w / 2 - 2)},${-h} L${f(bx + w / 2)},0Z" fill="url(#${grad})"/><ellipse cx="${f(bx)}" cy="${-h}" rx="${f(w / 2)}" ry="${f(w / 4.2)}" fill="#7B2B14" opacity=".85"/><ellipse cx="${f(bx)}" cy="${f(-h - 1)}" rx="${f(w / 2)}" ry="${f(w / 4.2)}" fill="none" stroke="#FFE7A8" stroke-width="3" opacity=".8"/><path d="M${f(bx - w / 4)},${f(-h + 8)} L${f(bx - w / 4)},-8" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".28"/>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s})">${o}</g>`;
}
function brainCoral(x, y, s, grad = 'cPurple', seed = 5) {
  const r = rngOf(seed); let sw = '';
  for (let i = 0; i < 6; i++) sw += `<path d="M${f(-60 + i * 18)},${f(-10 - r() * 60)} q10,-14 20,0 t20,0" stroke="#fff" stroke-opacity=".22" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-90,0 C-90,-80 -40,-110 0,-110 C50,-110 92,-76 90,0Z" fill="url(#${grad})"/>${sw}<ellipse cx="-30" cy="-78" rx="26" ry="9" fill="#fff" opacity=".22" transform="rotate(-20 -30 -78)"/></g>`;
}
function kelp(x, y, s, t, seed = 1, grad = '#2FBF5E', hi = '#8CF08A') {
  const r = rngOf(seed); let o = '';
  for (let i = 0; i < 4; i++) {
    const h = 150 + r() * 120, ph = r() * 6, sw = 18 + r() * 12, bx = (i - 1.5) * 20;
    const pts = []; for (let k = 0; k <= 6; k++) pts.push([bx + Math.sin(t * 1.2 + ph + k * .7) * sw * k / 6, -h * k / 6]);
    const d = pts.map((p, k) => `${k ? 'L' : 'M'}${f(p[0])},${f(p[1])}`).join(' ');
    o += `<path d="${d}" stroke="${grad}" stroke-width="${f(16 - i * 1.5)}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${hi}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".6" transform="translate(-3,0)"/>`;
  }
  return `<g transform="translate(${x},${y}) scale(${s})">${o}</g>`;
}
function starfish(x, y, s, rot = 0) {
  let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 14 : 34; d += `${i ? 'L' : 'M'}${f(Math.cos(a) * rr)},${f(Math.sin(a) * rr)}`; }
  return `<g transform="translate(${x},${y}) rotate(${rot}) scale(${s})"><path d="${d}Z" fill="#FF8A3D" stroke="#FFB36B" stroke-width="5" stroke-linejoin="round"/><circle r="4" fill="#FFD9A8"/></g>`;
}
// a strip of reef along a baseline; palette cycles. `dens` objects per 1000px
function reef(x0, x1, y, seed, scale = 1, t = 0, mute = 0) {
  const r = rngOf(seed); let o = ''; let x = x0;
  const kinds = [(px, s2, k) => branchCoral(px, y, s2, k, '#E0457F', '#FF9DBE'), (px, s2, k) => tubeCoral(px, y, s2, 'cOrange', k), (px, s2, k) => brainCoral(px, y, s2, 'cPurple', k), (px, s2, k) => kelp(px, y, s2, t, k), (px, s2, k) => branchCoral(px, y, s2, k, '#F2A21A', '#FFE08A'), (px, s2, k) => brainCoral(px, y, s2, 'cTeal', k), (px, s2, k) => tubeCoral(px, y, s2, 'cPink', k)];
  while (x < x1) { const k = Math.floor(r() * kinds.length); o += kinds[k](x, scale * (.8 + r() * .6), Math.floor(r() * 99) + 1); x += (90 + r() * 120) * scale; }
  return mute ? `<g opacity="${1 - mute * .45}" style="filter:none">${o}</g>` : o;
}

// ---- creatures (outline-free, multi-tone, animated parts) ----
function whaleRich({ x = 0, y = 0, s = 1, t = 0, flip = false }) {
  const wag = 9 * Math.sin(t * 1.9), flip2 = 10 * Math.sin(t * 1.9 + 1.2), r = rngOf(11);
  let spots = ''; for (let i = 0; i < 34; i++) spots += `<ellipse cx="${f(-170 + r() * 340)}" cy="${f(-52 + r() * 40)}" rx="${f(7 + r() * 13)}" ry="${f(4 + r() * 7)}" fill="#7DB0F0" opacity="${f(.25 + r() * .3)}"/>`;
  let pleats = ''; for (let i = 0; i < 11; i++) pleats += `<path d="M${f(188 - i * 4)},${f(2 + i * 4)} C150,${f(22 + i * 3.2)} 80,${f(34 + i * 2.2)} ${f(-20 - i * 6)},${f(36 + i * 1.5)}" stroke="#7FA9DE" stroke-width="2.2" fill="none" opacity=".6"/>`;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${flip ? -s : s},${s})">
  <g transform="translate(-196,-2) rotate(${f(wag)})"><path d="M8,0 C-14,-6 -34,-34 -72,-54 C-62,-30 -54,-12 -48,0 C-54,12 -62,32 -72,52 C-34,34 -14,8 8,0Z" fill="url(#whFin)"/><path d="M-6,-3 C-28,-14 -44,-30 -62,-44" stroke="#C8E0FF" stroke-width="3" fill="none" opacity=".5"/></g>
  <path d="M-90,-50 C-80,-72 -60,-76 -44,-66 C-60,-62 -72,-56 -84,-46Z" fill="url(#whFin)" transform="translate(0,6)"/>
  <path d="M208,-6 C204,-44 140,-70 40,-66 C-60,-62 -140,-38 -198,-10 L-198,2 C-140,22 -60,46 40,50 C130,52 196,34 208,-6Z" fill="url(#whBack)"/>
  <path d="M206,4 C192,30 120,48 40,48 C-60,44 -140,20 -194,2 C-130,12 -50,26 40,28 C124,30 188,22 206,4Z" fill="url(#whBelly)"/>
  ${pleats}${spots}
  <path d="M196,-30 C150,-60 60,-62 -30,-56 C-100,-50 -150,-34 -190,-14" stroke="#9EC8FF" stroke-width="5" fill="none" stroke-linecap="round" opacity=".38"/>
  <path d="M206,-2 C172,8 122,12 70,8" stroke="#1F4DAA" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
  <circle cx="160" cy="-4" r="7.5" fill="#0E1D4D"/><circle cx="162.5" cy="-6.5" r="2.6" fill="#fff"/>
  <g transform="translate(70,28) rotate(${f(22 + flip2)})"><path d="M0,0 C22,26 20,66 -14,104 C-28,76 -28,34 -18,2Z" fill="url(#whFin)"/><path d="M-6,8 C6,30 6,60 -8,88" stroke="#C8E0FF" stroke-width="3" fill="none" opacity=".45"/></g>
  </g>`;
}
function turtleRich({ x = 0, y = 0, s = 1, t = 0, flip = false }) {
  const fl = 22 * Math.sin(t * 2.4), fl2 = 14 * Math.sin(t * 2.4 + 1);
  return `<g transform="translate(${f(x)},${f(y)}) scale(${flip ? -s : s},${s})">
  <g transform="translate(-48,24) rotate(${f(-18 + fl2)})"><path d="M0,0 C-18,14 -34,30 -22,38 C-10,30 0,18 8,6Z" fill="url(#skin)"/></g>
  <g transform="translate(34,26) rotate(${f(20 - fl)})"><path d="M0,0 C20,4 62,24 62,40 C46,40 18,26 -4,12Z" fill="url(#skin)"/></g>
  <path d="M58,-10 C84,-14 98,-4 96,8 C94,20 78,22 58,14Z" fill="url(#skin)"/><circle cx="84" cy="-1" r="4.4" fill="#0E1D4D"/><circle cx="85.5" cy="-2.4" r="1.5" fill="#fff"/><path d="M92,10 q-8,5 -16,2" stroke="#1F6B3A" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M-66,12 C-70,-34 -28,-58 10,-58 C50,-58 76,-30 70,12 C40,22 -30,24 -66,12Z" fill="url(#shell)"/>
  <path d="M-54,6 C-30,12 40,14 60,6" stroke="#FFD08A" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>
  <g stroke="#7A3F12" stroke-width="3" fill="none" opacity=".55" stroke-linejoin="round"><path d="M-30,-26 L-8,-40 L18,-38 L36,-22 L24,-2 L-14,0Z"/><path d="M-8,-40 L-6,-54 M18,-38 L34,-50 M36,-22 L60,-24 M-30,-26 L-52,-30 M-14,0 L-30,10 M24,-2 L44,8"/></g>
  <path d="M-40,-30 C-20,-48 10,-50 28,-46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".3"/>
  </g>`;
}
function clownRich({ x = 0, y = 0, s = 1, t = 0, flip = false, ph = 0 }) {
  const w = 10 * Math.sin(t * 7 + ph);
  return `<g transform="translate(${f(x)},${f(y)}) scale(${flip ? -s : s},${s})">
  <g transform="translate(40,0) rotate(${f(w)})"><path d="M0,0 L30,-22 C24,-8 24,8 30,22Z" fill="#F0600C"/></g>
  <path d="M-16,-26 C-10,-44 14,-44 24,-24Z" fill="#F0600C"/>
  <path d="M-46,0 C-34,-34 22,-36 44,0 C22,34 -34,32 -46,0Z" fill="url(#clown)"/>
  <path d="M-12,-30 C-20,-8 -20,8 -12,30 L0,30 C-8,8 -8,-8 0,-30Z" fill="#fff"/><path d="M22,-24 C16,-8 16,8 22,24 L30,20 C26,8 26,-8 30,-20Z" fill="#fff"/>
  <path d="M-12,-30 C-20,-8 -20,8 -12,30 M0,-30 C-8,-8 -8,8 0,30" stroke="#D9540A" stroke-width="2" fill="none" opacity=".6"/>
  <path d="M-30,-18 C-16,-28 4,-28 14,-22" stroke="#FFE0A8" stroke-width="4" fill="none" stroke-linecap="round" opacity=".6"/>
  <circle cx="-30" cy="-5" r="7" fill="#fff"/><circle cx="-31" cy="-5" r="4.2" fill="#12204A"/><circle cx="-32.4" cy="-6.6" r="1.4" fill="#fff"/></g>`;
}
function school({ x = 0, y = 0, n = 10, t = 0, s = 1, seed = 4, c1 = '#FFD23A', c2 = '#F29B12', dir = 1, op = 1 }) {
  const r = rngOf(seed); let o = '';
  for (let i = 0; i < n; i++) {
    const ox = (r() - .5) * 220 * s, oy = (r() - .5) * 110 * s, ph = r() * 6;
    const px = x + ox + 26 * Math.sin(t * .9 + ph), py = y + oy + 10 * Math.sin(t * 1.3 + ph * 2), k = s * (.8 + r() * .4);
    o += `<g transform="translate(${f(px)},${f(py)}) scale(${dir * k},${k})"><path d="M-14,0 C-8,-9 8,-9 16,0 C8,9 -8,9 -14,0Z" fill="${c1}"/><path d="M16,0 L25,-7 L25,7Z" fill="${c2}" transform="rotate(${f(12 * Math.sin(t * 9 + ph))} 16 0)"/><circle cx="-8" cy="-1.5" r="1.6" fill="#142a52"/></g>`;
  }
  return `<g opacity="${op}">${o}</g>`;
}
function silhouetteFish(x, y, s, flip, c = '#1B3E9C', op = .5) { return `<g transform="translate(${f(x)},${f(y)}) scale(${flip ? -s : s},${s})" opacity="${op}"><path d="M-70,0 C-40,-34 30,-34 62,0 C30,34 -40,34 -70,0Z M60,0 L100,-30 C92,-10 92,10 100,30Z" fill="${c}"/></g>`; }
function busRich(x, y, w = 1068) {
  const s = w / 120;
  let wins = ''; for (let i = 0; i < 7; i++) wins += `<rect x="${12 + i * 12.4}" y="8" width="9.6" height="11" rx="2" fill="#BEEBFF"/><rect x="${12 + i * 12.4}" y="8" width="9.6" height="4" rx="2" fill="#E8F9FF"/>`;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(s * 100) / 100})"><rect x="0" y="0" width="120" height="46" rx="8" fill="url(#bus)"/><rect x="0" y="26" width="120" height="4" fill="#E28A00" opacity=".8"/>${wins}<rect x="100" y="8" width="14" height="22" rx="3" fill="#BEEBFF"/><rect x="0" y="34" width="120" height="3" fill="#2A2A2A" opacity=".75"/><circle cx="26" cy="46" r="8" fill="#2A2F3A"/><circle cx="26" cy="46" r="3.4" fill="#9AA4B5"/><circle cx="94" cy="46" r="8" fill="#2A2F3A"/><circle cx="94" cy="46" r="3.4" fill="#9AA4B5"/><rect x="116" y="30" width="4" height="6" fill="#FFF3B0"/></g>`;
}
function palm(x, y, s) {
  let l = ''; const a = [-150, -118, -86, -54, -22, 10].map((d) => d);
  [-160, -125, -95, -60, -30, 0].forEach((deg, i) => { l += `<g transform="rotate(${deg + 90} 0 0)"><path d="M0,0 C40,-34 100,-30 150,10 C100,-6 50,-6 0,6Z" fill="${i % 2 ? '#4FB848' : '#2F9A3E'}"/></g>`; });
  return `<g transform="translate(${x},${y}) scale(${s})"><path d="M0,0 C14,-70 4,-150 -20,-210" stroke="#8B5A2B" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M0,0 C14,-70 4,-150 -20,-210" stroke="#B57B3E" stroke-width="6" fill="none" stroke-linecap="round" transform="translate(-4,0)" opacity=".6"/><g transform="translate(-20,-212)">${l}</g></g>`;
}
function bubbles(cam, t, n = 36, seed = 2, y0 = -200, y1 = 1400) {
  const r = rngOf(seed); let o = '';
  for (let i = 0; i < n; i++) { const x = cam.x - 700 + r() * 1400, sp = 30 + r() * 60, ph = r() * 1000, rr = 3 + r() * 9, yy = y1 - ((ph + t * sp) % (y1 - y0)); const xx = x + 10 * Math.sin(t * 1.5 + ph); o += `<circle cx="${f(xx)}" cy="${f(yy)}" r="${f(rr)}" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/><circle cx="${f(xx - rr * .35)}" cy="${f(yy - rr * .35)}" r="${f(rr * .25)}" fill="#fff" opacity=".8"/>`; }
  return o;
}
function snow(cam, t, n = 40, seed = 9, op = .6) {
  const r = rngOf(seed); let o = '';
  for (let i = 0; i < n; i++) { const x = cam.x - 800 + r() * 1600, y = cam.y - 500 + ((r() * 1000 + t * (6 + r() * 14)) % 1000); o += `<circle cx="${f(x + 8 * Math.sin(t + i))}" cy="${f(y)}" r="${f(1.2 + r() * 2.2)}" fill="#fff" opacity="${f(op * (.3 + r() * .6))}"/>`; }
  return o;
}
function waves(t, x0, x1, y = 0) {
  let top = `M${x0},${y}`, foam = '';
  for (let x = x0; x <= x1; x += 40) top += ` L${x},${f(y + 7 * Math.sin(x * .02 + t * 2.2) + 3 * Math.sin(x * .05 - t * 3))}`;
  foam = top;
  return `<path d="${foam}" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/><path d="${foam}" stroke="#9DEBFF" stroke-width="3" fill="none" opacity=".7" transform="translate(0,10)"/>`;
}
function splash(x, y, k, s = 1) { // k = seconds since impact
  if (k < 0 || k > 1.4) return '';
  const a = Math.max(0, 1 - k / 1.3); let o = '';
  for (let i = 0; i < 18; i++) { const ang = -Math.PI / 2 + (i - 8.5) * .17, v = 260 + (i % 5) * 50, px = x + Math.cos(ang) * v * k * s, py = y + Math.sin(ang) * v * k * s + 520 * k * k * s; o += `<circle cx="${f(px)}" cy="${f(py)}" r="${f((9 - (i % 4) * 1.6) * (1 - k / 1.8) * s)}" fill="#fff" opacity="${f(a)}"/>`; }
  o += `<path d="M${x - 70 * s},${y} Q${x - 30 * s},${f(y - 170 * Math.min(1, k * 5) * a * s)} ${x},${y} Q${x + 30 * s},${f(y - 130 * Math.min(1, k * 5) * a * s)} ${x + 70 * s},${y}Z" fill="#fff" opacity="${f(a * .8)}"/>`;
  o += `<ellipse cx="${x}" cy="${y + 6}" rx="${f(40 + 160 * k)}" ry="${f(8 + 14 * k)}" fill="none" stroke="#fff" stroke-width="5" opacity="${f(a)}"/>`;
  return o;
}
function fgCoral(x, y, k, side, t) { // screen-edge foreground cluster, drawn at constant screen size (k = 1/zoom)
  const m = side < 0 ? 1 : -1;
  return `<g transform="translate(${f(x)},${f(y)}) scale(${f(k * 100) / 100})"><g transform="scale(${m},1)">${tubeCoral(30, 0, 1.5, 'cOrange', 3)}${branchCoral(190, 0, 1.3, 5, '#D63F86', '#FF9DBE')}${brainCoral(110, 10, 1.1, 'cPurple', 2)}${kelp(260, 8, .9, t, 4)}${brainCoral(330, 6, .8, 'cTeal', 9)}</g></g>`;
}
module.exports = { fgCoral, DEFS, rngOf, layer, rays, ridge, branchCoral, tubeCoral, brainCoral, kelp, starfish, reef, whaleRich, turtleRich, clownRich, school, silhouetteFish, busRich, palm, bubbles, snow, waves, splash };

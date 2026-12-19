// Vertical (9:16, 1080x1920) renderer shared by all Ocean Depth part scripts.
// Each part script calls run({frame, N, only, out, A, NAMES, L, R, U, TL, FPS, KEYW}) when VERT=1.
// The 16:9 world (st) is re-framed: a moving window follows the presenter/subject, a blurred copy fills
// the rest of the canvas, UI elements (found by their overlap-checked boxes) are moved into phone-safe
// slots, and captions are re-set large in the lower safe area.
const fs = require('fs'), path = require('path');
const CW = 1080, CH = 1920;
const S = +(process.env.VSCALE || 1.1), BAND_CY = +(process.env.VBANDY || 1045);           // world scale, band centre y
const SAFE = { x0: 40, x1: 940, y0: 250, y1: 1540 };                                          // shorts/reels/tiktok safe box
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const BG_RE = /(_far$|_mid$|_deep$|_fore|ridge|floor|^ms_|^vs_|^bw_|^nod_|^gp_|^jf_|^lf_|^fish_r|sub_lights|light_rays|^zone_|^reef|beach|glow|mountain|trench_edge|^prev_|^everest|earth_core|sunlight)/;
const VIS_W = CW / S;                                                                         // world px visible across

function focusRaw(fr) {
  const xs = []; let px = null;
  (fr.pres || []).forEach((p) => { px = p[0] + p[2] / 2; xs.push([px, 1.6]); });
  fr.st.forEach((it) => { if (it.k === 'img' && !BG_RE.test(it.n) && it.op > .3 && it.w >= 80 && it.cx > -20 && it.cx < 1300 && it.w < 1300) xs.push([it.cx, 1]); });
  if (!xs.length) return [640, null];
  let sw = 0, sx = 0; xs.forEach(([x, w]) => { sx += x * w; sw += w; }); return [sx / sw, px];
}
function makeFocus(frame, FPS) {
  const cache = new Map();
  const raw = (i) => { if (!cache.has(i)) cache.set(i, focusRaw(frame(i / FPS))); if (cache.size > 400) cache.delete(cache.keys().next().value); return cache.get(i); };
  return (i) => {
    let a = 0, wa = 0, q = 0, wq = 0;
    for (let k = -24; k <= 24; k += 3) { const [fa, fp] = raw(Math.max(0, i + k)); const ww = Math.cos(k / 24 * Math.PI / 2) ** 2 + .05; a += fa * ww; wa += ww; if (fp != null) { q += fp * ww; wq += ww; } }
    let f = a / wa; if (wq > 0) { const px = q / wq; f = clamp(f, px - 160 / S, px + 140 / S); }
    return clamp(f, VIS_W / 2, 1280 - VIS_W / 2);
  };
}

const mapPt = (fx, x, y) => [CW / 2 + (x - fx) * S, BAND_CY + (y - 360) * S];
const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

// ---- UI slots: returns [{id, r(16:9 rect), pad, tx, ty, s}] and vertical rects
function layout(boxes, limitY = 960) {
  const out = []; const bx = boxes.filter((b) => b[0] !== 'caption');
  const tags = [], panels = [];
  bx.forEach((b) => { const [id, r] = b; if (id === 'counter' || id === 'zone' || id === 'scale') return; (r[3] <= 70 ? tags : panels).push(b); });
  const place = (id, r, x, y, s) => { out.push({ id, r, x, y, s, vr: [x, y, r[2] * s, r[3] * s] }); };
  bx.forEach(([id, r]) => {
    if (id === 'counter') place(id, r, 60, 262, 1.5);
    if (id === 'zone') place(id, r, 604, 270, 1.15);
    if (id === 'scale') place(id, r, 40, 510, 0.72);
  });
  tags.sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0]); let ty = 418;
  tags.forEach(([id, r]) => { const s = Math.min(1.5, 700 / r[2]); const w = r[2] * s; place(id, r, clamp(590 - w / 2, 236, SAFE.x1 - w), ty, s); ty += r[3] * s + 14; });
  panels.sort((a, b) => a[1][1] - b[1][1] || a[1][0] - b[1][0]); const py0 = Math.max(ty + 40, 540); let py = py0;
  const sumH = panels.reduce((a, q) => a + q[1][3], 0), gap = 36, avail = Math.max(150, limitY - py0 - gap * Math.max(0, panels.length - 1));
  const sAll = Math.max(.55, Math.min(1.5, avail / Math.max(1, sumH), 390 / Math.max(1, ...panels.map((q) => q[1][3]))));
  panels.forEach(([id, r]) => { const s = Math.min(sAll, 620 / r[2]); const w = r[2] * s; place(id, r, clamp(560 - w / 2, SAFE.x0 + 190, SAFE.x1 - w), py, s); py += r[3] * s + gap; });
  // padding per box (room for tabs / outlines), limited by neighbours
  out.forEach((o) => {
    const others = bx.filter(([id]) => id !== o.id).map((b) => b[1]); const P = { t: 34, l: 16, r: 70, b: 16 }; const R0 = o.r;
    const probe = (p) => [R0[0] - p.l, R0[1] - p.t, R0[2] + p.l + p.r, R0[3] + p.t + p.b];
    ['t', 'l', 'r', 'b'].forEach((k) => { while (P[k] > 1 && others.some((q) => hit(probe(P), q))) P[k] -= 2; });
    o.pad = P; o.clip = probe(P);
  });
  return out;
}

// ---- caption (large, bottom safe area)
function captionSvg(TL, KEYW, t) {
  const cur = TL.lines.find((l) => !l.pause && t >= l.start - .02 && t <= l.end + .25); if (!cur) return { svg: '', rect: null };
  const words = cur.text.split(' '); const MAXC = 30; let lines = [];
  for (let nl = Math.max(1, Math.ceil(cur.text.length / MAXC)); nl < 9; nl++) {
    const tgt = Math.ceil(cur.text.length / nl); lines = []; let line = '';
    words.forEach((w) => { if ((line + ' ' + w).trim().length > tgt && lines.length < nl - 1 && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); }); if (line) lines.push(line);
    if (lines.every((l) => l.length <= MAXC + 1)) break;
  }
  if (lines.length > 4) { const w2 = cur.text.split(' '); lines = []; let ln = ''; w2.forEach((w) => { if ((ln + ' ' + w).trim().length > 33 && ln) { lines.push(ln); ln = w; } else ln = (ln + ' ' + w).trim(); }); if (ln) lines.push(ln); }
  const big = lines.length <= 4 || cur.text.length < 150;
  const LH = lines.length > 4 ? 52 : 62, FS = lines.length > 4 ? 42 : 50, h = 30 + lines.length * LH, bottom = 1535, y0 = bottom - h, w = 880, x0 = 500 - w / 2;
  let o = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="34" fill="#0B1030" fill-opacity=".72"/>`;
  lines.forEach((ln, i) => { o += `<text x="500" y="${y0 + 15 + FS * .96 + i * LH}" text-anchor="middle" class="nu" font-size="${FS}" fill="#fff" stroke="#0B1030" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${ln.split(' ').map((ww) => { const e = ww.replace(/&/g, '&amp;'); return KEYW.has(ww.toLowerCase().replace(/[^a-z0-9-]/g, '')) ? `<tspan fill="#FFD11F">${e}</tspan>` : e; }).join(' ')}</text>`; });
  return { svg: o, rect: [x0, y0, w, h] };
}

async function run(o) {
  const { frame, N, only, out, A, NAMES, L, R, U, TL, FPS, KEYW } = o;
  const { chromium } = require('playwright');
  const focus = makeFocus(frame, FPS);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: CW, height: CH } });
  const imgsHtml = NAMES.map((n) => `<image id="im_${n}" href="file://${A}/${n}.png" preserveAspectRatio="none"/>`).join('');
  const bandH = 720 * S, bandTop = BAND_CY - bandH / 2;
  fs.writeFileSync(path.join(out, 'host.html'), `<html><body style="margin:0;background:#000"><style>${L.FONT_CSS('file://' + __dirname)}</style><svg id="s" xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}" viewBox="0 0 ${CW} ${CH}"><defs id="d">${R.DEFS}${U.GRADS}<filter id="vblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="26"/></filter><linearGradient id="vfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="vmask" maskUnits="userSpaceOnUse" x="0" y="${bandTop}" width="${CW}" height="${bandH}"><rect x="0" y="${bandTop}" width="${CW}" height="${bandH}" fill="url(#vfade)"/></mask><g id="world"></g></defs><g id="store" style="display:none">${imgsHtml}</g><rect width="${CW}" height="${CH}" fill="#04122E"/><use id="ubg" href="#world"/><rect width="${CW}" height="${CH}" fill="#020818" opacity=".12"/><g mask="url(#vmask)"><use id="umain" href="#world"/></g><g id="ui"></g></svg></body></html>`);
  await p.goto('file://' + path.join(out, 'host.html')); await p.evaluate(() => document.fonts.load('700 20px Fredoka').then(() => document.fonts.load('700 20px Nunito')));
  await p.evaluate(async () => { const ims = [...document.querySelectorAll('#store image')]; await Promise.all(ims.map((e) => new Promise((res) => { const i = new Image(); i.onload = res; i.onerror = res; i.src = e.getAttribute('href'); }))); }); await p.waitForTimeout(500);
  const report = { badFrames: {}, presOut: [] }; const t0 = Date.now();
  for (let i = 0; i < N; i++) {
    if (only && !only.includes(i)) continue; const t = i / FPS; const fr = frame(t); const fx = focus(i);
    const prs = (fr.pres || []).map((q) => { const [a, bb] = mapPt(fx, q[0], q[1]); return [a, bb, q[2] * S, q[3] * S]; });
    const lay = layout(fr.boxes, prs.length ? Math.min(960, Math.min(...prs.map((q) => q[1])) - 14) : 960); const cap = captionSvg(TL, KEYW, t);
    // checks in vertical space
    const vr = lay.map((l) => [l.id, l.vr]); if (cap.rect) vr.push(['caption', cap.rect]);
    const bad = []; for (let a = 0; a < vr.length; a++) { for (let c = a + 1; c < vr.length; c++) if (hit(vr[a][1], vr[c][1])) bad.push(vr[a][0] + 'x' + vr[c][0]); prs.forEach((q) => { if (hit(q, vr[a][1])) bad.push('presenter x ' + vr[a][0]); }); const r = vr[a][1]; if (r[0] < SAFE.x0 - 1 || r[0] + r[2] > SAFE.x1 + 1 || r[1] < SAFE.y0 - 1 || r[1] + r[3] > SAFE.y1 + 1) bad.push(vr[a][0] + ' outside safe zone'); }
    prs.forEach((q) => { if (q[0] < 0 || q[0] + q[2] > CW) report.presOut.push(i); });
    bad.forEach((k) => (report.badFrames[k] = report.badFrames[k] || []).push(i));
    let uiSvg = ''; lay.forEach((l, k) => { uiSvg += `<g transform="translate(${l.x - l.r[0] * l.s},${l.y - l.r[1] * l.s}) scale(${l.s})"><clipPath id="vc${k}"><rect x="${l.clip[0]}" y="${l.clip[1]}" width="${l.clip[2]}" height="${l.clip[3]}"/></clipPath><g clip-path="url(#vc${k})">${fr.ui}</g></g>`; }); uiSvg += cap.svg;
    const bgS = CH / 720, bgx = CW / 2 - fx * bgS;
    await p.evaluate(async ({ st, ui, fx, bgx, bgS, S, BAND_CY }) => {
      const root = document.getElementById('world'); root.replaceChildren(); const NS = 'http://www.w3.org/2000/svg';
      for (const it of st) {
        if (it.k === 'img') { const el = document.getElementById('im_' + it.n).cloneNode(true); el.removeAttribute('id'); el.setAttribute('width', it.w); el.setAttribute('height', it.h); el.setAttribute('transform', `translate(${it.cx},${it.cy}) rotate(${it.rot}) scale(${it.fx ? -1 : 1},1) translate(${-it.px * it.w},${-it.py * it.h})`); if (it.op !== 1) el.setAttribute('opacity', it.op); if (it.flt) el.style.filter = it.flt; if (it.mask) { el.style.webkitMaskImage = it.mask; el.style.maskImage = it.mask; } root.appendChild(el); }
        else { const g = document.createElementNS(NS, 'g'); g.innerHTML = it.s; root.appendChild(g); }
      }
      const clip = document.createElementNS(NS, 'clipPath'); document.getElementById('umain').setAttribute('transform', `translate(${540 - fx * S},${BAND_CY - 360 * S}) scale(${S})`);
      const ub = document.getElementById('ubg'); ub.setAttribute('transform', `translate(${bgx},0) scale(${bgS})`); ub.setAttribute('filter', 'url(#vblur)');
      document.getElementById('ui').innerHTML = ui; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, { st: fr.st, ui: uiSvg, fx, bgx, bgS, S, BAND_CY });
    await p.screenshot({ path: path.join(out, 'frames', String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 88 });
    if (i % 60 === 0) console.log('frame', i, '/', N, Math.round((Date.now() - t0) / 1000) + 's');
  }
  fs.writeFileSync(path.join(out, 'vert-report-' + (only ? only[0] : 'all') + '.json'), JSON.stringify(report));
  await b.close();
}
module.exports = { run, layout, SAFE };

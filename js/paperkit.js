// The paper monsters' drawing kit: the same ink and cel shading as the paper dolls (paperdoll.js), plus a few shapes that
// creatures need (smooth blobs, tapered tubes for legs, necks and tails, eyes that squint when hurt and cross out when down).
// Units: one unit is one voxel of a person (a hero is about 46 tall); parts are drawn y down with their pivot at 0,0.
import { shade, mix } from './pixel.js?v=2';

export const PPU = 8, INK = '#2b1d2c', LW = 0.36, TAU = Math.PI * 2, GOLD = '#e8c050';
export { shade, mix };
export const rgba = (h, a) => { const n = parseInt(h.slice(1, 7), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
export const dk = (c, k = 0.3) => shade(c, -k), lt = (c, k = 0.3) => shade(c, k);

export function part(x0, x1, y0, y1, draw) {
  const pad = 0.9; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  const cv = document.createElement('canvas'); cv.width = Math.ceil((x1 - x0) * PPU); cv.height = Math.ceil((y1 - y0) * PPU);
  const g = cv.getContext('2d'); g.translate(-x0 * PPU, -y0 * PPU); g.scale(PPU, PPU); g.lineJoin = 'round'; g.lineCap = 'round';
  draw(g);
  return { cv, x0, y0, w: cv.width / PPU, h: cv.height / PPU };
}
export function ink(g, path, fill, lw = LW, rule = 'nonzero') { g.beginPath(); path(g); g.lineWidth = lw * 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = fill; g.fill(rule); }
// shade the far side (left of x: every creature faces right), fading out over soft
export function cel(g, path, x, col, soft = 2) {
  g.save(); g.beginPath(); path(g); g.clip();
  const gr = g.createLinearGradient(x - soft, 0, x + soft, 0); gr.addColorStop(0, rgba(col, 0.75)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.fillRect(x - 200, -300, 200 + soft, 600); g.restore();
}
// darken toward the underside (below y), the light comes from above
export function under(g, path, y, col, soft = 3, a = 0.55) {
  g.save(); g.beginPath(); path(g); g.clip();
  const gr = g.createLinearGradient(0, y - soft, 0, y + soft); gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(1, rgba(col, a));
  g.fillStyle = gr; g.fillRect(-300, y - soft, 600, 300); g.restore();
}
export function clipped(g, path, f) { g.save(); g.beginPath(); path(g); g.clip(); f(); g.restore(); }
export function stroke(g, col, w, f) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); f(g); g.stroke(); }
export const ell = (cx, cy, rx, ry, r = 0) => (p) => p.ellipse(cx, cy, rx, ry, r, 0, TAU);
export const circ = (cx, cy, r) => (p) => { p.moveTo(cx + r, cy); p.arc(cx, cy, r, 0, TAU); };
export const poly = (pts) => (p) => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); };
// a smooth closed shape through the midpoints of a control polygon
export const smooth = (pts) => (p) => {
  const n = pts.length, mid = (i) => { const a = pts[i], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const s = mid(n - 1); p.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const m = mid(i); p.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
  p.closePath();
};
// points along a polyline, three per segment, so a tube follows its bends
function dense(pts) { const o = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 3; j++) { const t = j / 3; o.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]); } o.push(pts[pts.length - 1]); return o; }
// a tapered tube along a polyline (legs, necks, tails, tentacles), with round ends
export function tube(pts0, w0, w1) {
  const pts = dense(pts0), n = pts.length, L = [], R = [];
  const dir = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
  const wd = (i) => (typeof w1 === 'function' ? w1(i / (n - 1)) : w0 + (w1 - w0) * i / (n - 1)) / 2;
  for (let i = 0; i < n; i++) { const [dx, dy] = dir(i), w = wd(i); L.push([pts[i][0] - dy * w, pts[i][1] + dx * w]); R.push([pts[i][0] + dy * w, pts[i][1] - dx * w]); }
  const [ex, ey] = dir(n - 1), [sx, sy] = dir(0), we = wd(n - 1), ws = wd(0);
  return smooth([L[0], ...L, [pts[n - 1][0] + ex * we * 1.6, pts[n - 1][1] + ey * we * 1.6], ...R.reverse(), [pts[0][0] - sx * ws * 1.6, pts[0][1] - sy * ws * 1.6]]);
}
export function fill(g, path, col, cx = null, soft = 2, lw = LW) { ink(g, path, col, lw); if (cx !== null) cel(g, path, cx, shade(col, -0.45), soft); }
export function sheen(g, path, x, y, rx, ry, a = 0.16, r = 0) { clipped(g, path, () => { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fill(); }); }

// ---------------------------------------------------------------- faces
// type: 'cute' (round and dark), 'beast' (an almond with a slit), 'glow' (a lit socket: undead, spirits, machines), 'man'
export function meye(g, x, y, r, col, mode, type = 'beast', brow = 0) {
  if (mode === 'ko') { stroke(g, INK, Math.max(0.35, r * 0.28), (p) => { p.moveTo(x - r, y - r); p.lineTo(x + r, y + r); p.moveTo(x + r, y - r); p.lineTo(x - r, y + r); }); return; }
  if (mode === 'hurt') { stroke(g, INK, Math.max(0.38, r * 0.3), (p) => { p.moveTo(x - r, y - r * 0.85); p.lineTo(x + r * 0.75, y); p.lineTo(x - r, y + r * 0.85); }); return; }
  if (type === 'cute') {
    g.fillStyle = '#1a1220'; g.beginPath(); g.ellipse(x, y, r * 0.72, r, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x - r * 0.18, y - r * 0.42, r * 0.3, 0, TAU); g.fill();
  } else if (type === 'glow') {
    g.fillStyle = '#1a1220'; g.beginPath(); g.ellipse(x, y, r * 1.15, r * 0.95, 0, 0, TAU); g.fill();
    g.fillStyle = col; g.beginPath(); g.ellipse(x + r * 0.12, y, r * 0.62, r * 0.55, 0, 0, TAU); g.fill();
    g.fillStyle = shade(col, 0.45); g.beginPath(); g.ellipse(x + r * 0.15, y - r * 0.05, r * 0.26, r * 0.22, 0, 0, TAU); g.fill();
  } else if (type === 'man') {
    g.fillStyle = '#fbf8f4'; g.beginPath(); g.ellipse(x, y, r * 0.8, r, 0, 0, TAU); g.fill();
    g.fillStyle = col; g.beginPath(); g.ellipse(x + r * 0.2, y + r * 0.08, r * 0.6, r * 0.82, 0, 0, TAU); g.fill();
    g.fillStyle = '#140e1c'; g.beginPath(); g.ellipse(x + r * 0.24, y + r * 0.1, r * 0.3, r * 0.45, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(x - r * 0.05, y - r * 0.35, r * 0.22, 0, TAU); g.fill();
    stroke(g, INK, 0.4, (p) => { p.moveTo(x - r * 0.95, y - r * 0.55); p.quadraticCurveTo(x, y - r * 1.25, x + r, y - r * 0.6); });
  } else {
    const al = (p) => { p.moveTo(x - r * 1.15, y + r * 0.1); p.quadraticCurveTo(x - r * 0.1, y - r * 1.2, x + r * 1.15, y - r * 0.25); p.quadraticCurveTo(x + r * 0.1, y + r * 1.0, x - r * 1.15, y + r * 0.1); p.closePath(); };
    ink(g, al, col, 0.28);
    clipped(g, al, () => { g.fillStyle = rgba(shade(col, -0.5), 0.6); g.fillRect(x - r * 2, y - r * 2, r * 4, r * 1.45); });
    g.fillStyle = '#140e1c'; g.beginPath(); g.ellipse(x + r * 0.18, y - r * 0.05, r * 0.24, r * 0.62, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.32, r * 0.18, 0, TAU); g.fill();
  }
  if (brow) stroke(g, INK, Math.max(0.45, r * 0.32), (p) => { p.moveTo(x - r * 1.35, y - r * 1.05 - brow * 0.4); p.lineTo(x + r * 1.3, y - r * 0.55 + brow * 0.2); });
}
// a small mouth: a smile, a wince when hurt, an O when down
export function mouth(g, x, y, w, mode, col = '#5a1a24') {
  if (mode === 'ko') { ink(g, ell(x, y + 0.3, w * 0.35, w * 0.3), col, 0.25); return; }
  if (mode === 'hurt') { stroke(g, INK, 0.32, (p) => { p.moveTo(x - w * 0.5, y + 0.2); p.lineTo(x - w * 0.25, y - 0.3); p.lineTo(x, y + 0.2); p.lineTo(x + w * 0.25, y - 0.3); p.lineTo(x + w * 0.5, y + 0.2); }); return; }
  stroke(g, INK, 0.32, (p) => { p.moveTo(x - w * 0.5, y - 0.2); p.quadraticCurveTo(x, y + w * 0.45, x + w * 0.5, y - 0.3); });
}
// a row of fangs along y from x0 to x1, pointing down (dir 1) or up (-1)
export function fangs(g, x0, x1, y, h, n, dir = 1, col = '#f4eedc') {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) ink(g, poly([[x0 + i * w, y], [x0 + (i + 0.5) * w, y + h * dir], [x0 + (i + 1) * w, y]]), col, 0.2);
}
export function crown(g, x, y, w, col = GOLD) {
  const h = w * 0.7, c = poly([[x - w, y], [x - w * 1.05, y - h], [x - w * 0.5, y - h * 0.45], [x, y - h * 1.15], [x + w * 0.5, y - h * 0.45], [x + w * 1.05, y - h], [x + w, y]]);
  fill(g, c, col, x - w * 0.3, w * 0.5, 0.3);
  for (const [gx, gc] of [[x - w * 0.5, '#d83a4a'], [x + w * 0.5, '#3a8ad8'], [x, '#3ad88a']]) ink(g, ell(gx, y - h * 0.3, w * 0.14, w * 0.16), gc, 0.15);
}
// horns curving up and back from x,y
export function horn(g, x, y, len, w, col, curl = 0.5, dir = -1) {
  const pts = [[x, y], [x + dir * len * 0.15, y - len * 0.55], [x + dir * len * (0.25 + curl * 0.5), y - len * 0.9 + curl * len * 0.2]];
  fill(g, tube(pts, w, w * 0.12), col, x - w, w * 0.6, 0.28);
  stroke(g, rgba(shade(col, -0.45), 0.6), 0.18, (p) => { for (let i = 1; i < 4; i++) { const t = i / 4, px = x + dir * len * 0.15 * t * 1.6, py = y - len * 0.5 * t * 1.3; p.moveTo(px - w * 0.4 * (1 - t), py); p.lineTo(px + w * 0.4 * (1 - t), py - 0.3); } });
}

// ---------------------------------------------------------------- the rig: named bones, each with an optional part
// b(name, parent, x, y, z, part, role, opts): x, y (y up) is the pivot in the parent's frame, z the layer;
// part may be a function of the face mode ('n', 'hurt', 'ko') for parts that carry a face
export class Kit {
  constructor() { this.P = {}; this.B = []; this.hover = 0; this.flying = false; }
  b(name, parent, x, y, z, pt, role = null, o = {}) {
    if (typeof pt === 'function') { this.P[name] = pt('n'); this.P[name + '~hurt'] = pt('hurt'); this.P[name + '~ko'] = pt('ko'); o.face = true; }
    else if (pt) this.P[name] = pt;
    this.B.push({ name, parent, x, y, z, role, has: !!pt, ...o });
    return this;
  }
}

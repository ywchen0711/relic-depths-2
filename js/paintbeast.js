// Painted monsters: the bestiary in the Monster Gallery's dark-fantasy look (幻想風). Every painted monster is a cut-out
// painting (art/mon/<id>.webp, painted with tools/paint/paint.py) stood up on a card with a thin ink edge. The card
// moves: it breathes and sways, flyers bob, it rears back to wind up, leans into the blow, rises glowing to cast, shakes
// and flashes red when hit, and falls over when beaten. A monster without its own painting borrows one from its family
// (the same element first), turned to its own colour. Families with no painting at all fall back to paperbeast.js.
import * as THREE from '../lib/three.module.min.js';
import { isPaper, easeBack, camYaw, POP_T, toLayer } from './voxel.js?v=1';
import { PaperBeast, hasBeast } from './paperbeast.js?v=1';
import { ART } from './monart.js?v=2';

const INK = '#2b1d2c';
const BIG = new Set(['dragon', 'hydra', 'ogre', 'golem', 'tree', 'beast', 'serpent', 'octopus', 'lord', 'mech', 'gargoyle', 'worm']);
const SMALL = new Set(['slime', 'bat', 'wisp', 'rabbit', 'eye', 'bomb', 'frog', 'plant', 'mushroom', 'insect', 'spider', 'puddle', 'gelstack', 'rootling', 'pudding', 'mimic', 'shellgel', 'wyrmgel', 'crab', 'cactus']);
const FLY = new Set(['bat', 'bird', 'eye', 'wisp', 'ghost', 'bomb', 'imp', 'elemental', 'lord']);

// ---------------------------------------------------------------- which painting, in which colour
function hsl(hex) {
  const n = parseInt(String(hex || '#888888').slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
const byKind = {};
for (const [id, a] of Object.entries(ART)) (byKind[a[2]] ||= []).push(id);
// { id: the painting, filter: a CSS filter turning it to this monster's colour ('' for its own) }
export function pickArt(E, id) {
  if (id && ART[id]) return { id, filter: '' };
  const fam = byKind[E.kind]; if (!fam) return null;
  const el = E.el || E.colors?.elem || '';
  const same = fam.filter((f) => ART[f][3] === el);
  const pool = same.length ? same : fam;
  let h = 0; for (const c of String(id || E.name || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const base = pool[h % pool.length];
  if (same.length && !E.colors?.body) return { id: base, filter: '' };
  const [h0, s0] = hsl(ART[base][4]), [h1, s1] = hsl(E.colors?.body);
  if (s0 < 0.12 && s1 < 0.12) return { id: base, filter: '' };
  const rot = Math.round(((h1 - h0 + 540) % 360) - 180);
  const sat = s1 < 0.15 ? 0.35 : s0 < 0.15 ? 1.6 : 1;
  return { id: base, filter: `${Math.abs(rot) > 12 ? `hue-rotate(${rot}deg)` : ''} ${sat !== 1 ? `saturate(${sat})` : ''}`.trim() };
}
export const hasPaint = (E, id) => !!pickArt(E, id);
export const artURL = (artId) => `art/mon/${artId}.webp?v=${ART[artId][5] || 1}`;

// the painting, recoloured, with a thin ink edge: one canvas per look, shared
const canv = new Map();
export function paintCanvas(pick) {
  const key = pick.id + '|' + pick.filter;
  if (!canv.has(key)) canv.set(key, new Promise((ok, no) => {
    const img = new Image(); img.onerror = no;
    img.onload = () => {
      const p = 3, W = img.width + p * 2, H = img.height + p * 2;
      const tint = document.createElement('canvas'); tint.width = W; tint.height = H;
      const tg = tint.getContext('2d'); tg.filter = pick.filter || 'none'; tg.drawImage(img, p, p);
      const sil = document.createElement('canvas'); sil.width = W; sil.height = H; const sg = sil.getContext('2d');
      sg.drawImage(tint, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = INK; sg.fillRect(0, 0, W, H);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
      for (let i = 0; i < 12; i++) g.drawImage(sil, Math.cos(i / 12 * Math.PI * 2) * 2, Math.sin(i / 12 * Math.PI * 2) * 2);
      g.drawImage(tint, 0, 0);
      ok(c);
    };
    img.src = artURL(pick.id);
  }));
  return canv.get(key);
}
const texes = new Map();
function texFor(pick) {
  const key = pick.id + '|' + pick.filter;
  if (!texes.has(key)) texes.set(key, paintCanvas(pick).then((c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }));
  return texes.get(key);
}

function worldH(E) {
  const base = BIG.has(E.kind) ? 3.0 : SMALL.has(E.kind) ? 1.9 : 2.4, s = E.scale || 1;
  return base * (s > 1 ? Math.pow(s, 0.75) : 1) * (E.boss ? 1.12 : 1);
}

// ---------------------------------------------------------------- the standee in the 3D scene
const ROWS = 8;
export class PaintBeast {
  constructor(E, opts = {}) {
    this.voxel = true; this.beast = true; this.painted = true; this.E = E;
    const pick = this.pick = opts.pick || pickArt(E, opts.id);
    const [aw, ah] = ART[pick.id];
    const H = opts.height || worldH(E) * (opts.scale || 1), k = H / Math.max(ah, aw * 0.72);
    this.w = aw * k; this.h = ah * k; this.fly = FLY.has(E.kind);
    this.glow = opts.glow ?? 0.5;
    this.mat = new THREE.MeshStandardMaterial({ alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1, metalness: 0, emissive: new THREE.Color(this.glow, this.glow, this.glow), visible: false });
    this.geo = new THREE.PlaneGeometry(this.w, this.h, 1, ROWS); this.geo.translate(0, this.h / 2, 0);
    this.base = Float32Array.from(this.geo.attributes.position.array);
    this.mesh = new THREE.Group(); this.card = new THREE.Group(); this.mesh.add(this.card);
    this.flip = new THREE.Group(); this.card.add(this.flip); this.flip.scale.x = opts.face || 1;
    this.body = new THREE.Group(); this.flip.add(this.body);
    this.quad = new THREE.Mesh(this.geo, this.mat); this.quad.castShadow = true; this.body.add(this.quad);
    texFor(pick).then((t) => { this.mat.map = t; this.mat.emissiveMap = t; this.mat.visible = true; this.mat.needsUpdate = true; }).catch(() => {});
    toLayer(this.mesh);
    this.pop = isPaper() && !opts.noPop ? 0 : 1; this.popDelay = 0;
    this.t = Math.random() * 10; this.frame = 0; this.a = 0; this.aT = 0; this.c = 0; this.cT = 0; this.snap = false; this.hurtT = 0; this.ko = 0; this.dead = false;
    this.pose();
  }
  setFrame(i) { this.frame = i; if (i <= 1) { this.aT = 0; this.cT = 0; this.snap = false; } }
  attack(kind) { if (kind === 'cast') { this.cT = 1; this.aT = 0; } else { this.aT = -1; this.cT = 0; } this.snap = false; this.frame = 2; }
  strike() { if (this.cT > 0) { this.cT = 0.5; this.aT = 0.5; } else this.aT = 1; this.snap = true; this.frame = 3; }
  hurt() { if (!this.dead) this.hurtT = 0.42; }
  die() { this.dead = true; this.hurtT = 0; this.aT = 0; this.cT = 0; }
  tick(dt = 0.016) {
    this.t += dt;
    const ka = Math.min(1, dt * (this.snap ? 30 : 11)); this.a += (this.aT - this.a) * ka; this.c += (this.cT - this.c) * Math.min(1, dt * 8);
    if (this.hurtT > 0) this.hurtT = Math.max(0, this.hurtT - dt);
    if (this.dead) this.ko = Math.min(1, this.ko + dt * 2.6);
    this.pose();
    if (this.pop < 1) { if (this.popDelay > 0) this.popDelay -= dt; else this.pop = Math.min(1, this.pop + dt / POP_T); }
    const up = this.pop >= 1 ? 1 : easeBack(this.pop);
    if (isPaper()) this.card.rotation.set(-0.15 - (Math.PI / 2 - 0.15) * (1 - up) - 1.25 * this.ko * this.ko, camYaw(this.mesh), 0, 'YXZ');
    else this.card.rotation.set(-1.25 * this.ko * this.ko, camYaw(this.mesh), 0, 'YXZ');
  }
  // the card bends instead of jointing: lean (the top slides), squash and stretch from the feet, a shift, a shake
  pose() {
    const t = this.t, W = Math.max(0, -this.a), S = Math.max(0, this.a), C = this.c, h = this.hurtT > 0 ? Math.min(1, this.hurtT / 0.25) : 0, live = this.dead ? 0 : 1;
    const br = Math.sin(t * 2.3) * live;
    const lean = (0.035 * Math.sin(t * 1.3) * live - 0.2 * W + 0.26 * S - 0.12 * h) * this.h;
    const sy = 1 + 0.022 * br + 0.05 * W - 0.06 * S + 0.07 * C - 0.05 * h;
    const sx = 1 - 0.012 * br - 0.06 * W + 0.1 * S - 0.03 * C + 0.04 * h;
    const dx = (-0.1 * W + 0.3 * S) * this.w + Math.sin(t * 57) * 0.07 * h * this.w;
    const dy = (this.fly ? (0.12 + 0.1 * Math.sin(t * 2.6)) * live * this.h * 0.4 : 0) + 0.12 * C * this.h;
    const P = this.geo.attributes.position, A = P.array, B = this.base;
    for (let i = 0; i < A.length; i += 3) {
      const y = B[i + 1], bend = Math.pow(Math.max(0, y / this.h), 1.4);
      A[i] = B[i] * sx + lean * bend + dx; A[i + 1] = y * sy + dy;
    }
    P.needsUpdate = true; this.geo.computeBoundingSphere();
    // a red flash when hit, a bright pulse while casting
    const g = this.glow;
    this.mat.emissive.setRGB(g + 0.9 * h + 0.25 * C, g + 0.05 * h + 0.2 * C, g + 0.05 * h + 0.35 * C);
    this.mat.color.setRGB(1, 1 - 0.5 * h, 1 - 0.5 * h);
  }
  // blows and spells start at the front of the painting, about head height
  tipWorld(v = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    const S = Math.max(0, this.a);
    v.set(this.w * (0.36 + 0.3 * S), this.h * 0.62, 0.05);
    return this.body.localToWorld(v);
  }
  dispose() { this.geo.dispose(); this.mat.dispose(); }
}

// the battle's choice: a painting when there is one, else the paper cut-out, else nothing (the caller's fallback)
export function makeBeast(E, opts = {}) {
  if (!isPaper()) return null;
  if (pickArt(E, opts.id)) return new PaintBeast(E, opts);
  if (hasBeast(E.kind)) return new PaperBeast(E, opts);
  return null;
}
export const hasMonster = (E, id) => isPaper() && (!!pickArt(E, id) || hasBeast(E.kind));

// ---------------------------------------------------------------- a flat picture for the bestiary and the gallery
// An <img> of the painting in this monster's colour, or null. pose bends it the way the card does in battle.
const POSE_CSS = {
  idle: '', wind: 'translateX(-6%) skewX(10deg) scale(0.95, 1.04)', strike: 'translateX(10%) skewX(-14deg) scale(1.08, 0.95)',
  cast: 'translateY(-6%) scale(0.98, 1.06)', hurt: 'translateX(-4%) skewX(6deg)', ko: 'rotate(-80deg) translateY(30%)',
};
export function beastImg(E, id, o = {}) {
  const pick = pickArt(E, id); if (!pick) return null;
  const im = new Image(); im.src = artURL(pick.id); im.alt = E.name || ''; im.loading = 'lazy'; im.className = 'beast';
  const f = [pick.filter, o.pose === 'hurt' ? 'sepia(1) saturate(5) hue-rotate(-50deg) brightness(0.85)' : '', o.pose === 'cast' ? 'brightness(1.25)' : ''].filter(Boolean).join(' ');
  im.style.cssText = `object-fit:contain;transform-origin:50% 100%;${f ? `filter:${f} drop-shadow(0 0 1px ${INK});` : `filter:drop-shadow(0 0 1px ${INK});`}${POSE_CSS[o.pose || 'idle'] ? `transform:${POSE_CSS[o.pose]};` : ''}${o.w ? `width:${o.w}px;height:${o.h}px;` : ''}`;
  return im;
}

// The paper monsters' drawings, one builder per family (see paperbeast.js for the rig and its motion). Every builder gets
// the monster's palette and fills a Kit with bones: x, y (y up) from the parent's pivot, a layer z (far side negative),
// a part drawn y down from its pivot, and a role that moves it. Creatures face right, toward the party.
import { Kit, part, ink, cel, under, clipped, stroke, ell, circ, poly, smooth, tube, fill, sheen, meye, mouth, fangs, crown, horn, rgba, dk, lt, shade, mix, INK, GOLD, TAU } from './paperkit.js?v=1';
import { BUILD2 } from './beastart2.js?v=1';

// ---------------------------------------------------------------- palettes
const DEF = {
  slime: { body: '#5ac8f0' }, puddle: { body: '#7ad84a' }, pudding: { body: '#f0c860', top: '#6a3a1a' }, gelstack: { body: '#5ad84a', b: '#ff7a3a', c: '#4a9ae8' },
  shellgel: { body: '#6ad85a', shell: '#a8783a' }, wyrmgel: { body: '#f0b02a', wing: '#c87a2a', horn: '#f4ecd8' }, gelknight: { body: '#5ad84a', armor: '#a8b4c4', gold: '#e8c050', plume: '#d84a4a', crest: '#d84a4a' },
  wolf: { body: '#8a7a6a', belly: '#d8c8b0', eye: '#ffd23a' }, beast: { body: '#8a6a4a', mane: '#5a3a2a', horn: '#efe6cf', eye: '#ffd23a', belly: '#c8a878' },
  rabbit: { body: '#f0e8e0', eye: '#d83a4a', horn: '#efe6cf', belly: '#ffffff' }, frog: { body: '#5aa83a', belly: '#e8e0a0', eye: '#ffd23a' },
  turtle: { body: '#8ab05a', shell: '#5a7a3a', spike: '#efe6cf', eye: '#ffd23a' }, dragon: { body: '#6a8a4a', belly: '#e8d8a0', wing: '#4a6a3a', eye: '#ffd23a', horn: '#efe6cf' },
  hydra: { body: '#4a8a5a', belly: '#d8e0a0', eye: '#ffd23a', horn: '#efe6cf' }, bat: { body: '#5a3a6a', eye: '#ffd23a' }, bird: { body: '#a87a4a', wing: '#6a4a2a', crest: '#e8e8e8', eye: '#ffd23a' },
  eye: { body: '#e8d8d0', iris: '#d83a3a', wing: '#4a2a4a' }, wisp: { body: '#8ae0ff' }, bomb: { body: '#3a3448', flame: '#ffb03a', eye: '#ffe04a' },
  mimic: { body: '#9a6a3a', metal: '#d8b048', eye: '#ffe04a' }, fish: { body: '#4a8ab8', fin: '#e8c050', eye: '#ffd23a', belly: '#e8f0f0' },
  serpent: { body: '#3a8a8a', belly: '#c8e8a0', fin: '#e85a5a', eye: '#ffd23a' }, worm: { body: '#c89a6a', eye: '#ff5a3a' }, octopus: { body: '#c84a6a', eye: '#ffd23a' },
  crab: { body: '#d85a3a', eye: '#1a1220' }, insect: { body: '#3a5a8a', horn: '#2a2a3a', stinger: '#e8e04a', eye: '#ff5a3a' }, spider: { body: '#4a3a3a', mark: '#d83a3a', eye: '#ff3a3a' },
};
const ELC = { fire: '#e8602a', ice: '#9ad8ff', water: '#3a8ae0', thunder: '#e8c83a', wind: '#5ad89a', earth: '#a8804a', light: '#f4e8b0', dark: '#5a3a7a' };
export function palette(E, id) {
  const gen = /^m_h\d/.test(id), col = E.colors || {};
  const c = { ...(DEF[E.kind] || {}), ...(BUILD2.DEF?.[E.kind] || {}) };
  for (const [k, v] of Object.entries(col)) if (typeof v === 'string' && v[0] === '#') c[k] = v;
  c.el = col.elem || E.el || null; c.elc = ELC[c.el] || null;
  // features only hand-made monsters carry: the generated ones list a colour for every part there is
  const f = {}; if (!gen) for (const [k, v] of Object.entries(col)) f[k] = v;
  f.crown = (!gen && !!col.crown) || /王|女王|之主|帝/.test(E.name || '');
  c.f = f; c.nm = E.name || ''; c.heads = col.heads || 0;
  return c;
}
export const BUILD = {};

// ---------------------------------------------------------------- shared parts
// a leg from the hip down to the ground: a tapered tube, a bend at the knee (+ forward) and a foot
export function legPart(len, w, col, o = {}) {
  const bend = o.bend ?? 0, foot = o.foot || 'paw';
  return part(-w * 1.6 - Math.abs(bend), w * 2 + Math.abs(bend), -w, len + 0.5, (g) => {
    const fx = bend * 0.2, fy = len - w * 0.4;
    const t = tube([[0, 0], [bend, len * 0.48], [fx, fy]], w, o.w1 ?? w * 0.58);
    fill(g, t, col, -w * 0.15, w * 0.5);
    if (foot === 'paw') {
      const p = smooth([[fx - w * 0.55, fy - w * 0.35], [fx + w * 0.7, fy - w * 0.45], [fx + w * 1.15, len + 0.1], [fx - w * 0.6, len + 0.1]]);
      fill(g, p, col, fx - w * 0.1, w * 0.4);
      stroke(g, rgba(INK, 0.7), 0.2, (q) => { for (const d of [0.25, 0.65]) { q.moveTo(fx + w * d, len - w * 0.05); q.lineTo(fx + w * d, len - w * 0.4); } });
    } else if (foot === 'hoof') ink(g, poly([[fx - w * 0.38, fy - w * 0.15], [fx + w * 0.5, fy - w * 0.15], [fx + w * 0.62, len], [fx - w * 0.48, len]]), shade(col, -0.55), 0.26);
    else if (foot === 'claw') for (const [d, l] of [[-0.4, 0.9], [0.25, 1.1], [0.8, 0.9]]) ink(g, poly([[fx + w * d - 0.35, fy], [fx + w * (d + 0.25 + l * 0.35), len + 0.2], [fx + w * d + 0.35, fy + 0.2]]), '#efe6cf', 0.18);
    else if (foot === 'talon') { stroke(g, INK, 0.55, (q) => { q.moveTo(fx, fy); q.lineTo(fx + w * 1.2, len); q.moveTo(fx, fy); q.lineTo(fx - w * 0.9, len); q.moveTo(fx, fy); q.lineTo(fx + w * 0.2, len + 0.3); }); stroke(g, o.toe || '#e8b040', 0.3, (q) => { q.moveTo(fx, fy); q.lineTo(fx + w * 1.15, len - 0.05); q.moveTo(fx, fy); q.lineTo(fx - w * 0.85, len - 0.05); }); }
  });
}
// a membrane wing (bats, dragons, imps, gargoyles): bones from the shoulder, scalloped skin between; spreads up and back
export function batWing(span, col, o = {}) {
  const bone = o.bone || shade(col, -0.35), up = o.up ?? 1;
  return part(-span * 1.05, span * 0.35, -span * 0.95 * up, span * 0.35, (g) => {
    const tip = [-span, -span * 0.75 * up], f1 = [-span * 0.62, -span * 0.85 * up], f2 = [-span * 0.3, -span * 0.62 * up];
    const skin = (p) => { p.moveTo(0, 0); p.lineTo(f1[0] * 0.25, f1[1] * 0.5); p.lineTo(tip[0], tip[1]); p.quadraticCurveTo(-span * 0.85, -span * 0.25 * up, -span * 0.72, span * 0.02); p.quadraticCurveTo(-span * 0.6, -span * 0.25 * up, -span * 0.45, -span * 0.12 * up); p.quadraticCurveTo(-span * 0.3, -span * 0.05 * up, -span * 0.22, span * 0.15); p.quadraticCurveTo(-span * 0.1, 0, 0, span * 0.18); p.closePath(); };
    fill(g, skin, col, -span * 0.5, span * 0.4);
    clipped(g, skin, () => { g.fillStyle = rgba(shade(col, 0.3), 0.25); g.beginPath(); g.ellipse(-span * 0.35, -span * 0.35 * up, span * 0.25, span * 0.12, -0.6, 0, TAU); g.fill(); });
    stroke(g, INK, 0.62, (p) => { p.moveTo(0, 0); p.lineTo(f1[0] * 0.25, f1[1] * 0.5); p.lineTo(tip[0], tip[1]); p.moveTo(f1[0] * 0.25, f1[1] * 0.5); p.lineTo(-span * 0.72, span * 0.02); p.moveTo(f1[0] * 0.25, f1[1] * 0.5); p.lineTo(-span * 0.45, -span * 0.12 * up); });
    stroke(g, bone, 0.32, (p) => { p.moveTo(0, 0); p.lineTo(f1[0] * 0.25, f1[1] * 0.5); p.lineTo(tip[0], tip[1]); p.moveTo(f1[0] * 0.25, f1[1] * 0.5); p.lineTo(-span * 0.72, span * 0.02); p.moveTo(f1[0] * 0.25, f1[1] * 0.5); p.lineTo(-span * 0.45, -span * 0.12 * up); });
    ink(g, poly([[f1[0] * 0.25 - 0.5, f1[1] * 0.5], [f1[0] * 0.25 + 0.3, f1[1] * 0.5 - 1.6], [f1[0] * 0.25 + 0.6, f1[1] * 0.5 + 0.2]]), '#efe6cf', 0.18);
  });
}
// a feathered wing: rows of rounded feathers, primaries longest at the tip
export function featherWing(span, col, o = {}) {
  const c2 = o.c2 || shade(col, -0.2), tipc = o.tip || shade(col, -0.35);
  return part(-span * 1.05, span * 0.3, -span * 0.75, span * 0.45, (g) => {
    const rows = [[1, tipc, 6], [0.72, c2, 5], [0.45, col, 4]];
    for (const [L, cc, n] of rows) for (let i = n - 1; i >= 0; i--) {
      const a = -0.35 - i / (n - 1) * 0.95, len = span * L * (0.75 + 0.25 * Math.sin((i / (n - 1)) * 1.6 + 0.3));
      const ex = Math.cos(Math.PI - a) * len * -1, ey = Math.sin(a) * len;
      const fx = -Math.abs(Math.cos(a)) * len, fy = ey;
      fill(g, tube([[0, 0], [fx * 0.6, fy * 0.6], [fx, fy]], span * 0.12, span * 0.09), cc, fx * 0.5, span * 0.1);
    }
    const cov = smooth([[span * 0.15, span * 0.1], [-span * 0.1, -span * 0.32], [-span * 0.45, -span * 0.3], [-span * 0.4, span * 0.05], [-span * 0.05, span * 0.25]]);
    fill(g, cov, col, -span * 0.3, span * 0.2);
    stroke(g, rgba(shade(col, -0.45), 0.6), 0.2, (p) => { for (let i = 0; i < 3; i++) { p.moveTo(-span * (0.08 + i * 0.1), span * 0.05); p.quadraticCurveTo(-span * (0.12 + i * 0.1), -span * 0.08, -span * (0.06 + i * 0.12), -span * 0.18); } });
  });
}

// ---------------------------------------------------------------- the jellies
// a jelly drop: round shoulders, a soft point on top, the face toward the front; shine and a darker foot
function jelly(c, o = {}) {
  const B = o.col || c.body, w = o.w || 15, h = o.h || 26, top = o.flat ? 0 : 1;
  const shape = (p) => { p.moveTo(-w, -0.4); p.bezierCurveTo(-w * 1.18, -h * 0.62, -w * 0.4, -h * 0.82 - top, w * 0.05, -h); p.bezierCurveTo(w * 0.42, -h * 0.82 - top, w * 1.18, -h * 0.6, w, -0.4); p.quadraticCurveTo(0, 1.3, -w, -0.4); p.closePath(); };
  return (mode) => part(-w - 2, w + 2, -h - (o.crown ? 10 : 2) - (o.extraTop || 0), 2, (g) => {
    if (o.behind) o.behind(g);
    ink(g, shape, B);
    clipped(g, shape, () => {
      const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, rgba(lt(B, 0.4), 0.55)); gr.addColorStop(0.5, rgba(B, 0)); gr.addColorStop(1, rgba(dk(B, 0.35), 0.65));
      g.fillStyle = gr; g.fillRect(-w - 3, -h - 3, 2 * w + 6, h + 6);
      g.fillStyle = rgba(dk(B, 0.25), 0.35); for (const [x, y, r] of [[-w * 0.45, -h * 0.22, 1.1], [-w * 0.2, -h * 0.12, 0.7], [w * 0.55, -h * 0.18, 0.8]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    });
    cel(g, shape, -w * 0.3, dk(B, 0.4), w * 0.55);
    sheen(g, shape, w * 0.42, -h * 0.66, w * 0.16, h * 0.09, 0.42, -0.7); sheen(g, shape, w * 0.62, -h * 0.5, w * 0.05, h * 0.04, 0.4);
    const ex = o.ex ?? w * 0.08, ey = o.ey ?? -h * 0.42, er = o.er || Math.max(1.6, w * 0.13);
    if (!o.noFace) {
      meye(g, ex, ey, er, '#1a1220', mode, 'cute'); meye(g, ex + w * 0.48, ey, er * 0.85, '#1a1220', mode, 'cute');
      if (mode === 'n' && o.angry) stroke(g, INK, 0.45, (p) => { p.moveTo(ex - er, ey - er * 1.5); p.lineTo(ex + er, ey - er * 0.9); p.moveTo(ex + w * 0.48 + er, ey - er * 1.5); p.lineTo(ex + w * 0.48 - er * 0.8, ey - er * 0.9); });
      g.fillStyle = 'rgba(255,110,130,0.3)'; for (const x of [ex - er * 0.6, ex + w * 0.48 + er]) { g.beginPath(); g.ellipse(x, ey + er * 1.5, er * 0.6, er * 0.3, 0, 0, TAU); g.fill(); }
      mouth(g, ex + w * 0.24, ey + er * 1.9, er * 1.6, mode);
    }
    if (o.front) o.front(g, mode);
    if (o.crown) crown(g, w * 0.05, -h + 1.2, Math.max(4, w * 0.36));
  });
}
BUILD.slime = (c) => { const k = new Kit(); k.b('body', null, 0, 0, 0, jelly(c, { crown: c.f.crown }), 'body', { squish: 1, amp: 0 }); return k; };
BUILD.puddle = (c) => {
  const k = new Kit();
  k.b('body', null, 0, 0, 0, jelly(c, { w: 18, h: 11, flat: true, er: 1.7, ey: -5.5, front: (g) => { for (const [x, y, r] of [[-9, -12, 2.2], [-3, -14.5, 1.5], [12, -12.5, 1.8]]) { ink(g, circ(x, y, r), rgba(lt(c.body, 0.3), 0.9), 0.22); g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(x + r * 0.35, y - r * 0.35, r * 0.3, 0, TAU); g.fill(); } }, extraTop: 6 }), 'body', { squish: 1.4, amp: 0 });
  return k;
};
BUILD.pudding = (c) => {
  const k = new Kit(), B = c.body, T = c.top;
  k.b('body', null, 0, 0, 0, (mode) => part(-17, 17, -26, 2, (g) => {
    ink(g, ell(0, 0, 16, 2.4), '#e8e4f0', 0.3); g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(0, -0.2, 13, 1.4, 0, 0, TAU); g.fill();
    const body = (p) => { p.moveTo(-13, -0.5); p.quadraticCurveTo(-12.5, -12, -9.5, -20); p.quadraticCurveTo(0, -23, 9.5, -20); p.quadraticCurveTo(12.5, -12, 13, -0.5); p.quadraticCurveTo(0, 1.4, -13, -0.5); p.closePath(); };
    fill(g, body, B, -4, 5); under(g, body, -2, dk(B, 0.3), 3, 0.5);
    const cap = (p) => { p.moveTo(-10.2, -18.5); p.quadraticCurveTo(0, -24, 10.2, -18.5); p.lineTo(10.8, -15); p.quadraticCurveTo(9.5, -12.2, 8.4, -15.2); p.quadraticCurveTo(6, -13.6, 4, -15.5); p.quadraticCurveTo(2.6, -9.5, 1, -15.6); p.quadraticCurveTo(-3, -14.2, -5, -15.6); p.quadraticCurveTo(-7, -11.8, -8.2, -15.6); p.quadraticCurveTo(-10, -14.8, -11, -16); p.closePath(); };
    fill(g, cap, T, -3, 4); sheen(g, cap, 4, -20, 3, 0.9, 0.35, -0.15);
    sheen(g, body, 6, -9, 1.2, 5, 0.3);
    meye(g, 0.5, -8.5, 1.9, '#1a1220', mode, 'cute'); meye(g, 7, -8.5, 1.6, '#1a1220', mode, 'cute'); mouth(g, 3.8, -5, 3, mode);
    g.fillStyle = 'rgba(255,110,130,0.3)'; for (const x of [-1.2, 9]) { g.beginPath(); g.ellipse(x, -6, 1.1, 0.5, 0, 0, TAU); g.fill(); }
    if (c.f.crown) crown(g, 0, -21.5, 4.5);
  }), 'body', { squish: 1.2, amp: 0 });
  return k;
};
BUILD.gelstack = (c) => {
  const k = new Kit(), ball = (col, w, h, face) => jelly(c, { col, w, h, noFace: !face, er: 1.6, crown: face && c.f.crown });
  k.b('body', null, 0, 0, 0, ball(c.body, 13, 13), 'body', { squish: 1, amp: 0 });
  k.b('mid', 'body', 0.5, 10, 0.3, ball(c.b, 10.5, 11.5), 'wave', { amp: 0.06, rate: 2.6, k: 0.5 });
  k.b('top', 'mid', 0.5, 10, 0.3, ball(c.c, 8.5, 11, true), 'head', { amp: 0.09, rate: 2.6, ph: 1 });
  return k;
};
BUILD.shellgel = (c) => {
  const k = new Kit(), S = c.shell;
  k.b('shell', null, -4, 4, -0.6, part(-11, 11, -22, 1, (g) => {
    const sh = smooth([[-10, -2], [-11, -14], [-3, -21], [7, -18], [9.5, -8], [6, -1]]); fill(g, sh, S, -4, 4); under(g, sh, -3, dk(S, 0.3));
    stroke(g, dk(S, 0.45), 0.55, (p) => { let a = 0, r = 1; p.moveTo(-1, -10); for (let i = 0; i < 40; i++) { a += 0.3; r += 0.2; p.lineTo(-1 + Math.cos(a) * r, -10 + Math.sin(a) * r * 0.95); } });
    sheen(g, sh, 3, -16, 3, 1.6, 0.3, -0.5);
  }), 'float', { amp: 0.25, rate: 2.6 });
  k.b('body', null, 3, 0, 0, jelly(c, { w: 12, h: 18, er: 1.7 }), 'body', { squish: 1, amp: 0 });
  return k;
};
BUILD.wyrmgel = (c) => {
  const k = new Kit(), Wc = c.wing || dk(c.body, 0.25);
  k.b('wingF', null, -4, 15, -1.2, batWing(11, dk(Wc, 0.15)), 'wing', { rate: 7, amp: 0.3, base: 0.1 });
  k.b('body', null, 0, 0, 0, jelly(c, { w: 14, h: 22, angry: true, extraTop: 5, behind: (g) => { horn(g, -3, -19, 7, 2.6, c.horn || '#f4ecd8', 0.6); horn(g, 4.5, -19.5, 7.5, 2.8, c.horn || '#f4ecd8', 0.6); } }), 'body', { squish: 1, amp: 0 });
  k.b('wingN', null, -2, 14, 1.2, batWing(12, Wc), 'wing', { rate: 7, amp: 0.3, base: 0.2, ph: 0.4 });
  k.b('tail', null, -12, 3, -0.8, part(-9, 1, -2, 5, (g) => { fill(g, tube([[0, 0], [-4, 1.5], [-8, 0]], 4, 0.8), dk(c.body, 0.1), -4, 2); }), 'tail');
  return k;
};
BUILD.gelknight = (c) => {
  const k = new Kit(), A = c.armor, Gd = c.gold || GOLD;
  k.b('armF', null, -6, 12, -1.5, part(-7, 7, -3, 12, (g) => { fill(g, tube([[0, 0], [0.5, 6]], 4.2, 3.6), dk(c.body, 0.2), -1, 1.5); const s = smooth([[-5, 3], [5.5, 2.5], [6, 9], [0, 12.5], [-5.5, 9]]); fill(g, s, dk(A, 0.12), -1, 3); ink(g, poly([[0.2, 4.5], [2.2, 7], [0.2, 10], [-1.8, 7]]), c.crest || '#d84a4a', 0.22); stroke(g, Gd, 0.5, (p) => s(p)); }), 'arm2', { base: 0.3 });
  k.b('body', null, 0, 0, 0, jelly(c, {
    w: 13, h: 22, er: 1.5, ey: -9.5, extraTop: 9, front: (g, mode) => {
      const hm = (p) => { p.moveTo(-9.5, -15.5); p.quadraticCurveTo(-10.5, -27, 0, -28); p.quadraticCurveTo(10.5, -27, 9.5, -15.5); p.quadraticCurveTo(0, -13.2, -9.5, -15.5); p.closePath(); };
      fill(g, hm, A, -3, 4); sheen(g, hm, 3.5, -24, 2.8, 1.4, 0.4, -0.4);
      g.fillStyle = INK; g.fillRect(-1, -20.2, 10.5, 1.2); stroke(g, Gd, 0.55, (p) => { p.moveTo(0, -28); p.lineTo(0, -15); });
      fill(g, smooth([[-1, -27], [-6, -33], [-12, -31], [-8, -27.5]]), c.plume || '#d84a4a', -6, 2);
    },
  }), 'body', { squish: 0.8, amp: 0 });
  k.b('armN', 'body', 7, 11, 1.5, part(-3, 3, -2, 8, (g) => { fill(g, tube([[0, 0], [0.4, 6]], 4.2, 3.8), c.body, -0.5, 1.2); }), 'arm', { base: 0.5 });
  k.b('sword', 'armN', 0.4, -6.5, -0.3, swordPart(18, A, Gd), 'wpn', { base: 2.0 });
  return k;
};

// ---------------------------------------------------------------- weapons for monsters (drawn along +y from the grip)
export function swordPart(len, blade = '#c8d0dc', guard = GOLD, w = 2.2) {
  return part(-w * 2, w * 2, -3, len + 1, (g) => {
    ink(g, (p) => p.roundRect(-0.7, -2.8, 1.4, 3.2, 0.4), '#5a3a2a', 0.24);
    const b = poly([[-w / 2, 1.2], [w / 2, 1.2], [w / 2, len - w], [0, len], [-w / 2, len - w]]); fill(g, b, blade, -0.1, 0.5);
    stroke(g, 'rgba(255,255,255,0.45)', 0.25, (p) => { p.moveTo(w * 0.15, 2); p.lineTo(w * 0.15, len - w * 1.2); });
    ink(g, (p) => p.roundRect(-w * 1.5, 0, w * 3, 1.3, 0.5), guard, 0.24);
  });
}

// ---------------------------------------------------------------- four-legged beasts
// o: L (half length), Hb (half height), leg, lw, foot, body (torso part), head (face fn), headAt, jawAt, jaw (part), tail
// (part), tailAt, mane (part, behind the head), wing (span) ...
function quad(c, o) {
  const k = new Kit(), B = o.col || c.body, L = o.L, Hb = o.Hb, leg = o.leg, lw = o.lw, far = shade(B, -0.22), hipY = -Hb * 0.35;
  k.b('body', null, 0, leg + Hb * 0.4, 0, null, 'body', { amp: o.bob ?? 0.25, rate: 2, k: o.k ?? 1, hop: o.hop, squish: o.squish });
  const legLen = leg + Hb * 0.05, xb = o.xb ?? L * 0.55, xf = o.xf ?? L * 0.6;
  if (o.wing) k.b('wingF', 'body', o.wingAt?.[0] ?? -1, o.wingAt?.[1] ?? Hb * 0.7, -2.2, batWing(o.wing, shade(c.wing || dk(B, 0.25), -0.15)), 'wing', { rate: o.wingRate || 3, amp: 0.2, base: 0.25 });
  k.b('legBF', 'body', -xb + 1, hipY, -1.6, legPart(legLen, lw * (o.bw ?? 1.15), far, { foot: o.foot, bend: -lw * 0.4 }), 'legB', { ph: 0.3 });
  k.b('legFF', 'body', xf - 1.2, hipY, -1.6, legPart(legLen, lw, far, { foot: o.foot, bend: lw * 0.15 }), 'legF', { ph: 1.4 });
  if (o.tail) k.b('tail', 'body', o.tailAt?.[0] ?? -L * 0.92, o.tailAt?.[1] ?? Hb * 0.35, -0.9, o.tail, 'tail', { base: o.tailBase || 0, amp: o.tailAmp ?? 0.14 });
  k.b('torso', 'body', 0, 0, 0, o.body);
  k.b('legBN', 'body', -xb, hipY, 1.0, legPart(legLen, lw * (o.bw ?? 1.15), B, { foot: o.foot, bend: -lw * 0.4 }), 'legB', { ph: 1.9 });
  k.b('legFN', 'body', xf, hipY, 1.0, legPart(legLen, lw, B, { foot: o.foot, bend: lw * 0.15 }), 'legF', { ph: 3.1 });
  if (o.mane) k.b('mane', 'body', o.headAt[0] - 1.5, o.headAt[1] - 1, 1.3, o.mane, 'head', { amp: 0.03, k: 0.3 });
  k.b('head', 'body', o.headAt[0], o.headAt[1], 1.7, o.head, 'head', { k: o.headK ?? 1 });
  if (o.mouthIn) k.b('mouth', 'head', 0, 0, -0.7, o.mouthIn);
  if (o.jaw) k.b('jaw', 'head', o.jawAt[0], o.jawAt[1], -0.35, o.jaw, 'jaw', { k: o.jawK ?? 1 });
  if (o.wing) k.b('wingN', 'body', (o.wingAt?.[0] ?? -1) + 1.5, (o.wingAt?.[1] ?? Hb * 0.7) - 0.5, 2.6, batWing(o.wing * 1.05, c.wing || dk(B, 0.25)), 'wing', { rate: o.wingRate || 3, amp: 0.2, base: 0.35, ph: 0.5 });
  return k;
}
// a furry trunk: back line, chest, belly patch, a few strokes of fur
function furBody(L, Hb, B, belly, o = {}) {
  return part(-L - 2, L + 2, -Hb - 2, Hb + 2, (g) => {
    const s = smooth(o.pts || [[-L, -Hb * 0.1], [-L * 0.85, -Hb * 0.85], [-L * 0.2, -Hb * 1.02], [L * 0.55, -Hb * 1.1], [L * 1.02, -Hb * 0.65], [L * 1.05, Hb * 0.25], [L * 0.6, Hb * 0.95], [-L * 0.1, Hb * 0.75], [-L * 0.75, Hb * 0.85], [-L * 1.05, Hb * 0.35]]);
    fill(g, s, B, -L * 0.35, L * 0.35);
    if (belly) clipped(g, s, () => { g.fillStyle = belly; g.beginPath(); g.ellipse(L * 0.3, Hb * 0.95, L * 0.75, Hb * 0.55, -0.08, 0, TAU); g.fill(); });
    under(g, s, Hb * 0.4, dk(B, 0.35), Hb * 0.6, 0.4);
    stroke(g, rgba(shade(B, -0.45), 0.7), 0.25, (p) => { for (const [x, y] of [[-L * 0.5, -Hb * 0.55], [-L * 0.15, -Hb * 0.65], [L * 0.2, -Hb * 0.7]]) { p.moveTo(x, y); p.quadraticCurveTo(x + 1.2, y + 0.8, x + 2.2, y + 0.2); } });
    sheen(g, s, L * 0.35, -Hb * 0.7, L * 0.35, Hb * 0.18, 0.13, -0.1);
    if (o.spots) { g.fillStyle = rgba(o.spots, 0.8); clipped(g, s, () => { for (const [x, y, r] of [[-L * 0.5, -Hb * 0.2, 1.6], [-L * 0.1, -Hb * 0.45, 1.3], [L * 0.3, -Hb * 0.15, 1.5], [-L * 0.75, Hb * 0.2, 1.2]]) { g.beginPath(); g.ellipse(x, y, r * 1.2, r, 0.3, 0, TAU); g.fill(); } }); }
    if (o.after) o.after(g, s);
  });
}
// a snout-forward head with ears, the upper jaw and its fangs; the lower jaw is its own bone
function canineHead(c, o = {}) {
  const B = o.col || c.body, belly = o.belly || c.belly || lt(B, 0.35), sn = o.snout ?? 1, earH = o.ear ?? 7;
  return (mode) => part(-5, 18 * sn + 1, -10 - earH - (o.horn ? 8 : 0) - (o.crown ? 6 : 0), 4, (g) => {
    const nx = 3 + 13.5 * sn, skull = smooth([[-3.5, -0.5], [-3.5, -7.5], [1.5, -10.5], [6.5, -9], [9, -6.5], [nx - 1, -4.6], [nx + 0.4, -2.6], [nx - 1.2, -0.7], [7, 0.6], [1.5, 2.2]]);
    if (o.earFar !== false) fill(g, poly([[-2.4, -7.4], [-2.2 - earH * 0.15, -8 - earH], [2.2, -9.2]]), shade(B, -0.25), -1, 1);
    if (o.horn) horn(g, 0.5, -8.5, o.horn, 2.4, c.horn || '#efe6cf', 0.7);
    fill(g, skull, B, 1.5, 3);
    clipped(g, skull, () => { g.fillStyle = belly; g.beginPath(); g.ellipse(7 + 4 * sn, 1.2, 8 * sn, 2.6, -0.06, 0, TAU); g.fill(); });
    fill(g, poly([[0.4, -8.6], [1.2 - earH * 0.05, -9.8 - earH], [5.2, -9.6]]), B, 1.5, 1); ink(g, poly([[1.6, -9.6], [2.0, -8.4 - earH * 0.8], [4.3, -9.4]]), shade(B, -0.35), 0.15);
    if (o.horn) horn(g, 3.5, -9.5, o.horn * 1.1, 2.6, c.horn || '#efe6cf', 0.6);
    if (o.cheek) fill(g, smooth([[-4, -5], [-6.5, -1], [-3.5, 2.5], [0.5, 1]]), o.cheek, -4, 1.5);
    ink(g, ell(nx + 0.1, -3.4, 1.25, 0.95), '#1a1220', 0.15); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(nx + 0.3, -3.8, 0.35, 0, TAU); g.fill();
    stroke(g, INK, 0.35, (p) => { p.moveTo(7.5, -0.4); p.quadraticCurveTo(nx - 3, -0.5, nx - 0.6, -1.0); });
    fangs(g, nx - 4.5, nx - 1.5, -0.6, 1.3, 2, 1);
    meye(g, 6.8, -5.6, 1.35, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1 : 0);
    if (o.after) o.after(g, mode);
    if (o.crown) crown(g, 2, -10.5, 3.6);
  });
}
const canineJaw = (c, sn = 1, col) => part(-1.5, 11 * sn + 1, -2, 3, (g) => {
  const j = smooth([[-1, -0.6], [10 * sn, -1.1], [10.5 * sn, 0.4], [5, 2.2], [-1, 1.6]]); fill(g, j, lt(col || c.body, 0.15), 2, 3);
  fangs(g, 8 * sn - 2, 8 * sn, -0.7, 1.1, 2, -1);
});
const mouthIn = (sn = 1) => part(3, 17 * sn, -2.5, 4, (g) => { ink(g, smooth([[4.5, -1.6], [15 * sn, -1.6], [14 * sn, 3], [6, 3.5]]), '#4a1420', 0.1); g.fillStyle = '#c84a5a'; g.beginPath(); g.ellipse(8 * sn, 2.2, 4, 0.9, 0, 0, TAU); g.fill(); });
function bushyTail(len, w, col, tip, o = {}) {
  return part(-len - w, w, -w * 1.6 - (o.up || 0), len * 0.7 + w, (g) => {
    const pts = o.pts || [[0, 0], [-len * 0.4, len * 0.18], [-len * 0.75, len * 0.38], [-len, len * 0.62]];
    const t = tube(pts, w * 0.6, (u) => w * (0.6 + Math.sin(Math.PI * Math.min(1, u * 1.1)) * 0.9) * (1 - u * 0.3));
    fill(g, t, col, -len * 0.3, w);
    if (tip) clipped(g, t, () => { g.fillStyle = tip; g.beginPath(); g.ellipse(pts[pts.length - 1][0], pts[pts.length - 1][1], w * 1.1, w * 0.95, 0, 0, TAU); g.fill(); });
    stroke(g, rgba(shade(col, -0.45), 0.6), 0.22, (p) => { for (let i = 1; i < 3; i++) { const q = pts[i]; p.moveTo(q[0] + 0.5, q[1] - w * 0.2); p.lineTo(q[0] - 1.2, q[1] + w * 0.25); } });
  });
}
const thinTail = (len, col, tuft) => part(-len - 3, 2, -3, len * 0.5 + 4, (g) => {
  const pts = [[0, 0], [-len * 0.45, len * 0.15], [-len * 0.8, len * 0.05], [-len, -len * 0.2]];
  fill(g, tube(pts, 2.4, 1.0), col, -len * 0.5, 1);
  if (tuft) fill(g, smooth([[-len + 1.2, -len * 0.2 + 1], [-len - 1.2, -len * 0.2 - 2.4], [-len - 3, -len * 0.2 + 0.5], [-len - 0.8, -len * 0.2 + 2.6]]), tuft, -len - 1, 1.5);
});
function maneRing(r, col, spikes = 11) {
  return part(-r - 2, r + 2, -r - 2, r + 2, (g) => {
    const pts = []; for (let i = 0; i < spikes * 2; i++) { const a = i / (spikes * 2) * TAU, rr = i % 2 ? r * 0.72 : r; pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.95]); }
    fill(g, smooth(pts), col, -r * 0.2, r * 0.5);
    stroke(g, rgba(shade(col, -0.45), 0.7), 0.25, (p) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; p.moveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4); p.lineTo(Math.cos(a) * r * 0.75, Math.sin(a) * r * 0.72); } });
  });
}
BUILD.wolf = (c, E) => {
  const nm = c.nm, lion = /獅/.test(nm), fox = /狐/.test(nm), hound = /犬|獵犬/.test(nm), alpha = /王|頭目/.test(nm);
  const B = c.body, L = lion ? 15 : 13.5, Hb = lion ? 8 : 7;
  const mane = lion || c.f.mane || alpha ? (c.mane || dk(B, 0.25)) : null;
  return quad(c, {
    L, Hb, leg: fox ? 11 : 12.5, lw: fox ? 3.5 : 4.2, foot: 'paw', headAt: [L * 0.88, Hb * 0.55], jawAt: [6, 0.6],
    body: furBody(L, Hb, B, c.belly, { after: hound && c.f.mane ? (g) => { stroke(g, c.mane, 0.8, (p) => { p.moveTo(-L * 0.6, -Hb * 0.9); p.lineTo(L * 0.5, -Hb * 1.05); }); } : null }),
    head: canineHead(c, { snout: fox ? 1.05 : lion ? 0.85 : 1, ear: fox ? 9 : lion ? 3.5 : 7, crown: c.f.crown, cheek: fox ? lt(B, 0.5) : null }),
    jaw: canineJaw(c, fox ? 1.05 : lion ? 0.85 : 1), mouthIn: mouthIn(lion ? 0.85 : 1),
    mane: mane ? maneRing(lion ? 11 : 9, mane, lion ? 13 : 9) : null,
    tail: fox ? bushyTail(16, 4.2, B, '#f4f0e8', { pts: [[0, 0], [-6, -3], [-12, -4], [-16, -1]] }) : lion ? thinTail(12, B, mane) : bushyTail(12, 3.2, B, null, { pts: [[0, 0], [-5, 2], [-9, 4.5], [-12, 8]] }),
    tailAt: [-L * 0.9, Hb * 0.4],
  });
};
BUILD.beast = (c, E) => {
  const nm = c.nm, bear = /熊/.test(nm), chim = /奇美拉/.test(nm), manti = /曼提柯爾/.test(nm), behe = /貝西摩斯/.test(nm), gen = !!c.f.horn || behe || /角/.test(nm);
  const B = c.body, L = bear ? 14 : 16, Hb = bear ? 10 : 9;
  const tail = manti ? part(-14, 4, -20, 4, (g) => { const pts = [[0, 0], [-6, -3], [-10, -10], [-7, -16], [-1, -17]]; fill(g, tube(pts, 3.4, 2.2), dk(B, 0.1), -6, 3); for (let i = 1; i < 4; i++) stroke(g, rgba(INK, 0.5), 0.25, (p) => { const q = pts[i]; p.moveTo(q[0] - 1.6, q[1] - 0.6); p.lineTo(q[0] + 1.6, q[1] + 0.6); }); ink(g, poly([[-1, -15.5], [4, -17], [-0.5, -19]]), '#efe6cf', 0.22); })
    : bear ? part(-4, 2, -3, 3, (g) => fill(g, circ(-1, 0, 2.4), B, -2, 1)) : thinTail(13, B, c.mane);
  return quad(c, {
    L, Hb, leg: bear ? 11 : 13, lw: bear ? 5.6 : 5, foot: bear ? 'paw' : behe ? 'hoof' : 'paw', headAt: [L * 0.9, Hb * 0.4], jawAt: [6, 0.6], k: 0.8,
    body: furBody(L, Hb, B, c.belly && !c.f.belly ? lt(B, 0.25) : c.belly, { pts: [[-L, -Hb * 0.2], [-L * 0.8, -Hb * 0.9], [-L * 0.1, -Hb * 1.05], [L * 0.5, -Hb * 1.3], [L * 1.05, -Hb * 0.8], [L * 1.05, Hb * 0.35], [L * 0.6, Hb * 1.0], [-L * 0.2, Hb * 0.8], [-L * 0.8, Hb * 0.9], [-L * 1.05, Hb * 0.35]] }),
    head: canineHead(c, { snout: bear ? 0.75 : 0.85, ear: bear ? 2.5 : 4, horn: gen && !bear ? 8 : 0, crown: c.f.crown }),
    jaw: canineJaw(c, bear ? 0.75 : 0.85), mouthIn: mouthIn(0.85),
    mane: (chim || manti || (!bear && (c.f.mane || c.gen === undefined))) ? maneRing(10, c.mane || dk(B, 0.3), 12) : null,
    tail, tailAt: [-L * 0.92, Hb * 0.35], wing: (chim || manti || !!c.f.wing) ? 16 : 0, wingAt: [-2, Hb * 0.8],
  });
};
BUILD.rabbit = (c) => {
  const k = new Kit(), B = c.body, belly = c.belly || '#ffffff';
  k.b('body', null, 0, 6, 0, null, 'body', { hop: 3, rate: 4.5, amp: 0 });
  k.b('legB', 'body', -6, 0, -1.2, part(-7, 6, -3, 7, (g) => { fill(g, smooth([[-6, -2], [3, -2.5], [5, 6], [-6, 6]]), dk(B, 0.15), -3, 3); }), 'legB');
  k.b('tail', 'body', -10, 5, -0.8, part(-4, 3, -4, 3, (g) => { fill(g, circ(-1, -0.5, 3), '#ffffff', -2, 1); }), 'tail', { amp: 0.2, rate: 6 });
  k.b('torso', 'body', 0, 0, 0, part(-12, 10, -16, 6, (g) => {
    const s = smooth([[-11, 0], [-11, -10], [-3, -14], [6, -13], [9, -5], [7, 4], [-6, 5]]); fill(g, s, B, -4, 4);
    clipped(g, s, () => { g.fillStyle = belly; g.beginPath(); g.ellipse(4, 1, 6, 5, 0, 0, TAU); g.fill(); }); under(g, s, 2, dk(B, 0.25), 3, 0.35);
  }));
  k.b('legF', 'body', 5, 1, 1, part(-2, 5, -1, 7, (g) => { fill(g, smooth([[-1.5, -1], [2, -1], [3.5, 6], [-1.5, 6]]), B, 0, 1.5); }), 'legF');
  k.b('earF', 'body', 2, 16, -0.6, part(-4, 3, -16, 1, (g) => { const e = smooth([[-2, 0], [-3.2, -9], [-1.5, -15.5], [1.2, -10], [1.8, 0]]); fill(g, e, dk(B, 0.15), -1.5, 2); }), 'wave', { base: 0.35, amp: 0.08, rate: 2.4 });
  k.b('head', 'body', 5, 10, 1.4, (mode) => part(-8, 10, -18, 2, (g) => {
    const hd = smooth([[-6, 0], [-6.5, -8], [0, -12], [7, -9], [8.5, -3], [6, 1]]); fill(g, hd, B, -1.5, 4);
    if (c.f.horn || /角/.test(c.nm)) { const hc = c.horn || '#efe6cf'; fill(g, tube([[1.5, -11], [3, -15], [5, -18.5]], 2.6, 0.5), hc, 2, 1); }
    g.fillStyle = 'rgba(255,120,140,0.35)'; g.beginPath(); g.ellipse(6, -3.6, 1.4, 0.8, 0, 0, TAU); g.fill();
    meye(g, 3.4, -6.5, 2.0, c.eye || '#d83a4a', mode, 'man');
    ink(g, ell(8.4, -4.6, 0.8, 0.6), '#d86a7a', 0.15);
    stroke(g, INK, 0.28, (p) => { p.moveTo(8.2, -4); p.quadraticCurveTo(8, -2.6, 7, -2.4); p.moveTo(8.2, -4); p.quadraticCurveTo(8.6, -2.6, 9.2, -2.8); });
    if (/殺人/.test(c.nm) && mode === 'n') { ink(g, poly([[6.8, -2.2], [7.6, -0.6], [8.2, -2.2]]), '#ffffff', 0.15); }
    if (c.f.crown) crown(g, 0, -11.2, 3.5);
  }), 'head');
  k.b('earN', 'head', 0.5, 10.5, -0.2, part(-4, 3, -17, 1, (g) => { const e = smooth([[-2, 0], [-3.2, -10], [-1.2, -16.5], [1.6, -10.5], [2, 0]]); fill(g, e, B, -1.5, 2); ink(g, smooth([[-1, -2], [-1.8, -10], [-0.8, -14.5], [0.8, -10], [0.8, -2]]), '#f0a8b8', 0.12); }), 'wave', { base: 0.2, amp: 0.1, rate: 2.4, ph: 1 });
  return k;
};
BUILD.frog = (c) => {
  const k = new Kit(), B = c.body, belly = c.belly || '#e8e0a0';
  k.b('body', null, 0, 0, 0, null, 'body', { hop: 1.2, rate: 2.2, amp: 0, squish: 0.6 });
  k.b('legBF', 'body', -6, 5, -1.3, part(-9, 6, -6, 6, (g) => { fill(g, smooth([[-8, 5], [-8, -3], [0, -5.5], [5, 0], [4, 5.5]]), dk(B, 0.25), -4, 3); }), 'legB', { k: 0.5 });
  k.b('torso', 'body', 0, 0, 0, (mode) => part(-14, 15, -24, 1, (g) => {
    const s = smooth([[-12, -1], [-13, -11], [-6, -17], [5, -17.5], [13, -12], [14, -3], [9, 0], [-4, 0.5]]); fill(g, s, B, -4, 4);
    clipped(g, s, () => { g.fillStyle = belly; g.beginPath(); g.ellipse(6, -1, 9, 5.5, 0, 0, TAU); g.fill(); g.fillStyle = rgba(dk(B, 0.3), 0.6); for (const [x, y, r] of [[-7, -10, 1.6], [-3, -13.5, 1.2], [-9, -5, 1.1]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
    for (const [x, r] of [[0.5, 4.3], [8.5, 4.0]]) { const e = circ(x, -17.5, r); fill(g, e, B, x - 1, 2); meye(g, x + 0.5, -17.8, r * 0.62, c.eye || '#ffd23a', mode, 'beast'); }
    stroke(g, INK, 0.45, (p) => { p.moveTo(4, -8); p.quadraticCurveTo(10, -5.8, 14.2, -8.6); });
    if (c.f.crown) crown(g, 4.5, -22, 4);
  }), 'head', { amp: 0.02, k: 0.4 });
  k.b('tongue', 'torso', 13.5, 8.2, -0.3, part(-0.5, 10, -1.2, 1.2, (g) => { ink(g, (p) => p.roundRect(0, -0.6, 9, 1.2, 0.6), '#e85a7a', 0.18); ink(g, circ(9, 0, 1.3), '#e85a7a', 0.18); }), 'tongue');
  k.b('legBN', 'body', -5, 4, 1.2, part(-10, 8, -7, 6, (g) => { fill(g, smooth([[-9, 5.2], [-9, -4], [0, -6.5], [6, 0], [7, 5.5]]), B, -4, 3); stroke(g, rgba(INK, 0.5), 0.25, (p) => { p.moveTo(-3, -3); p.quadraticCurveTo(1, 0, -1, 4); }); }), 'legB', { k: 0.5 });
  k.b('legFN', 'body', 9, 3, 1.4, part(-2, 5, -1, 4, (g) => { fill(g, tube([[0, 0], [1.5, 3]], 2.6, 2.2), B, 0, 1); for (const d of [-1, 0.8, 2.6]) ink(g, circ(1.6 + d, 3.4, 0.8), lt(B, 0.1), 0.15); }), 'legF');
  return k;
};
BUILD.turtle = (c) => {
  const k = new Kit(), B = c.body, S = c.shell, Sp = c.spike || (c.f.spike ? c.f.spike : null);
  k.b('body', null, 0, 6, 0, null, 'body', { amp: 0.15, rate: 1.4, k: 0.6 });
  for (const [n, x, z, ph] of [['lBF', -9, -1.4, 0], ['lFF', 8, -1.4, 1]]) k.b(n, 'body', x, -1, z, part(-3, 4, -1, 7, (g) => fill(g, smooth([[-2.6, -1], [2.8, -1], [3.4, 6.5], [-2.8, 6.5]]), dk(B, 0.2), -1, 2)), x < 0 ? 'legB' : 'legF', { ph, k: 0.4 });
  k.b('tail', 'body', -14, 0, -0.5, part(-5, 1, -2, 2, (g) => fill(g, poly([[0, -1.5], [-4.5, 0.5], [0, 1.5]]), B, -2, 1)), 'tail');
  k.b('head', 'body', 13, 1, -0.4, (mode) => part(-3, 11, -8, 4, (g) => {
    const n = tube([[-2, 1], [3, -1.5], [7, -3]], 5, 5.2); fill(g, n, B, 1, 3);
    meye(g, 6.8, -4.3, 1.2, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1 : 0); stroke(g, INK, 0.35, (p) => { p.moveTo(6.5, -1.6); p.lineTo(10, -2.2); });
  }), 'head', { k: 0.8 });
  k.b('shell', 'body', 0, 0, 0.3, part(-16, 16, -18, 3, (g) => {
    const sh = (p) => { p.moveTo(-15, 1); p.quadraticCurveTo(-15, -15, 0, -16); p.quadraticCurveTo(15, -15, 15, 1); p.closePath(); };
    if (Sp) for (const [x, y, a] of [[-10, -9, -0.9], [-4, -14, -0.3], [4, -14, 0.3], [10, -9, 0.9]]) ink(g, poly([[x - 1.8 * Math.cos(a), y - 1.8 * Math.sin(a)], [x + 4.5 * Math.sin(a), y - 4.5 * Math.cos(a)], [x + 1.8 * Math.cos(a), y + 1.8 * Math.sin(a)]]), Sp, 0.22);
    fill(g, sh, S, -4, 6); under(g, sh, -3, dk(S, 0.3), 3, 0.4);
    stroke(g, dk(S, 0.45), 0.4, (p) => { for (const [x, y] of [[-6, -8], [4, -8.5]]) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * 4, y + Math.sin(a) * 3.4); } p.closePath(); } p.moveTo(-15, -1); p.lineTo(15, -1); });
    ink(g, (p) => p.roundRect(-15.5, -1.4, 31, 3, 1.4), lt(S, 0.15), 0.3);
    sheen(g, sh, 3, -12, 5, 2, 0.25, -0.1);
  }));
  for (const [n, x, ph] of [['lBN', -10, 2], ['lFN', 9, 3]]) k.b(n, 'body', x, -2, 1.4, part(-3, 4, -1, 7, (g) => { fill(g, smooth([[-2.8, -1], [3, -1], [3.6, 7], [-3, 7]]), B, -1, 2); for (const d of [-1.6, 0.2, 2]) ink(g, ell(d, 6.6, 0.6, 0.5), '#efe6cf', 0.12); }), x < 0 ? 'legB' : 'legF', { ph, k: 0.4 });
  if (c.f.crown) k.b('crown', 'shell', 0, 16, 0.2, part(-5, 5, -5, 1, (g) => crown(g, 0, 0, 4)));
  return k;
};

// ---------------------------------------------------------------- dragons and their kin
function reptileHead(c, o = {}) {
  const B = o.col || c.body, belly = c.belly || lt(B, 0.4), Hc = c.horn || '#efe6cf';
  return (mode) => part(-6, 20, -18 - (o.crown ? 5 : 0), 4, (g) => {
    if (o.horns !== false) { horn(g, -1, -7, 10, 2.6, shade(Hc, -0.15), 0.8); }
    const skull = smooth([[-4, 0], [-4.5, -6.5], [0, -9.5], [6, -8.5], [10, -6], [17.5, -4.6], [18.5, -2.6], [17, -0.8], [8, 0.6], [1, 2.4]]);
    fill(g, skull, B, 1, 3);
    clipped(g, skull, () => { g.fillStyle = belly; g.beginPath(); g.ellipse(9, 1.4, 9, 2.2, -0.05, 0, TAU); g.fill(); });
    ink(g, poly([[2, -8.5], [5, -11.5], [6.5, -8.4]]), dk(B, 0.2), 0.2); ink(g, poly([[-2.5, -6.8], [-1, -10], [1.6, -8]]), dk(B, 0.2), 0.2);
    if (o.horns !== false) horn(g, 2.5, -8.5, 11, 2.8, Hc, 0.8);
    stroke(g, rgba(INK, 0.6), 0.3, (p) => { p.moveTo(16.5, -4.6); p.lineTo(17.2, -4.1); });
    stroke(g, INK, 0.38, (p) => { p.moveTo(7, -0.6); p.quadraticCurveTo(13, -0.2, 17.6, -1.4); });
    fangs(g, 12, 16.5, -0.6, 1.4, 3, 1);
    ink(g, poly([[5.5, -7.3], [10, -6.4], [9, -5.5]]), dk(B, 0.35), 0.15);
    meye(g, 7.6, -5.0, 1.4, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1.2 : 0);
    if (o.bone) stroke(g, rgba(INK, 0.6), 0.3, (p) => { p.moveTo(10, -3); p.lineTo(14, -2.6); p.moveTo(2, -4); p.lineTo(4, -1); });
    if (o.crown) crown(g, 2, -10, 3.8);
  });
}
const reptileJaw = (c, col) => part(-2, 16, -2, 3.5, (g) => { const j = smooth([[-1.5, -0.6], [13.5, -1.4], [14, 0.2], [6, 2.8], [-1.5, 2]]); fill(g, j, lt(col || c.body, 0.1), 3, 3); fangs(g, 9, 13, -1, 1.3, 3, -1); });
// a neck or tail as a chain of tube segments, each its own bone so it can sway
function chain(k, name, parent, x, y, z, segs, role, o) {
  let prev = parent, px = x, py = y;
  segs.forEach((s, i) => {
    const [dx, dy, w0, w1, col] = s, nm = name + i;
    k.b(nm, prev, px, py, z, part(Math.min(0, dx) - w0, Math.max(0, dx) + w0, Math.min(0, -dy) - w0, Math.max(0, -dy) + w0, (g) => {
      const t = tube([[0, 0], [dx, -dy]], w0, w1); fill(g, t, col, dx < 0 ? dx * 0.6 : -w0 * 0.3, w0 * 0.6);
      if (o.belly) clipped(g, t, () => { g.fillStyle = o.belly; g.beginPath(); g.ellipse(dx * 0.5 + w0 * 0.25, -dy * 0.5 + w0 * 0.3, Math.abs(dx) * 0.6 + 1, w0 * 0.3, Math.atan2(-dy, dx), 0, TAU); g.fill(); });
      if (o.spines) for (let j = 0; j < 2; j++) { const t2 = 0.3 + j * 0.4, sx = dx * t2, sy = -dy * t2 - (w0 + (w1 - w0) * t2) * 0.48; ink(g, poly([[sx - 1, sy + 0.4], [sx - 0.6, sy - 2], [sx + 1, sy + 0.4]]), o.spines, 0.18); }
      if (o.rings) stroke(g, rgba(shade(col, -0.45), 0.6), 0.25, (p) => { for (let j = 1; j < 3; j++) { const t2 = j / 3, cx = dx * t2, cy = -dy * t2, ww = (w0 + (w1 - w0) * t2) * 0.48, ang = Math.atan2(-dy, dx) + Math.PI / 2; p.moveTo(cx - Math.cos(ang) * ww, cy - Math.sin(ang) * ww); p.lineTo(cx + Math.cos(ang) * ww, cy + Math.sin(ang) * ww); } });
    }), role, { ph: (o.ph || 0) + i * 0.7, amp: o.amp ?? 0.08, rate: o.rate || 2, base: s[5] || 0, k: o.k ?? 0.4 });
    prev = nm; px = dx; py = dy;
  });
  return prev;
}
BUILD.dragon = (c, E) => {
  const nm = c.nm, wyv = /飛龍/.test(nm), bone = /骨/.test(nm), B = c.body, Wc = c.wing || dk(B, 0.25), belly = c.belly || lt(B, 0.35);
  const k = new Kit(), L = 15, Hb = 9, leg = 12, far = shade(B, -0.22);
  k.b('body', null, 0, leg + Hb * 0.5, 0, null, 'body', { amp: 0.25, rate: 1.6, k: 0.7 });
  k.b('wingF', 'body', -2, Hb * 0.9, -2.4, batWing(28, shade(Wc, -0.15), { up: 1.05 }), 'wing', { rate: 2.4, amp: 0.18, base: 0.15 });
  if (!wyv) k.b('legFF', 'body', L * 0.55, -Hb * 0.3, -1.6, legPart(leg + 1, 4.2, far, { foot: 'claw', bend: 1 }), 'legF', { ph: 1 });
  k.b('legBF', 'body', -L * 0.45, -Hb * 0.3, -1.6, legPart(leg + 1, 5.2, far, { foot: 'claw', bend: -2 }), 'legB');
  chain(k, 'tail', 'body', -L * 0.85, Hb * 0.1, -0.8, [[-8, -3, 7, 5, B], [-7, -1, 5, 3.4, B], [-6, 1.5, 3.4, 1.5, B]], 'tail', { spines: dk(B, 0.25), amp: 0.1, rate: 1.8, k: 0.3 });
  k.b('tailTip', 'tail2', -6, 1.5, 0, part(-4, 1, -3, 3, (g) => ink(g, poly([[0.5, -2.4], [-3.5, 0], [0.5, 2.4], [-0.5, 0]]), dk(B, 0.25), 0.22)));
  k.b('torso', 'body', 0, 0, 0, furBody(L, Hb, B, belly, { after: (g, s) => { stroke(g, rgba(shade(belly, -0.35), 0.7), 0.25, (p) => { for (let i = 0; i < 5; i++) { const x = -2 + i * 3.2; p.moveTo(x, Hb * 0.35); p.lineTo(x + 0.6, Hb * 0.95); } }); if (bone) stroke(g, rgba(INK, 0.6), 0.5, (p) => { for (let i = 0; i < 4; i++) { p.moveTo(-6 + i * 4, -Hb * 0.6); p.quadraticCurveTo(-4 + i * 4, 0, -6 + i * 4, Hb * 0.5); } }); } }));
  k.b('legBN', 'body', -L * 0.5, -Hb * 0.35, 1.0, legPart(leg + 1.5, 5.6, B, { foot: 'claw', bend: -2 }), 'legB', { ph: 2 });
  if (!wyv) k.b('legFN', 'body', L * 0.6, -Hb * 0.35, 1.0, legPart(leg + 1, 4.4, B, { foot: 'claw', bend: 1 }), 'legF', { ph: 3 });
  const neck = chain(k, 'neck', 'body', L * 0.75, Hb * 0.45, 1.2, [[5, 6, 7.5, 6, B], [4, 6, 6, 5, B]], 'head', { belly, spines: dk(B, 0.25), amp: 0.04, rate: 1.6, k: 0.35 });
  k.b('head', neck, 4, 6, 0.6, reptileHead(c, { bone, crown: c.f.crown }), 'head', { k: 0.8 });
  k.b('mouth', 'head', 0, 0, -0.7, part(5, 18, -2, 4, (g) => ink(g, smooth([[6, -1.4], [17, -2], [15, 3], [7, 3.4]]), '#4a1420', 0.1)));
  k.b('jaw', 'head', 5.5, 0.6, -0.35, reptileJaw(c), 'jaw', { k: 1.1 });
  k.b('wingN', 'body', 0, Hb * 0.9, 2.6, batWing(30, Wc, { up: 1.05 }), 'wing', { rate: 2.4, amp: 0.18, base: 0.3, ph: 0.4 });
  return k;
};
BUILD.hydra = (c, E) => {
  const k = new Kit(), B = c.body, belly = c.belly || lt(B, 0.35), n = Math.min(5, Math.max(2, c.heads || (/九/.test(c.nm) ? 5 : /三/.test(c.nm) ? 3 : /雙/.test(c.nm) ? 2 : 3)));
  const L = 13, Hb = 9, leg = 7;
  k.b('body', null, 0, leg + Hb * 0.5, 0, null, 'body', { amp: 0.2, rate: 1.5, k: 0.6 });
  k.b('legBF', 'body', -7, -Hb * 0.4, -1.6, legPart(leg + 1, 5, dk(B, 0.22), { foot: 'claw' }), 'legB');
  k.b('legFF', 'body', 7, -Hb * 0.4, -1.6, legPart(leg + 1, 5, dk(B, 0.22), { foot: 'claw' }), 'legF');
  chain(k, 'tail', 'body', -L * 0.8, 0, -0.8, [[-7, -3, 6.5, 4.5, B], [-7, 0, 4.5, 1.5, B]], 'tail', { amp: 0.1, k: 0.3 });
  k.b('torso', 'body', 0, 0, 0, furBody(L, Hb, B, belly));
  k.b('legBN', 'body', -8, -Hb * 0.4, 1.0, legPart(leg + 1, 5.4, B, { foot: 'claw' }), 'legB', { ph: 2 });
  k.b('legFN', 'body', 8, -Hb * 0.4, 1.0, legPart(leg + 1, 5.4, B, { foot: 'claw' }), 'legF', { ph: 3 });
  for (let i = 0; i < n; i++) {
    const a = n === 1 ? 0 : (i / (n - 1) - 0.5), z = 0.6 + i * 0.5, cb = i % 2 ? shade(B, -0.08) : B;
    const neck = chain(k, 'n' + i + '_', 'body', 4 + a * 8, Hb * 0.5, z, [[1 + a * 12, 7 + (1 - Math.abs(a) * 2) * 3, 5.5, 4.6, cb], [3 + a * 6, 6 + (i % 2) * 2, 4.6, 4, cb]], 'head', { belly, amp: 0.07, rate: 1.7, ph: i * 1.3, k: 0.4 });
    k.b('h' + i, neck, 3 + a * 4, 6, 0.4, reptileHead(c, { horns: false, crown: c.f.crown && i === (n >> 1) }), 'head', { base: -0.15 + a * 0.3, ph: i * 1.1, k: 0.6 });
    k.b('j' + i, 'h' + i, 5.5, 0.6, -0.35, reptileJaw(c), 'jaw', { ph: i });
  }
  // the heads are drawn at 0.62 of a dragon's
  for (const b of k.B) if (/^h\d$/.test(b.name)) b.s = 0.62;
  return k;
};

// ---------------------------------------------------------------- fliers
BUILD.bat = (c) => {
  const k = new Kit(), B = c.body, Wc = c.wing || dk(B, 0.12);
  k.hover = 12;
  k.b('body', null, 0, 0, 0, null, 'float', { amp: 1.2, rate: 3 });
  k.b('wingF', 'body', -1, 2, -1.2, batWing(15, shade(Wc, -0.18)), 'wing', { rate: 12, amp: 0.45, base: 0.2 });
  k.b('torso', 'body', 0, 0, 0, (mode) => part(-9, 10, -15, 9, (g) => {
    fill(g, poly([[-4.5, -6], [-6.5, -14.5], [-0.8, -8]]), dk(B, 0.2), -4, 1);
    const s = smooth([[-7, 2], [-7, -6], [0, -9.5], [6.5, -6.5], [7.5, 1], [3, 6.5], [-4, 6]]); fill(g, s, B, -2, 3);
    fill(g, poly([[0, -8], [1.5, -15], [5, -7.5]]), B, 1.6, 1); ink(g, poly([[1.6, -9], [2.2, -13], [4, -8.4]]), '#d88aa8', 0.12);
    stroke(g, rgba(shade(B, -0.45), 0.6), 0.25, (p) => { p.moveTo(-5, 1); p.lineTo(-3, 3); p.moveTo(-4, -2); p.lineTo(-2, 0); });
    meye(g, 3, -3.2, 1.4, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1 : 0);
    ink(g, ell(6.6, -1.2, 1.1, 0.8), dk(B, 0.35), 0.15);
    stroke(g, INK, 0.3, (p) => { p.moveTo(3.4, 0.8); p.quadraticCurveTo(5, 1.6, 6.6, 0.6); }); fangs(g, 4, 6, 0.9, 1.4, 2, 1);
    stroke(g, INK, 0.4, (p) => { p.moveTo(-2, 6); p.lineTo(-2.4, 8); p.moveTo(1.5, 6.2); p.lineTo(1.6, 8.2); });
    if (c.f.crown) crown(g, 0, -9, 3);
  }), 'head', { amp: 0.06, k: 0.6 });
  k.b('wingN', 'body', 1, 2, 1.2, batWing(16, Wc), 'wing', { rate: 12, amp: 0.45, base: 0.35, ph: 0.3 });
  return k;
};
BUILD.bird = (c) => {
  const k = new Kit(), B = c.body, Wc = c.wing || dk(B, 0.2), Cr = c.crest || lt(B, 0.4), nm = c.nm, fire = /火鳥|不死鳥|鳳/.test(nm), big = /鷲|獅|雷鷹|王/.test(nm);
  k.hover = 10;
  k.b('body', null, 0, 0, 0, null, 'float', { amp: 1.0, rate: 2.2 });
  k.b('wingF', 'body', 0, 4, -1.4, featherWing(18, shade(Wc, -0.15)), 'wing', { rate: 5, amp: 0.4, base: 0.3 });
  k.b('legF', 'body', -1, -4, -0.6, legPart(7, 1.6, '#e8b040', { foot: 'talon', w1: 1.2 }), 'legF', { base: -0.5, k: 0.6 });
  k.b('tail', 'body', -8, 0, -0.5, part(-16, 2, -6, 10, (g) => {
    if (fire) { for (const [dy, col, L] of [[-3, '#ffd23a', 15], [1, '#ff8a2a', 13], [4, '#e8402a', 11]]) fill(g, tube([[0, 0], [-L * 0.5, dy * 0.6], [-L, dy + 2]], 3.2, 0.6), col, -L * 0.6, 2); return; }
    for (const [dy, cc] of [[-1, dk(Wc, 0.15)], [1.5, Wc], [3.5, dk(Wc, 0.1)]]) fill(g, tube([[0, 0], [-7, dy * 0.8], [-13, dy * 1.4 + 1]], 3, 2.2), cc, -6, 2);
  }), fire ? 'flick' : 'tail', { amp: 0.1, rate: fire ? 8 : 2.4 });
  k.b('torso', 'body', 0, 0, 0, part(-10, 10, -9, 7, (g) => {
    const s = smooth([[-9, 0], [-6, -6.5], [2, -8], [8.5, -5], [8, 2], [2, 6], [-6, 4]]); fill(g, s, B, -2, 4);
    clipped(g, s, () => { g.fillStyle = lt(B, 0.35); g.beginPath(); g.ellipse(4, 3, 6, 4, -0.3, 0, TAU); g.fill(); });
    stroke(g, rgba(shade(B, -0.4), 0.55), 0.22, (p) => { for (const [x, y] of [[0, 1], [3, 0], [1, 3.5], [4, 2.8]]) { p.moveTo(x, y); p.quadraticCurveTo(x + 0.8, y + 0.9, x + 1.6, y); } });
  }));
  k.b('legN', 'body', 1.5, -4.5, 0.6, legPart(7, 1.6, '#e8b040', { foot: 'talon', w1: 1.2 }), 'legF', { base: -0.35, k: 0.6, ph: 1 });
  k.b('head', 'body', 7, 5, 1.2, (mode) => part(-6, 13, -14, 5, (g) => {
    if (fire) for (const [x, L] of [[-3, 8], [0, 10], [3, 7]]) fill(g, tube([[x, -5], [x - 2, -5 - L * 0.6], [x - 4, -5 - L]], 2.6, 0.4), '#ffb03a', x - 2, 1);
    else fill(g, smooth([[-4, -4], [-6, -10], [-1, -8.5], [1, -12.5], [2.5, -7]]), Cr, -2, 2);
    const hd = smooth([[-4.5, 1], [-5, -5], [0, -8.5], [5.5, -6], [6, 0], [1, 3.5]]); fill(g, hd, B, -1, 3);
    const beak = (p) => { p.moveTo(5, -4.5); p.quadraticCurveTo(10, -4.4, 12, -1); p.quadraticCurveTo(8.6, -1.6, 5.5, -0.5); p.closePath(); };
    fill(g, beak, '#f0c040', 7, 2); stroke(g, INK, 0.25, (p) => { p.moveTo(5.5, -2.2); p.lineTo(10.4, -1.8); });
    meye(g, 2.4, -4.4, 1.35, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1 : 0);
    if (c.f.crown) crown(g, 0, -8, 3);
  }), 'head', { k: 0.8 });
  k.b('wingN', 'body', 1, 4, 1.6, featherWing(19, Wc), 'wing', { rate: 5, amp: 0.4, base: 0.45, ph: 0.3 });
  if (big) for (const b of k.B) if (b.name === 'wingN' || b.name === 'wingF') b.k = 1.2;
  return k;
};
BUILD.eye = (c) => {
  const k = new Kit(), B = c.body, I = c.iris || '#d83a3a', Wc = c.wing || '#4a2a4a';
  k.hover = 10;
  k.b('body', null, 0, 0, 0, null, 'float', { amp: 1.1, rate: 1.8 });
  k.b('wingF', 'body', -4, 4, -1.2, batWing(13, shade(Wc, -0.18)), 'wing', { rate: 6, amp: 0.35, base: 0.3 });
  for (let i = 0; i < 3; i++) k.b('t' + i, 'body', -4 + i * 4, -9, -0.6 + i * 0.3, part(-3, 3, -1, 11, (g) => fill(g, tube([[0, 0], [1, 4], [-1, 8], [0.5, 10]], 2.4, 0.6), dk(B, 0.25), -0.8, 1)), 'wave', { amp: 0.25, rate: 3, ph: i * 1.7 });
  k.b('ball', 'body', 0, 0, 0, (mode) => part(-12, 12, -12, 12, (g) => {
    const b = circ(0, 0, 11); fill(g, b, B, -3, 5); under(g, b, 3, dk(B, 0.35), 6, 0.45);
    stroke(g, rgba('#c83a4a', 0.55), 0.22, (p) => { for (const [a, l] of [[2.4, 6], [3.3, 5], [4, 6], [-2.2, 5]]) { p.moveTo(Math.cos(a) * 10.5, Math.sin(a) * 10.5); p.quadraticCurveTo(Math.cos(a) * 8, Math.sin(a) * 8 + 1, Math.cos(a) * (10.5 - l), Math.sin(a) * (10.5 - l)); } });
    if (mode === 'n') { ink(g, ell(4, 0, 5.2, 6.4), I, 0.3); clipped(g, ell(4, 0, 5.2, 6.4), () => { g.fillStyle = dk(I, 0.35); g.beginPath(); g.ellipse(4, -2.5, 6, 3, 0, 0, TAU); g.fill(); }); g.fillStyle = '#140e1c'; g.beginPath(); g.ellipse(5, 0, 1.4, 4.4, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.arc(2.6, -2.6, 1.1, 0, TAU); g.fill(); }
    // the lid: half shut in a wince, shut tight when down
    const lid = mode === 'n' ? -7 : mode === 'hurt' ? 1.5 : 3.5;
    clipped(g, b, () => { ink(g, (p) => { p.moveTo(-12, -12); p.lineTo(12, -12); p.lineTo(12, lid - 1); p.quadraticCurveTo(3, lid + 3.5, -12, lid); p.closePath(); }, shade(Wc, 0.1), 0.35); });
    if (mode === 'ko') stroke(g, INK, 0.5, (p) => { p.moveTo(-2, 5.2); p.lineTo(9, 5.2); });
    sheen(g, b, -3, -6, 3, 1.6, 0.3, -0.5);
    if (c.f.crown) crown(g, 0, -10.5, 4);
  }), 'pulse', { amp: 0.02, rate: 2 });
  k.b('wingN', 'body', -2, 3, 1.2, batWing(14, Wc), 'wing', { rate: 6, amp: 0.35, base: 0.45, ph: 0.4 });
  return k;
};
BUILD.wisp = (c) => {
  const k = new Kit(), B = c.body;
  k.hover = 9;
  k.b('body', null, 0, 0, 0, null, 'float', { amp: 1.3, rate: 2 });
  k.b('flameB', 'body', 0, -6, -0.5, part(-13, 13, -26, 3, (g) => { const f = smooth([[-11, 0], [-12, -9], [-6, -14], [-7, -21], [-1, -17], [2, -26], [5, -16], [10, -19], [9, -10], [12, -4], [9, 2], [-6, 2.5]]); fill(g, f, dk(B, 0.15), -5, 4); }), 'flick', { amp: 0.08, rate: 7 });
  k.b('core', 'body', 0, -6, 0, (mode) => part(-10, 10, -18, 3, (g) => {
    const f = smooth([[-8, 0], [-9, -7], [-4, -11], [-3, -16], [2, -12], [5, -15], [7, -8], [9, -3], [6, 2], [-4, 2.5]]); ink(g, f, B);
    clipped(g, f, () => { const gr = g.createLinearGradient(0, -16, 0, 3); gr.addColorStop(0, rgba(lt(B, 0.55), 0.85)); gr.addColorStop(1, rgba(B, 0)); g.fillStyle = gr; g.fillRect(-12, -18, 24, 22); });
    meye(g, 0, -5, 1.6, '#1a1220', mode, 'cute'); meye(g, 5, -5, 1.4, '#1a1220', mode, 'cute'); mouth(g, 2.6, -1.8, 2.4, mode);
  }), 'flick', { amp: 0.06, rate: 9, ph: 1 });
  for (const [i, x, y] of [[0, -11, 0], [1, 11, 4]]) k.b('spark' + i, 'body', x, y, 0.4, part(-2.5, 2.5, -4, 2.5, (g) => ink(g, smooth([[-2, 1.5], [0, -3.5], [2, 1.5], [0, 2]]), lt(B, 0.2), 0.25)), 'float', { amp: 2, rate: 2.6, ph: i * 2 });
  return k;
};
BUILD.bomb = (c) => {
  const k = new Kit(), B = c.body, F = c.flame || '#ffb03a';
  k.b('body', null, 0, 0, 0, null, 'body', { squish: 0.7, amp: 0, hop: 0.8, rate: 3 });
  k.b('fuse', 'body', 6, 24, -0.3, part(-1, 7, -9, 2, (g) => { stroke(g, INK, 1.4, (p) => { p.moveTo(0, 0); p.quadraticCurveTo(2, -6, 5.5, -7.5); }); stroke(g, '#c8a878', 0.8, (p) => { p.moveTo(0, 0); p.quadraticCurveTo(2, -6, 5.5, -7.5); }); }));
  k.b('flame', 'fuse', 5.5, 7.5, 0.2, part(-4, 4, -8, 2, (g) => { const f = smooth([[-2.6, 0.5], [-3, -3], [-0.5, -7.5], [1.5, -4], [3, -5], [2.8, 0.5], [0, 1.8]]); fill(g, f, F, -1, 1.5); ink(g, smooth([[-1.2, 0.2], [-1, -2.6], [0.4, -4.5], [1.6, -1.2], [0.2, 1]]), lt(F, 0.55), 0.1); }), 'flick', { amp: 0.18, rate: 11 });
  k.b('ball', 'body', 0, 0, 0, (mode) => part(-15, 15, -28, 1, (g) => {
    const b = circ(0, -13, 12.5); fill(g, b, B, -3, 6); under(g, b, -6, dk(B, 0.35), 6, 0.5);
    ink(g, (p) => p.roundRect(2, -26.5, 6, 3.4, 0.6), lt(B, 0.25), 0.3);
    sheen(g, b, 5, -19.5, 3, 2, 0.3, -0.6);
    meye(g, 3.6, -12.5, 2.1, c.eye || '#ffe04a', mode, 'glow', mode === 'n' ? 2.2 : 0); meye(g, 9, -12.5, 1.8, c.eye || '#ffe04a', mode, 'glow', mode === 'n' ? 2 : 0);
    if (mode === 'n') { ink(g, (p) => { p.moveTo(3, -7.2); p.quadraticCurveTo(7, -5.4, 10.4, -7.6); p.quadraticCurveTo(7, -3, 3, -7.2); p.closePath(); }, '#4a1420', 0.25); fangs(g, 4.5, 9.5, -6.9, 0.9, 3, 1); } else mouth(g, 7, -6.5, 4, mode);
    if (c.f.crown) crown(g, -3.5, -24, 4.5);
  }), 'pulse', { amp: 0.02, rate: 5 });
  return k;
};
BUILD.mimic = (c) => {
  const k = new Kit(), B = c.body, M = c.metal || '#d8b048';
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 0, hop: 0.6, rate: 2.4 });
  k.b('base', 'body', 0, 0, 0, part(-14, 14, -13, 1, (g) => {
    const box = (p) => p.rect(-13, -12, 26, 12); ink(g, (p) => { p.moveTo(-12.5, -12); p.lineTo(12.5, -12); p.lineTo(11, -9); p.lineTo(-11, -9); p.closePath(); }, '#4a1420', 0.2);
    fill(g, box, B, -4, 5); stroke(g, rgba(dk(B, 0.45), 0.7), 0.25, (p) => { for (const y of [-8, -4]) { p.moveTo(-13, y); p.lineTo(13, y); } });
    for (const x of [-10.5, 8.5]) ink(g, (p) => p.rect(x, -12, 2.4, 12), M, 0.24);
    fangs(g, -11, 12, -12.2, -2.2, 7, -1);
  }));
  k.b('tongue', 'body', 4, 11, -0.2, part(-1, 12, -2, 6, (g) => fill(g, tube([[0, 0], [5, 1], [9, 4], [11, 3]], 3, 2), '#d85a7a', 3, 2)), 'wave', { amp: 0.2, rate: 3, base: -0.2 });
  k.b('lid', 'body', -13, 12, 0.4, (mode) => part(-1, 27, -8, 6, (g) => {
    const lid = (p) => { p.moveTo(0, 0); p.quadraticCurveTo(0, -7, 6, -7.5); p.lineTo(20, -7.5); p.quadraticCurveTo(26, -7, 26, 0); p.closePath(); };
    ink(g, (p) => p.rect(0.5, 0, 25, 4.5), '#2a1020', 0.2);
    meye(g, 15, 2.6, 1.4, c.eye || '#ffe04a', mode, 'glow'); meye(g, 20, 2.6, 1.3, c.eye || '#ffe04a', mode, 'glow');
    fangs(g, 1.5, 25, 4.2, 2.0, 7, 1);
    fill(g, lid, B, 8, 5); sheen(g, lid, 16, -5.5, 5, 1, 0.22);
    for (const x of [2.5, 21.5]) ink(g, (p) => p.rect(x, -7.3, 2.4, 7.3), M, 0.24);
    ink(g, (p) => p.roundRect(11, -1.5, 4, 4.5, 0.6), M, 0.24); ink(g, circ(13, 0.8, 0.6), INK, 0.05);
    if (c.f.crown) crown(g, 13, -7.5, 4);
  }), 'lid', { base: 0.18 });
  return k;
};

// ---------------------------------------------------------------- the water's children
BUILD.fish = (c) => {
  const k = new Kit(), B = c.body, Fn = c.fin || '#e8c050', nm = c.nm, whale = /鯨/.test(nm), sword = /劍/.test(nm), angler = /深海/.test(nm);
  k.hover = whale ? 4 : 9;
  const L = whale ? 22 : 13, Hh = whale ? 10 : 7;
  k.b('body', null, 0, 0, 0, null, 'float', { amp: 1.2, rate: 2, tilt: 0.06 });
  k.b('finT', 'body', -L * 0.9, 0, -0.5, part(-12, 2, -9, 9, (g) => { const f = whale ? smooth([[1, 0], [-6, -2], [-12, -6], [-9, 0], [-12, 6], [-6, 2]]) : smooth([[1, 0], [-5, -2], [-10, -8], [-8, 0], [-10, 8], [-5, 2]]); fill(g, f, whale ? B : Fn, -6, 3); stroke(g, rgba(shade(Fn, -0.4), 0.6), 0.22, (p) => { if (!whale) for (const a of [-0.5, 0, 0.5]) { p.moveTo(-1, 0); p.lineTo(-8, a * 12); } }); }), 'tail', { rate: 5, amp: 0.25 });
  if (!whale) k.b('finD', 'body', -2, Hh * 0.8, -0.4, part(-8, 4, -6, 1, (g) => { fill(g, smooth([[3, 0.5], [-1, -5], [-7, -3], [-6, 0.5]]), Fn, -3, 2); }), 'wave', { amp: 0.08, rate: 4 });
  k.b('torso', 'body', 0, 0, 0, (mode) => part(-L - 1, L + (sword ? 12 : 2), -Hh - (angler ? 10 : 2), Hh + 2, (g) => {
    if (sword) fill(g, tube([[L - 2, -1], [L + 11, -1.5]], 2.2, 0.3), lt(B, 0.3), L, 2);
    if (angler) { stroke(g, INK, 0.8, (p) => { p.moveTo(L * 0.4, -Hh + 1); p.quadraticCurveTo(L * 0.8, -Hh - 9, L + 2, -Hh - 4); }); stroke(g, dk(B, 0.2), 0.4, (p) => { p.moveTo(L * 0.4, -Hh + 1); p.quadraticCurveTo(L * 0.8, -Hh - 9, L + 2, -Hh - 4); }); ink(g, circ(L + 2, -Hh - 3.5, 1.6), '#fff4a0', 0.25); }
    const s = whale ? smooth([[-L, 0], [-L * 0.6, -Hh * 0.9], [L * 0.2, -Hh * 1.15], [L * 0.95, -Hh * 0.7], [L * 1.05, Hh * 0.2], [L * 0.6, Hh * 0.95], [-L * 0.3, Hh * 0.7]]) : smooth([[-L, 0], [-L * 0.5, -Hh * 1.05], [L * 0.5, -Hh * 1.0], [L * 1.05, -Hh * 0.2], [L * 0.95, Hh * 0.45], [L * 0.3, Hh * 1.0], [-L * 0.5, Hh * 0.8]]);
    fill(g, s, B, -L * 0.3, L * 0.3);
    clipped(g, s, () => { g.fillStyle = c.belly || lt(B, 0.5); g.beginPath(); g.ellipse(L * 0.2, Hh * 0.95, L * 0.85, Hh * 0.5, 0, 0, TAU); g.fill(); if (whale) { g.strokeStyle = rgba(dk(c.belly || lt(B, 0.5), 0.3), 0.6); g.lineWidth = 0.3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-2 + i * 4, Hh * 0.55); g.lineTo(i * 4, Hh * 0.95); g.stroke(); } } });
    if (!whale) stroke(g, rgba(shade(B, -0.4), 0.45), 0.22, (p) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = -L * 0.5 + i * 4, y = -Hh * 0.3 + j * 3; p.moveTo(x, y - 1.2); p.quadraticCurveTo(x + 1.6, y, x, y + 1.2); } });
    stroke(g, rgba(INK, 0.6), 0.3, (p) => { p.moveTo(L * 0.45, -Hh * 0.6); p.quadraticCurveTo(L * 0.3, 0, L * 0.45, Hh * 0.55); });
    sheen(g, s, L * 0.3, -Hh * 0.6, L * 0.3, Hh * 0.15, 0.22, -0.1);
    meye(g, L * 0.7, -Hh * 0.25, whale ? 1.5 : 1.7, c.eye || '#ffd23a', mode, whale ? 'cute' : 'beast');
    stroke(g, INK, 0.35, (p) => { p.moveTo(L * 0.82, Hh * 0.25); p.quadraticCurveTo(L * 0.95, Hh * 0.3, L * 1.02, Hh * 0.1); });
    if (angler) fangs(g, L * 0.75, L * 1.02, Hh * 0.18, 1.4, 3, 1);
    if (c.f.crown) crown(g, L * 0.3, -Hh * 0.95, 3.5);
  }));
  k.b('finP', 'body', L * 0.3, -Hh * 0.2, 0.5, part(-7, 2, -2, 5, (g) => fill(g, smooth([[1, 0], [-6, 1], [-5, 4], [0, 2]]), whale ? dk(B, 0.1) : Fn, -3, 2)), 'wave', { amp: 0.3, rate: 5, base: 0.2 });
  return k;
};
function seaHead(c, o = {}) {
  const B = c.body, Fn = c.fin || '#e85a5a';
  return (mode) => part(-8, 16, -16, 5, (g) => {
    fill(g, smooth([[-6, -2], [-7.5, -12], [-3, -9.5], [-1, -15], [1.5, -8.5], [4, -11], [4.5, -6]]), Fn, -3, 2);
    stroke(g, rgba(shade(Fn, -0.4), 0.6), 0.22, (p) => { p.moveTo(-5, -4); p.lineTo(-6.5, -10.5); p.moveTo(-2, -5); p.lineTo(-1, -13); p.moveTo(1, -5.5); p.lineTo(3.2, -9.5); });
    const hd = smooth([[-5, 1], [-5, -5.5], [0, -8], [7, -6.5], [14, -4], [15, -1.5], [8, 0.8], [0, 3]]); fill(g, hd, B, 0, 3);
    clipped(g, hd, () => { g.fillStyle = c.belly || lt(B, 0.4); g.beginPath(); g.ellipse(7, 1.6, 8, 2.2, 0, 0, TAU); g.fill(); });
    stroke(g, INK, 0.36, (p) => { p.moveTo(5, -0.4); p.quadraticCurveTo(10, -0.2, 14.6, -1.6); }); fangs(g, 10, 13.5, -0.7, 1.2, 2, 1);
    meye(g, 6.2, -4.3, 1.4, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1 : 0);
    fill(g, smooth([[-1, 2], [-6, 4.5], [-7, 1], [-3, 0]]), Fn, -4, 1);
    if (c.f.crown) crown(g, 2, -8.2, 3.4);
  });
}
BUILD.serpent = (c) => {
  const k = new Kit(), B = c.body, belly = c.belly || lt(B, 0.4), Fn = c.fin || '#e85a5a';
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 0.15, rate: 1.6, k: 0.5 });
  k.b('coil', 'body', 0, 0, 0, part(-17, 15, -9, 1, (g) => {
    const back = tube([[-15, -2], [-9, -6.5], [0, -7.5], [9, -6], [13, -2.5]], 6.5, 6.5); fill(g, back, dk(B, 0.18), -6, 6);
    const front = tube([[-13, -3], [-5, -1], [5, -1.5], [12, -4]], 7, 6); fill(g, front, B, -4, 6);
    clipped(g, front, () => { g.fillStyle = belly; g.fillRect(-20, -1.4, 40, 4); g.strokeStyle = rgba(dk(belly, 0.3), 0.7); g.lineWidth = 0.25; for (let x = -12; x < 12; x += 2.4) { g.beginPath(); g.moveTo(x, -1.3); g.lineTo(x + 0.4, 2); g.stroke(); } });
    ink(g, poly([[-15, -2], [-18, -4.5], [-14.5, -5.4]]), dk(B, 0.2), 0.2);
  }));
  const top = chain(k, 'neck', 'body', 9, 5, 0.6, [[1.5, 7, 7, 6.6, B], [-1.5, 7, 6.6, 6.2, B], [2, 6.5, 6.2, 5.8, B]], 'wave', { belly, spines: Fn, amp: 0.1, rate: 1.8, k: 0.35 });
  k.b('head', top, 2, 6.5, 0.6, seaHead(c), 'head', { base: -0.1 });
  k.b('mouth', 'head', 0, 0, -0.7, part(4, 15, -2, 4, (g) => ink(g, smooth([[5, -1], [14.5, -1.6], [12, 3], [6, 3]]), '#4a1420', 0.1)));
  k.b('jaw', 'head', 4.5, 0.8, -0.35, part(-1.5, 11, -2, 3, (g) => { fill(g, smooth([[-1, -0.6], [9.5, -1.1], [10, 0.3], [5, 2.2], [-1, 1.6]]), lt(belly, 0.0), 2, 3); fangs(g, 6.5, 9, -0.8, 1.1, 2, -1); }), 'jaw');
  return k;
};
BUILD.worm = (c) => {
  const k = new Kit(), B = c.body, dirt = c.el === 'earth' || !c.el ? '#a88a5a' : dk(B, 0.3);
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 0.2, rate: 1.4, k: 0.5 });
  const top = chain(k, 'seg', 'body', 0, 2, 0, [[1, 8, 10, 9.4, B], [2.5, 8, 9.4, 9, B], [1.5, 7, 9, 8.6, B], [3, 6, 8.6, 8.4, B]], 'wave', { rings: true, amp: 0.09, rate: 1.6, k: 0.35 });
  k.b('head', top, 3, 6, 0.3, (mode) => part(-6, 9, -12, 9, (g) => {
    const h = ell(1.5, -1, 6.5, 8.5, -0.25); fill(g, h, lt(B, 0.05), -1, 3);
    ink(g, ell(4.5, -1.5, 3.2, 6, -0.25), '#4a1420', 0.3);
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI, x = 4.5 + Math.cos(a) * 2.6 * 0.5, y = -1.5 + Math.sin(a) * 5.2; ink(g, poly([[x + 0.8, y - 0.6], [x + 2.6, y], [x + 0.8, y + 0.6]]), '#f4eedc', 0.12); }
    if (mode !== 'n') stroke(g, INK, 0.5, (p) => { p.moveTo(3, -6); p.lineTo(6, 3); });
    meye(g, -1.5, -6.5, 1.1, c.eye || '#ff5a3a', mode, 'glow'); meye(g, -2.5, -2.5, 0.9, c.eye || '#ff5a3a', mode, 'glow');
    if (c.f.crown) crown(g, 0, -9.3, 3.2);
  }), 'head', { base: -0.3 });
  k.b('mound', null, 0, 0, 1.4, part(-16, 16, -6, 1, (g) => { const m = smooth([[-15, 0.5], [-12, -3.5], [-5, -5.5], [3, -5.5], [12, -3.5], [15, 0.5]]); fill(g, m, dirt, -5, 6); for (const [x, y, r] of [[-9, -2, 1.4], [-2, -3.6, 1.1], [6, -2.2, 1.6], [11, -1, 0.9]]) ink(g, circ(x, y, r), dk(dirt, 0.15), 0.18); }));
  return k;
};
BUILD.octopus = (c) => {
  const k = new Kit(), B = c.body, far = dk(B, 0.22);
  k.hover = 6;
  k.b('body', null, 0, 0, 0, null, 'float', { amp: 1.1, rate: 1.7 });
  const arm = (col, flip) => part(-4, 9, -1, 17, (g) => { const pts = [[0, 0], [2.5, 6], [1, 11], [5, 15]]; const t = tube(pts, 4.4, 0.8); fill(g, t, col, 0, 2); for (let i = 1; i < 6; i++) { const q = i / 6, x = 2.5 * Math.sin(q * 3) + 1.2 + q * 1.5, y = q * 14; ink(g, circ(x + 1.3, y, 0.55 * (1 - q * 0.5)), lt(col, 0.4), 0.12); } });
  for (let i = 0; i < 3; i++) k.b('af' + i, 'body', -6 + i * 5, -4, -1, arm(far), 'wave', { amp: 0.28, rate: 2.6, ph: i * 1.3, base: 0.3 - i * 0.25 });
  k.b('mantle', 'body', 0, 0, 0, (mode) => part(-14, 14, -26, 2, (g) => {
    const m = smooth([[-11, 0], [-13, -10], [-9, -22], [0, -25], [9, -21], [12, -10], [10, 0], [0, 2]]); fill(g, m, B, -3, 6);
    clipped(g, m, () => { g.fillStyle = rgba(dk(B, 0.3), 0.7); for (const [x, y, r] of [[-6, -16, 1.8], [-1, -20, 1.3], [4, -15, 1.5], [-8, -8, 1.1]]) { g.beginPath(); g.ellipse(x, y, r * 1.2, r, 0, 0, TAU); g.fill(); } });
    sheen(g, m, 3, -19, 3.5, 2, 0.28, -0.4);
    meye(g, 2, -5.5, 2.2, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1.2 : 0); meye(g, 8.2, -5.5, 1.9, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1.1 : 0);
    if (c.f.crown) crown(g, 0, -24, 4.5);
  }), 'pulse', { amp: 0.025, rate: 1.7 });
  for (let i = 0; i < 3; i++) k.b('an' + i, 'body', -5 + i * 5.5, -3, 1, arm(B), 'wave', { amp: 0.3, rate: 2.6, ph: i * 1.3 + 0.6, base: 0.35 - i * 0.3 });
  return k;
};

// ---------------------------------------------------------------- shells, legs and stings
BUILD.crab = (c) => {
  const k = new Kit(), B = c.body, far = dk(B, 0.22);
  k.b('body', null, 0, 8, 0, null, 'body', { amp: 0.2, rate: 3, k: 0.5 });
  const leg = (col, i) => part(-2, 7, -2, 10, (g) => { const t = tube([[0, 0], [4.5, -1.5], [5.5, 8.5]], 2.2, 0.8); fill(g, t, col, 2, 1); });
  for (let i = 0; i < 3; i++) k.b('lf' + i, 'body', -6 + i * 4, -2, -1.4, leg(far, i), 'wave', { amp: 0.15, rate: 9, ph: i * 2, base: -0.2 - i * 0.2 });
  k.b('clawF', 'body', 7, 1, -1.2, clawPart(dk(B, 0.2), 0.85), 'arm2', { base: 1.9, k: 0.5 });
  for (const [i, x] of [[0, 2], [1, 6]]) k.b('stalk' + i, 'body', x, 5, -0.4 + i * 0.3, (mode) => part(-2, 2, -9, 1, (g) => { stroke(g, INK, 1.4, (p) => { p.moveTo(0, 0); p.lineTo(0.2, -6); }); stroke(g, B, 0.7, (p) => { p.moveTo(0, 0); p.lineTo(0.2, -6); }); ink(g, circ(0.3, -7, 1.7), '#f4f0e8', 0.25); if (mode === 'n') { g.fillStyle = '#1a1220'; g.beginPath(); g.arc(0.8, -7, 0.9, 0, TAU); g.fill(); } else meye(g, 0.3, -7, 1.1, INK, mode); }), 'wave', { amp: 0.12, rate: 2.5, ph: i * 1.5 });
  k.b('shell', 'body', 0, 0, 0, (mode) => part(-13, 13, -10, 5, (g) => {
    const s = smooth([[-12, 1.5], [-12, -5], [-5, -9], [5, -9], [12, -5], [12, 1.5], [6, 4], [-6, 4]]); fill(g, s, B, -3, 5); under(g, s, 0, dk(B, 0.3), 3);
    stroke(g, rgba(dk(B, 0.45), 0.6), 0.25, (p) => { p.moveTo(-7, -4); p.quadraticCurveTo(0, -6.5, 7, -4); });
    for (const [x, y] of [[-8, -1], [-3, -6], [4, -6.5], [9, -2]]) ink(g, circ(x, y, 0.7), lt(B, 0.3), 0.12);
    sheen(g, s, 2, -6.5, 5, 1.4, 0.25);
    stroke(g, INK, 0.32, (p) => { p.moveTo(7, 1); p.quadraticCurveTo(9, 2, 11, 1); });
    if (c.f.crown) crown(g, 0, -8.5, 3.6);
  }));
  for (let i = 0; i < 3; i++) k.b('ln' + i, 'body', -5 + i * 4, -3, 1.2, leg(B, i), 'wave', { amp: 0.15, rate: 9, ph: i * 2 + 1, base: -0.1 - i * 0.2 });
  k.b('clawN', 'body', 8, 0, 1.6, clawPart(B, 1), 'arm2', { base: 1.65 });
  return k;
};
// a pincer on a short arm, pointing along +y from the shoulder (the arm hangs, a role swings it up and forward)
function clawPart(col, s = 1) {
  return part(-6 * s, 7 * s, -2, 17 * s, (g) => {
    fill(g, tube([[0, 0], [0.5 * s, 5 * s]], 3 * s, 2.6 * s), col, -0.5, 1);
    const pin = smooth([[-3.5 * s, 5 * s], [3.8 * s, 4.5 * s], [5 * s, 10 * s], [3.4 * s, 16.5 * s], [1 * s, 11 * s], [-0.5 * s, 13 * s], [-2.8 * s, 15.5 * s], [-4.2 * s, 10 * s]]);
    fill(g, pin, col, -1, 3); sheen(g, pin, 2 * s, 8 * s, 1.2 * s, 2.4 * s, 0.25);
    for (const [x, y] of [[2.4, 13], [-1.6, 13.6]]) ink(g, circ(x * s, y * s, 0.5), lt(col, 0.3), 0.1);
  });
}
BUILD.insect = (c) => {
  const nm = c.nm, scorp = /蠍/.test(nm) || !!c.f.stinger, jaws = /顎/.test(nm), boom = /自爆/.test(nm);
  const k = new Kit(), B = c.body, far = dk(B, 0.25), Hc = c.horn && c.horn[0] === '#' ? c.horn : dk(B, 0.35);
  k.b('body', null, 0, 6, 0, null, 'body', { amp: 0.15, rate: 3, k: 0.5 });
  // the hind leg reaches back, the middle one down, the front one forward
  const leg = (col, i) => part(-8, 8, -6, 8, (g) => { const d = i - 1, t = tube([[0, 0], [d * 3 + 1, -4], [d * 5.5 + 0.5, 6.5]], 1.6, 0.6); fill(g, t, col, 1, 1); });
  for (let i = 0; i < 3; i++) k.b('lf' + i, 'body', -4 + i * 5, -1, -1.4, leg(far, i), 'wave', { amp: 0.14, rate: 10, ph: i * 2, base: 0 });
  if (scorp) {
    const top = chain(k, 'tail', 'body', -9, 2, -0.6, [[-4, 5, 4.6, 4, B], [-1, 6, 4, 3.6, B], [3, 5, 3.6, 3.2, B], [5, 2, 3.2, 2.6, B]], 'wave', { rings: true, amp: 0.08, rate: 2, k: 0.5 });
    k.b('sting', top, 5, 2, 0, part(-1, 6, -3, 4, (g) => { ink(g, smooth([[0, -1.8], [3, -1.5], [5.5, 2.5], [2.5, 1], [0, 1.8]]), c.stinger || '#e8e04a', 0.25); }), 'arm2', { base: -0.4, k: 0.6 });
    k.b('clawF', 'body', 9, 1, -1.2, clawPart(far, 0.6), 'arm2', { base: 1.4, k: 0.4 });
  }
  k.b('shell', 'body', 0, 0, 0, (mode) => part(-13, 16, -11, 4, (g) => {
    const s = scorp ? smooth([[-11, 1], [-11, -4], [-3, -7], [6, -6.5], [11, -3], [11, 2], [0, 3]]) : smooth([[-12, 1.5], [-12, -5], [-6, -10], [4, -10], [9, -5], [9, 1.5], [0, 3]]);
    fill(g, s, B, -3, 5);
    if (!scorp) { stroke(g, INK, 0.4, (p) => { p.moveTo(-1.5, -10); p.quadraticCurveTo(-0.5, -4, -1, 2.5); }); clipped(g, s, () => { g.fillStyle = rgba(lt(B, 0.4), 0.3); g.beginPath(); g.ellipse(3, -7, 4.5, 1.6, -0.2, 0, TAU); g.fill(); }); }
    else stroke(g, rgba(dk(B, 0.45), 0.6), 0.3, (p) => { for (let i = 0; i < 4; i++) { p.moveTo(-8 + i * 4, -5.5); p.lineTo(-8.5 + i * 4, 2); } });
    if (boom) clipped(g, s, () => { g.fillStyle = 'rgba(255,170,60,0.8)'; g.beginPath(); g.ellipse(-4, 0, 5, 2.4, 0, 0, TAU); g.fill(); });
    under(g, s, 0, dk(B, 0.35), 3, 0.5);
    const hd = smooth([[8, -5], [12.5, -6.5], [15, -2], [12.5, 2], [8.5, 1.5]]); fill(g, hd, dk(B, 0.12), 10, 2);
    if (c.f.horn && !scorp) fill(g, tube([[11.5, -5.5], [14, -11], [17, -13]], 2.8, 0.6), Hc, 12, 2);
    if (jaws) { fill(g, smooth([[14, -2.5], [19, -4], [17.5, -1.5], [14.5, -0.8]]), Hc, 15, 1); fill(g, smooth([[14, 0.5], [19, 1.5], [17, -0.6], [14.2, -1]]), Hc, 15, 1); }
    stroke(g, INK, 0.3, (p) => { p.moveTo(12.5, -6); p.quadraticCurveTo(14, -10, 17.5, -10.5); });
    meye(g, 12.6, -2.6, 1.2, c.eye || '#ff5a3a', mode, 'glow');
    if (c.f.crown) crown(g, 0, -9.5, 3.4);
  }));
  for (let i = 0; i < 3; i++) k.b('ln' + i, 'body', -3 + i * 5, -2, 1.2, leg(B, i), 'wave', { amp: 0.14, rate: 10, ph: i * 2 + 1, base: 0 });
  if (scorp) k.b('clawN', 'body', 10, 0, 1.6, clawPart(B, 0.7), 'arm2', { base: 1.3, k: 0.5 });
  return k;
};
BUILD.spider = (c) => {
  const k = new Kit(), B = c.body, far = dk(B, 0.25), Mk = c.mark || null;
  k.b('body', null, 0, 9, 0, null, 'body', { amp: 0.3, rate: 2.5, k: 0.5 });
  // two legs reach back, two forward; the far ones a little shorter
  const leg = (col, i) => part(-15, 15, -12, 11, (g) => { const d = i < 2 ? -1 : 1, sp = (i === 0 || i === 3 ? 9 : 6), t = tube([[0, 0], [d * sp * 0.45, -8], [d * sp, -6.5], [d * (sp + 2.5), 10]], 1.8, 0.6); fill(g, t, col, d * 2, 1); stroke(g, rgba(lt(col, 0.3), 0.6), 0.3, (p) => { p.moveTo(d * sp * 0.45, -7.5); p.lineTo(d * sp * 0.45 + d * 0.8, -7.8); }); });
  for (let i = 0; i < 4; i++) k.b('lf' + i, 'body', -2 + i * 2.5, 1, -1.6, leg(far, i), 'wave', { amp: 0.1, rate: 9, ph: i * 1.6, base: [0.12, 0.05, -0.05, -0.12][i], s: 0.92 });
  k.b('abd', 'body', -5, 3, -0.3, part(-11, 11, -12, 10, (g) => {
    const a = ell(-1, -0.5, 9.5, 8.2, -0.2); fill(g, a, B, -4, 5); under(g, a, 2, dk(B, 0.4), 5, 0.5);
    stroke(g, rgba(lt(B, 0.2), 0.6), 0.25, (p) => { for (const [x, y] of [[-6, -5], [-3, -7], [1, -7], [-7, 0]]) { p.moveTo(x, y); p.lineTo(x - 0.6, y - 1); } });
    if (Mk) ink(g, poly([[-1, -6], [2, -6], [0.8, -3.2], [2.4, -0.5], [-1.4, -0.5], [-0.2, -3.2]]), Mk, 0.22);
    sheen(g, a, 1, -5, 3, 1.6, 0.25, -0.4);
  }), 'pulse', { amp: 0.03, rate: 2 });
  k.b('ceph', 'body', 5, 2, 0, (mode) => part(-5, 10, -7, 6, (g) => {
    const h = smooth([[-4, 0], [-3.5, -5], [3, -6], [8, -3], [8.5, 2], [3, 4.5], [-3, 3.5]]); fill(g, h, dk(B, 0.08), -1, 3);
    for (const [x, y, r] of [[4.5, -2.5, 1.2], [6.8, -2.3, 1.0], [3.5, -4.5, 0.7], [5.8, -4.6, 0.65]]) meye(g, x, y, r, c.eye || '#ff3a3a', mode, 'glow');
    for (const x of [5.5, 7.3]) ink(g, poly([[x - 0.8, 2.6], [x + 0.9, 2.6], [x + 0.2, 5.5]]), dk(B, 0.4), 0.2);
    if (c.f.crown) crown(g, 2, -5.5, 3.2);
  }), 'head', { k: 0.5 });
  for (let i = 0; i < 4; i++) k.b('ln' + i, 'body', -1 + i * 2.5, 0, 1.3, leg(B, i), 'wave', { amp: 0.1, rate: 9, ph: i * 1.6 + 0.8, base: [0.2, 0.08, -0.08, -0.2][i] });
  return k;
};

Object.assign(BUILD, BUILD2);

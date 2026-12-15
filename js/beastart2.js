// The paper monsters, part two: the ones that stand (goblins, skeletons, knights, mages, ogres, imps, mummies, golems,
// machines, gargoyles), the ones that float (ghosts, elementals, the Silent Lord) and the ones that grow (flowers,
// mushrooms, cacti, trees, mandrakes). Same conventions as beastart.js: y up for pivots, y down inside a part, facing right.
import { Kit, part, ink, cel, under, clipped, stroke, ell, circ, poly, smooth, tube, fill, sheen, meye, mouth, fangs, crown, horn, rgba, dk, lt, shade, mix, INK, GOLD, TAU } from './paperkit.js?v=1';
import { legPart, batWing, swordPart } from './beastart.js?v=1';

export const BUILD2 = {};
BUILD2.DEF = {
  goblin: { body: '#7ab84a', cloth: '#8a5a3a', eye: '#ffd23a' }, skeleton: { body: '#e8e4d8', eye: '#5affe0' }, knight: { body: '#5a6070', trim: '#e8c050', cape: '#6a1a2a', plume: '#d84a4a', eye: '#ff5a3a' },
  mage: { body: '#3a3a6a', eye: '#ffe04a', orb: '#8ae0ff', trim: '#e8c050' }, ogre: { body: '#c8a070', cloth: '#6a4a2a', horn: '#efe6cf', eye: '#ffd23a' }, imp: { body: '#c84a4a', eye: '#ffe04a', horn: '#3a2a2a' },
  mummy: { body: '#d8cca8', eye: '#ffd23a' }, golem: { body: '#8a8478', eye: '#ffd23a', core: '#ff8a3a', moss: '#6a9a4a' }, mech: { body: '#6a7480', eye: '#ff4a3a' },
  gargoyle: { body: '#7a7a84', eye: '#ff5a3a' }, lord: { body: '#1a1a2a', trim: '#c8a0ff', halo: '#8ae0ff', eye: '#ff3a6a' }, ghost: { body: '#d8e0f0', eye: '#2a1a3a' },
  elemental: { body: '#ff6a2a', rock: '#8a7a6a' }, plant: { body: '#e85a8a', leaf: '#4a9a3a', spot: '#fff0a0' }, mushroom: { body: '#d83a3a', spot: '#f8f0e0' },
  cactus: { body: '#5aa84a', flower: '#ff6a8a' }, tree: { body: '#5a3a2a', leaf: '#3a7a3a', eye: '#ffe04a', fruit: '#d84a4a' }, rootling: { body: '#e8d0a0', leaf: '#5ab84a', eye: '#1a1220' },
};

// ---------------------------------------------------------------- people-shaped monsters
// arm: a tube hanging from the shoulder (pivot) to the hand at len, sleeve and hand colours
function armPart(len, w, sleeve, hand, o = {}) {
  return part(-w * 1.6, w * 1.6, -w, len + w * 1.2, (g) => {
    fill(g, tube([[0, 0], [o.bend ?? 0.6, len * 0.5], [0.2, len - w * 0.3]], w, o.w1 ?? w * 0.8), sleeve, -w * 0.2, w * 0.5);
    if (o.cuff) ink(g, (p) => p.rect(-w * 0.6, len * 0.62, w * 1.25, w * 0.45), o.cuff, 0.22);
    if (o.pad) { const pd = smooth([[-w * 1.15, w * 0.6], [-w * 1.1, -w * 0.9], [w * 1.2, -w * 0.9], [w * 1.25, w * 0.6], [0, w * 1.1]]); fill(g, pd, o.pad, -w * 0.4, w * 0.6); sheen(g, pd, w * 0.3, -w * 0.3, w * 0.5, w * 0.25, 0.3); }
    const hd = o.claw ? smooth([[-w * 0.6, len - w * 0.5], [w * 0.7, len - w * 0.6], [w * 0.9, len + w * 0.9], [-w * 0.6, len + w * 0.7]]) : circ(0.2, len, w * 0.62);
    fill(g, hd, hand, -0.2, w * 0.5);
    if (o.claw) for (const d of [-0.35, 0.15, 0.6]) ink(g, poly([[w * d - 0.3, len + w * 0.6], [w * d + 0.1, len + w * 1.3], [w * d + 0.35, len + w * 0.55]]), '#efe6cf', 0.14);
  });
}
// a leg: thigh to ankle and a boot or a bare foot
function legP(len, w, col, boot, o = {}) {
  return part(-w * 1.2, w * 2.2, -w * 0.6, len + 0.4, (g) => {
    fill(g, tube([[0, 0], [0.4, len * 0.5], [0.2, len - w * 0.5]], w, w * 0.72), col, -w * 0.2, w * 0.5);
    if (o.bone) ink(g, circ(0.4, len * 0.5, w * 0.6), col, 0.22);
    const b = boot || col, bs = smooth([[-w * 0.6, len - w * 1.4], [w * 0.55, len - w * 1.4], [w * 0.7, len - w * 0.6], [w * 1.85, len - w * 0.35], [w * 1.85, len], [-w * 0.65, len]]);
    fill(g, bs, b, -0.1, w * 0.5);
    if (o.toes) for (const d of [0.6, 1.2]) stroke(g, rgba(INK, 0.6), 0.2, (p) => { p.moveTo(w * d, len); p.lineTo(w * d, len - w * 0.4); });
  });
}
function weaponPart(type, c, s = 1) {
  const metal = '#c8d0dc', wood = '#7a5232';
  switch (type) {
    case 'sword': return swordPart(17 * s, metal, c.trim || GOLD, 2.1 * s);
    case 'bigsword': return swordPart(24 * s, metal, c.trim || GOLD, 3.2 * s);
    case 'dagger': return swordPart(9 * s, metal, '#8a6a4a', 1.6 * s);
    case 'club': return part(-3.5 * s, 3.5 * s, -2, 17 * s, (g) => { const cl = tube([[0, -1], [0.3 * s, 8 * s], [0.6 * s, 15 * s]], 1.6 * s, 4.4 * s); fill(g, cl, wood, -0.5, 1.5 * s); stroke(g, rgba(INK, 0.5), 0.22, (p) => { p.moveTo(-1, 9 * s); p.lineTo(0.6, 11 * s); p.moveTo(0.8, 12.5 * s); p.lineTo(2, 14 * s); }); if (s > 1.1) for (const [x, y] of [[-2.2, 11], [2.4, 12.5], [-1.8, 15]]) ink(g, poly([[x * s, y * s - 0.6], [x * s * 1.5, y * s], [x * s, y * s + 0.6]]), '#d8d4c8', 0.15); });
    case 'axe': return part(-7 * s, 3, -2, 20 * s, (g) => { stroke(g, INK, 1.9, (p) => { p.moveTo(0, -1); p.lineTo(0, 19 * s); }); stroke(g, wood, 1.2, (p) => { p.moveTo(0, -1); p.lineTo(0, 19 * s); }); const hd = smooth([[0.5, 12 * s], [-6.5 * s, 10 * s], [-7 * s, 15 * s], [-6.5 * s, 20 * s], [0.5, 18 * s]]); fill(g, hd, metal, -3 * s, 2); });
    case 'hammer': return part(-5 * s, 5 * s, -2, 21 * s, (g) => { stroke(g, INK, 1.9, (p) => { p.moveTo(0, -1); p.lineTo(0, 16 * s); }); stroke(g, wood, 1.2, (p) => { p.moveTo(0, -1); p.lineTo(0, 16 * s); }); fill(g, (p) => p.roundRect(-4.5 * s, 14 * s, 9 * s, 6.5 * s, 1), '#8a8a92', -1, 3); });
    case 'pick': return part(-7, 7, -2, 16, (g) => { stroke(g, INK, 1.8, (p) => { p.moveTo(0, -1); p.lineTo(0, 15); }); stroke(g, wood, 1.1, (p) => { p.moveTo(0, -1); p.lineTo(0, 15); }); fill(g, (p) => { p.moveTo(-6.5, 12); p.quadraticCurveTo(0, 12, 6.5, 15.5); p.quadraticCurveTo(0, 13.8, -6.5, 13.6); p.closePath(); }, '#9aa0a8', 0, 2); });
    case 'spear': return part(-2.5, 2.5, -10, 26, (g) => { stroke(g, INK, 1.6, (p) => { p.moveTo(0, -9); p.lineTo(0, 21); }); stroke(g, wood, 0.9, (p) => { p.moveTo(0, -9); p.lineTo(0, 21); }); fill(g, poly([[-1.6, 20], [0, 26], [1.6, 20], [0, 18.5]]), metal, 0, 1); });
    case 'trident': return part(-4, 4, -6, 24, (g) => { stroke(g, INK, 1.6, (p) => { p.moveTo(0, -5); p.lineTo(0, 20); }); stroke(g, '#3a2a2a', 0.9, (p) => { p.moveTo(0, -5); p.lineTo(0, 20); }); stroke(g, INK, 1.4, (p) => { p.moveTo(-3, 23); p.lineTo(-3, 19); p.lineTo(3, 19); p.lineTo(3, 23); p.moveTo(0, 19); p.lineTo(0, 24); }); stroke(g, '#d8b040', 0.7, (p) => { p.moveTo(-3, 23); p.lineTo(-3, 19); p.lineTo(3, 19); p.lineTo(3, 23); p.moveTo(0, 19); p.lineTo(0, 24); }); });
    case 'staff': case 'skullstaff': return part(-4, 4, -8, 27, (g) => {
      stroke(g, INK, 1.7, (p) => { p.moveTo(0, -7); p.quadraticCurveTo(0.6, 9, 0, 21); }); stroke(g, wood, 1.0, (p) => { p.moveTo(0, -7); p.quadraticCurveTo(0.6, 9, 0, 21); });
      if (type === 'skullstaff') { fill(g, ell(0, 23.5, 2.8, 3), '#ece6d4', -1, 1.5); for (const x of [-0.9, 1]) ink(g, circ(x, 23, 0.7), '#2a1a1a', 0.05); }
      else { stroke(g, INK, 1.3, (p) => { p.moveTo(-2.6, 19.5); p.quadraticCurveTo(-3, 25, 0, 26); p.quadraticCurveTo(3, 25, 2.6, 19.5); }); stroke(g, c.trim || GOLD, 0.6, (p) => { p.moveTo(-2.6, 19.5); p.quadraticCurveTo(-3, 25, 0, 26); p.quadraticCurveTo(3, 25, 2.6, 19.5); }); const o = c.orb || '#8ae0ff'; fill(g, circ(0, 23, 2.2), o, -0.6, 1); g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(-0.6, 22.3, 0.6, 0, TAU); g.fill(); }
    });
    case 'blade': return part(-2, 3, -2, 18, (g) => { fill(g, poly([[-1.2, 0], [1.6, 0], [2.2, 15], [0, 18], [-1.4, 14]]), '#b8c4d0', 0, 1); stroke(g, 'rgba(255,255,255,0.5)', 0.25, (p) => { p.moveTo(0.6, 1); p.lineTo(1.2, 14); }); });
  }
  return null;
}
// a standing figure. o: hip, leg (len, w, col, boot), torso (part, pivot at the hip), neck [x, y], head (face fn), arms
// (len, w, sleeve, hand), shoulders shN/shF, weapon, shield, cape, wings, tail, float (no legs)
function biped(c, o) {
  const k = new Kit(), al = o.armLen;
  if (o.float) k.hover = o.float;
  k.b('body', null, 0, o.hip, 0, null, o.float ? 'body' : 'body', { amp: o.float ? 1.0 : (o.bob ?? 0.18), rate: o.float ? 1.8 : 2, k: o.k ?? 0.6, crouch: o.float ? 0 : 0.8, lift: o.float ? 1.5 : 0.6 });
  if (o.wings) k.b('wingF', 'body', o.wingAt[0] - 1, o.wingAt[1], -2.8, batWing(o.wings, shade(o.wingCol, -0.18)), 'wing', { rate: o.wingRate || 3.2, amp: 0.22, base: 0.15 });
  if (o.cape) k.b('cape', 'body', o.neck[0] - 1.5, o.neck[1] - 1, -2.4, o.cape, 'wave', { amp: 0.04, rate: 1.4, base: 0.06, k: 0.3 });
  if (o.wings) k.b('wingN', 'body', o.wingAt[0] + 0.5, o.wingAt[1] - 0.5, -1.9, batWing(o.wings * 1.05, o.wingCol), 'wing', { rate: o.wingRate || 3.2, amp: 0.22, base: 0.3, ph: 0.5 });
  k.b('armF', 'body', o.shF[0], o.shF[1], -1.6, o.armF, 'arm2', { base: o.baseF ?? 0.2, k: o.kF ?? 1 });
  if (o.shield) k.b('shield', 'armF', 0.2, -al, 2.6, o.shield);
  if (o.wpnF) k.b('wpnF', 'armF', 0.2, -al, -0.3, o.wpnF, 'wpn', { base: o.wpnBaseF ?? 2.0, k: 0.5 });
  if (o.tail) k.b('tail', 'body', o.tailAt[0], o.tailAt[1], -1.2, o.tail, 'tail', { amp: 0.15, rate: 2.2, base: o.tailBase || 0 });
  if (o.legs) { k.b('legB', 'body', o.hipX?.[0] ?? -1.4, 0, -1.3, o.legs[1], 'legB', { k: 0.45 }); k.b('legF', 'body', o.hipX?.[1] ?? 1.2, 0, -0.9, o.legs[0], 'legF', { k: 0.45 }); }
  k.b('torso', 'body', 0, 0, 0, o.torso, o.torsoRole || null, o.torsoOpt || {});
  k.b('head', 'body', o.neck[0], o.neck[1], 1.2, o.head, 'head', { k: o.headK ?? 0.6, base: o.headBase || 0 });
  if (o.jaw) k.b('jaw', 'head', o.jaw[0], o.jaw[1], -0.3, o.jaw[2], 'jaw', { k: 0.6 });
  k.b('armN', 'body', o.shN[0], o.shN[1], 2.0, o.armN, 'arm', { base: o.baseN ?? 0.3, k: o.kN ?? 1 });
  if (o.weapon) k.b('wpn', 'armN', 0.2, -al, -0.3, o.weapon, 'wpn', { base: o.wpnBase ?? 2.0, k: o.wpnK ?? 1 });
  return k;
}
// a robe from the shoulders to the ground (mages, liches, mummy priests): pivot at the hip, hem at +hip
function robeTorso(hip, top, B, trim, o = {}) {
  return part(-10, 11, -top - 1, hip + 1, (g) => {
    const r = (p) => { p.moveTo(-3.8, -top); p.quadraticCurveTo(-5.5, -4, -8.5, hip); p.quadraticCurveTo(0.5, hip + 1.2, 9, hip); p.quadraticCurveTo(6, -4, 4.4, -top); p.quadraticCurveTo(0.3, -top - 1.2, -3.8, -top); p.closePath(); };
    fill(g, r, B, -2, 3); under(g, r, hip - 3, dk(B, 0.35), 3, 0.5);
    clipped(g, r, () => { if (trim) { g.fillStyle = trim; g.fillRect(-10, hip - 1.6, 21, 1.0); g.fillRect(1.2, -top, 1.0, hip + top); } g.strokeStyle = rgba(dk(B, 0.5), 0.5); g.lineWidth = 0.25; for (const x of [-3, 4.5]) { g.beginPath(); g.moveTo(x * 0.4, -2); g.quadraticCurveTo(x * 0.9, hip * 0.5, x * 1.4, hip - 0.3); g.stroke(); } });
    if (o.belt) ink(g, (p) => p.rect(-4.8, -2.2, 9.8, 1.6), o.belt, 0.24);
    sheen(g, r, 2.5, -top + 3, 2, 3, 0.12);
  });
}
// a short tunic over the hips
function tunicTorso(top, B, o = {}) {
  return part(-9, 9, -top - 1, 7, (g) => {
    const t = (p) => { p.moveTo(-4.2, -top); p.quadraticCurveTo(-5.6, -top * 0.4, -6, 3.5); p.lineTo(-4, 5); p.lineTo(-2, 3.8); p.lineTo(0, 5.4); p.lineTo(2.2, 3.8); p.lineTo(4.4, 5.2); p.lineTo(6.6, 3.5); p.quadraticCurveTo(6.2, -top * 0.4, 4.6, -top); p.quadraticCurveTo(0.2, -top - 1.4, -4.2, -top); p.closePath(); };
    if (o.belly) fill(g, ell(1.8, -top * 0.35, top * 0.55, top * 0.5), o.belly, -1, 3);
    fill(g, o.belly ? (p) => { p.moveTo(-4.2, -top); p.quadraticCurveTo(-6.4, -top * 0.4, -6, 3.5); p.lineTo(-4, 5); p.lineTo(-2, 3.8); p.lineTo(0, 5.4); p.lineTo(2.2, 3.8); p.lineTo(4.4, 5.2); p.lineTo(6.6, 3.5); p.lineTo(5.4, 1); p.quadraticCurveTo(-1, 1.4, -2, -top * 0.5); p.quadraticCurveTo(-0.5, -top + 1, 1, -top); p.closePath(); } : t, B, -1.6, 2.5);
    stroke(g, rgba(dk(B, 0.5), 0.55), 0.22, (p) => { p.moveTo(-3, -top * 0.6); p.lineTo(-3.5, 2); });
    ink(g, (p) => p.rect(-5.4, -0.4, 11.4, 1.5), o.belt || '#5a3a22', 0.24);
  });
}
const H = {}; // heads

H.goblin = (c, o) => (mode) => part(-14, 13, -19, 3, (g) => {
  const B = c.body, far = dk(B, 0.25);
  fill(g, poly([[-3, -10], [-13, -15.5], [-4.5, -6.5]]), far, -6, 2);
  const s = smooth([[-5, -1], [-6, -9], [-1, -14], [5, -13], [8, -8], [8.5, -2.5], [4, 1.5], [-2, 1.5]]); fill(g, s, B, -1, 3);
  if (o.hat) { const hb = (p) => { p.moveTo(-6, -8); p.quadraticCurveTo(-3, -15.5, 4, -13.5); p.quadraticCurveTo(7.5, -11.5, 8, -9); p.quadraticCurveTo(1, -10.5, -6, -8); p.closePath(); }; fill(g, hb, o.hat, -2, 2); fill(g, smooth([[-6, -9], [-10, -6.5], [-11, -9.5], [-8, -10.5]]), o.hat, -9, 1); for (const [x, y] of [[0, -12], [4, -11.5]]) ink(g, circ(x, y, 0.5), '#ffffff', 0.08); }
  fill(g, poly([[-4.5, -8.5], [-15, -11.5], [-5, -3.5]]), B, -8, 2); ink(g, poly([[-6, -7.5], [-12, -10.2], [-6, -5]]), dk(B, 0.2), 0.1);
  fill(g, smooth([[5.5, -8.5], [10.5, -7], [12.5, -3.5], [9, -3.5], [6.5, -4.5]]), lt(B, 0.05), 7, 2);
  meye(g, 3.2, -8.3, 1.55, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1.4 : 0);
  if (mode === 'n') { ink(g, (p) => { p.moveTo(1, -2.5); p.quadraticCurveTo(5, -0.2, 8.5, -2.4); p.quadraticCurveTo(5, -3.2, 1, -2.5); p.closePath(); }, '#4a1420', 0.24); fangs(g, 2.2, 7.6, -2.75, 1.1, 3, 1); } else mouth(g, 5, -2.2, 3.5, mode);
  if (o.crown) crown(g, 1, -13.5, 4.2);
  if (o.feather) for (const [x, cc] of [[-3, '#d84a4a'], [-1, '#e8c050'], [1, '#4a8ad8']]) fill(g, tube([[x, -12.5], [x - 1.5, -17], [x - 3.5, -19]], 1.6, 0.4), cc, x - 1, 1);
});
BUILD2.goblin = (c) => {
  const nm = c.nm, B = c.body, Cl = c.cloth || '#8a5a3a', king = /王/.test(nm), cap = /隊長/.test(nm);
  const wp = /盜賊/.test(nm) ? 'dagger' : /獵人/.test(nm) ? 'spear' : cap ? 'sword' : /薩滿/.test(nm) ? 'skullstaff' : 'club';
  return biped(c, {
    hip: 9, leg: 9, armLen: 8, neck: [1.2, 10.5], shN: [2.6, 9], shF: [-2.4, 9.2],
    legs: [legP(9, 2.6, B, dk(B, 0.15), { toes: true }), legP(9, 2.6, dk(B, 0.22), dk(B, 0.3), { toes: true })],
    torso: tunicTorso(10.5, Cl, { belly: lt(B, 0.1), belt: '#4a2a1a' }),
    head: H.goblin(c, { hat: c.f.hat || null, crown: king, feather: /薩滿/.test(nm) }),
    armN: armPart(8, 2.3, B, B, { claw: true }), armF: armPart(8, 2.3, dk(B, 0.22), dk(B, 0.22), { claw: true }),
    weapon: weaponPart(wp, c, king || cap ? 1.25 : 1), wpnBase: wp === 'skullstaff' || wp === 'spear' ? 2.6 : 2.0,
  });
};

H.skull = (c, o) => (mode) => part(-7, 9, -15 - (o.helm ? 3 : 0) - (o.crown ? 5 : 0), 2, (g) => {
  const B = c.body, s = smooth([[-5, -1], [-6, -8], [-1, -13], [5, -12], [8, -8], [8, -3], [6, -0.5], [1, 0.5]]); fill(g, s, B, -1, 3);
  meye(g, 4.4, -6.8, 1.6, c.eye || '#5affe0', mode, 'glow'); meye(g, 0.4, -6.6, 1.3, c.eye || '#5affe0', mode, 'glow');
  ink(g, poly([[6.2, -4.2], [7, -2.6], [5.6, -2.6]]), '#2a1a1a', 0.08);
  stroke(g, rgba(INK, 0.6), 0.22, (p) => { p.moveTo(-3, -10); p.lineTo(-1.5, -8.6); p.lineTo(-2.4, -7); });
  if (o.helm) { const hm = (p) => { p.moveTo(-6.5, -6); p.quadraticCurveTo(-6, -15, 1.5, -15.5); p.quadraticCurveTo(8.5, -14.5, 8.8, -8.5); p.lineTo(-6.5, -6); p.closePath(); }; fill(g, hm, o.helm, -2, 3); sheen(g, hm, 3, -12.5, 2.5, 1.2, 0.35); if (o.plume) fill(g, smooth([[-1, -15], [-7, -18], [-10, -14], [-5, -14]]), o.plume, -6, 2); }
  if (o.hood) { const hd = (p) => { p.moveTo(-7, 1); p.quadraticCurveTo(-8.5, -14, 0, -15); p.quadraticCurveTo(8, -14.5, 9.5, -7); p.quadraticCurveTo(5, -11, 0, -9.5); p.quadraticCurveTo(-3, -5, -2, 1); p.closePath(); }; fill(g, hd, o.hood, -3, 3); }
  if (o.crown) crown(g, 1, -12.5, 3.8);
});
const skullJaw = (c) => part(-2, 7.5, -1, 3, (g) => { fill(g, smooth([[-1, 0], [6.5, -0.4], [6.6, 1.6], [3, 2.6], [-1, 1.8]]), c.body, 1, 2); stroke(g, rgba(INK, 0.6), 0.2, (p) => { for (let x = 1.5; x < 6.5; x += 1.2) { p.moveTo(x, -0.3); p.lineTo(x, 0.9); } }); });
BUILD2.skeleton = (c) => {
  const nm = c.nm, B = c.body, robe = !!c.f.robe || /法師/.test(nm), gen = /將軍/.test(nm), arm = c.f.armor || (gen ? '#7a7a8a' : null);
  const wp = /礦工/.test(nm) ? 'pick' : robe ? 'staff' : gen ? 'bigsword' : /骸骨兵/.test(nm) ? 'spear' : 'sword';
  const bones = part(-8, 9, -13, 3, (g) => {
    stroke(g, INK, 2.2, (p) => { p.moveTo(-0.5, 0); p.lineTo(0, -12); }); stroke(g, B, 1.3, (p) => { p.moveTo(-0.5, 0); p.lineTo(0, -12); });
    for (let i = 0; i < 4; i++) { const y = -10.5 + i * 2.2, w = 5 - i * 0.5; const rib = (p) => { p.moveTo(-0.5, y); p.quadraticCurveTo(w + 0.5, y - 0.8, w * 0.8, y + 1.2); }; stroke(g, INK, 1.4, rib); stroke(g, B, 0.7, rib); const rb = (p) => { p.moveTo(-0.5, y); p.quadraticCurveTo(-w * 0.6, y - 0.6, -w * 0.5, y + 1.1); }; stroke(g, INK, 1.3, rb); stroke(g, dk(B, 0.2), 0.6, rb); }
    fill(g, smooth([[-4.5, -0.5], [4.5, -0.5], [3.5, 2.5], [-3.5, 2.5]]), B, -1, 2);
    if (arm) { const pl = smooth([[-4.5, -12.5], [5, -12.5], [5.5, -6], [3, -3], [-4, -3.5]]); fill(g, pl, arm, -1, 3); sheen(g, pl, 2.5, -10, 1.5, 2.2, 0.3); stroke(g, c.trim || GOLD, 0.4, (p) => { p.moveTo(-4, -12); p.lineTo(5, -12); }); }
  });
  return biped(c, {
    hip: robe ? 14 : 15, armLen: 11, neck: [0.6, 13], shN: [2.2, 11.5], shF: [-2, 11.6],
    legs: robe ? null : [legP(15, 1.9, B, arm ? dk(arm, 0.1) : B, { bone: true }), legP(15, 1.9, dk(B, 0.2), arm ? dk(arm, 0.3) : dk(B, 0.2), { bone: true })],
    torso: robe ? robeTorso(14, 12.5, c.robe || '#3a2a5a', c.trim || '#8a6ad8') : bones,
    head: H.skull(c, { helm: gen ? '#5a5a6a' : c.f.armor ? dk(c.f.armor, 0.1) : null, plume: gen ? '#d84a4a' : null, hood: robe ? (c.robe || '#3a2a5a') : null, crown: c.f.crown }),
    jaw: [1, 0.2, skullJaw(c)],
    armN: armPart(11, 1.7, robe ? (c.robe || '#3a2a5a') : B, B, { bend: 0.3, w1: 1.4, pad: arm || null }), armF: armPart(11, 1.7, dk(robe ? (c.robe || '#3a2a5a') : B, 0.2), dk(B, 0.2), { bend: 0.3, w1: 1.4 }),
    weapon: weaponPart(wp, c), shield: gen || c.f.armor ? shieldPart(arm || '#6a6a7a', c.trim || GOLD) : null, wpnBase: wp === 'staff' || wp === 'spear' ? 2.6 : 2.0,
  });
};
function shieldPart(col, trim, s = 1, emblem) {
  return part(-6 * s, 6 * s, -7 * s, 9 * s, (g) => {
    const sh = (p) => { p.moveTo(-5.5 * s, -6.5 * s); p.lineTo(5.5 * s, -6.5 * s); p.quadraticCurveTo(5.8 * s, 3 * s, 0, 8.5 * s); p.quadraticCurveTo(-5.8 * s, 3 * s, -5.5 * s, -6.5 * s); p.closePath(); };
    fill(g, sh, col, -1.5 * s, 3 * s); stroke(g, trim, 0.6, sh); sheen(g, sh, 2 * s, -3.5 * s, 1.8 * s, 2.5 * s, 0.3);
    ink(g, poly([[0, -3.5 * s], [2 * s, 0], [0, 3.5 * s], [-2 * s, 0]]), emblem || trim, 0.2);
  });
}
H.helm = (c, o) => (mode) => part(-8, 10, -18 - (o.crown ? 4 : 0), 3, (g) => {
  const A = c.body, T = c.trim || GOLD;
  if (o.plume) fill(g, smooth([[-2, -12], [-6, -17.5], [-12, -15], [-10, -9], [-6, -10]]), o.plume, -8, 3);
  const hm = smooth([[-6, 1.5], [-7, -7], [-4, -12.5], [3, -13.5], [8, -10], [9, -4], [8.5, 1.5], [1, 2.5]]); fill(g, hm, A, -2, 4); sheen(g, hm, 3.5, -10, 2.4, 1.6, 0.35, -0.3);
  ink(g, (p) => { p.moveTo(1.5, -7.5); p.lineTo(9, -7.2); p.lineTo(9, -5.3); p.lineTo(1.5, -5.8); p.closePath(); }, '#140e1c', 0.15);
  if (mode === 'n') { g.fillStyle = c.eye || '#ff5a3a'; for (const x of [4.5, 7.5]) { g.beginPath(); g.ellipse(x, -6.5, 1.0, 0.55, 0, 0, TAU); g.fill(); } } else if (mode === 'ko') { stroke(g, '#5a5a5a', 0.3, (p) => { p.moveTo(3.5, -6.5); p.lineTo(8.5, -6.4); }); } else { g.fillStyle = c.eye || '#ff5a3a'; g.fillRect(3.5, -6.8, 5, 0.4); }
  stroke(g, T, 0.5, (p) => { p.moveTo(1.5, -13.5); p.quadraticCurveTo(1, -5, 2, 2); });
  stroke(g, rgba(INK, 0.5), 0.22, (p) => { for (let y = -3.6; y < 1; y += 1.4) { p.moveTo(5, y); p.lineTo(8.6, y); } });
  if (o.crown) crown(g, 1, -13, 4);
});
BUILD2.knight = (c) => {
  const A = c.body, T = c.trim || GOLD, Cp = c.cape || dk(A, 0.3), wp = c.f.weapon === 'spear' ? 'spear' : /死亡|暗黑/.test(c.nm) ? 'bigsword' : 'sword';
  const torso = part(-8, 9, -15, 6, (g) => {
    const fauld = (p) => { p.moveTo(-5.2, -2); p.lineTo(-6, 4.5); p.quadraticCurveTo(0.5, 5.5, 6.6, 4.5); p.lineTo(5.6, -2); p.closePath(); };
    fill(g, fauld, dk(A, 0.12), -1.6, 3); stroke(g, rgba(INK, 0.6), 0.25, (p) => { p.moveTo(-5.6, 1.5); p.quadraticCurveTo(0.5, 2.4, 6.2, 1.5); });
    const cu = smooth([[-5, -0.5], [-5.6, -9], [-4, -13.5], [3, -14.2], [6.2, -11], [6.4, -4], [5.4, -0.5]]); fill(g, cu, A, -1.5, 3);
    sheen(g, cu, 3, -10, 2, 3, 0.3, 0.2); stroke(g, T, 0.45, (p) => { p.moveTo(-4, -13.4); p.lineTo(3, -14); p.moveTo(1.4, -13.6); p.lineTo(1.6, -1); });
    ink(g, (p) => p.rect(-5.4, -2.2, 11.4, 1.8), dk(A, 0.4), 0.24); ink(g, (p) => p.rect(0.6, -2.4, 2, 2.2), T, 0.2);
  });
  const cape = part(-9, 6, -1, 25, (g) => { const cp = (p) => { p.moveTo(-3.5, 0); p.quadraticCurveTo(-7, 12, -8.5, 24); p.quadraticCurveTo(-2, 25, 4, 23.5); p.quadraticCurveTo(3.5, 10, 3, 0); p.closePath(); }; fill(g, cp, Cp, -3, 4); clipped(g, cp, () => { g.fillStyle = T; g.fillRect(-10, 22.5, 16, 0.8); }); });
  return biped(c, {
    hip: 16, armLen: 11, neck: [0.8, 13.5], shN: [2.4, 12.2], shF: [-2, 12.4],
    legs: [legP(16, 2.9, dk(A, 0.08), dk(A, 0.25)), legP(16, 2.9, dk(A, 0.28), dk(A, 0.4))],
    torso, cape, head: H.helm(c, { plume: c.plume || '#d84a4a', crown: c.f.crown }),
    armN: armPart(11, 2.5, A, dk(A, 0.15), { pad: lt(A, 0.1) }), armF: armPart(11, 2.5, dk(A, 0.22), dk(A, 0.3), { pad: dk(A, 0.15) }),
    weapon: weaponPart(wp, c, wp === 'spear' ? 1.1 : 1), wpnBase: wp === 'spear' ? 2.3 : 2.0, shield: wp === 'spear' ? null : shieldPart(dk(A, 0.05), T, 1.05, c.plume),
  });
};
H.hood = (c, o) => (mode) => part(-9, 10, -17 - (o.crown ? 4 : 0), 3, (g) => {
  const R = o.col, hd = smooth([[-7, 2], [-8, -9], [-3, -16], [4, -15], [8.5, -9], [9.5, -2], [7, 2]]);
  fill(g, hd, R, -2, 3);
  const face = smooth([[0.5, -0.5], [0, -8], [4, -11], [8.5, -8], [8.8, -1.5], [5, 0.8]]); ink(g, face, '#140e1c', 0.2);
  if (o.mask) { fill(g, smooth([[1.5, -3], [2, -9], [6, -10], [8.5, -6.5], [8, -2.5], [4.5, -1.5]]), o.mask, 3, 2); meye(g, 5.6, -6.3, 1.0, '#140e1c', mode, 'cute'); }
  else { meye(g, 4.2, -5.8, 1.2, c.eye || '#ffe04a', mode, 'glow'); meye(g, 7.3, -5.8, 1.0, c.eye || '#ffe04a', mode, 'glow'); }
  stroke(g, o.trim || GOLD, 0.45, (p) => { p.moveTo(0.3, -0.5); p.quadraticCurveTo(0, -9, 4, -11.5); p.quadraticCurveTo(8.2, -10.5, 9, -6); });
  if (o.crown) crown(g, 1.5, -15, 4);
});
H.count = (c) => (mode) => part(-7, 10, -16, 4, (g) => {
  const skin = '#e8e0e8', hair = '#1a1220';
  const s = smooth([[-5, 0], [-6, -8], [-1, -13], [5, -12], [8, -7.5], [8, -2], [4, 1.5], [-2, 1.5]]); fill(g, s, skin, -1, 3);
  fill(g, smooth([[-6.5, -2], [-7.5, -10], [-2, -14.5], [6, -13], [8.5, -9], [3, -10.5], [1, -8], [-3, -5]]), hair, -3, 2);
  meye(g, 4.6, -6.5, 1.2, '#d83a3a', mode, 'man');
  if (mode === 'n') { stroke(g, '#7a2a3a', 0.3, (p) => { p.moveTo(3.5, -2.4); p.lineTo(6.8, -2.6); }); ink(g, poly([[4.2, -2.4], [4.6, -1], [5.0, -2.4]]), '#ffffff', 0.1); } else mouth(g, 5, -2.2, 3, mode);
});
BUILD2.mage = (c) => {
  const nm = c.nm, B = c.body, T = c.trim || GOLD, count = /伯爵/.test(nm), assassin = /刺客/.test(nm);
  const cape = count ? part(-9, 7, -3, 26, (g) => { const cp = (p) => { p.moveTo(-3, 0); p.quadraticCurveTo(-8, 12, -9, 25); p.quadraticCurveTo(-2, 26, 6, 24.5); p.quadraticCurveTo(3, 10, 3, 0); p.closePath(); }; fill(g, cp, '#1a1220', -3, 4); clipped(g, cp, () => { g.fillStyle = '#a82a3a'; g.fillRect(-2, 0, 6, 26); }); fill(g, poly([[-4, 0], [-6.5, -3], [-3, -1.8], [-2, 1]]), '#a82a3a', -4, 1); }) : null;
  return biped(c, {
    hip: 14, armLen: 10, neck: [0.8, 12.5], shN: [2.2, 11.3], shF: [-2, 11.5], cape,
    torso: robeTorso(14, 12.5, count ? '#2a1a2a' : B, count ? '#a82a3a' : T, { belt: count ? null : dk(B, 0.35) }),
    head: count ? H.count(c) : H.hood(c, { col: assassin ? '#2a2a3a' : B, trim: T, mask: assassin ? '#e8e4d8' : null, crown: c.f.crown }),
    armN: armPart(10, 2.4, count ? '#2a1a2a' : B, '#e8d8c8', { cuff: T }), armF: armPart(10, 2.4, dk(count ? '#2a1a2a' : B, 0.22), '#d8c8b8', { cuff: dk(T, 0.2) }),
    weapon: weaponPart(assassin ? 'dagger' : 'staff', c), wpnBase: assassin ? 2.0 : 2.7, wpnK: assassin ? 1 : 0.8, baseF: 0.4,
  });
};
H.ogre = (c, o) => (mode) => part(-9, 13, -17 - (o.crown ? 4 : 0), 4, (g) => {
  const B = c.body;
  if (o.bull) { horn(g, -2, -9, 8, 2.8, c.horn || '#efe6cf', 0.9); }
  const s = o.bull ? smooth([[-5, 1], [-6, -8], [-1, -12], [5, -11], [8, -7], [12, -5], [12.5, 0], [6, 2.5], [0, 2.5]]) : smooth([[-5, 1], [-6, -7], [-2, -11], [5, -10.5], [8.5, -6], [9, -1], [5, 2.5], [-1, 3]]);
  fill(g, s, B, -1, 3);
  if (o.bull) { ink(g, ell(10.5, -3, 2.4, 2.0), lt(B, 0.2), 0.2); stroke(g, '#d8b040', 0.5, (p) => p.arc(11.5, -1.2, 1.3, -0.5, 2.6)); for (const x of [10, 11.6]) ink(g, circ(x, -3.4, 0.4), INK, 0.05); horn(g, 1, -10, 9, 3, c.horn || '#efe6cf', 0.9); }
  else if (o.horn) { horn(g, 0, -9.5, 6, 2.6, c.horn || '#efe6cf', 0.4); horn(g, 4, -9.5, 6.5, 2.6, c.horn || '#efe6cf', 0.4); }
  if (o.one) meye(g, 4, -6, 2.6, c.eye || '#ffd23a', mode, 'man', mode === 'n' ? 1 : 0);
  else { meye(g, 3, -6, 1.4, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1.3 : 0); meye(g, 6.8, -6, 1.2, c.eye || '#ffd23a', mode, 'beast', mode === 'n' ? 1.2 : 0); }
  if (!o.bull) { fill(g, smooth([[6, -5], [9.5, -3.5], [8.5, -1.5], [6, -2]]), lt(B, 0.05), 6.5, 1); stroke(g, INK, 0.4, (p) => { p.moveTo(2, 0); p.quadraticCurveTo(5, 1, 8, -0.4); }); for (const x of [3, 7]) ink(g, poly([[x - 0.8, 0.4], [x, -3], [x + 0.8, 0.4]]), '#f4eedc', 0.2); }
  if (o.crown) crown(g, 1.5, -10.6, 4.5);
});
BUILD2.ogre = (c) => {
  const nm = c.nm, B = c.body, Cl = c.cloth || '#6a4a2a', bull = /牛頭/.test(nm), one = !!c.f.oneEye || /獨眼/.test(nm), king = /王/.test(nm);
  const torso = part(-12, 13, -19, 8, (g) => {
    const s = smooth([[-7, 2], [-9, -8], [-7, -16], [2, -18.5], [9, -15], [11, -6], [8, 3], [0, 5]]); fill(g, s, B, -2, 5);
    clipped(g, s, () => { g.fillStyle = lt(B, 0.15); g.beginPath(); g.ellipse(4, -3, 7, 7, 0, 0, TAU); g.fill(); }); stroke(g, rgba(dk(B, 0.45), 0.6), 0.3, (p) => { p.moveTo(3, -12); p.quadraticCurveTo(5.5, -11, 7.5, -12.5); p.moveTo(4.5, -1); p.lineTo(5, 0.5); });
    const lc = (p) => { p.moveTo(-8, 1); p.lineTo(8.8, 1); p.lineTo(7.5, 7); p.lineTo(4, 5.5); p.lineTo(1, 8); p.lineTo(-2.5, 5.6); p.lineTo(-6, 7.4); p.closePath(); }; fill(g, lc, Cl, -2, 3);
    ink(g, (p) => p.rect(-8.2, -0.4, 17.2, 2), dk(Cl, 0.3), 0.24);
  });
  return biped(c, {
    hip: 16, armLen: 15, neck: [3, 16], headBase: -0.1, shN: [5, 14], shF: [-3.5, 14.5], k: 0.5, bob: 0.25,
    legs: [legP(16, 4.6, B, dk(B, 0.15), { toes: true }), legP(16, 4.6, dk(B, 0.22), dk(B, 0.35), { toes: true })], hipX: [-3, 3],
    torso, head: H.ogre(c, { bull, one, horn: !!c.f.horn && !bull, crown: king }),
    armN: armPart(15, 4.6, B, B, { bend: 1.5 }), armF: armPart(15, 4.6, dk(B, 0.22), dk(B, 0.22), { bend: 1.5 }),
    weapon: weaponPart(bull ? 'axe' : king ? 'hammer' : 'club', c, 1.45),
  });
};
BUILD2.imp = (c) => {
  const nm = c.nm, B = c.body, Wc = c.wing || dk(B, 0.25), Hc = c.horn || '#3a2a2a', big = /大惡魔|夢魔/.test(nm), sage = /軍師/.test(nm);
  const head = (mode) => part(-9, 11, -20, 3, (g) => {
    horn(g, -1.5, -9, big ? 9 : 6, 2.2, dk(Hc, 0.15), 0.5);
    fill(g, poly([[-4, -6], [-10, -8.5], [-4.5, -3]]), dk(B, 0.2), -6, 1);
    const s = smooth([[-5, 0], [-6, -7], [-1, -11.5], [5, -10.5], [8, -6], [8, -1.5], [3.5, 1.5], [-2, 1.5]]); fill(g, s, B, -1, 3);
    horn(g, 3, -10, big ? 10 : 7, 2.4, Hc, 0.5);
    meye(g, 3.4, -6, 1.4, c.eye || '#ffe04a', mode, 'beast', mode === 'n' ? 1.4 : 0); meye(g, 6.8, -6, 1.1, c.eye || '#ffe04a', mode, 'beast', mode === 'n' ? 1.2 : 0);
    if (mode === 'n') { ink(g, (p) => { p.moveTo(2, -2.2); p.quadraticCurveTo(5.5, 0.4, 8.2, -2.6); p.quadraticCurveTo(5, -1.8, 2, -2.2); p.closePath(); }, '#4a1420', 0.2); fangs(g, 4, 7, -2.3, 0.8, 2, 1); } else mouth(g, 5, -2, 3, mode);
    if (c.f.crown) crown(g, 1, -10.5, 3.5);
  });
  const tail = part(-13, 3, -9, 4, (g) => { const pts = [[0, 0], [-5, 2], [-9, -1], [-11, -6]]; stroke(g, INK, 1.6, (p) => { p.moveTo(0, 0); p.quadraticCurveTo(-7, 3, -10.5, -5.5); }); stroke(g, B, 0.8, (p) => { p.moveTo(0, 0); p.quadraticCurveTo(-7, 3, -10.5, -5.5); }); ink(g, poly([[-10.5, -8.5], [-12.6, -4.6], [-8.6, -5.2]]), B, 0.22); });
  return biped(c, {
    hip: 8, armLen: 7, neck: [0.8, 9], shN: [2.2, 8], shF: [-2, 8.2], wings: big ? 15 : 11, wingCol: Wc, wingAt: [-2, 8], wingRate: 6, tail, tailAt: [-3, 1],
    legs: [legP(8, 2.2, B, dk(B, 0.2), { toes: true }), legP(8, 2.2, dk(B, 0.22), dk(B, 0.35), { toes: true })],
    torso: part(-6, 7, -10, 3, (g) => { const s = smooth([[-4, 1.5], [-4.6, -6], [-2, -9.5], [3, -9.6], [5, -6], [4.6, 1.5]]); fill(g, s, B, -1, 2); stroke(g, rgba(dk(B, 0.45), 0.6), 0.25, (p) => { p.moveTo(0.5, -7); p.lineTo(0.8, -3); }); ink(g, (p) => p.rect(-4.6, -0.6, 9.4, 2.2), '#3a2a2a', 0.22); }),
    head, armN: armPart(7, 2, B, B, { claw: true }), armF: armPart(7, 2, dk(B, 0.22), dk(B, 0.22), { claw: true }),
    weapon: weaponPart(sage ? 'staff' : 'trident', { ...c, orb: c.eye || '#ff5a3a' }), wpnBase: 2.5,
  });
};
BUILD2.mummy = (c) => {
  const nm = c.nm, B = c.body, ph = !!c.f.crown || /法老|王族/.test(nm), staff = /術士/.test(nm);
  const wrap = (len, w, col) => armPart(len, w, col, col, { bend: 0.4 });
  const head = (mode) => part(-8, 10, -18, 3, (g) => {
    if (ph) { const ne = (p) => { p.moveTo(-7, 4); p.lineTo(-6.5, -9); p.quadraticCurveTo(0, -15, 6.5, -11); p.lineTo(8.5, -6); p.lineTo(4, -5); p.lineTo(-3, 4); p.closePath(); }; fill(g, ne, '#2a4aa8', -3, 3); clipped(g, ne, () => { g.fillStyle = GOLD; for (let i = 0; i < 6; i++) g.fillRect(-9, -13 + i * 3, 20, 1.2); }); }
    const s = smooth([[-5, 1], [-6, -7], [-2, -11.5], [5, -11], [8, -6.5], [8, -1], [3.5, 1.5]]); fill(g, s, B, -1, 3);
    clipped(g, s, () => { g.strokeStyle = rgba(dk(B, 0.4), 0.7); g.lineWidth = 0.35; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-7, -11 + i * 2); g.lineTo(9, -12.5 + i * 2 + (i % 2) * 1.2); g.stroke(); } });
    ink(g, (p) => { p.moveTo(2.5, -7.4); p.lineTo(8, -7.8); p.lineTo(8, -5.2); p.lineTo(2.5, -5.6); p.closePath(); }, '#2a1a1a', 0.12);
    meye(g, 5.2, -6.5, 1.1, c.eye || '#ffd23a', mode, 'glow');
    if (ph) { fill(g, poly([[2, -11.5], [3, -14.5], [4.5, -11.5]]), GOLD, 3, 1); }
    fill(g, tube([[-5, -3], [-9, 1], [-10, 5]], 1.4, 0.8), dk(B, 0.1), -8, 1);
  });
  return biped(c, {
    hip: 15, armLen: 11, neck: [0.8, 13], shN: [2.2, 11.6], shF: [-2, 11.8], baseN: 1.35, baseF: 1.2, kN: 0.6, kF: 0.6,
    legs: [legP(15, 2.6, B, dk(B, 0.12)), legP(15, 2.6, dk(B, 0.22), dk(B, 0.3))],
    torso: part(-7, 8, -14, 4, (g) => { const s = smooth([[-4.8, 2], [-5.4, -8], [-3.6, -13.4], [3, -13.6], [5.6, -9], [5.4, 2]]); fill(g, s, B, -1.5, 3); clipped(g, s, () => { g.strokeStyle = rgba(dk(B, 0.4), 0.7); g.lineWidth = 0.35; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-7, -13 + i * 1.8); g.lineTo(8, -14.2 + i * 1.8 + (i % 2) * 1.4); g.stroke(); } }); if (ph) ink(g, (p) => { p.moveTo(-4, -13); p.quadraticCurveTo(0.5, -7.5, 5.4, -13); p.lineTo(5.4, -11); p.quadraticCurveTo(0.5, -5.5, -4.4, -11); p.closePath(); }, GOLD, 0.24); }),
    head, armN: wrap(11, 2.3, B), armF: wrap(11, 2.3, dk(B, 0.22)),
    weapon: staff ? weaponPart('skullstaff', c) : null, wpnBase: 1.4,
  });
};
BUILD2.golem = (c) => {
  const nm = c.nm, B = c.body, metal = /鐵|銀|金|聖騎/.test(nm), crys = /晶/.test(nm), Co = c.core || null, Mo = c.moss && !metal && !crys ? c.moss : null;
  const rock = (pts, col, o = {}) => (g) => { const s = poly(pts); fill(g, s, col, o.cx ?? 0, 3); if (metal) { for (const [x, y] of o.rivets || []) ink(g, circ(x, y, 0.55), lt(col, 0.3), 0.12); sheen(g, s, o.sx || 0, o.sy || 0, 2.5, 1.2, 0.3); } else stroke(g, rgba(dk(col, 0.5), 0.6), 0.28, (p) => { for (const [x0, y0, x1, y1] of o.cracks || []) { p.moveTo(x0, y0); p.lineTo((x0 + x1) / 2 + 0.6, (y0 + y1) / 2); p.lineTo(x1, y1); } }); };
  const torso = part(-13, 13, -20, 3, (g) => {
    rock([[-9, 1], [-11.5, -9], [-9, -18], [3, -19.5], [11, -15.5], [12, -5], [8, 1.5]], B, { cx: -2, cracks: [[-6, -14, -3, -8], [5, -4, 8, -1]], rivets: [[-8, -16], [9, -14], [-9, -2], [9, -2]], sx: 3, sy: -15 })(g);
    if (Co) { ink(g, poly([[2, -12], [5, -9.5], [2, -6.5], [-1, -9.5]]), Co, 0.3); g.fillStyle = rgba(lt(Co, 0.5), 0.7); g.beginPath(); g.ellipse(1.4, -10.3, 0.8, 0.6, 0, 0, TAU); g.fill(); }
    if (Mo) clipped(g, poly([[-9, 1], [-11.5, -9], [-9, -18], [3, -19.5], [11, -15.5], [12, -5], [8, 1.5]]), () => { g.fillStyle = Mo; for (const [x, y, r] of [[-7, -18, 3], [-1, -19.5, 2.5], [8, -16.5, 2.2]]) { g.beginPath(); g.ellipse(x, y, r * 1.2, r * 0.8, 0, 0, TAU); g.fill(); } });
    if (crys) for (const [x, y, h, a] of [[-6, -18, 7, -0.4], [-1, -19, 9, -0.1], [5, -17.5, 6, 0.3]]) ink(g, poly([[x - 1.6, y + 1], [x + Math.sin(a) * h, y - h], [x + 1.6, y + 1]]), lt(B, 0.25), 0.25);
  });
  const head = (mode) => part(-6, 8, -9, 2, (g) => { rock([[-4.5, 1], [-5, -5], [-2, -8], [5, -7.5], [7, -3], [6, 1]], dk(B, 0.05), { rivets: [[-3, -6]], sx: 2, sy: -6 })(g); meye(g, 2.4, -3.8, 1.0, c.eye || '#ffd23a', mode, 'glow'); meye(g, 5, -3.8, 0.9, c.eye || '#ffd23a', mode, 'glow'); if (c.f.crown) crown(g, 1, -7.6, 3.4); });
  const arm = (col) => part(-6, 7, -3, 21, (g) => { rock([[-4.5, -2.5], [4.5, -2.5], [4, 9], [-3.5, 9.5]], col, { cracks: [[-2, 1, 1, 6]], rivets: [[-2.5, 0], [2.5, 0]] })(g); rock([[-3, 9], [3.5, 9], [3, 13], [-3, 13]], dk(col, 0.1))(g); rock([[-5.5, 13], [6, 12.5], [6.5, 20], [-5, 20.5]], col, { cracks: [[-2, 15, 2, 18]], rivets: [[0, 16.5]] })(g); });
  return biped(c, {
    hip: 13, armLen: 16, neck: [1.5, 18], shN: [7, 15], shF: [-6, 15.5], k: 0.45, bob: 0.15, kN: 0.9, kF: 0.6, baseN: 0.15, baseF: 0.1,
    legs: [part(-5, 6, -1, 13, (g) => rock([[-4, -1], [4, -1], [4.5, 9], [6, 9.5], [6, 13], [-4.5, 13]], B, { cracks: [[-1, 2, 1, 7]], rivets: [[0, 1]] })(g)), part(-5, 6, -1, 13, (g) => rock([[-4, -1], [4, -1], [4.5, 9], [6, 9.5], [6, 13], [-4.5, 13]], dk(B, 0.22))(g))], hipX: [-4, 4],
    torso, head, armN: arm(B), armF: arm(dk(B, 0.22)),
  });
};
BUILD2.mech = (c) => {
  const nm = c.nm, B = c.body, E2 = c.eye || '#ff4a3a', gold = /機神/.test(nm), T = gold ? GOLD : lt(B, 0.25);
  const plate = (s, col) => (g) => { fill(g, s, col, -1, 3); sheen(g, s, 2, -6, 2.5, 1, 0.3); };
  const torso = part(-10, 11, -18, 3, (g) => {
    const s = smooth([[-7, 1], [-8.5, -6], [-8, -16], [6, -17], [9.5, -12], [9, -2], [6, 1.5]]); plate(s, B)(g);
    ink(g, (p) => p.roundRect(-3, -13, 9, 7, 1), dk(B, 0.25), 0.25); ink(g, circ(1.5, -9.5, 2.2), E2, 0.25); g.fillStyle = rgba(lt(E2, 0.5), 0.7); g.beginPath(); g.arc(1, -10.1, 0.7, 0, TAU); g.fill();
    for (const [x, y] of [[-6, -15], [7.5, -15], [-6.5, -1], [7.5, -1]]) ink(g, circ(x, y, 0.6), T, 0.12);
    stroke(g, rgba(INK, 0.5), 0.3, (p) => { p.moveTo(-7.5, -4); p.lineTo(8.6, -4); });
  });
  const head = (mode) => part(-6, 9, -14, 2, (g) => {
    stroke(g, INK, 0.9, (p) => { p.moveTo(-2, -7); p.lineTo(-4, -12.5); }); ink(g, circ(-4, -12.8, 1.1), E2, 0.2);
    const h = smooth([[-4.5, 1], [-5, -5], [-1, -8.5], [5, -8], [7.5, -4], [7, 1]]); plate(h, lt(B, 0.05))(g);
    ink(g, (p) => p.roundRect(1, -5.5, 6.6, 2.6, 1.2), '#140e1c', 0.2);
    if (mode === 'n') { g.fillStyle = E2; g.beginPath(); g.ellipse(5, -4.2, 1.6, 0.9, 0, 0, TAU); g.fill(); g.fillStyle = rgba(lt(E2, 0.5), 0.8); g.beginPath(); g.ellipse(5.3, -4.4, 0.6, 0.35, 0, 0, TAU); g.fill(); }
    else meye(g, 4.5, -4.2, 0.9, E2, mode);
    if (c.f.crown) crown(g, 1.5, -8, 3.5);
  });
  const leg = (col) => part(-4, 6, -1, 15, (g) => { plate(smooth([[-3, -1], [3, -1], [3.2, 7], [-2.6, 7]]), col)(g); ink(g, circ(0.2, 7.5, 1.8), dk(col, 0.3), 0.24); plate(smooth([[-2.6, 8], [2.8, 8], [3, 12.5], [5.5, 13], [5.5, 15], [-3.5, 15]]), col)(g); });
  const arm = (col, blade) => part(-4, 4, -3, 15, (g) => { ink(g, circ(0, 0, 2.8), dk(col, 0.25), 0.25); plate(smooth([[-2.2, 1.5], [2.4, 1.5], [2.2, 8], [-2, 8]]), col)(g); ink(g, circ(0.1, 8.5, 1.5), dk(col, 0.3), 0.2); plate(smooth([[-2.4, 9], [2.6, 9], [2.8, 14], [-2.4, 14]]), col)(g); });
  return biped(c, {
    hip: 15, armLen: 14, neck: [0.8, 17], shN: [3.5, 14.5], shF: [-3, 15], k: 0.5,
    legs: [leg(B), leg(dk(B, 0.22))], hipX: [-2.5, 2.5], torso, head,
    armN: arm(B), armF: arm(dk(B, 0.22)), weapon: weaponPart('blade', c, 1), wpnBase: 1.9,
  });
};
BUILD2.gargoyle = (c) => {
  const B = c.body, Wc = dk(B, 0.12);
  const head = (mode) => part(-8, 12, -17, 3, (g) => {
    horn(g, -1, -8, 7, 2.4, dk(B, 0.3), 0.8);
    const s = smooth([[-5, 1], [-5.5, -7], [-1, -10.5], [5, -9.5], [8, -6], [11, -4], [10.5, -1], [4, 2]]); fill(g, s, B, -1, 3);
    stroke(g, rgba(dk(B, 0.45), 0.6), 0.28, (p) => { p.moveTo(-3, -8); p.lineTo(-1.5, -5.5); p.lineTo(-2.5, -3); });
    meye(g, 4, -5.8, 1.3, c.eye || '#ff5a3a', mode, 'glow'); horn(g, 2, -9.5, 8, 2.5, dk(B, 0.2), 0.8);
    if (mode === 'n') { ink(g, (p) => { p.moveTo(4, -1); p.lineTo(10.5, -2); p.lineTo(8, 0.8); p.closePath(); }, '#2a1a1a', 0.2); fangs(g, 6, 10, -1.6, 0.9, 2, 1); } else mouth(g, 7, -1, 3, mode);
    if (c.f.crown) crown(g, 1.5, -10, 3.6);
  });
  return biped(c, {
    hip: 10, armLen: 11, neck: [3, 12], headBase: -0.15, head, shN: [4, 11], shF: [-1, 11.5], wings: 18, wingCol: Wc, wingAt: [-2, 11], wingRate: 2.4,
    tail: part(-12, 2, -3, 8, (g) => { fill(g, tube([[0, 0], [-5, 4], [-10, 5]], 3, 1), B, -5, 2); ink(g, poly([[-10, 3.5], [-12.5, 5.5], [-9.5, 6.5]]), dk(B, 0.2), 0.2); }), tailAt: [-5, 1],
    legs: [legP(10, 3.4, B, dk(B, 0.1), { toes: true }), legP(10, 3.4, dk(B, 0.22), dk(B, 0.3), { toes: true })], hipX: [-2.5, 2],
    torso: part(-9, 10, -15, 3, (g) => { const s = smooth([[-6, 2], [-7.5, -7], [-4, -13.5], [5, -14.5], [8.5, -9], [7, 2]]); fill(g, s, B, -1.5, 3); stroke(g, rgba(dk(B, 0.45), 0.6), 0.28, (p) => { p.moveTo(2, -11); p.quadraticCurveTo(4.5, -9, 6, -11); p.moveTo(2, -5); p.lineTo(5, -5.5); }); }),
    armN: armPart(11, 2.8, B, B, { claw: true, bend: 1.2 }), armF: armPart(11, 2.8, dk(B, 0.22), dk(B, 0.22), { claw: true, bend: 1.2 }), baseN: 0.6, baseF: 0.5,
  });
};
BUILD2.lord = (c) => {
  const B = c.body, T = c.trim || '#c8a0ff', Hl = c.halo || '#8ae0ff';
  const k = biped(c, {
    hip: 18, float: 4, armLen: 13, neck: [0.6, 17], shN: [2.6, 15.5], shF: [-2.4, 15.8],
    torso: robeTorso(18, 16.5, B, T),
    head: (mode) => part(-9, 10, -18, 3, (g) => {
      const hd = smooth([[-7, 2], [-8, -9], [-3, -16], [4, -15], [8.5, -9], [9.5, -2], [7, 2]]); fill(g, hd, B, -2, 3);
      const m = smooth([[1, -0.5], [0.5, -9], [4.5, -12], [8.8, -8.5], [8.8, -1.5], [5, 0.8]]); fill(g, m, '#ece6f4', 3, 3);
      stroke(g, T, 0.4, (p) => { p.moveTo(4.8, -11.5); p.lineTo(5, 0.5); });
      meye(g, 6.2, -6, 1.4, c.eye || '#ff3a6a', mode, 'glow');
    }),
    armN: armPart(13, 3.2, B, '#ece6f4', { cuff: T }), armF: armPart(13, 3.2, dk(B, 0.2), '#d8d0e4', { cuff: dk(T, 0.2) }), baseF: 0.5,
  });
  k.b('halo', 'head', -0.5, 9, -1.5, part(-10, 10, -10, 10, (g) => { stroke(g, INK, 1.6, (p) => p.ellipse(0, 0, 8.5, 8.5, 0, 0, TAU)); stroke(g, Hl, 0.9, (p) => p.ellipse(0, 0, 8.5, 8.5, 0, 0, TAU)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ink(g, poly([[Math.cos(a) * 8.5 - 0.6, Math.sin(a) * 8.5], [Math.cos(a) * 11, Math.sin(a) * 11], [Math.cos(a) * 8.5 + 0.6, Math.sin(a) * 8.5]]), Hl, 0.15); } }), 'spin', { rate: 0.4 });
  return k;
};

// ---------------------------------------------------------------- spirits
BUILD2.ghost = (c) => {
  const B = c.body, banshee = /女妖/.test(c.nm);
  const k = new Kit(); k.hover = 7;
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 1.2, rate: 1.8, k: 0.6, crouch: 0, lift: 1.5 });
  k.b('armF', 'body', -4, 6, -1, part(-3, 3, -2, 8, (g) => fill(g, tube([[0, 0], [1, 3.5], [0.5, 6]], 3.2, 1.4), dk(B, 0.18), -0.5, 1.5)), 'arm2', { base: 0.9 });
  k.b('sheet', 'body', 0, 0, 0, (mode) => part(-16, 12, -24, 5, (g) => {
    if (banshee) fill(g, smooth([[-5, -18], [-12, -12], [-14, -2], [-9, 1], [-6, -8]]), '#c8c8d8', -10, 3);
    const s = (p) => { p.moveTo(-8, -1); p.quadraticCurveTo(-10, -22, 1, -23); p.quadraticCurveTo(10, -22, 9, -8); p.quadraticCurveTo(8.5, 0, 5, 3); p.quadraticCurveTo(3, 0.5, 1, 2.5); p.quadraticCurveTo(-2, 0.5, -4, 2); p.quadraticCurveTo(-8, 1, -11, 4); p.quadraticCurveTo(-15, 2, -14, -2); p.quadraticCurveTo(-10, 0, -8, -1); p.closePath(); };
    ink(g, s, B); clipped(g, s, () => { const gr = g.createLinearGradient(0, -23, 0, 4); gr.addColorStop(0, rgba(lt(B, 0.4), 0.5)); gr.addColorStop(1, rgba(dk(B, 0.25), 0.7)); g.fillStyle = gr; g.fillRect(-16, -24, 30, 30); });
    cel(g, s, -4, dk(B, 0.35), 4);
    meye(g, 1.5, -13, 1.9, '#2a1a3a', mode, 'cute'); meye(g, 6.3, -13, 1.6, '#2a1a3a', mode, 'cute');
    if (mode === 'n') ink(g, ell(4.5, -8, 1.7, 2.2), '#2a1a3a', 0.15); else mouth(g, 4.5, -8, 3, mode);
    if (c.f.crown) crown(g, 1, -21.5, 4.2);
  }), 'wave', { amp: 0.05, rate: 1.4, k: 0.4 });
  k.b('armN', 'body', 6, 5, 1, part(-3, 3, -2, 8, (g) => fill(g, tube([[0, 0], [1, 3.5], [0.5, 6]], 3.4, 1.5), B, -0.5, 1.5)), 'arm', { base: 1.1, k: 0.5 });
  return k;
};
const ELS = { fire: ['#ff6a2a', '#ffd23a'], water: ['#3a8ae0', '#8ad8ff'], wind: ['#5ad89a', '#c8ffe0'], earth: ['#a8804a', '#d8c08a'], thunder: ['#e8c83a', '#fff4a0'], ice: ['#8ad0ff', '#e8f8ff'], light: ['#f4e8b0', '#ffffff'], dark: ['#5a3a8a', '#b08ae8'] };
BUILD2.elemental = (c) => {
  const el = c.el || 'fire', B = c.body || ELS[el]?.[0] || '#ff6a2a', L = lt(B, 0.45), big = /魔$/.test(c.nm);
  const k = new Kit(); k.hover = 6;
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 1.1, rate: 2, k: 0.6, crouch: 0, lift: 1.5 });
  const flame = (w, h) => smooth([[-w, 0], [-w * 1.1, -h * 0.4], [-w * 0.5, -h * 0.6], [-w * 0.6, -h * 0.95], [0, -h * 0.75], [w * 0.4, -h], [w * 0.6, -h * 0.55], [w * 1.05, -h * 0.35], [w, 0], [0, h * 0.12]]);
  const shape = el === 'fire' ? smooth([[-9, 0], [-11, -9], [-7, -13], [-9, -22], [-3, -17], [-1, -28], [3, -18], [8, -24], [7, -13], [11, -8], [9, 0], [0, 2]]) : el === 'water' ? smooth([[-9, 0], [-10, -12], [-3, -22], [1, -27], [4, -22], [10, -12], [9, 0], [0, 2]]) : el === 'earth' ? poly([[-9, 1], [-11, -10], [-7, -20], [2, -23], [9, -17], [11, -6], [8, 2]]) : el === 'thunder' ? poly([[-8, 0], [-10, -9], [-6, -12], [-9, -19], [-2, -18], [0, -26], [4, -18], [10, -20], [7, -11], [10, -6], [8, 1]]) : el === 'ice' ? poly([[-8, 0], [-10, -11], [-6, -16], [-7, -24], [-1, -19], [2, -27], [5, -19], [10, -22], [8, -12], [10, -4], [7, 1]]) : smooth([[-9, 0], [-11, -12], [-6, -21], [2, -24], [9, -19], [11, -9], [8, 1]]);
  k.b('tailw', 'body', 0, 0, -0.5, part(-9, 9, -1, 12, (g) => fill(g, smooth([[-7, 0], [-4, 6], [-2, 11], [1, 6], [6, 0]]), dk(B, 0.12), -2, 3)), 'flick', { amp: 0.08, rate: 6 });
  k.b('armF', 'body', -7, 10, -1.2, part(-3, 3, -2, 12, (g) => fill(g, tube([[0, 0], [1, 5], [0.5, 10]], 3.6, 2.6), dk(B, 0.2), -0.5, 1.5)), 'arm2', { base: 0.5 });
  k.b('core', 'body', 0, 0, 0, (mode) => part(-13, 13, -29, 3, (g) => {
    ink(g, shape, B);
    clipped(g, shape, () => { const gr = g.createLinearGradient(0, -26, 0, 2); gr.addColorStop(0, rgba(L, 0.75)); gr.addColorStop(0.6, rgba(B, 0)); gr.addColorStop(1, rgba(dk(B, 0.3), 0.6)); g.fillStyle = gr; g.fillRect(-14, -30, 28, 34); });
    cel(g, shape, -3, dk(B, 0.35), 4);
    if (el === 'earth') stroke(g, rgba(dk(B, 0.5), 0.6), 0.3, (p) => { p.moveTo(-6, -15); p.lineTo(-2, -10); p.lineTo(-4, -4); p.moveTo(5, -18); p.lineTo(7, -12); });
    if (el === 'wind') stroke(g, rgba(L, 0.8), 0.6, (p) => { for (let i = 0; i < 3; i++) { p.moveTo(-8, -4 - i * 6); p.quadraticCurveTo(0, -1 - i * 6, 8, -5 - i * 6); } });
    if (el === 'fire') clipped(g, shape, () => { g.fillStyle = rgba('#ffe890', 0.55); g.beginPath(); g.ellipse(2, -8, 5.5, 7, 0, 0, TAU); g.fill(); });
    if (el === 'light') clipped(g, shape, () => { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(2, -14, 6, 8, 0, 0, TAU); g.fill(); });
    meye(g, 1, -16, 1.9, el === 'light' ? '#c8a040' : '#1a1220', mode, big ? 'beast' : 'cute', big && mode === 'n' ? 1.6 : 0); meye(g, 6, -16, 1.6, el === 'light' ? '#c8a040' : '#1a1220', mode, big ? 'beast' : 'cute', big && mode === 'n' ? 1.4 : 0);
    if (big && mode === 'n') { ink(g, (p) => { p.moveTo(1, -11.5); p.quadraticCurveTo(4, -9.5, 7.4, -11.8); p.quadraticCurveTo(4, -10.8, 1, -11.5); p.closePath(); }, '#2a1020', 0.2); fangs(g, 2, 6.5, -11.3, 0.8, 3, 1); } else mouth(g, 3.8, -12, 3, mode);
    if (c.f.crown) crown(g, 2, -25, 4);
  }), el === 'fire' ? 'flick' : 'pulse', { amp: el === 'fire' ? 0.05 : 0.025, rate: el === 'fire' ? 7 : 2 });
  k.b('armN', 'body', 7, 9, 1.2, part(-3, 3, -2, 12, (g) => fill(g, tube([[0, 0], [1, 5], [0.5, 10]], 3.8, 2.8), B, -0.5, 1.5)), 'arm', { base: 0.35, k: 0.6 });
  if (el === 'earth' || el === 'ice') for (let i = 0; i < 3; i++) k.b('rock' + i, 'body', [-15, 15, -13][i], [24, 21, 7][i], 1.5, part(-3, 3, -3, 3, (g) => ink(g, poly([[-2.6, 0.5], [-1, -2.6], [2.4, -1.4], [2, 2], [-1, 2.4]]), el === 'ice' ? lt(B, 0.2) : (c.rock || '#8a7a6a'), 0.25)), 'float', { amp: 1.4, rate: 2.2, ph: i * 2.1, tilt: 0.3 });
  return k;
};

// ---------------------------------------------------------------- growing things
BUILD2.plant = (c) => {
  const B = c.body, Lf = c.leaf || '#4a9a3a', Sp = c.spot || null, bite = /食人|魔界|魔花/.test(c.nm);
  const k = new Kit();
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 0, k: 0.5, crouch: 0.3 });
  const leaf = (col, flip) => part(-1, 13, -5, 4, (g) => { const l = smooth([[0, 0], [4, -4], [10, -3.5], [13, -1], [8, 2.5], [3, 2]]); fill(g, l, col, 3, 4); stroke(g, rgba(dk(col, 0.4), 0.7), 0.25, (p) => { p.moveTo(0.5, 0); p.quadraticCurveTo(6, -1.5, 12, -1); }); });
  k.b('leafF', 'body', -1, 3, -1, leaf(dk(Lf, 0.2)), 'wave', { base: 2.6, amp: 0.15, rate: 2, k: 0.3 });
  k.b('stem', 'body', 0, 0, 0, part(-6, 6, -19, 2, (g) => { fill(g, tube([[0, 0], [-2, -8], [1, -18]], 3.2, 2.6), dk(Lf, 0.05), -1, 1.5); fill(g, ell(0, 0.5, 6, 1.8), dk(Lf, 0.3), -2, 3); }));
  k.b('leafN', 'body', 0, 4, 1, leaf(Lf), 'wave', { base: 0.3, amp: 0.15, rate: 2, ph: 1, k: 0.3 });
  k.b('head', 'body', 1, 18, 0.5, (mode) => part(-14, 14, -14, 13, (g) => {
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2, x = Math.cos(a) * 7.5, y = Math.sin(a) * 7; fill(g, ell(x, y, 5.2, 3.6, a), i % 2 ? B : lt(B, 0.1), x - 2, 2); }
    const h = circ(1, 0, 7); fill(g, h, bite ? lt(B, 0.35) : '#f4d84a', -1, 3);
    if (Sp) clipped(g, h, () => { g.fillStyle = Sp; for (const [x, y] of [[-3, -3], [-4, 2], [0, 4]]) { g.beginPath(); g.arc(x, y, 0.9, 0, TAU); g.fill(); } });
    meye(g, 0.5, -2.5, 1.5, c.eye || '#ffd23a', mode, bite ? 'beast' : 'cute', bite && mode === 'n' ? 1.2 : 0); meye(g, 5, -2.5, 1.3, c.eye || '#ffd23a', mode, bite ? 'beast' : 'cute', bite && mode === 'n' ? 1 : 0);
    if (bite) { if (mode === 'n') { ink(g, (p) => { p.moveTo(-1, 1.5); p.quadraticCurveTo(3.5, 5.5, 7.6, 1.2); p.quadraticCurveTo(3.5, 2.6, -1, 1.5); p.closePath(); }, '#4a1420', 0.2); fangs(g, 0, 7, 1.6, 1.1, 4, 1); } else mouth(g, 3.4, 2, 3, mode); }
    else mouth(g, 2.8, 1.5, 2.6, mode);
    if (c.f.crown) crown(g, 1, -7, 3.5);
  }), 'head', { amp: 0.08, rate: 1.6, k: 0.8 });
  return k;
};
BUILD2.mushroom = (c) => {
  const B = c.body, Sp = c.spot || '#f8f0e0', stem = '#f0e4c8';
  const k = new Kit();
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 0, hop: 1.2, rate: 3, squish: 0.6 });
  k.b('armF', 'body', -4, 8, -1, part(-2, 2, -1, 6, (g) => fill(g, tube([[0, 0], [0.5, 4.5]], 2, 1.8), dk(stem, 0.2), 0, 1)), 'arm2', { base: 0.4 });
  k.b('stem', 'body', 0, 0, 0, (mode) => part(-8, 9, -14, 2, (g) => {
    for (const x of [-3, 2.5]) fill(g, ell(x, 0, 2.8, 1.6), dk(stem, 0.25), x, 1);
    const s = smooth([[-6, 0], [-6.5, -7], [-5, -13], [5, -13], [7, -7], [6, 0]]); fill(g, s, stem, -1.5, 3);
    meye(g, 1, -7.5, 1.6, '#1a1220', mode, 'cute'); meye(g, 5, -7.5, 1.4, '#1a1220', mode, 'cute'); mouth(g, 3.2, -4.5, 2.4, mode);
    g.fillStyle = 'rgba(255,110,130,0.3)'; for (const x of [-0.6, 6.2]) { g.beginPath(); g.ellipse(x, -5.6, 1, 0.5, 0, 0, TAU); g.fill(); }
  }));
  k.b('cap', 'body', 0, 11, 0.5, part(-15, 15, -14, 4, (g) => {
    const cp = (p) => { p.moveTo(-14, 1); p.quadraticCurveTo(-14, -13, 0, -13.5); p.quadraticCurveTo(14, -13, 14, 1); p.quadraticCurveTo(0, 4, -14, 1); p.closePath(); };
    fill(g, cp, B, -4, 6); under(g, cp, 0, dk(B, 0.3), 2.5, 0.5);
    clipped(g, cp, () => { g.fillStyle = Sp; for (const [x, y, r] of [[-8, -6, 2.4], [-1, -10, 2.0], [6, -5, 2.8], [10, -9.5, 1.5], [-3, -3, 1.3]]) { g.beginPath(); g.ellipse(x, y, r * 1.15, r, 0, 0, TAU); g.fill(); } });
    sheen(g, cp, 4, -10.5, 4, 1.4, 0.3, -0.2);
    if (c.f.crown) crown(g, 0, -12.5, 4.5);
  }), 'head', { amp: 0.06, rate: 2.2, k: 0.6 });
  k.b('armN', 'body', 5, 7, 1, part(-2, 2, -1, 6, (g) => fill(g, tube([[0, 0], [0.5, 4.5]], 2.2, 2), stem, 0, 1)), 'arm', { base: 0.6, k: 0.5 });
  return k;
};
BUILD2.cactus = (c) => {
  const B = c.body, Fl = c.flower || '#ff6a8a', ball = /刺球/.test(c.nm);
  const spines = (g, pts) => stroke(g, '#f4eedc', 0.25, (p) => { for (const [x, y] of pts) { p.moveTo(x - 0.7, y - 0.4); p.lineTo(x + 0.7, y + 0.4); p.moveTo(x - 0.7, y + 0.4); p.lineTo(x + 0.7, y - 0.4); } });
  const k = new Kit();
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 0, hop: ball ? 1.5 : 0, rate: 2.6, squish: 0.5 });
  const arm = (col) => part(-3, 9, -11, 3, (g) => { const t = tube([[0, 0], [5, 0], [6, -4], [6, -8.5]], 4, 3.4); fill(g, t, col, 3, 2); spines(g, [[3, -1.5], [6.5, -5], [5, -8]]); });
  if (!ball) k.b('armF', 'body', -5, 14, -1, part(-9, 3, -11, 3, (g) => { const t = tube([[0, 0], [-5, 0], [-6, -4], [-6, -8]], 4, 3.4); fill(g, t, dk(B, 0.22), -5, 2); }), 'wave', { amp: 0.1, rate: 2, k: 0.4 });
  k.b('trunk', 'body', 0, 0, 0, (mode) => part(-12, 12, -32, 2, (g) => {
    fill(g, ell(0, 0.5, 9, 2), '#c87a4a', -2, 3);
    const s = ball ? circ(0, -11, 11) : smooth([[-6.5, 0.5], [-7, -16], [-6, -27], [0, -30], [6, -27], [7, -16], [6.5, 0.5]]); fill(g, s, B, -2, 4);
    stroke(g, rgba(dk(B, 0.35), 0.7), 0.3, (p) => { for (const x of [-3, 1.2, 4.6]) { p.moveTo(x, ball ? -20 : -27); p.quadraticCurveTo(x + 0.5, -14, x, -1); } });
    spines(g, ball ? [[-7, -15], [-4, -20], [3, -19], [7, -13], [-8, -7], [8, -6]] : [[-5, -24], [-5, -14], [-5, -5], [5.5, -22], [5.6, -10]]);
    const fy = ball ? -22.5 : -30; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fill(g, ell(Math.cos(a) * 1.8, fy + Math.sin(a) * 1.6, 1.8, 1.2, a), Fl, 0, 1); } ink(g, circ(0, fy, 0.9), '#ffe04a', 0.15);
    const ey = ball ? -12 : -18; meye(g, 0.5, ey, 1.5, '#1a1220', mode, 'cute'); meye(g, 4.5, ey, 1.3, '#1a1220', mode, 'cute'); mouth(g, 2.6, ey + 3, 2.4, mode);
    if (c.f.crown) crown(g, -4, ball ? -20 : -27, 3);
  }));
  if (!ball) k.b('armN', 'body', 5, 12, 1, arm(B), 'arm2', { k: 0.4 });
  return k;
};
BUILD2.tree = (c) => {
  const B = c.body, Lf = c.leaf || '#3a7a3a', Fr = c.fruit || null;
  const k = new Kit();
  k.b('body', null, 0, 0, 0, null, 'body', { amp: 0, k: 0.5, crouch: 0.4 });
  const branch = (col) => part(-3, 14, -9, 4, (g) => { fill(g, tube([[0, 0], [6, -1], [11, -5]], 3.6, 1.4), col, 4, 2); fill(g, tube([[6, -1], [9, 1]], 1.4, 0.8), col, 7, 1); fill(g, smooth([[8, -6], [11, -9], [14, -6], [12, -3]]), Lf, 10, 2); });
  k.b('armF', 'body', -4, 22, -1.4, branch(dk(B, 0.2)), 'arm2', { base: 0.9 });
  for (const [n, x, z, col] of [['rootB', -4, -1, dk(B, 0.25)], ['rootF', 3, 1, B]]) k.b(n, 'body', x, 2, z, part(-5, 6, -2, 4, (g) => fill(g, smooth([[-2, -2], [3, -2], [5.5, 2.5], [1, 3], [-4.5, 3]]), col, 0, 2)), x < 0 ? 'legB' : 'legF', { k: 0.3 });
  k.b('trunk', 'body', 0, 0, 0, (mode) => part(-9, 10, -27, 3, (g) => {
    const s = smooth([[-7, 2], [-6, -8], [-5, -20], [-6.5, -27], [6.5, -27], [5, -20], [6, -8], [8, 2]]); fill(g, s, B, -2, 4);
    stroke(g, rgba(dk(B, 0.45), 0.7), 0.3, (p) => { p.moveTo(-3, -24); p.quadraticCurveTo(-4, -12, -2.5, 0); p.moveTo(4, -24); p.quadraticCurveTo(3, -14, 4.5, 0); });
    ink(g, ell(1.5, -6, 2.4, 1.6), dk(B, 0.4), 0.2);
    meye(g, -0.5, -16, 1.4, c.eye || '#ffe04a', mode, 'glow'); meye(g, 4, -16, 1.3, c.eye || '#ffe04a', mode, 'glow');
    if (mode === 'n') stroke(g, INK, 0.45, (p) => { p.moveTo(-2, -18.5); p.lineTo(1, -17.3); p.moveTo(5.5, -18.4); p.lineTo(3, -17.3); });
    ink(g, (p) => { p.moveTo(-0.5, -11); p.quadraticCurveTo(2, mode === 'n' ? -8.5 : -10, 4.5, -11); p.quadraticCurveTo(2, -10, -0.5, -11); p.closePath(); }, '#2a1a14', 0.2);
  }));
  k.b('canopy', 'body', 0, 25, -0.5, part(-17, 17, -20, 6, (g) => {
    const cp = smooth([[-15, 2], [-16, -8], [-10, -16], [-2, -19], [8, -17], [15, -10], [16, -1], [8, 4], [-6, 4]]); fill(g, cp, Lf, -5, 7);
    clipped(g, cp, () => { g.fillStyle = rgba(lt(Lf, 0.25), 0.6); for (const [x, y, r] of [[-6, -12, 4], [4, -14, 4.5], [10, -7, 3.5]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.strokeStyle = rgba(dk(Lf, 0.4), 0.6); g.lineWidth = 0.3; for (const [x, y] of [[-10, -5], [-2, -9], [6, -3], [11, -12]]) { g.beginPath(); g.arc(x, y, 2.5, 0.4, 2.6); g.stroke(); } });
    if (Fr) for (const [x, y] of [[-9, -4], [2, -6], [10, -2], [-3, -14]]) ink(g, circ(x, y, 1.4), Fr, 0.2);
    if (c.f.crown) crown(g, 0, -18, 4.5);
  }), 'head', { amp: 0.04, rate: 1.4, k: 0.5 });
  k.b('armN', 'body', 5, 21, 1.4, branch(B), 'arm', { base: 0.9, k: 0.6 });
  return k;
};
BUILD2.rootling = (c) => {
  const B = c.body, Lf = c.leaf || '#5ab84a', cry = /夜啼/.test(c.nm);
  const k = new Kit();
  k.b('body', null, 0, 4, 0, null, 'body', { amp: 0, hop: 1.4, rate: 3.5, squish: 0.5 });
  const root = (col) => part(-2, 3, -1, 6, (g) => { stroke(g, INK, 1.4, (p) => { p.moveTo(0, 0); p.quadraticCurveTo(1.5, 3, 0.5, 5.5); }); stroke(g, col, 0.7, (p) => { p.moveTo(0, 0); p.quadraticCurveTo(1.5, 3, 0.5, 5.5); }); });
  k.b('legB', 'body', -2, 0.5, -1, root(dk(B, 0.25)), 'legB'); k.b('legF', 'body', 2, 0.5, 1, root(B), 'legF', { ph: 2 });
  k.b('armF', 'body', -5, 7, -1, root(dk(B, 0.25)), 'arm2', { base: 0.5 });
  k.b('sprout', 'body', 0, 15, -0.5, part(-8, 8, -10, 1, (g) => { for (const [a, l] of [[-0.6, 8], [0, 9.5], [0.6, 8]]) { const x = Math.sin(a) * l, y = -Math.cos(a) * l; fill(g, smooth([[0, 0], [x * 0.5 - 1.8, y * 0.5], [x, y], [x * 0.5 + 1.8, y * 0.5]]), a ? Lf : lt(Lf, 0.1), x * 0.5, 1); } }), 'wave', { amp: 0.15, rate: 2.5 });
  k.b('root', 'body', 0, 0, 0, (mode) => part(-8, 9, -16, 5, (g) => {
    const s = smooth([[-6.5, -6], [-5, -14], [5, -15], [7.5, -7], [3, 1], [0.5, 4.5], [-2, 1]]); fill(g, s, B, -1.5, 3);
    stroke(g, rgba(dk(B, 0.4), 0.6), 0.25, (p) => { p.moveTo(-4, -5); p.lineTo(-2, -5.5); p.moveTo(3.5, -3); p.lineTo(5, -3.6); });
    meye(g, -0.5, -9.5, 1.4, c.eye || '#1a1220', mode, cry ? 'glow' : 'cute'); meye(g, 3.8, -9.5, 1.2, c.eye || '#1a1220', mode, cry ? 'glow' : 'cute');
    if (cry && mode === 'n') ink(g, ell(1.8, -5.5, 1.6, 2), '#2a1020', 0.2); else mouth(g, 1.8, -6, 2.4, mode);
    if (c.f.crown) crown(g, 0, -14, 3);
  }));
  k.b('armN', 'body', 5, 6, 1, root(B), 'arm', { base: 0.6, k: 0.5 });
  return k;
};

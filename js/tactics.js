// Relic Depths II: the new battle systems.
//  - Rows (陣型): every hero stands in the front or the back row.
//  - Combo skills (連攜技): two classes fighting side by side share a combo gauge and a joint finisher.
//  - Skill runes (技能符石): one rune in each active skill changes how it works.
//  - Paragon (巔峰等級): past level 99, experience still earns account-wide paragon points.
import { SKILLS, ITEMS } from './data.js?v=1';
import { CLASSES } from './classes.js?v=1';

// ---------------------------------------------------------------- rows
// melee classes start in front, casters and shooters behind; the player can move anyone in the party menu
const BACK_DEFAULT = new Set(['sorc', 'necro', 'ranger', 'bard', 'gunner']);
export const clsOfHero = (id) => String(id).split('#')[0];
export function rowOf(S, id) { const h = S.heroes[id]; return h?.row || (BACK_DEFAULT.has(clsOfHero(id)) ? 'back' : 'front'); }
export function setRow(S, id, row) { if (S.heroes[id]) S.heroes[id].row = row; }
export const ROW_N = { front: '前排', back: '後排' };
export const ROW_TEXT = {
  front: '前排：物理傷害 +10%，替後排的隊友擋下大部分的單體攻擊。',
  back: '後排：受到的物理傷害 -25%；只要前排還有人站著，敵人的單體攻擊很少打到你。近戰武器的普通攻擊與戰技傷害 -30%（槍、鞭、弓、火槍、迴旋鏢、法術不受影響）。',
};
// weapons that reach from the back row without losing power
export const REACH = new Set(['spear', 'whip', 'bow', 'gun', 'boomerang', 'rod', 'staff', 'tome', 'harp']);
// how likely a single-target enemy attack picks this unit: back-row heroes hide while the front row stands
export function threatWeight(u, frontAlive) {
  if (u.side !== 'party') return 1;
  if (u.row === 'back') return frontAlive ? 0.3 : 1;
  return 1.6;
}

// ---------------------------------------------------------------- combo skills
// pair: the two classes (either order); el / anim / pow / hits / tgt as in SKILLS; extra powers handled by the battle
export const COMBOS = [
  { id: 'cb_holycross', pair: ['barb', 'paladin'], name: '聖光十字斬', type: 'phys', tgt: 'enemy', pow: 3.4, el: 'light', anim: 'holyslash', hits: 2, after: { partyBuff: { def: 1 } }, desc: '兩人交叉斬擊單體（光），之後全隊防禦提升' },
  { id: 'cb_calamity', pair: ['sorc', 'druid'], name: '天災風暴', type: 'mag', tgt: 'enemies', pow: 2.4, el: ['wind', 'fire'], anim: 'meteor', hits: 2, desc: '火焰捲進龍捲風，橫掃敵全體（風＋火）' },
  { id: 'cb_deathdance', pair: ['necro', 'assassin'], name: '死亡之舞', type: 'phys', tgt: 'enemies', pow: 1.8, el: 'dark', anim: 'claw', hits: 2, status: 'poison', chance: 0.7, desc: '影與骨的連舞，敵全體（暗），高機率中毒' },
  { id: 'cb_crossfire', pair: ['ranger', 'gunner'], name: '交叉火網', type: 'phys', tgt: 'enemies', pow: 1.4, anim: 'arrow', hits: 3, ranged: true, pierce: true, desc: '箭與子彈交織，無視防禦的三連射擊，敵全體' },
  { id: 'cb_gale', pair: ['monk', 'barb'], name: '百裂拳嵐', type: 'phys', tgt: 'enemy', pow: 0.75, anim: 'slash2', hits: 6, chip: 1, desc: '六連擊單體，每一擊都削減護盾' },
  { id: 'cb_anthem', pair: ['bard', 'paladin'], name: '聖歌守護', type: 'heal', tgt: 'allies', pow: 0, anim: 'song', after: { healP: 0.45, partyBuff: { def: 1, spr: 1 }, cure: true }, desc: '全隊回復 45% HP、解除異常，防禦與精神提升' },
  { id: 'cb_railgun', pair: ['sorc', 'gunner'], name: '雷電砲', type: 'mag', tgt: 'enemies', pow: 2.7, el: 'thunder', anim: 'laser', desc: '把雷電灌進槍膛，敵全體（雷）' },
  { id: 'cb_hunt', pair: ['druid', 'ranger'], name: '森林獵場', type: 'phys', tgt: 'enemies', pow: 1.9, el: 'earth', anim: 'arrow', ranged: true, status: 'slow', chance: 0.8, desc: '藤蔓纏住獵物再放箭，敵全體（土），緩速' },
  { id: 'cb_shadowarrow', pair: ['assassin', 'ranger'], name: '影縫之箭', type: 'phys', tgt: 'enemy', pow: 4.2, anim: 'arrow', ranged: true, critUp: 0.6, status: 'stun', chance: 0.5, desc: '把影子釘在地上的一箭，單體，極易會心，暈眩' },
  { id: 'cb_hellfrost', pair: ['necro', 'sorc'], name: '冰獄冥火', type: 'mag', tgt: 'enemies', pow: 2.5, el: ['ice', 'dark'], anim: 'ice', hits: 2, desc: '冰與冥火交替炸裂，敵全體（冰＋暗）' },
  { id: 'cb_rhythm', pair: ['bard', 'monk'], name: '律動連舞', type: 'buff', tgt: 'allies', pow: 0, anim: 'song', after: { partyBuff: { atk: 2, spd: 1 }, haste: 3 }, desc: '全隊攻擊大幅提升、加速三回合' },
  { id: 'cb_reversal', pair: ['paladin', 'necro'], name: '生死逆轉', type: 'heal', tgt: 'allies', pow: 0, anim: 'raise', after: { revive: 0.5, smiteUndead: 3.0 }, desc: '倒下的隊友以 50% HP 復活；不死與惡魔受到重創' },
  { id: 'cb_firestorm', pair: ['gunner', 'barb'], name: '爆裂突擊', type: 'phys', tgt: 'enemies', pow: 2.3, el: 'fire', anim: 'explode', desc: '炸藥加上一記重擊，敵全體（火）' },
  { id: 'cb_wildsong', pair: ['bard', 'druid'], name: '萬獸之歌', type: 'mag', tgt: 'enemies', pow: 2.1, el: 'wind', anim: 'wind', after: { healP: 0.2 }, desc: '風之歌喚來獸群，敵全體（風），全隊回復 20%' },
  { id: 'cb_twinfang', pair: ['assassin', 'monk'], name: '雙牙', type: 'phys', tgt: 'enemy', pow: 1.3, anim: 'claw', hits: 4, ignoreDef: 0.5, desc: '四連擊單體，無視一半防禦' },
  { id: 'cb_judgement', pair: ['paladin', 'sorc'], name: '天罰', type: 'mag', tgt: 'enemies', pow: 2.6, el: 'light', anim: 'holy', desc: '聖光降下，敵全體（光）' },
];
export const COMBO_MAX = 100;
// gauge gains: every hit the party lands, more for a weakness, a break or a kill
export const GAUGE = { hit: 4, weak: 6, brk: 14, kill: 10, hurt: 3 };
for (const C of COMBOS) SKILLS[C.id] = { ...C, mp: 0, combo: true };
// combos open to these heroes: both classes alive in the party (with the actor one of them)
export function combosFor(actor, allies) {
  const me = clsOfHero(actor.hero), others = allies.filter(a => a !== actor && a.alive && a.side === 'party');
  const out = [];
  for (const C of COMBOS) {
    if (!C.pair.includes(me)) continue;
    const want = C.pair[0] === me ? C.pair[1] : C.pair[0];
    const mate = others.find(a => clsOfHero(a.hero) === want);
    if (mate) out.push({ C, mate });
  }
  return out;
}
// the combo's strength grows with both heroes' levels
export const comboPow = (C, lv) => (C.pow || 0) * (1 + Math.min(99, lv) * 0.025);

// ---------------------------------------------------------------- skill runes
// each changes a skill when socketed in it; found as loot (rare), sold by the gambler, combined at the smith
export const SRUNES = {
  sr_fire: { name: '赤焰符石', col: '#e8502a', ch: '焰', desc: '技能變成火屬性，威力 +15%', fits: (S) => S.type === 'phys' || S.type === 'mag', apply: (S) => ({ el: 'fire', pow: (S.pow || 1) * 1.15 }) },
  sr_ice: { name: '寒霜符石', col: '#7ad8f8', ch: '霜', desc: '技能變成冰屬性，35% 機率凍結', fits: (S) => S.type === 'phys' || S.type === 'mag', apply: (S) => ({ el: 'ice', status: 'frozen', chance: 0.35 }) },
  sr_thunder: { name: '雷霆符石', col: '#f0d040', ch: '雷', desc: '技能變成雷屬性，並彈射到另一個敵人', fits: (S) => S.type === 'phys' || S.type === 'mag', apply: (S) => ({ el: 'thunder', chain: Math.max(1, S.chain || 0) }) },
  sr_spread: { name: '擴散符石', col: '#5ad88a', ch: '散', desc: '單體技能改成攻擊敵全體，威力 ×0.55', fits: (S) => S.tgt === 'enemy' && (S.type === 'phys' || S.type === 'mag'), apply: (S) => ({ tgt: 'enemies', pow: (S.pow || 1) * 0.55 }) },
  sr_focus: { name: '專注符石', col: '#ff7ab8', ch: '凝', desc: '全體技能改成攻擊單體，威力 ×1.8', fits: (S) => S.tgt === 'enemies' && (S.type === 'phys' || S.type === 'mag'), apply: (S) => ({ tgt: 'enemy', pow: (S.pow || 1) * 1.8 }) },
  sr_echo: { name: '連擊符石', col: '#c8a0ff', ch: '連', desc: '多打一次，每次威力 ×0.75', fits: (S) => S.type === 'phys' || S.type === 'mag', apply: (S) => ({ hits: (S.hits || 1) + 1, pow: (S.pow || 1) * 0.75 }) },
  sr_leech: { name: '吸血符石', col: '#d83a5a', ch: '血', desc: '造成傷害的 15% 回復自己的 HP', fits: (S) => S.type === 'phys' || S.type === 'mag', apply: () => ({ leech: 0.15 }) },
  sr_thrift: { name: '節能符石', col: '#4a8ae8', ch: '節', desc: 'MP 消耗 -45%', fits: (S) => (S.mp || 0) > 0, apply: (S) => ({ mp: Math.round((S.mp || 0) * 0.55) }) },
  sr_break: { name: '破甲符石', col: '#b8843a', ch: '破', desc: '無視 35% 防禦，削減護盾 +1', fits: (S) => S.type === 'phys' || S.type === 'mag', apply: (S) => ({ ignoreDef: Math.max(S.ignoreDef || 0, 0.35), chip: (S.chip || 0) + 1 }) },
  sr_venom: { name: '毒蝕符石', col: '#5aa84a', ch: '毒', desc: '60% 機率使敵人中毒，對中毒的敵人傷害 +30%', fits: (S) => S.type === 'phys' || S.type === 'mag', apply: (S) => ({ status: S.status || 'poison', chance: S.status ? S.chance : 0.6, vsState: { ...(S.vsState || {}), poison: 1.3 } }) },
  sr_crit: { name: '會心符石', col: '#ffd23a', ch: '銳', desc: '物理技能會心率 +25%', fits: (S) => S.type === 'phys', apply: (S) => ({ critUp: (S.critUp || 0) + 0.25 }) },
  sr_mercy: { name: '慈光符石', col: '#fff0b0', ch: '慈', desc: '回復技能的回復量 +35%', fits: (S) => S.type === 'heal' && (S.pow || 0) > 0, apply: (S) => ({ pow: (S.pow || 0) * 1.35 }) },
};
export const SRUNE_IDS = Object.keys(SRUNES);
// runes are bag items too, so they drop, stack and sell like everything else
for (const [id, R] of Object.entries(SRUNES)) ITEMS[id] = { name: R.name, price: 600, desc: '技能符石：' + R.desc + '。在選單的「技能符石」鑲進一個主動技能。', cat: 'rune', srune: true };
export const baseSkill = (sid) => String(sid).split('@')[0];
export function runeOf(S, hero, sid) { return S.heroes[hero]?.srunes?.[baseSkill(sid)] || null; }
// the skill as it fights with its rune in
export function withRune(S, hero, sid, D) {
  const r = runeOf(S, hero, sid), R = r && SRUNES[r];
  if (!R || !D || !R.fits(D)) return D;
  return { ...D, ...R.apply(D), rune: r, name: D.name };
}
// put a rune in (the old one goes back to the bag) or take it out
export function socketSkillRune(S, hero, sid, rune) {
  const h = S.heroes[hero]; if (!h) return false;
  const b = baseSkill(sid); h.srunes ||= {};
  const old = h.srunes[b]; if (old) S.items[old] = (S.items[old] || 0) + 1;
  if (rune) { if (!(S.items[rune] > 0)) return false; S.items[rune]--; if (!S.items[rune]) delete S.items[rune]; h.srunes[b] = rune; } else delete h.srunes[b];
  return true;
}
// drops: a rune now and then, more from elites and bosses
export function rollSkillRune(rank = 0) { const ch = [0.012, 0.05, 0.12, 0.35][Math.min(3, rank)]; return Math.random() < ch ? SRUNE_IDS[Math.random() * SRUNE_IDS.length | 0] : null; }

// ---------------------------------------------------------------- paragon
// shared by the whole account: experience earned by level-99 heroes fills the paragon bar
export const PARAGON = {
  atk: { n: '攻擊', per: 0.01, cap: 50, unit: '%' }, mag: { n: '魔力', per: 0.01, cap: 50, unit: '%' }, hp: { n: '生命', per: 0.01, cap: 50, unit: '%' },
  def: { n: '防禦', per: 0.01, cap: 50, unit: '%' }, spr: { n: '精神', per: 0.01, cap: 50, unit: '%' }, spd: { n: '速度', per: 0.005, cap: 40, unit: '%' },
  mf: { n: '尋寶', per: 0.02, cap: 50, unit: '%' }, crit: { n: '會心', per: 0.003, cap: 50, unit: '%' }, gold: { n: '金幣', per: 0.03, cap: 50, unit: '%' },
};
export const PARAGON_NEXT = (n) => Math.round(400000 * (1 + n * 0.06));
export function paragon(S) { return (S.paragon ||= { lv: 0, exp: 0, pts: {}, free: 0 }); }
export function addParagonExp(S, amount) {
  const P = paragon(S); P.exp += Math.max(0, Math.round(amount)); let ups = 0;
  while (P.exp >= PARAGON_NEXT(P.lv)) { P.exp -= PARAGON_NEXT(P.lv); P.lv++; P.free++; ups++; }
  return ups;
}
export function paragonBonus(S, k) { const P = S.paragon; if (!P) return 0; const D = PARAGON[k]; return Math.min(D.cap, P.pts[k] || 0) * D.per; }
export function spendParagon(S, k) { const P = paragon(S); if (P.free <= 0 || (P.pts[k] || 0) >= PARAGON[k].cap) return false; P.pts[k] = (P.pts[k] || 0) + 1; P.free--; return true; }
export function resetParagon(S) { const P = paragon(S); for (const k in P.pts) P.free += P.pts[k]; P.pts = {}; }
export const isClass = (c) => !!CLASSES[c];

// 七英雄: seven heroes of the old war who went down into the abyss and came back wrong. They roam the dungeon on
// their own: each one walks about the level it is on, now and then moves on to another level (deeper as it grows),
// and grows stronger with every battle the party fights anywhere. Walk into one to challenge it. Beating one sends
// it away to heal, and it comes back in its next form (four in all), stronger and with new moves; losing to one
// makes it stronger still. Everything about them lives in S.seven.
import * as THREE from '../lib/three.module.min.js';
import { ENEMIES, SKILLS } from './data.js?v=1';
import { ACTS, DIFFS, mapId, parseId } from './dungeon.js?v=1';
import { treasure } from './events.js?v=2';
import { groundAt } from './mapbuild.js?v=1';
import { texFrom } from './pixel.js?v=2';

export const FORM_N = ['甦醒', '覺醒', '狂化', '終焉'];
const FORM_C = ['#e8e0d0', '#8ac8ff', '#ff8a4a', '#ff3a6a'];
// st: hp, atk, def, mag, spr, spd against the reference boss; acts by form (each form adds to the last)
export const SEVEN = {
  vorn: {
    n: '沃恩', title: '霜狼', full: '冰原狂戰士', lv: 6, aura: '#8ad8ff', el: 'ice',
    look: { skin: 'tan', hair: '#e8f0ff', hairStyle: 'spiky', top: '#2e4a66', top2: '#c8e8ff', legs: '#2a3440', boots: '#1e2630', weapon: 'axe', pauldron: '#a8c8e8', beard: '#e8f0ff', eyes: '#8ae8ff', cape: '#d8e4f0' },
    st: [1.15, 1.25, 1.0, 0.6, 0.8, 1.5], weak: ['fire', 'spear'], resist: ['ice', 'water'],
    acts: [[['h7_frostaxe', 3], ['h7_howl', 1], ['e_sweep', 2]], [['h7_avalanche', 2]], [['h7_bloodfrost', 2]], [['h7_winterking', 2]]],
    bio: '北方冰原的狂戰士。當年獨自守住雪原的關口七天七夜，最後一個走進深淵。回來的時候，他的血是冷的。',
    lines: ['……又有人來了。冰原的風，好久沒有吹進這麼深的地方。', '你們讓我想起了那個關口。來吧，這次我不會退。', '血……凍住了也還是會熱。再來！', '冬天要來了。永遠的冬天。'],
    beaten: '……很好。冰會再結起來的。下次，我會更冷。', half: '這股寒氣……是我的，還是深淵的？',
  },
  lyra: {
    n: '莉拉', title: '風弓', full: '嵐之射手', lv: 12, aura: '#6ae89a', el: 'wind',
    look: { skin: 'light', hair: '#b8e8a0', hairStyle: 'ponytail', top: '#1e4a3e', top2: '#e8d8a0', legs: '#2a3a30', boots: '#3a2e22', cape: '#12302a', weapon: 'bow', eyes: '#6ae89a' },
    st: [0.85, 1.15, 0.8, 0.9, 1.0, 1.9], weak: ['earth', 'thunder'], resist: ['wind'],
    acts: [[['h7_snipe', 3], ['h7_arrowrain', 2], ['h7_gust', 1]], [['h7_windstep', 1]], [['h7_hundred', 2]], [['h7_skyfall', 2]]],
    bio: '曾經一箭射落三頭飛龍的射手。她說深淵裡也有風，只是那風從來不往外吹。',
    lines: ['風告訴我你們會來。風從來不說謊。', '又是你們。我的箭這次會更快。', '你們聽見了嗎？風在笑。', '天空……我想再看一次天空。在那之前，誰也別想過去。'],
    beaten: '風停了……沒關係，風總是會再起的。', half: '風，再快一點……再快一點！',
  },
  garran: {
    n: '葛蘭', title: '斷劍', full: '斷劍騎士', lv: 18, aura: '#ff6a4a', el: null,
    look: { skin: 'pale', hair: '#c8c8d0', hairStyle: 'short', top: '#3a3a4a', top2: '#a83a3a', legs: '#2a2a34', boots: '#1e1e26', weapon: 'sword', shield: true, pauldron: '#6a6a7a', cape: '#5a1a1a', eyes: '#ff4a3a' },
    st: [1.3, 1.2, 1.35, 0.6, 1.0, 1.25], weak: ['thunder', 'spear'], resist: ['dark', 'sword'],
    acts: [[['h7_rend', 3], ['h7_crossguard', 1], ['h7_arc', 2]], [['h7_judge', 2]], [['h7_brokenoath', 2]], [['h7_tenblades', 2]]],
    bio: '七英雄的領隊。他的劍在最後一戰斷成兩截，他把斷劍留在身邊，說那是他還記得誓言的證據。',
    lines: ['報上名來，挑戰者。七英雄之首，葛蘭，接受你們的劍。', '你們又變強了。很好，騎士不該只打贏弱者。', '誓言……我曾經發過什麼誓？不重要了。拔劍！', '我的劍斷過一次。不會有第二次。'],
    beaten: '……漂亮的一劍。我會記住你們的名字。', half: '這把斷劍，還沒有斷第二次！',
  },
  nyx: {
    n: '妮克絲', title: '夜刃', full: '無影刺客', lv: 24, aura: '#b86aff', el: 'dark',
    look: { skin: '#d0c8d8', hair: '#2a1a3a', hairStyle: 'long', top: '#1a1224', top2: '#b86aff', legs: '#140e1a', boots: '#100a14', robe: true, hat: 'hood', hatColor: '#1a1224', weapon: 'dagger', eyes: '#d88aff' },
    st: [0.8, 1.3, 0.85, 0.9, 0.9, 2.1], weak: ['light', 'bow'], resist: ['dark', 'dagger'], twice: 0.35,
    acts: [[['h7_shadowstab', 3], ['h7_venom', 1], ['e_drain', 1]], [['x_doom', 1]], [['h7_eclipse', 2]], [['h7_nightfall', 2]]],
    bio: '沒有人看過她的臉。據說她在深淵裡殺了自己的影子，從此再也沒有影子跟著她。',
    lines: ['（背後傳來一聲輕笑）……你們找我？我一直在這裡。', '這次我數到三。一、', '影子呢？你們的影子……好吵。', '夜晚不會結束了。'],
    beaten: '呵……有意思。下次我從你們的影子裡出來。', half: '看得見我嗎？看不見吧。',
  },
  seris: {
    n: '瑟莉絲', title: '緋焰', full: '焚天魔女', lv: 30, aura: '#ff8a3a', el: 'fire',
    look: { skin: 'light', hair: '#ff6a3a', hairStyle: 'long', top: '#6a1a1a', top2: '#ffb04a', legs: '#3a1414', boots: '#2a1010', robe: true, hat: 'wizard', hatColor: '#4a1010', hatBand: '#ffb04a', weapon: 'rod', eyes: '#ffc04a' },
    st: [0.9, 0.6, 0.85, 1.4, 1.25, 1.35], weak: ['ice', 'water'], resist: ['fire', 'thunder'],
    acts: [[['h7_flare', 3], ['h7_firestorm', 2], ['h7_ward', 1]], [['h7_ignite', 2]], [['h7_meteor', 2]], [['h7_supernova', 2]]],
    bio: '把整片森林燒成玻璃的魔女。她說火是唯一不會背叛她的東西，因為火什麼都不記得。',
    lines: ['冷嗎？過來一點，我幫你們暖暖身子。', '你們身上還有上次燒焦的味道呢。', '燒吧，全部燒掉，連回憶一起。', '太陽熄滅的那天，我會是最後一團火。'],
    beaten: '火……熄了？不，只是在等下一陣風。', half: '燒得還不夠旺！',
  },
  morgr: {
    n: '莫格', title: '萬魂', full: '骸骨之王', lv: 36, aura: '#7aff9a', el: 'dark',
    look: { skin: '#b8c8b0', hair: '#c8d8c0', hairStyle: 'long', top: '#1e2a1e', top2: '#7aff9a', legs: '#141a14', boots: '#0e120e', robe: true, hat: 'hood', hatColor: '#1a241a', weapon: 'staff', beard: '#c8d8c0', eyes: '#7aff9a', cape: '#0e160e' },
    st: [1.4, 0.7, 1.0, 1.3, 1.3, 1.1], weak: ['light', 'fire'], resist: ['dark', 'earth', 'water'],
    acts: [[['h7_soulrip', 3], ['h7_plague', 2], ['h7_bonewall', 1]], [['e_heal', 1]], [['h7_requiem', 2]], [['e_void', 2]]],
    bio: '曾經是治療師，救過一萬條命。後來他發現，死人比活人聽話。',
    lines: ['一萬個靈魂在我身體裡說話。它們說……你們的靈魂也不錯。', '回來了？靈魂總是會回來的。', '聽，它們在唱歌。為你們唱。', '最後一首安魂曲。'],
    beaten: '靈魂……散了。沒關係，我會一個一個撿回來。', half: '一萬條命，你們要拿走幾條？',
  },
  aurel: {
    n: '奧瑞爾', title: '聖骸', full: '墮落聖者', lv: 44, aura: '#ffe08a', el: 'light',
    look: { skin: 'pale', hair: '#f4ecd0', hairStyle: 'long', top: '#e8e0c8', top2: '#c8a040', legs: '#8a7a5a', boots: '#5a4a32', robe: true, weapon: 'staff', cape: '#c8a040', eyes: '#ffffff' },
    st: [1.5, 0.9, 1.2, 1.35, 1.5, 1.2], weak: ['dark'], resist: ['light', 'fire', 'ice', 'thunder'],
    acts: [[['h7_judgment', 3], ['h7_sanct', 1], ['e_heal', 1]], [['h7_holynova', 2]], [['h7_penance', 2]], [['h7_lastrite', 2]]],
    bio: '七英雄裡最後一個倒下、也最後一個墮落的人。他仍然相信自己在拯救世界——用他的方式。',
    lines: ['孩子們，放下武器吧。我會原諒你們。', '你們不懂。只有毀滅，才能讓這個世界乾淨。', '光……好刺眼。是我的光嗎？', '審判的時刻到了。連我自己也一起。'],
    beaten: '……原來，我也需要被原諒。', half: '神啊，請再給我一點力量！',
  },
};
export const SEVEN_ORDER = ['vorn', 'lyra', 'garran', 'nyx', 'seris', 'morgr', 'aurel'];

// their moves (the battle's own effect animations)
Object.assign(SKILLS, {
  h7_frostaxe: { name: '霜牙斧', type: 'phys', tgt: 'enemy', pow: 1.9, el: 'ice', anim: 'axe' },
  h7_howl: { name: '冰原戰吼', type: 'buff', tgt: 'self', buff: { atk: 2 }, anim: 'buff' },
  h7_avalanche: { name: '雪崩', type: 'phys', tgt: 'enemies', pow: 1.15, el: 'ice', status: 'slow', chance: 0.35, anim: 'quake' },
  h7_bloodfrost: { name: '血霜連斬', type: 'phys', tgt: 'enemy', pow: 1.1, hits: 3, el: 'ice', anim: 'axe' },
  h7_winterking: { name: '永冬之王', type: 'mag', tgt: 'enemies', pow: 2.1, el: 'ice', status: 'slow', chance: 0.5, anim: 'ice' },
  h7_snipe: { name: '狙擊', type: 'phys', tgt: 'enemy', pow: 2.2, anim: 'bow' },
  h7_arrowrain: { name: '箭雨', type: 'phys', tgt: 'enemies', pow: 0.95, anim: 'arrow' },
  h7_gust: { name: '逆風', type: 'debuff', tgt: 'enemies', status: 'slow', chance: 0.45, pow: 0.6, el: 'wind', anim: 'wind' },
  h7_windstep: { name: '乘風', type: 'buff', tgt: 'self', buff: { spd: 2, atk: 1 }, anim: 'buff' },
  h7_hundred: { name: '百矢', type: 'phys', tgt: 'enemy', pow: 0.6, hits: 6, el: 'wind', anim: 'arrow' },
  h7_skyfall: { name: '天墜', type: 'phys', tgt: 'enemies', pow: 1.9, el: 'wind', anim: 'wind' },
  h7_rend: { name: '斷劍斬', type: 'phys', tgt: 'enemy', pow: 2.0, anim: 'greatsword' },
  h7_crossguard: { name: '十字守勢', type: 'buff', tgt: 'self', buff: { def: 2, spr: 1 }, anim: 'buff' },
  h7_arc: { name: '半月斬', type: 'phys', tgt: 'enemies', pow: 1.0, anim: 'crescent' },
  h7_judge: { name: '騎士的裁決', type: 'phys', tgt: 'enemy', pow: 2.8, debuff: { def: 2 }, anim: 'greatsword' },
  h7_brokenoath: { name: '背誓', type: 'phys', tgt: 'enemies', pow: 1.5, el: 'dark', anim: 'crescent' },
  h7_tenblades: { name: '十刃', type: 'phys', tgt: 'enemy', pow: 0.7, hits: 10, anim: 'greatsword' },
  h7_shadowstab: { name: '影刺', type: 'phys', tgt: 'enemy', pow: 1.2, hits: 2, el: 'dark', anim: 'dagger' },
  h7_venom: { name: '毒霧', type: 'debuff', tgt: 'enemies', status: 'poison', chance: 0.55, pow: 0.5, el: 'dark', anim: 'dark' },
  h7_eclipse: { name: '月蝕', type: 'mag', tgt: 'enemies', pow: 1.5, el: 'dark', status: 'silence', chance: 0.3, anim: 'dark' },
  h7_nightfall: { name: '永夜', type: 'phys', tgt: 'enemy', pow: 1.0, hits: 5, el: 'dark', anim: 'dagger' },
  h7_flare: { name: '緋焰', type: 'mag', tgt: 'enemy', pow: 2.0, el: 'fire', anim: 'flare' },
  h7_firestorm: { name: '火焰風暴', type: 'mag', tgt: 'enemies', pow: 1.2, el: 'fire', anim: 'fire' },
  h7_ward: { name: '火之結界', type: 'buff', tgt: 'self', buff: { spr: 2 }, anim: 'buff' },
  h7_ignite: { name: '引燃', type: 'mag', tgt: 'enemies', pow: 0.9, el: 'fire', status: 'poison', chance: 0.4, anim: 'fire' },
  h7_meteor: { name: '隕星', type: 'mag', tgt: 'enemies', pow: 1.8, el: 'fire', anim: 'meteor' },
  h7_supernova: { name: '超新星', type: 'mag', tgt: 'enemies', pow: 2.5, el: 'fire', anim: 'meteor' },
  h7_soulrip: { name: '撕魂', type: 'mag', tgt: 'enemy', pow: 1.8, el: 'dark', drain: true, anim: 'drain' },
  h7_plague: { name: '瘟疫', type: 'debuff', tgt: 'enemies', status: 'poison', chance: 0.6, pow: 0.6, el: 'dark', anim: 'dark' },
  h7_bonewall: { name: '白骨之牆', type: 'buff', tgt: 'self', buff: { def: 2, spr: 2 }, anim: 'buff' },
  h7_requiem: { name: '安魂曲', type: 'debuff', tgt: 'enemies', status: 'doom', chance: 0.3, pow: 1.0, el: 'dark', anim: 'dark' },
  h7_judgment: { name: '審判', type: 'mag', tgt: 'enemy', pow: 2.0, el: 'light', anim: 'flare' },
  h7_sanct: { name: '聖域', type: 'buff', tgt: 'self', buff: { def: 1, spr: 2 }, anim: 'buff' },
  h7_holynova: { name: '聖光新星', type: 'mag', tgt: 'enemies', pow: 1.5, el: 'light', anim: 'flare' },
  h7_penance: { name: '贖罪', type: 'mag', tgt: 'enemies', pow: 1.2, el: 'light', status: 'silence', chance: 0.4, anim: 'flare' },
  h7_lastrite: { name: '終焉聖禮', type: 'mag', tgt: 'enemies', pow: 2.4, el: 'light', anim: 'meteor' },
});
if (!SKILLS.x_doom) SKILLS.x_doom = { name: '死亡宣告', type: 'debuff', tgt: 'enemy', status: 'doom', chance: 0.6, anim: 'dark' };

// ---------------------------------------------------------------- the state
const add = (S) => DIFFS[S.diff || 0].add;
const randLoc = (act) => mapId(act, Math.floor(Math.random() * 4));
// the act a hero of this level belongs in (by the area levels: act a covers about 1+10a .. 10+10a)
const homeAct = (lv) => Math.max(0, Math.min(ACTS.length - 1, Math.floor((lv - 1) / 10)));
export function sevenState(S) {
  S.seven = S.seven || {};
  for (const id of SEVEN_ORDER) if (!S.seven[id]) { const H = SEVEN[id]; S.seven[id] = { lv: H.lv, xp: 0, over: 0, form: 0, beaten: 0, wins: 0, cd: 0, loc: randLoc(homeAct(H.lv)) }; }
  return S.seven;
}
export const sevenLevel = (S, id) => Math.min(99, sevenState(S)[id].lv + add(S));
const need = (lv) => 5 + Math.floor(lv / 10); // battles for each level they gain
function grow(s, n) {
  s.xp += n;
  while (s.xp >= need(s.lv)) { s.xp -= need(s.lv); if (s.lv < 99) s.lv++; else s.over++; }
}
// where a hero wanders next: mostly a level next to this one, drifting towards the act of its level
function wander(S, id) {
  const s = S.seven[id], p = parseId(s.loc) || { act: 0, lvl: 0 }, home = homeAct(sevenLevel(S, id) - add(S));
  if (Math.random() < 0.1) return randLoc(Math.max(0, Math.min(ACTS.length - 1, home + (Math.random() < 0.5 ? -1 : 0))));
  let k = p.act * 4 + p.lvl + (Math.random() < 0.5 ? -1 : 1);
  if (p.act < home) k = p.act * 4 + p.lvl + 1; else if (p.act > home) k = p.act * 4 + p.lvl - 1;
  k = Math.max(0, Math.min(ACTS.length * 4 - 1, k));
  return mapId(Math.floor(k / 4), k % 4);
}
export function sevenWhere(S, id) {
  const s = sevenState(S)[id]; if (s.cd > 0) return `休養中（${s.cd} 場戰鬥後回來）`;
  const p = parseId(s.loc); return p ? `${ACTS[p.act].n.split('　')[1]}・${ACTS[p.act].levels[p.lvl][0]}` : '行蹤不明';
}

// the battle's foe: built afresh each time from the hero's level and form
const REF = 'rottree';
function enemyFor(S, id) {
  const H = SEVEN[id], s = S.seven[id], R = ENEMIES[REF], f = s.form, ov = 1 + s.over * 0.03;
  const [h, a, d, m, sp, v] = H.st, fm = 1 + f * 0.12;
  const eid = 'h7_' + id;
  ENEMIES[eid] = {
    name: `${H.title}${H.n}`, kind: 'knight', fam: 'humanoid', look: H.look, aura: H.aura, seven: id, half: H.half,
    colors: { body: '#3a3a4a' }, lv: R.lv,
    hp: Math.round(R.hp * h * (1 + f * 0.35) * ov), atk: Math.round(R.atk * a * fm * ov), def: Math.round(R.def * d * fm), mag: Math.round(R.mag * m * fm * ov), spr: Math.round(R.spr * sp * fm), spd: Math.round(R.spd * v * (1 + f * 0.05)),
    shield: 6 + f * 2, weak: H.weak, resist: H.resist, exp: Math.round(R.exp * (1.4 + f * 0.3)), gil: Math.round(R.gil * (1.2 + f * 0.3)), drops: [],
    acts: H.acts.slice(0, f + 1).flat(), boss: true, scale: 1.12 + f * 0.04, twice: Math.min(0.7, (H.twice || 0.2) + f * 0.1),
  };
  return eid;
}

// ---------------------------------------------------------------- after every battle the party fights
export function sevenAfterBattle(G, res) {
  const S = G.S, all = sevenState(S), here = G.field?.mapId;
  for (const id of SEVEN_ORDER) {
    const s = all[id];
    if (s.cd > 0) { if (--s.cd === 0) { s.loc = wander(S, id); if (s.loc === here) G.ui.toast(`<span style="color:${SEVEN[id].aura}">七英雄「${SEVEN[id].title}${SEVEN[id].n}」回到了這一層……</span>`, 3200); } continue; }
    grow(s, res === 'win' ? 1 : 0.5);
    if (s.loc !== here && Math.random() < 0.08) { s.loc = wander(S, id); if (s.loc === here) G.ui.toast(`<span style="color:${SEVEN[id].aura}">七英雄「${SEVEN[id].title}${SEVEN[id].n}」來到了這一層……</span>`, 3200); }
  }
  G.seven?.sync();
}

// ---------------------------------------------------------------- on the map
function nameTag(text, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 48; const g = c.getContext('2d');
  g.font = 'bold 26px "Noto Serif TC", "Microsoft JhengHei", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 6; g.strokeStyle = '#120c14'; g.strokeText(text, 128, 25); g.fillStyle = color; g.fillText(text, 128, 25);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFrom(c), depthTest: false, transparent: true })); s.scale.set(2.4, 0.45, 1); s.renderOrder = 10; return s;
}
export class Seven {
  constructor(G) { this.G = G; this.walkers = []; }
  get S() { return this.G.S; }
  // a new map: the heroes who are on this level step onto it, well away from the party
  onLoad(f) {
    this.walkers = [];
    if (!parseId(f.mapId)) return;
    sevenState(this.S); this.sync();
  }
  sync() {
    const f = this.G.field; if (!f?.map || !parseId(f.mapId)) return;
    for (const id of SEVEN_ORDER) {
      const s = this.S.seven[id], on = s.cd === 0 && s.loc === f.mapId, w = this.walkers.find(w => w.h7 === id);
      if (on && !w) this.spawn(f, id);
      if (!on && w) this.remove(w);
    }
  }
  remove(w) { const f = this.G.field; f.scene.remove(w.root); f.npcs = f.npcs.filter(n => n !== w); this.walkers = this.walkers.filter(x => x !== w); }
  open(f, i, j) { const c = f.map.at(i, j); return c && !c.block && !c.shallow && !c.water; }
  // a random open cell, far from the party if it can be
  farCell(f, minD = 18) {
    const p = f.player, M = f.map;
    for (let t = 0; t < 400; t++) {
      const i = 2 + Math.floor(Math.random() * (M.W - 4)), j = 2 + Math.floor(Math.random() * (M.H - 4));
      if (this.open(f, i, j) && this.open(f, i + 1, j) && this.open(f, i, j + 1) && (!p || Math.hypot(i - p.x, j - p.z) > minD - t * 0.04)) return [i, j];
    }
    return null;
  }
  spawn(f, id) {
    const H = SEVEN[id], s = this.S.seven[id], at = this.farCell(f); if (!at) return;
    const w = f.makeWalker(H.look); if (w.spr.scale) w.spr.scale *= 1.18;
    w.x = at[0] + 0.5; w.z = at[1] + 0.5; w.y = groundAt(f.map, w.x, w.z); w.dir = 'down';
    w.def = { id: 'h7_' + id, k: 'npc', look: H.look }; w.h7 = id; w.cool = 0; w.path = []; w.stuck = 0;
    w.tag = nameTag(`${H.title}${H.n}　Lv ${sevenLevel(this.S, id)}`, FORM_C[s.form]); w.tag.position.y = 3.6; w.root.add(w.tag);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.85, 32), new THREE.MeshBasicMaterial({ color: H.aura, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; w.root.add(ring); w.ring = ring;
    f.syncWalker(w); w.spr.snapFacing?.(); f.npcs.push(w); this.walkers.push(w);
    this.G.story.TALK['h7_' + id] = () => this.meet(id);
  }
  // a path over open ground (breadth first) to a far cell
  plan(f, w) {
    const M = f.map, goal = this.farCell(f, 0); if (!goal) return;
    const sx = Math.floor(w.x), sz = Math.floor(w.z), W = M.W, prev = new Int32Array(W * M.H).fill(-1), q = [sz * W + sx]; prev[q[0]] = q[0];
    const gk = goal[1] * W + goal[0];
    for (let h = 0; h < q.length && prev[gk] < 0; h++) {
      const k = q[h], x = k % W, z = (k / W) | 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = x + dx, j = z + dz, kk = j * W + i; if (i < 1 || j < 1 || i >= W - 1 || j >= M.H - 1 || prev[kk] >= 0 || !this.open(f, i, j)) continue; prev[kk] = k; q.push(kk); }
    }
    if (prev[gk] < 0) { w.path = []; return; }
    const path = []; for (let k = gk; k !== prev[k]; k = prev[k]) path.unshift([k % W + 0.5, ((k / W) | 0) + 0.5]);
    w.path = path.filter((_, i) => i % 2 === 1 || i === path.length - 1); // every other cell is enough to steer by
  }
  tick(dt) {
    const f = this.G.field, G = this.G; if (!this.walkers.length || !f?.player) return;
    const free = G.mode === 'field' && !G.busy && !G.menuOpen && !f.locked;
    for (const w of this.walkers) {
      if (w.cool > 0) w.cool -= dt;
      w.ring.material.opacity = 0.4 + Math.sin(f.t * 3) * 0.15; w.ring.rotation.z += dt * 0.6;
      if (Math.random() < dt * 14) f.fx.emit({ x: w.x + (Math.random() - 0.5) * 0.7, y: w.y + 0.2 + Math.random() * 1.6, z: w.z + (Math.random() - 0.5) * 0.4, n: 1, color: SEVEN[w.h7].aura, speed: 0.2, up: 0.9, life: 1.0, size: 0.16, gravity: -0.4, spread: 0.2 });
      const d = Math.hypot(f.player.x - w.x, f.player.z - w.z);
      if (free && d < 1.15 && w.cool <= 0) { this.meet(w.h7); return; }
      if (!free || w.talking) { w.moving = false; continue; }
      // stop and stare when the party is close; otherwise walk the path
      if (d < 4) { w.moving = false; f.face(w, f.player); continue; }
      if (!w.path.length) { w.wait = (w.wait ?? 1) - dt; if (w.wait < 0) { w.wait = 1 + Math.random() * 3; this.plan(f, w); } w.moving = false; continue; }
      const [tx, tz] = w.path[0], dx = tx - w.x, dz = tz - w.z, dd = Math.hypot(dx, dz);
      if (dd < 0.25) { w.path.shift(); continue; }
      const sp = 2.1 * dt, ox = w.x, oz = w.z;
      f.tryMove(w, dx / dd * Math.min(sp, dd), dz / dd * Math.min(sp, dd));
      const moved = Math.hypot(w.x - ox, w.z - oz) > 1e-4;
      w.stuck = moved ? 0 : w.stuck + dt; if (w.stuck > 1) { w.path = []; w.stuck = 0; }
      w.moving = moved; if (moved) { w.anim += dt; w.ang = Math.atan2(dx, dz); w.dir = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'right' : 'left') : (dz > 0 ? 'down' : 'up'); }
    }
  }

  // ---------------------------------------------------------------- the meeting and the fight
  async meet(id) {
    const G = this.G, S = this.S, H = SEVEN[id], s = S.seven[id], w = this.walkers.find(w => w.h7 === id);
    if (this.meeting) return; this.meeting = true;
    const wasBusy = G.busy; G.busy = true;
    try {
      if (w) { w.talking = true; G.field.face(w, G.field.player); G.field.face(G.field.player, w); }
      const lv = sevenLevel(S, id), back = G.field.def.bgm || G.field.theme?.bgm;
      G.audio.music('seventheme');
      await G.ui.say(`七英雄・${H.full}　${H.n}`, H.lines[s.form], H.look);
      const yes = await G.ui.yesno(`<span style="color:${H.aura}">${H.title}${H.n}</span>　Lv ${lv}${s.over ? '+' + s.over : ''}　<span style="color:${FORM_C[s.form]}">${FORM_N[s.form]}形態</span>\n${s.beaten ? `已擊敗 ${s.beaten} 次・` : ''}${s.wins ? `敗給他 ${s.wins} 次・` : ''}隊伍平均 Lv ${Math.round(S.party.reduce((a, p) => a + S.heroes[p].lv, 0) / S.party.length)}\n\n要挑戰嗎？`);
      if (!yes) { G.audio.music(back); if (w) { w.talking = false; w.cool = 6; w.path = []; } return; }
      const eid = enemyFor(S, id);
      const res = await G.fight({ troop: [eid], mods: [{ rank: 0, lv, mods: [] }], bg: G.bgFor(), boss: true, music: 'seven', seven: id });
      if (res === 'win') {
        s.beaten++; const f0 = s.form; s.form = Math.min(3, s.form + 1); s.lv = Math.min(99, s.lv + 2); s.cd = 12 + Math.floor(Math.random() * 8);
        if (w) this.remove(w);
        await G.ui.say(`${H.title}${H.n}`, H.beaten, H.look);
        const got = treasure(G, lv, { n: 2 + f0, quality: 3 + f0, minRarity: 2, mf: 120 + f0 * 60, gold: 40, runes: 1 + (f0 >= 2 ? 1 : 0) });
        await G.ui.say('', `${H.n}的身影化成光點散去了。\n他留下了：\n${got}${f0 < 3 ? `\n\n（${H.n}會在一陣子之後以「${FORM_N[s.form]}形態」回來）` : '\n\n（終焉形態的英雄還是會回來，而且越來越強）'}`, null);
        const first = SEVEN_ORDER.every(k => S.seven[k].beaten > 0);
        if (first && !S.flags.sevenAll) { S.flags.sevenAll = 1; await G.ui.say('', '七英雄全部被你們擊敗過一次了。\n傳說會換個方式流傳下去——以你們的名字。', null); }
      } else if (res === 'lose') {
        s.wins++; grow(s, need(s.lv) * 3);
        G.ui.toast(`<span style="color:${H.aura}">${H.n}吸收了你們的力量，變得更強了……</span>`, 3500);
      } else {
        if (w) { w.talking = false; w.cool = 8; w.path = []; }
      }
      if (w?.tag) { /* the level shown may have changed */ }
    } finally { this.meeting = false; G.busy = wasBusy; G.ui.hud(); }
  }
}

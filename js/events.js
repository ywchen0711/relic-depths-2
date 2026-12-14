// Dungeon events: shrines, cursed chests, the trapped merchant, monster nests (three waves back to back) and trap
// rooms. The things themselves are laid down by dungeon.js and drawn by mapbuild.js (kind 'dev'); this module runs
// them. What has been used is remembered in S.chests (ids start with the level's id, so a new expedition forgets them).
import { SHRINES, blessShrine, tickShrines, activeShrines } from './shrines.js?v=1';
import { poolFor, MODS, UNIQ_A, UNIQ_B } from './dungeon.js?v=1';
import { rollItem, dropLoot } from './loot.js?v=1';
import { rollRune } from './runes.js?v=1';
import { GEAR, ITEMS } from './data.js?v=1';
import { addItem, itemName, healAll, heroStats, gearFx } from './party.js?v=1';

const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const gname = (g) => `<span style="color:${GEAR[g].rarColor || '#fff'}">${GEAR[g].name}</span>`;
const used = (G, id) => G.S.chests.includes(id);
const markUsed = (G, id) => { if (!used(G, id)) G.S.chests.push(id); };

// ---------------------------------------------------------------- a pack of elites
// kind: 'pack' (four ordinary monsters a little above the area), 'champion' (a champion pack sharing a modifier and
// often a special move), 'unique' (a named unique monster with champions at its side)
export function elitePack(S, def, kind = 'champion', r = Math.random) {
  const lv = def.alv || 1, pool = poolFor(def.hab || 'forest', Math.min(lv, 60));
  const modKeys = Object.keys(MODS).filter(k => !MODS[k].skill), powKeys = Object.keys(MODS).filter(k => MODS[k].skill);
  const pickN = (keys, n) => { const o = []; while (o.length < n) { const m = pick(keys, r); if (!o.includes(m)) o.push(m); } return o; };
  const main = pick(pool, r), n = S.party.length >= 2 ? 4 : 3, troop = [], mods = [];
  if (kind === 'pack') for (let i = 0; i < n; i++) { troop.push(pick(pool, r)); mods.push({ rank: 0, mods: [], lv: lv + 1 }); }
  else if (kind === 'champion') { const m = pickN(modKeys, 1).concat(r() < 0.6 ? pickN(powKeys, 1) : []); for (let i = 0; i < n; i++) { troop.push(main); mods.push({ rank: 1, mods: m, lv: lv + 1 }); } }
  else {
    // a unique with two champion escorts (not three) at the level's own level: a hard fight, not a wall
    troop.push(main); mods.push({ rank: 2, mods: [...pickN(modKeys, 1 + (S.diff > 0 ? 1 : 0)), ...pickN(powKeys, 1)], lv: lv + 1, name: pick(UNIQ_A, r) + pick(UNIQ_B, r) });
    const esc = pick(pool, r), m = pickN(modKeys, 1);
    for (let i = 1; i < Math.min(n, 3); i++) { troop.push(esc); mods.push({ rank: 1, mods: m, lv }); }
  }
  return { troop, mods };
}
const fightPack = (G, P, extra = {}) => { const d = G.field.def; return G.fight({ troop: P.troop, mods: P.mods, bg: G.bgFor(), pw: d.pw, lootQ: d.lootQ, rift: d.rift, ...extra }); };

// ---------------------------------------------------------------- treasure
// n pieces of gear (better than a plain chest: quality, a floor on rarity, extra magic find) and some gold
export function treasure(G, lv, { n = 2, quality = 2, minRarity = 1, mf = 0, gold = 12, runes = 0 } = {}) {
  const S = G.S, d = G.field.def, LQ = d.lootQ || 1;
  const pmf = Math.max(0, ...S.party.map(id => gearFx(S, id).mf || 0)) + mf, got = [];
  for (let i = 0; i < n; i++) { const g = rollItem(S, lv + 2, { mf: pmf, quality: quality * LQ, minRarity }); addItem(S, g, 1); got.push(gname(g)); }
  for (let i = 0; i < runes; i++) { const rn = rollRune(lv, 2 + (LQ - 1) * 1.5); addItem(S, rn, 1); got.push(`<span style="color:#ffb86a">${itemName(rn)}</span>`); }
  const g = Math.round(lv * gold * (1 + Math.random())); S.gil += g;
  return `${g} G\n${got.join('\n')}`;
}

// ---------------------------------------------------------------- shrines
async function shrine(G, it) {
  const S = G.S, B = SHRINES[it.m.shrine];
  if (used(G, it.id)) { await G.ui.say('', `${B.n}的光已經熄滅了。`, null); return; }
  const now = activeShrines(S).find(b => b.k === it.m.shrine);
  const q = `<span style="color:${B.c}">${B.n}</span>\n${B.d}${B.instant ? '' : `（接下來 10 場戰鬥）`}${now ? `\n（目前還剩 ${now.n} 場，觸碰後重新計算）` : ''}\n\n要觸碰神殿嗎？`;
  if (!await G.ui.yesno(q)) return;
  markUsed(G, it.id); it.setUsed?.(); G.audio.sfx(B.instant ? 'heal' : 'levelup');
  if (B.instant) { healAll(S); for (const m of S.minions || []) if (m.st) m.hp = m.st.hp; }
  else blessShrine(S, it.m.shrine);
  G.ui.hud();
  G.ui.toast(`<span style="color:${B.c}">${B.n}</span>：${B.d}${B.instant ? '' : '（10 場戰鬥）'}`, 3200);
}
// after each battle a blessing counts down (main.js fight)
export function afterBattle(G) {
  const gone = tickShrines(G.S);
  for (const n of gone) G.ui.toast(`${n}的祝福消失了`, 2400);
}

// ---------------------------------------------------------------- the cursed chest
async function cursed(G, it) {
  if (used(G, it.id)) { await G.ui.say('', '詛咒寶箱裡什麼也沒有了。', null); return; }
  if (!await G.ui.yesno('一個被鎖鏈纏住的寶箱，散發著不祥的紫光。\n打開它，守著寶箱的魔物就會現身。\n\n要打開詛咒寶箱嗎？')) return;
  const d = G.field.def, P = elitePack(G.S, d, Math.random() < 0.35 ? 'unique' : 'champion');
  G.ui.toast('<span style="color:#c86aff">詛咒解開了……精英魔物出現了！</span>', 2500);
  const res = await fightPack(G, P);
  if (res !== 'win') { if (res === 'flee') G.ui.toast('寶箱的詛咒還在'); return; }
  markUsed(G, it.id); await it.setUsed?.(G); G.audio.sfx('chest');
  await G.ui.say('', `詛咒消散了，寶箱打開了！\n找到了 ${treasure(G, d.alv, { n: 3, quality: 2.4, minRarity: 1, mf: 60, gold: 20, runes: Math.random() < 0.5 ? 1 : 0 })}`, null);
}

// ---------------------------------------------------------------- the trap room
async function trap(G, it) {
  const S = G.S, d = G.field.def;
  if (used(G, it.id)) { await G.ui.say('', '寶箱已經打開了。', null); return; }
  // disarming: the party's speed against the area's level
  const spd = S.party.reduce((s, id) => s + heroStats(S, id).spd, 0) / Math.max(1, S.party.length), want = 10 + 0.42 * (d.alv || 1);
  const ch = Math.max(0.25, Math.min(0.92, 0.55 + (spd / want - 1) * 1.2)), pct = Math.round(ch * 100);
  await G.ui.sayKeep('', '寶箱前的地板上布滿了機關，縫隙裡藏著尖刺。\n怎麼辦？', null);
  const i = await G.ui.choose([{ label: `小心解除機關`, sub: `成功率 ${pct}%（看隊伍的速度）` }, { label: '硬闖過去', sub: '全隊受到傷害，一定拿得到' }, { label: '離開' }], { cls: 'small' });
  G.ui.closeKeep();
  if (i < 0 || i === 2) return;
  const hurt = (p) => { for (const id of S.party) { const h = S.heroes[id], mx = heroStats(S, id).hp; if (h.hp > 0) h.hp = Math.max(1, h.hp - Math.round(mx * p)); } G.ui.hud(); };
  let q = 1.6, msg = '';
  if (i === 0) {
    if (Math.random() < ch) { G.audio.sfx('ok'); msg = '機關解除了！寶箱裡的東西完好無缺。'; q = 2.2; }
    else { G.audio.sfx('hit'); hurt(0.3); msg = '失手了！尖刺從地板竄出，全隊受到重創……\n不過寶箱還是拿到了。'; q = 1.5; }
  } else { G.audio.sfx('hit'); hurt(0.18); msg = '你們硬是闖了過去，被尖刺劃得遍體鱗傷。'; q = 1.7; }
  markUsed(G, it.id); await it.setUsed?.(G);
  await G.ui.say('', `${msg}\n找到了 ${treasure(G, d.alv, { n: 2, quality: q, minRarity: 1, gold: 14 })}`, null);
}

// ---------------------------------------------------------------- the monster nest: three waves, then its hoard
async function nest(G, devId, from) {
  const S = G.S, d = G.field.def; if (used(G, devId)) return;
  const ok = await G.ui.yesno('魔物巢穴\n四周堆滿了白骨，深處傳來低吼聲。\n踏進去會連續遭遇三波魔物，每波之間只能喘口氣（回復 25%）；\n打倒所有魔物，就能拿到巢穴深處的寶藏。\n\n要踏進巢穴嗎？');
  if (!ok) { if (from === 'step') pushOut(G, devId); return; }
  const waves = [['pack', '第一波'], ['champion', '第二波：冠軍'], ['unique', '最後一波：巢穴之主']];
  for (let w = 0; w < waves.length; w++) {
    G.ui.toast(`<span style="color:#ff8a6a">${waves[w][1]}！</span>`, 2200);
    const res = await fightPack(G, elitePack(S, d, waves[w][0]), { noFlee: false });
    if (res === 'lose') return;
    if (res !== 'win') { await G.ui.say('', '你們逃出了巢穴……\n魔物們又聚集了起來。', null); pushOut(G, devId); return; }
    if (w < waves.length - 1) { // a breath between waves: a quarter of HP and MP back for everyone still standing
      for (const id of S.party) { const h = S.heroes[id], st = heroStats(S, id); if (h.hp > 0) { h.hp = Math.min(st.hp, h.hp + Math.round(st.hp * 0.25)); h.mp = Math.min(st.mp, h.mp + Math.round(st.mp * 0.25)); } }
      G.ui.toast('<span style="color:#8aff9a">喘口氣……HP 與 MP 回復 25%</span>', 1800);
    }
  }
  markUsed(G, devId);
  const it = G.field.built.interact.find(x => x.kind === 'dev' && x.id === devId); await it?.setUsed?.(G);
  G.audio.sfx('chest');
  await G.ui.say('', `巢穴安靜了下來。\n在白骨堆的深處找到了魔物們囤積的寶藏：\n${treasure(G, d.alv, { n: 4, quality: 2.6, minRarity: 1, mf: 80, gold: 30, runes: 2 })}`, null);
}
// step back out of the nest's ground (said no, or ran away)
function pushOut(G, devId) {
  const f = G.field, o = f.def.objs.find(x => x.k === 'event' && x.nest === devId); if (!o) return;
  const p = f.player, inside = (i, j) => i >= o.x && i < o.x + o.w && j >= o.z && j < o.z + o.d;
  let best = null, bd = 1e9;
  for (let j = o.z - 3; j < o.z + o.d + 3; j++) for (let i = o.x - 3; i < o.x + o.w + 3; i++) {
    const c = f.map.at(i, j); if (!c || c.block || inside(i, j)) continue;
    const dd = (i + 0.5 - p.x) ** 2 + (j + 0.5 - p.z) ** 2; if (dd < bd) { bd = dd; best = [i, j]; }
  }
  if (best) f.placePlayer(best[0], best[1], p.dir);
}

// ---------------------------------------------------------------- the trapped merchant
async function merchant(G) {
  const S = G.S, f = G.field, o = f.def.objs.find(x => x.id === 'tmerchant'); if (!o) return;
  const id = o.dev, d = f.def;
  if (!used(G, id + ':free')) {
    await G.ui.say('受困的商人', '救、救命！我被這些魔物關在籠子裡了……\n幫我把牠們趕走，我就把壓箱底的好貨賣給你！', 'merchant');
    if (!await G.ui.yesno('要救出商人嗎？（看守的精英魔物會撲上來）')) return;
    const res = await fightPack(G, elitePack(S, d, 'champion'));
    if (res !== 'win') return;
    markUsed(G, id + ':free'); f.built.props.find(p => p.id === id + ':cage')?.mesh && (f.built.props.find(p => p.id === id + ':cage').mesh.visible = false);
    G.audio.sfx('item');
    await G.ui.say('受困的商人', '得救了！謝謝你們！\n說好的，這些是我壓箱底的貨，只賣給你們，而且打八折。\n不過我一收攤就要離開這鬼地方了。', 'merchant');
  }
  // his stock: rare or better, a little above the area, kept in the save until he leaves
  if (!S.tmShop || S.tmShop.id !== id) {
    for (const g of S.tmShop?.goods || []) if (!S.items[g]) dropLoot(S, g);
    const lv = d.alv + 3, goods = [];
    for (let i = 0; i < 4; i++) goods.push(rollItem(S, lv, { quality: 3 * (d.lootQ || 1), minRarity: i === 0 ? 3 : 2 }));
    S.tmShop = { id, goods };
  }
  const price = (g) => Math.round((GEAR[g].price || 100) * 0.8);
  for (;;) {
    const list = S.tmShop.goods.filter(g => GEAR[g]);
    const extra = [{ k: 'i_respec', p: 9000 }, { k: 'i_restat', p: 9000 }].filter(x => ITEMS[x.k]);
    const rows = [...list.map(g => ({ label: gname(g), sub: `${price(g)} G` })), ...extra.map(x => ({ label: ITEMS[x.k].name, sub: `${x.p} G` })), { label: '不買了（商人會離開）' }];
    const k = await G.ui.choose(rows, { title: `受困的商人　<span class="gil">${S.gil} G</span>`, info: (j) => j < list.length ? (G.ui.gearHTML?.(list[j]) || '') : j < list.length + extra.length ? `<div class="gi">${ITEMS[extra[j - list.length].k].desc || ''}</div>` : '<div class="gi">商人收拾好行李，就會離開這一層。</div>' });
    if (k < 0 || k === rows.length - 1) {
      if (k < 0 && !await G.ui.yesno('不買了嗎？商人會收攤離開。')) continue;
      break;
    }
    if (k < list.length) { const g = list[k]; if (S.gil < price(g)) { G.audio.sfx('error'); G.ui.toast('金幣不足'); continue; } S.gil -= price(g); addItem(S, g, 1); S.tmShop.goods = S.tmShop.goods.filter(x => x !== g); G.audio.sfx('item'); continue; }
    const x = extra[k - list.length]; if (S.gil < x.p) { G.audio.sfx('error'); G.ui.toast('金幣不足'); continue; }
    S.gil -= x.p; addItem(S, x.k, 1); G.audio.sfx('item');
  }
  for (const g of S.tmShop.goods) if (!S.items[g]) dropLoot(S, g);
  S.tmShop = null; markUsed(G, id + ':sold');
  await G.ui.say('受困的商人', '後會有期！願你們滿載而歸。', 'merchant');
  f.removeNpc('tmerchant'); G.ui.hud();
}

// ---------------------------------------------------------------- wiring
export function interactDev(G, it) {
  if (it.ev === 'shrine') return shrine(G, it);
  if (it.ev === 'curse') return cursed(G, it);
  if (it.ev === 'trap') return trap(G, it);
  if (it.ev === 'nest') return nest(G, it.id, 'touch');
}
// after a level is (re)built: show what was already used, take away a merchant who has left
export function restoreDevs(G) {
  const f = G.field; if (!f.built) return;
  for (const it of f.built.interact) if (it.kind === 'dev' && used(G, it.id)) it.setUsed?.(G, true);
  for (const o of f.def.objs || []) if (o.id === 'tmerchant') {
    if (used(G, o.dev + ':free')) { const p = f.built.props.find(p => p.id === o.dev + ':cage'); if (p) p.mesh.visible = false; }
    if (used(G, o.dev + ':sold')) f.removeNpc('tmerchant');
  }
}
export function setupEvents(G) {
  G.story.TALK.tmerchant = () => merchant(G);
  G.story.EV.nest = (o) => nest(G, o.nest, 'step');
  // the blessings in the corner of the screen, next to the gold
  const hud0 = G.ui.hud.bind(G.ui);
  G.ui.hud = (...a) => { const r = hud0(...a); shrineHud(G); return r; };
}
export function shrineHud(G) {
  let e = document.getElementById('hudshrine');
  if (!e) { const b = document.getElementById('hudbottom'); if (!b) return; e = document.createElement('div'); e.id = 'hudshrine'; b.appendChild(e); }
  const list = activeShrines(G.S);
  e.innerHTML = list.map(b => { const B = SHRINES[b.k]; return `<span title="${B.n}：${B.d}" style="--c:${B.c}"><i></i>${B.n.replace('神殿', '')}<b>${b.n}</b>場</span>`; }).join('');
  e.style.display = list.length ? '' : 'none';
}

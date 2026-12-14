// Relic Depths II: the windows for the new systems, added to the UI class like menus.js does:
// rows in the formation, skill runes, the paragon board and enchanting at the smith.
import { UI, portrait } from './ui.js?v=4';
import { HEROES, SKILLS, GEAR, ITEMS } from './data.js?v=1';
import { skillsOf, artsOf, spellsOf } from './party.js?v=1';
import { rowOf, setRow, ROW_N, ROW_TEXT, SRUNES, runeOf, socketSkillRune, withRune, baseSkill, COMBOS, clsOfHero, PARAGON, PARAGON_NEXT, paragon, spendParagon, resetParagon } from './tactics.js?v=1';
import { CLASSES } from './classes.js?v=1';
import { canEnchant, enchantCost, enchantRolls, enchantPreview, applyEnchant, affixName } from './loot.js?v=1';
import { runeIcon } from './art2.js?v=1';
import { SEVEN, SEVEN_ORDER, FORM_N, sevenState, sevenLevel, sevenWhere } from './seven.js?v=1';
import { renderPortrait } from './paperdoll.js?v=1';

const P = UI.prototype;
const col = (g) => `<span style="color:${g?.rarColor || '#fff'}">${g?.name || '?'}</span>`;

// ---------------------------------------------------------------- formation: order and rows
P.formationMenu = async function () {
  const S = this.S;
  for (;;) {
    const all = [...S.party, ...S.reserve];
    const i = await this.choose(all.map((id, k) => ({ label: (k < S.party.length ? '' : '（待命）') + HEROES[id].name, sub: (k === 0 ? '隊長・' : '') + ROW_N[rowOf(S, id)], icon: portrait(id) })), {
      title: '隊伍編成・陣型',
      info: `<p>前四人上場戰鬥，第一位是隊長（地圖上顯示的角色）。待命的隊員也會得到一半的經驗值。</p><p><b style="color:#ffb08a">${ROW_TEXT.front}</b></p><p><b style="color:#a8c8ff">${ROW_TEXT.back}</b></p>${this.comboHelp()}`,
    });
    if (i < 0) return;
    const id = all[i], row = rowOf(S, id);
    const a = await this.choose([{ label: `改到${row === 'back' ? '前排' : '後排'}`, sub: `目前：${ROW_N[row]}` }, { label: '和別人交換順序' }], { title: HEROES[id].name });
    if (a === 0) { setRow(S, id, row === 'back' ? 'front' : 'back'); this.G.audio.sfx('item'); continue; }
    if (a !== 1) continue;
    const j = await this.choose(all.map((x, k) => ({ label: HEROES[x].name, sub: k === i ? '◀' : '', icon: portrait(x) })), { title: `和誰交換「${HEROES[id].name}」？` });
    if (j < 0 || j === i) continue;
    [all[i], all[j]] = [all[j], all[i]];
    S.party = all.slice(0, Math.min(4, all.length)); S.reserve = all.slice(4);
    this.G.field.setLeader(S.party[0]);
  }
};
// the combo skills this party can use, and the ones a new hire would open
P.comboHelp = function () {
  const S = this.S, have = new Set(S.party.map(clsOfHero));
  const rows = COMBOS.map(C => { const ok = C.pair.every(c => have.has(c)); return `<div style="opacity:${ok ? 1 : 0.5}">${ok ? '✦' : '・'} <b style="color:${ok ? '#ffd23a' : '#ccc'}">${C.name}</b>　${C.pair.map(c => CLASSES[c].name).join('＋')}　<span class="dim">${C.desc}</span></div>`; });
  return `<p style="margin-top:10px"><b>連攜技</b>：兩個搭檔職業同時上場，戰鬥中連攜值滿了就能一起出招。</p><div style="font-size:13px;line-height:1.6">${rows.join('')}</div>`;
};

// ---------------------------------------------------------------- skill runes
P.skillRuneMenu = async function (pre) {
  const S = this.S; const id = pre || await this.heroPick('技能符石', true); if (!id) return;
  let start = 0;
  for (;;) {
    const sk = skillsOf(S, id), list = [...new Set([...sk.own, ...artsOf(S, id), ...spellsOf(S, id)])].filter(s => SKILLS[s] && !SKILLS[s].passive && ['phys', 'mag', 'heal'].includes(SKILLS[s].type));
    if (!list.length) { await this.info('<p>這位角色還沒有能鑲符石的主動技能。</p><p>先在技能樹學會攻擊、魔法或回復技能。</p>', '技能符石'); return; }
    const owned = Object.keys(SRUNES).filter(r => S.items[r] > 0);
    const i = await this.choose(list.map(s => { const r = runeOf(S, id, s); return { label: SKILLS[s].name, sub: r ? `<span style="color:${SRUNES[r].col}">◆ ${SRUNES[r].name}</span>` : '<span class="dim">（空）</span>' }; }), {
      title: `技能符石　${HEROES[id].name}`, start,
      info: (k) => { const s = list[k], r = runeOf(S, id, s), D = withRune(S, id, s, SKILLS[s]); return `<p><b>${SKILLS[s].name}</b>　<span class="dim">${SKILLS[s].desc || ''}</span></p>${r ? `<p style="color:${SRUNES[r].col}">◆ ${SRUNES[r].name}：${SRUNES[r].desc}</p><p class="dim">現在：威力 ×${(D.pow || 0).toFixed(2)}${D.hits > 1 ? ` ×${D.hits}次` : ''}　MP ${D.mp || 0}　${D.tgt === 'enemies' ? '全體' : '單體'}</p>` : ''}<p class="dim">背包裡的技能符石：${owned.map(o => `${SRUNES[o].name}×${S.items[o]}`).join('、') || '沒有'}</p><p class="dim">每個主動技能可以鑲一顆符石，隨時可以換下來放回背包。符石從怪物身上掉落，精英和首領比較常掉；賭徒也會賣。</p>`; },
    });
    if (i < 0) return; start = i;
    const s = list[i], cur = runeOf(S, id, s), D0 = SKILLS[s];
    const fit = Object.keys(SRUNES).filter(r => S.items[r] > 0 && SRUNES[r].fits(D0));
    const opts = [...(cur ? [{ label: '取下符石', sub: SRUNES[cur].name }] : []), ...fit.map(r => ({ label: `<span style="color:${SRUNES[r].col}">${SRUNES[r].name}</span>`, sub: '×' + S.items[r], icon: runeIcon(SRUNES[r].ch, SRUNES[r].col), desc: SRUNES[r].desc }))];
    if (!opts.length) { this.toast('沒有適合這個技能的符石'); continue; }
    const j = await this.choose(opts, { title: `鑲進「${D0.name}」`, info: (k) => { const r = cur ? (k === 0 ? null : fit[k - 1]) : fit[k]; return r ? `<p>${SRUNES[r].desc}</p>` : '<p>把符石放回背包。</p>'; } });
    if (j < 0) continue;
    const r = cur ? (j === 0 ? null : fit[j - 1]) : fit[j];
    socketSkillRune(S, id, s, r); this.G.audio.sfx('item');
  }
};

// ---------------------------------------------------------------- paragon
P.paragonMenu = async function () {
  const S = this.S, Pg = paragon(S), keys = Object.keys(PARAGON);
  let start = 0;
  for (;;) {
    const top = Math.max(...Object.values(S.heroes).map(h => h.lv));
    const rows = keys.map(k => { const D = PARAGON[k], n = Pg.pts[k] || 0; return { label: D.n, sub: `${n}/${D.cap}　+${Math.round(n * D.per * 1000) / 10}${D.unit}`, disabled: Pg.free <= 0 || n >= D.cap }; });
    rows.push({ label: '重新分配', sub: '免費' });
    const i = await this.choose(rows, {
      title: `巔峰等級 ${Pg.lv}　<span class="gil">剩餘點數 ${Pg.free}</span>`, start,
      info: `<p>角色到達 Lv 99 之後，得到的經驗值會累積成「巔峰經驗」。每升一級巔峰等級，得到 1 點巔峰點數。</p><p>巔峰點數由整個隊伍共用：每一位角色（包括之後招募的傭兵）都會得到加成。</p><p>下一級：${Pg.exp.toLocaleString()} / ${PARAGON_NEXT(Pg.lv).toLocaleString()}</p>${top < 99 ? `<p class="dim">目前最高等級 Lv ${top}：到 Lv 99 才會開始累積。</p>` : ''}`,
    });
    if (i < 0) return; start = i;
    if (i === keys.length) { resetParagon(S); this.toast('巔峰點數已全部退回'); continue; }
    if (spendParagon(S, keys[i])) this.G.audio.sfx('item');
  }
};

// ---------------------------------------------------------------- enchanting at the smith
P.enchantMenu = async function (owned, parse) {
  const S = this.S;
  for (;;) {
    const list = owned().filter(o => canEnchant(S, parse(o.id).base));
    if (!list.length) { await this.info('<p>附魔只能用在魔法（藍）和稀有（黃）裝備上。</p>', '附魔'); return; }
    const i = await this.choose(list.map(o => { const sp = S.loot[parse(o.id).base]; return { label: col(GEAR[o.id]), sub: (o.where ? HEROES[o.where[0]].name + '裝備中' : '背包') + (sp.ench != null ? '・已附魔' : '') }; }), {
      title: `附魔：選擇裝備　<span class="gil">${S.gil} G</span>`, info: (k) => this.gearHTML(list[k].id) + '<p class="dim">選一條詞綴重骰：會出現兩個新的同類詞綴（前綴換前綴、後綴換後綴），從新的兩個和原本的之中挑一個。附魔過的裝備之後只能再附魔同一條詞綴。</p>',
    });
    if (i < 0) return;
    const o = list[i], uid = parse(o.id).base, sp = S.loot[uid];
    const idxs = sp.a.map((_, k) => k).filter(k => sp.ench == null || k === sp.ench);
    const k = idxs.length === 1 ? 0 : await this.choose(idxs.map(x => ({ label: affixName(sp.a[x]), sub: sp.ench === x ? '已附魔' : '' })), { title: '要重骰哪一條詞綴？', info: this.gearHTML(o.id) });
    if (k < 0) continue;
    const idx = idxs[k], cost = enchantCost(S, uid);
    if (S.gil < cost) { this.toast(`需要 ${cost} G`); continue; }
    const rolls = enchantRolls(S, uid, idx);
    if (!rolls.length) { this.toast('這條詞綴沒有其他可以換的詞綴'); continue; }
    S.gil -= cost; this.G.audio.sfx('item');
    const cands = [sp.a[idx], ...rolls], keys = cands.map((a, n) => enchantPreview(S, uid, idx, a, n));
    let j = -1;
    while (j < 0) j = await this.choose(cands.map((a, n) => ({ label: (n === 0 ? '保留：' : '新：') + affixName(a), sub: n === 0 ? '原本的' : '' })), { title: `附魔（已付 ${cost} G）：選一個`, info: (n) => this.gearHTML(keys[n]), cancel: false });
    if (j > 0) { applyEnchant(S, uid, idx, cands[j]); this.toast(`附魔完成：${affixName(cands[j])}`); } else this.toast('保留了原本的詞綴');
    for (const key of keys) delete GEAR[key];
  }
};

// ---------------------------------------------------------------- the seven heroes: who they are, how strong, where
P.sevenMenu = async function () {
  const S = this.S; sevenState(S);
  const rows = SEVEN_ORDER.map(id => { const H = SEVEN[id], s = S.seven[id]; return { label: `<span style="color:${H.aura}">${H.title}${H.n}</span>`, sub: `Lv ${sevenLevel(S, id)}${s.over ? '+' + s.over : ''}・${FORM_N[s.form]}`, icon: portrait(H.look) }; });
  const info = (i) => { const id = SEVEN_ORDER[i], H = SEVEN[id], s = S.seven[id], E = SEVEN[id].acts.slice(0, s.form + 1).flat().map(a => SKILLS[a[0]]?.name).filter(Boolean);
    return `<div class="st"><img class="st-big" src="${renderPortrait(H.look, 'full')}"><div><h3 style="color:${H.aura}">${H.n} <small>${H.full}</small></h3>
      <div>Lv ${sevenLevel(S, id)}${s.over ? ' ＋' + s.over : ''}　${FORM_N[s.form]}形態　（成長 ${Math.floor(s.xp)}）</div>
      <div>所在：${sevenWhere(S, id)}</div><div>擊敗他 ${s.beaten} 次・敗給他 ${s.wins} 次</div>
      <div class="st-sk">招式：${E.join('、')}</div><div>弱點：${H.weak.map(w => EL_N[w] || w).join('、')}</div><div class="st-bio">${H.bio}</div></div></div>`; };
  await this.choose(rows, { title: '七英雄　<small>在地城裡遊蕩，隨著每一場戰鬥成長</small>', info });
};
const EL_N = { fire: '火', ice: '冰', thunder: '雷', water: '水', wind: '風', earth: '土', light: '光', dark: '暗', sword: '劍', spear: '槍', bow: '弓', dagger: '短劍', axe: '斧' };

// The art gallery: every class, face, pose, outfit, monster and item of Relic Depths II, drawn by the game's own code
// so what you see here is what the game draws. Tabs: classes, faces and poses, outfits, monsters, items, before/after.
import { HEROES, GEAR, ITEMS, ENEMIES } from './data.js?v=1';
import './content.js?v=1';
import './beasts.js?v=1';
import { CLASSES, CLASS_ORDER } from './classes.js?v=1';
import { BASES, UNIQUES, SETS, SET_ITEMS, previewGear, canWear, RARITY } from './loot.js?v=1';
import { RUNES, runeColor } from './runes.js?v=1';
import { paperLook, gearLook, gearAccent } from './party.js?v=1';
import { renderPortrait, FACES } from './paperdoll.js?v=1';
import { renderWeaponIcon } from './voxel.js?v=1';
import { monsterPx, enemyPx } from './pixel.js?v=2';
import { BESTIARY_NEW, PREVIEW } from './monsters.js?v=1';
import { FAM_N, WTYPES } from './content.js?v=1';
import { ACTS } from './dungeon.js?v=1';
import { jewelIcon, runeIcon, bagIcon, signatureColors } from './art2.js?v=1';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const img = (src, w, cls = '') => src ? `<img src="${src}" style="width:${w}px" class="${cls}">` : `<div style="height:${w}px"></div>`;
const card = (pic, name, sub = '', extra = '') => `<div class="card">${extra}${pic}<b>${name}</b>${sub ? `<i>${sub}</i>` : ''}</div>`;
const tick = () => new Promise((r) => setTimeout(r, 0));

const FACE_N = { normal: '平常', blink: '眨眼', happy: '勝利', fierce: '攻擊', focus: '詠唱', hurt: '受傷', weak: '虛弱', ko: '倒下' };
// battle poses (voxel.js POSES): idle 0, ready 2, strike 3, cast 4, hurt 5, ko 6, guard 7, win 8, item 9, weak 10
const POSE_LIST = [[0, '待機', null], [2, '備戰', 'fierce'], [3, '攻擊', 'fierce'], [4, '詠唱', 'focus'], [7, '防禦', 'fierce'], [9, '用道具', null], [5, '受傷', 'hurt'], [10, '虛弱', 'weak'], [6, '倒下', 'ko'], [8, '勝利', 'happy']];

// ---------------------------------------------------------------- outfits: what a class looks like at each stage of the game
function baseFor(cls, slot, tier, type) {
  const ok = BASES.filter((b) => { const G = GEAR[b]; if (!G || G.slot !== slot || !canWear(cls, b)) return false; if (slot === 'hand') return type ? G.type === type : G.type !== 'shield'; return true; });
  const style = CLASSES[cls].styles[0];
  const pref = ok.filter((b) => !GEAR[b].style || GEAR[b].style === style);
  const pool = pref.length ? pref : ok;
  let best = null; for (const b of pool) if (!best || Math.abs(GEAR[b].tier - tier) < Math.abs(GEAR[best].tier - tier)) best = b;
  return best;
}
const ARMOR = ['head', 'body', 'arms', 'waist', 'legs', 'feet', 'back'];
function outfit(cls, tier, withArmor = true) {
  const C = CLASSES[cls], eq = { R: baseFor(cls, 'hand', tier, C.wpn) };
  if (C.shield && tier >= 1) eq.L = baseFor(cls, 'hand', tier, 'shield');
  if (withArmor) for (const sl of ARMOR) eq[sl] = baseFor(cls, sl, tier);
  return eq;
}
// a unique for every slot the class can wear (the highest level one), or the class's own set
function uniqueOutfit(cls) {
  const eq = {}, C = CLASSES[cls];
  const list = Object.values(UNIQUES).map((u) => previewGear('u', u.id)).filter((k) => canWear(cls, GEAR[k].base));
  for (const k of list.sort((a, b) => (GEAR[b].lvReq || 0) - (GEAR[a].lvReq || 0))) {
    const G = GEAR[k]; let sl = G.slot === 'hand' ? (G.type === 'shield' ? 'L' : 'R') : G.slot;
    if (sl === 'R' && G.type !== C.wpn && !C.weapons.includes(G.type)) continue;
    if (sl === 'L' && !C.shield) continue;
    if (sl === 'acc' || eq[sl]) continue;
    eq[sl] = k;
  }
  return eq;
}
function setOutfit(cls) {
  const own = Object.values(SETS).filter((s) => s.pieces.every((p) => canWear(cls, previewGear('s', p) && GEAR[previewGear('s', p)].base)));
  const mine = own.filter((s) => s.id.startsWith('s2_')).sort((a, b) => b.lv - a.lv);
  const pick = mine.find((s) => s.pieces.length >= 4) || own.sort((a, b) => b.lv - a.lv)[0];
  if (!pick) return { eq: {}, name: '' };
  const eq = {};
  for (const p of pick.pieces) { const k = previewGear('s', p), G = GEAR[k]; const sl = G.slot === 'hand' ? (G.type === 'shield' ? 'L' : 'R') : G.slot; if (sl !== 'acc') eq[sl] = k; }
  return { eq, name: pick.name };
}
const lookWith = (cls, eq) => paperLook({ heroes: { [cls]: { equip: eq } } }, cls, eq);

// ---------------------------------------------------------------- tabs
const TABS = [
  ['cls', '職業角色', classesTab], ['face', '表情與動作', facesTab], ['gear', '換裝', outfitsTab],
  ['mon', '怪物', monstersTab], ['item', '裝備物品', itemsTab], ['ba', '一代 vs 二代', beforeAfterTab],
];
async function show(id) {
  for (const b of document.querySelectorAll('nav button')) b.classList.toggle('on', b.dataset.t === id);
  history.replaceState(null, '', '#' + id);
  const m = $('#main'); m.innerHTML = '<div id="status">繪製中…</div>'; await tick();
  try { await TABS.find((t) => t[0] === id)[2](m); } catch (e) { console.error(e); m.innerHTML = `<pre>${esc(e.stack || e)}</pre>`; }
}
$('#tabs').innerHTML = TABS.map(([id, n]) => `<button data-t="${id}">${n}</button>`).join('');
$('#tabs').onclick = (e) => { const t = e.target.closest('button'); if (t) show(t.dataset.t); };
show(TABS.some((t) => '#' + t[0] === location.hash) ? location.hash.slice(1) : 'cls');

async function classesTab(m) {
  let h = '<h2>十種職業</h2><p class="sub">正面、背面、戰鬥姿勢（勝利）和頭像。地圖上轉身時紙片會翻面。</p><div class="grid" style="--w:400px">';
  for (const c of CLASS_ORDER) {
    const C = CLASSES[c], L = C.look;
    h += `<div class="card"><div class="row" style="justify-content:center">${img(renderPortrait(L, 'full'), 120)}${img(renderPortrait(L, 'back'), 120)}${img(renderPortrait(L, 'battle'), 120)}</div>
      ${img(renderPortrait(L, 'face'), 80)}<b style="color:${C.color}">${C.name}</b><i>${C.title}</i></div>`;
  }
  m.innerHTML = h + '</div>';
}

async function facesTab(m) {
  let h = '<h2>表情</h2><p class="sub">一代只有平常、眨眼、受傷三種。二代加了勝利、攻擊、詠唱、虛弱、倒下，戰鬥中會隨動作自動切換。</p>';
  for (const c of CLASS_ORDER) {
    const C = CLASSES[c], L = C.look;
    h += `<div class="cls"><header><b style="color:${C.color}">${C.name}</b><span>${C.title}</span></header><div class="row">`;
    for (const f of ['normal', 'blink', ...FACES.filter((x) => x !== 'ko' && x !== 'weak'), 'hurt', 'weak', 'ko']) h += card(img(renderPortrait(L, 'face', f), 80), FACE_N[f]);
    h += '</div><div class="row" style="margin-top:8px">';
    for (const [p, n, mood] of POSE_LIST) h += card(img(renderPortrait(L, 'full', mood, p), 84), n);
    h += '</div></div>';
    m.innerHTML = h + '<div id="status">繪製中…</div>'; await tick();
  }
  m.innerHTML = h;
}

async function outfitsTab(m) {
  let h = '<h2>換裝</h2><p class="sub">紙娃娃分層：武器、盾、頭盔、身體、手套、腰帶、褲子、鞋子、披風都會畫在身上。二代的暗金和套裝各有專屬配色，跟同階的一般裝備一眼就分得出來。</p>';
  const stages = [['初始', (c) => outfit(c, 0, false)], ['第一幕', (c) => outfit(c, 1)], ['第三幕', (c) => outfit(c, 4)], ['第五幕', (c) => outfit(c, 7)], ['神話・混沌', (c) => outfit(c, 9)], ['暗金', uniqueOutfit]];
  for (const c of CLASS_ORDER) {
    const C = CLASSES[c];
    h += `<div class="cls"><header><b style="color:${C.color}">${C.name}</b><span>${C.weapons.map((w) => WTYPES[w]?.n || w).join('・')}${C.shield ? '・盾' : ''}</span></header><div class="row">`;
    for (const [n, f] of stages) { const eq = f(c); h += card(img(renderPortrait(lookWith(c, eq), 'full'), 120), n, Object.values(eq).filter(Boolean).map((k) => GEAR[k].name).slice(0, 3).join('、')); }
    const so = setOutfit(c); if (so.name) h += card(img(renderPortrait(lookWith(c, so.eq), 'full'), 120), `<span class="r4">套裝</span>`, so.name);
    h += '</div></div>';
    m.innerHTML = h + '<div id="status">繪製中…</div>'; await tick();
  }
  m.innerHTML = h;
}

async function monstersTab(m) {
  const bosses = [...new Set([...ACTS.map((a) => a.boss), 'deadking', 'tgoblin'])].filter((id) => ENEMIES[id]);
  const fams = {};
  for (const id of BESTIARY_NEW) { const E = ENEMIES[id]; (fams[E.fam || 'other'] ||= []).push(id); }
  const pic = (id) => { try { const px = enemyPx(id, ENEMIES[id]), c = px.canvas(px.ext ? 3 : 1); c.className = 'pix'; return c; } catch (e) { return document.createElement('canvas'); } };
  m.innerHTML = `<h2>怪物</h2><p class="sub">共 ${BESTIARY_NEW.length} 種一般怪物和 ${bosses.length} 位首領。🆕 是二代新增的造型。怪物圖採用 <a href="https://opengameart.org/content/dungeon-crawl-32x32-tiles-supplemental" target="_blank">Dungeon Crawl Stone Soup</a> 的開源圖塊（CC0），感謝 Crawl 的美術們。</p><div id="mons"></div>`;
  const box = $('#mons');
  const section = async (title, ids, big) => {
    const t = document.createElement('h3'); t.textContent = `${title}（${ids.length}）`; box.appendChild(t);
    const g = document.createElement('div'); g.className = 'grid'; g.style.setProperty('--w', big ? '220px' : '150px'); box.appendChild(g);
    for (const id of ids.sort((a, b) => ENEMIES[a].lv - ENEMIES[b].lv)) {
      const E = ENEMIES[id], d = document.createElement('div'); d.className = 'card';
      const w = document.createElement('div'); w.className = 'monimg'; const c = pic(id); w.appendChild(c); d.appendChild(w);
      const scale = big ? 1.5 : 1; c.style.height = Math.min(big ? 190 : 120, c.height * scale) + 'px'; if (big) w.style.height = '190px';
      d.insertAdjacentHTML('beforeend', `<b>${esc(E.name)}</b><i>Lv ${E.lv}${E.el ? '・' + E.el : ''}${E.boss ? '・首領' : ''}</i>${PREVIEW.has(id) ? '<span class="new">🆕</span>' : ''}`);
      g.appendChild(d);
    }
    await tick();
  };
  await section('首領', bosses, true);
  for (const [f, ids] of Object.entries(fams)) await section(FAM_N[f] || f, ids);
}

async function itemsTab(m) {
  let h = '<h2>武器</h2><p class="sub">每種武器 8 階，從木頭、鐵、鋼到星鐵與龍骨，越高階裝飾越多。</p>';
  const wtypes = [...new Set(BASES.filter((b) => GEAR[b].slot === 'hand' && GEAR[b].type !== 'shield').map((b) => GEAR[b].type))];
  for (const t of wtypes) {
    const list = BASES.filter((b) => GEAR[b].type === t && GEAR[b].tier <= 7).sort((a, b) => GEAR[a].tier - GEAR[b].tier);
    h += `<h3>${WTYPES[t]?.n || t}</h3><div class="row">`;
    for (const b of list) { const f = gearLook(GEAR[b]); h += card(img(f.weapon ? renderWeaponIcon(f.weapon, f.weaponMetal, f.weaponAccent, f.weaponTier, 0) : '', 64), GEAR[b].name, `第 ${GEAR[b].tier + 1} 階`); }
    h += '</div>';
  }
  m.innerHTML = h; await tick();
  h += '<h2>盾與防具</h2><p class="sub">防具用假人穿上來看。重甲、輕甲、法袍三種樣式。</p>';
  for (const sl of ['hand', 'head', 'body', 'arms', 'feet', 'back']) {
    const list = BASES.filter((b) => GEAR[b].slot === sl && (sl !== 'hand' || GEAR[b].type === 'shield') && GEAR[b].tier <= 7).sort((a, b) => (GEAR[a].style || '').localeCompare(GEAR[b].style || '') || GEAR[a].tier - GEAR[b].tier);
    h += `<h3>${{ hand: '盾', head: '頭盔', body: '身體', arms: '手套', feet: '鞋子', back: '披風' }[sl]}</h3><div class="row">`;
    for (const b of list) { const G = GEAR[b]; h += card(img(renderPortrait({ skin: '#d8c0a8', hair: '#6a6a72', hairStyle: 'short', top: '#9a948a', legs: '#6a6660', boots: '#5a5048', eyes: '#3a3a44', ...gearLook(G) }, sl === 'head' ? 'face' : 'full'), sl === 'head' ? 64 : 60), G.name, G.style || ''); }
    h += '</div>'; m.innerHTML = h; await tick();
  }
  h += '<h2>戒指與項鍊 <span class="tag">二代新圖</span></h2><p class="sub">一代的飾品沒有圖。二代依階級換金屬和鑲座，寶石顏色跟著屬性或詞綴。</p><div class="row">';
  for (const b of BASES.filter((b) => GEAR[b].slot === 'acc')) { const G = GEAR[b]; h += card(img(jewelIcon(G.kind, G.tier), 64), G.name); }
  for (const el of ['#e8502a', '#7ad8f8', '#f0d040', '#5ad88a', '#9a4ae0']) h += card(img(jewelIcon('ring', 6, el), 64), '屬性戒指') + card(img(jewelIcon('amulet', 8, el), 64), '屬性項鍊');
  h += '</div>';
  h += '<h2>暗金</h2><p class="sub">每件暗金有自己的配色（深色底＋亮色點綴），穿在身上也看得出來。</p><div class="grid" style="--w:120px">';
  const uniq = Object.values(UNIQUES).sort((a, b) => a.lv - b.lv);
  for (const u of uniq) {
    const k = previewGear('u', u.id), G = GEAR[k]; let src = '';
    if (G.slot === 'hand' && G.type !== 'shield') { const f = gearLook(G); src = f.weapon ? renderWeaponIcon(f.weapon, f.weaponMetal, f.weaponAccent, f.weaponTier, 0) : ''; }
    else if (G.slot === 'acc') src = jewelIcon(G.kind === 'amulet' ? 'amulet' : 'ring', G.tier, signatureColors(G).a);
    else src = renderPortrait({ skin: '#d8c0a8', hair: '#6a6a72', hairStyle: 'short', top: '#9a948a', legs: '#6a6660', boots: '#5a5048', eyes: '#3a3a44', ...gearLook(G) }, G.slot === 'head' ? 'face' : 'full');
    h += card(img(src, 60), `<span class="r3">${esc(u.name)}</span>`, `Lv ${u.lv}`);
  }
  h += '</div>'; m.innerHTML = h; await tick();
  h += '<h2>符文 <span class="tag">二代新圖</span></h2><div class="row">';
  for (const r of RUNES) h += card(img(runeIcon(r.ch, runeColor(r.i), r.lv), 56), r.name, `Lv ${r.lv}`);
  h += '</div><h2>道具 <span class="tag">二代新圖</span></h2><div class="row" style="flex-wrap:wrap">';
  for (const [id, it] of Object.entries(ITEMS)) if (it.price && it.name && !/^x_/.test(id) && (it.use || /水|果|之書|鑰匙/.test(it.name)) && !it.teach) h += card(img(bagIcon(id, it.name), 56), it.name);
  m.innerHTML = h + '</div>';
}

async function beforeAfterTab(m) {
  m.innerHTML = `<h2>一代 vs 二代</h2><p class="sub">同一場戰鬥、同一個營地，左邊是一代，右邊是二代。</p>
    <div class="ba"><div class="card"><img src="art/rd1_battle.jpg"><b>一代</b><i>白色紙邊、人物較小、畫面偏霧</i></div><div class="card"><img src="art/rd2_battle.jpg"><b>二代</b><i>深色墨線、人物放大、霧變淡</i></div>
    <div class="card"><img src="art/rd1_class.jpg"><b>一代</b></div><div class="card"><img src="art/rd2_class.jpg"><b>二代</b></div></div>`;
}

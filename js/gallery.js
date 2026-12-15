// The art gallery: every class, face, pose, outfit, monster and item of Relic Depths II, drawn by the game's own code
// so what you see here is what the game draws. Tabs: classes, faces and poses, outfits, monsters, items, before/after.
import { HEROES, GEAR, ITEMS, ENEMIES } from './data.js?v=1';
import './content.js?v=1';
import './beasts.js?v=1';
import { CLASSES, CLASS_ORDER } from './classes.js?v=1';
import { BASES, UNIQUES, SETS, SET_ITEMS, previewGear, canWear, RARITY } from './loot.js?v=1';
import { RUNES, runeColor } from './runes.js?v=1';
import { paperLook, gearLook, gearAccent } from './party.js?v=1';
import { renderPortrait, FACES, styleOf, getDollStyle, setDollStyle } from './paperdoll.js?v=4';
import { renderWeaponIcon, isPaper } from './voxel.js?v=1';
import { renderBeast, hasBeast } from './paperbeast.js?v=1';
import { beastImg, pickArt } from './paintbeast.js?v=2';
import { monsterPx, enemyPx } from './pixel.js?v=2';
import { BESTIARY_NEW, PREVIEW } from './monsters.js?v=1';
import { FAM_N, WTYPES } from './content.js?v=1';
import { ACTS } from './dungeon.js?v=1';
import { jewelIcon, runeIcon, bagIcon, signatureColors } from './art2.js?v=1';
import { SEVEN, SEVEN_ORDER, FORM_N } from './seven.js?v=1';
import { SKILLS } from './data.js?v=1';
import { Audio, SONG_LIST, SONG_N, songInfo } from './audio.js?v=3';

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
  ['seven', '七英雄', sevenTab], ['mon', '怪物', monstersTab], ['item', '裝備物品', itemsTab], ['music', '音樂', musicTab], ['ba', '一代 vs 二代', beforeAfterTab],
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
  // trial of the hand-painted finish: the same paper doll, flat cel colours on the left, painted on the right
  const was = getDollStyle(), both = (L, mode, mood, pose) => { const r = {}; for (const st of ['flat', 'paint']) { setDollStyle(st); r[st] = renderPortrait(L, mode, mood, pose); } setDollStyle(was); return r; };
  let t = '<h2>畫風試作：手繪紙偶</h2><p class="sub">同一個紙娃娃、同樣的零件和關節，只換上色方式：每片紙依墨線做出立體明暗（光從右上來）、金屬有高光、陰影處加細斜線、整體加畫布顆粒並壓暗一點。左邊是原本，右邊是試作。換裝、走路、出招都不受影響。</p><div class="grid" style="--w:640px">';
  for (const c of CLASS_ORDER) {
    const C = CLASSES[c], L = C.look, f = both(L, 'full'), b = both(L, 'battle', null), fc = both(L, 'face', 'fierce');
    t += `<div class="card"><div class="row" style="justify-content:center;gap:6px">${img(f.flat, 120)}${img(b.flat, 120)}<span style="width:2px;align-self:stretch;background:#5a4a60"></span>${img(f.paint, 120)}${img(b.paint, 120)}</div>
      <div class="row" style="justify-content:center;gap:80px">${img(fc.flat, 80)}${img(fc.paint, 80)}</div><b style="color:${C.color}">${C.name}</b><i>左：原本　右：手繪</i></div>`;
  }
  m.innerHTML = t + '</div>';
  let h = '<h2>十種職業</h2><p class="sub">正面、背面、戰鬥姿勢（勝利）和頭像。地圖上轉身時紙片會翻面。</p><div class="grid" style="--w:400px">';
  for (const c of CLASS_ORDER) {
    const C = CLASSES[c], L = C.look;
    h += `<div class="card"><div class="row" style="justify-content:center">${img(renderPortrait(L, 'full'), 120)}${img(renderPortrait(L, 'back'), 120)}${img(renderPortrait(L, 'battle'), 120)}</div>
      ${img(renderPortrait(L, 'face'), 80)}<b style="color:${C.color}">${C.name}</b><i>${C.title}</i></div>`;
  }
  m.innerHTML += h + '</div>';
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
  // every weapon's attack in two beats: the wind-up and the blow (shots, arrows and spells leave from the weapon's tip in battle)
  h += '<h2>武器出招</h2><p class="sub">每種武器都有自己的動作，分成「架勢」和「出招」兩拍：槍枝雙手平舉瞄準，開火時槍口閃光、往上後座、彈殼跳出，子彈由槍口射出；弓先搭箭拉弦，放箭後箭從弓上飛出；斧、鎚、大劍高舉過頭再劈下；長槍收在腰間再刺出；法杖舉起後杖頭指向敵人，法術從杖頭的寶珠發出。</p><div class="row" style="flex-wrap:wrap">';
  const W8 = [['gun', '槍'], ['bow', '弓'], ['sword', '劍'], ['katana', '刀'], ['dagger', '短刃'], ['spear', '長槍'], ['axe', '斧'], ['hammer', '鎚'], ['greatsword', '大劍'], ['knuckle', '拳套'], ['whip', '鞭'], ['boomerang', '迴旋鏢'], ['staff', '法杖'], ['tome', '魔導書']];
  const base = CLASSES.gunner.look;
  for (const [w, n] of W8) {
    const L = { ...base, hat: null, weapon: w, weaponTier: 3 }, st = styleOf(w);
    h += `<div class="card"><div class="row" style="justify-content:center;flex-wrap:nowrap">${img(renderPortrait(L, 'full', 'fierce', st + ':wind'), 84)}${img(renderPortrait(L, 'full', 'fierce', st + ':hit'), 84)}</div><b>${n}</b><i>架勢 → 出招</i></div>`;
  }
  h += '</div>';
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
  const paper = (id) => isPaper() && hasBeast(ENEMIES[id].kind) && !ENEMIES[id].look;
  const pic = (id, big) => { try { const im = isPaper() && !ENEMIES[id].look && beastImg(ENEMIES[id], id, { w: big ? 220 : 150, h: big ? 190 : 128 }); if (im) return im; if (paper(id)) { const c = renderBeast(ENEMIES[id], id, { w: big ? 220 : 150, h: big ? 190 : 128 }); c.className = 'beast'; return c; } const px = enemyPx(id, ENEMIES[id]), c = px.canvas(px.ext ? 3 : 1); c.className = 'pix'; return c; } catch (e) { console.error(id, e); return document.createElement('canvas'); } };
  m.innerHTML = `<h2>怪物</h2><p class="sub">共 ${BESTIARY_NEW.length} 種一般怪物和 ${bosses.length} 位首領。🆕 是二代新增的造型。怪物是暗黑幻想風的原創彩繪（和「怪物圖庫」的幻想風同一套畫法，在本機用開源模型 Animagine XL 4.0 繪製），立在戰場上像立牌：會呼吸、搖晃，飛行的會上下浮動，蓄力時往後仰、攻擊時往前撲、施法時發光升起，被打中會震動閃紅，倒下時整張往後倒。還沒有專屬畫作的怪物借用同家族的畫，換成自己的顏色。（3D 方塊模式仍使用 <a href="https://opengameart.org/content/dungeon-crawl-32x32-tiles-supplemental" target="_blank">Dungeon Crawl Stone Soup</a> 的開源圖塊。）</p><div id="mons"></div>`;
  const box = $('#mons');
  // every family once, in the four beats of a battle: at rest, the wind-up, the blow, the flinch
  if (isPaper()) {
    const t = document.createElement('h3'); t.textContent = '怪物動作（待機 → 蓄力 → 攻擊 → 受傷）'; box.appendChild(t);
    const g = document.createElement('div'); g.className = 'grid'; g.style.setProperty('--w', '330px'); box.appendChild(g);
    const seen = new Set();
    for (const [id, E] of Object.entries(ENEMIES)) {
      if (E.look || seen.has(E.kind) || !(pickArt(E, id) || hasBeast(E.kind))) continue; seen.add(E.kind);
      const d = document.createElement('div'); d.className = 'card'; const r = document.createElement('div'); r.className = 'row'; r.style.cssText = 'justify-content:center;flex-wrap:nowrap;gap:0';
      for (const pose of ['idle', 'wind', 'strike', 'hurt']) { const c = beastImg(E, id, { w: 80, h: 72, pose }) || renderBeast(E, id, { w: 80, h: 72, pose }); c.style.width = '80px'; r.appendChild(c); }
      d.appendChild(r); d.insertAdjacentHTML('beforeend', `<b>${esc(E.name)}</b><i>${esc(FAM_N[E.fam] || E.kind)}</i>`); g.appendChild(d);
    }
    await tick();
  }
  const section = async (title, ids, big) => {
    const t = document.createElement('h3'); t.textContent = `${title}（${ids.length}）`; box.appendChild(t);
    const g = document.createElement('div'); g.className = 'grid'; g.style.setProperty('--w', big ? '220px' : '150px'); box.appendChild(g);
    for (const id of ids.sort((a, b) => ENEMIES[a].lv - ENEMIES[b].lv)) {
      const E = ENEMIES[id], d = document.createElement('div'); d.className = 'card';
      const w = document.createElement('div'); w.className = 'monimg'; const c = pic(id, big); w.appendChild(c); d.appendChild(w);
      const scale = big ? 1.5 : 1; c.style.height = Math.min(big ? 190 : 120, c.height * (c.className === 'beast' ? 1 : scale)) + 'px'; if (big) w.style.height = '190px';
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

// ---------------------------------------------------------------- the seven heroes
async function sevenTab(m) {
  let h = '<h2>七英雄</h2><p class="sub">很久以前走進深淵、又以另一種樣子回來的七位英雄。他們在地城各層之間遊蕩，地圖上看得到他們走來走去；隊伍每打一場戰鬥，他們就跟著成長一點，等級越高越往深處走。碰到他們就能挑戰。被打倒的英雄會離開去休養，之後以下一個形態回來（甦醒→覺醒→狂化→終焉），招式也會變多；打贏你們的話，他們會變得更強。</p>';
  for (const id of SEVEN_ORDER) {
    const H = SEVEN[id], L = H.look;
    const forms = H.acts.map((a, i) => `<span class="tag" style="color:${['#e8e0d0', '#8ac8ff', '#ff8a4a', '#ff3a6a'][i]}">${FORM_N[i]}</span> ${a.map(x => SKILLS[x[0]]?.name).filter(Boolean).join('、')}`).join('<br>');
    h += `<div class="cls"><header><b style="color:${H.aura}">${H.title}${H.n}</b><span>${H.full}・初登場 Lv ${H.lv}・弱點 ${H.weak.map((w) => EL7[w] || w).join('、')}</span></header>
      <div class="row">${card(img(renderPortrait(L, 'full'), 110), '正面')}${card(img(renderPortrait(L, 'back'), 110), '背面')}${card(img(renderPortrait(L, 'battle'), 110), '戰鬥')}${card(img(renderPortrait(L, 'face', 'fierce'), 80), '頭像')}
      <div class="card" style="text-align:left;max-width:520px;flex:1"><i style="font-size:13px;color:var(--ink)">${H.bio}</i><div style="margin-top:6px;font-size:12px">${forms}</div><div style="margin-top:6px;font-size:12px;color:var(--dim)">「${H.lines[0]}」</div></div></div></div>`;
    m.innerHTML = h + '<div id="status">繪製中…</div>'; await tick();
  }
  m.innerHTML = h;
}

// ---------------------------------------------------------------- music: every song, played by the game's own synthesiser
let AU = null, AN = null, playing = null;
const EL7 = { fire: '火', ice: '冰', thunder: '雷', water: '水', wind: '風', earth: '土', light: '光', dark: '暗', sword: '劍', spear: '槍', bow: '弓', dagger: '短劍', axe: '斧' };
async function musicTab(m) {
  const list = SONG_LIST(), fresh = list.filter((k) => SONG_N[k]?.[2]), old = list.filter((k) => !SONG_N[k]?.[2]);
  const inst = (k) => { const S = songInfo(k), set = new Set(); for (const P of S.parts || [S]) { const st = { ...(S.style || {}), ...(P.style || {}) }; for (const x of [st.lead, st.ctrInst, st.pad === true ? 'pad' : st.pad, st.arpInst || (st.arp ? 'pluck' : null), st.ostinato ? 'spicc' : null, st.stabs ? 'brass' : null, st.drums]) if (x) set.add(x); } return [...set]; };
  const IN = { strings: '弦樂', cello: '大提琴', spicc: '斷奏弦樂', brass: '銅管', horn: '法國號', choir: '合唱', organ: '管風琴', harpsi: '大鍵琴', celesta: '鋼片琴', bell: '鐘', flute: '長笛', ocarina: '陶笛', piano: '鋼琴', pluck: '撥弦', pulse: '脈衝', square: '方波', pad: '合成鋪底', taiko: '太鼓', battle: '戰鼓', epic: '定音鼓', march: '進行曲鼓', light: '輕鼓', tom: '通鼓', anvil: '鐵砧', swell: '定音鼓與漸強鈸', shaker: '沙鈴', waltz: '圓舞曲' };
  const row = (k) => { const S = songInfo(k), N = SONG_N[k] || [k, ''], parts = (S.parts || [S]).length, bars = (S.parts || [S]).reduce((a, P) => a + P.chords.length, 0);
    return `<div class="card song" data-k="${k}" style="text-align:left;cursor:pointer">${N[2] ? '<span class="new">NEW</span>' : ''}<b style="margin-top:${N[2] ? 12 : 0}px">▶ ${N[0]}</b><i>${N[1]}・${S.bpm} BPM・${S.per === 3 ? '3/4 拍' : '4/4 拍'}・${parts} 段 ${bars} 小節</i><i>${inst(k).map((x) => IN[x] || x).join('、')}</i></div>`; };
  m.innerHTML = `<h2>音樂</h2><p class="sub">遊戲裡所有的音樂都是程式即時合成演奏的（Web Audio），沒有音檔。二代新寫了六首，並且升級了合成器：大提琴、斷奏弦樂、管風琴、大鍵琴、太鼓、沙鈴、反向鈸，樂曲可以分成好幾段、每段換配器，演奏時加了一點人味（時間和力度的微小變化）。點一首來聽，再點一次停止。</p>
    <canvas id="viz" width="900" height="90" style="width:100%;max-width:900px;height:90px;background:#120d16;border:1px solid var(--line);border-radius:10px;display:block;margin:6px 0 14px"></canvas>
    <h3>二代新曲</h3><div class="grid" style="--w:260px">${fresh.map(row).join('')}</div><h3>一代沿用</h3><div class="grid" style="--w:260px">${old.map(row).join('')}</div>`;
  const viz = m.querySelector('#viz'), g = viz.getContext('2d');
  m.querySelectorAll('.song').forEach((el) => el.onclick = () => {
    if (!AU) { AU = new Audio(); AU.init(); AN = AU.ctx.createAnalyser(); AN.fftSize = 2048; AU.master.connect(AN); AU.setVol(0.9, 0.5); }
    AU.ctx.resume();
    const k = el.dataset.k, stop = playing === k; playing = stop ? null : k; AU.music(stop ? null : k);
    m.querySelectorAll('.song').forEach((e) => { e.style.borderColor = e.dataset.k === playing ? 'var(--gold)' : ''; e.querySelector('b').textContent = (e.dataset.k === playing ? '■ ' : '▶ ') + (SONG_N[e.dataset.k]?.[0] || e.dataset.k); });
  });
  const data = new Uint8Array(1024);
  const draw = () => {
    if (!document.body.contains(viz)) { if (AU && playing) { AU.music(null); playing = null; } return; }
    g.fillStyle = '#120d16'; g.fillRect(0, 0, viz.width, viz.height);
    if (AN) { AN.getByteFrequencyData(data); const n = 120; for (let i = 0; i < n; i++) { const v = data[Math.floor(Math.pow(i / n, 1.8) * 700) + 2] / 255, x = i * viz.width / n; g.fillStyle = `hsl(${40 - v * 40}, 80%, ${30 + v * 40}%)`; g.fillRect(x + 1, viz.height - v * viz.height, viz.width / n - 2, v * viz.height); } }
    requestAnimationFrame(draw);
  };
  draw();
}

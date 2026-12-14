// node tools/mechtest.mjs [outdir] : plays the Relic Depths II battle systems headlessly and checks them
// rows, combo skills, skill runes, paragon, enchanting; screenshots a battle with a full combo gauge
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || ROOT;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && !m.text().includes('404') && errs.push(m.text()));
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' }[path.extname(f)] }); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
await page.goto('http://local.test/index.html'); await sleep(2500);
await page.evaluate(() => { localStorage.clear(); document.querySelector('#title button[data-v=new]').click(); }); await sleep(2000);
await page.keyboard.press('KeyZ'); await sleep(2500);
for (let i = 0; i < 8; i++) { await page.keyboard.press('KeyZ'); await sleep(300); }
const r1 = await page.evaluate(async () => {
  const P = await import('/js/party.js?v=1'), T = await import('/js/tactics.js?v=1'), L = await import('/js/loot.js?v=1'), D = await import('/js/data.js?v=1');
  const M = await import('/js/menus.js?v=2'); const S = CE.S; for (const c of ['paladin', 'sorc', 'druid']) { P.addHero(S, c, 30); M.autoBuild(S, c); } S.heroes.barb.lv = 30;
  for (const id of S.party) { const st = P.heroStats(S, id); S.heroes[id].hp = st.hp; S.heroes[id].mp = st.mp; }
  const rows = Object.fromEntries(S.party.map(id => [id, T.rowOf(S, id)]));
  // a rune in the sorceress's first attack spell
  const sp = [...P.spellsOf(S, 'sorc'), ...P.skillsOf(S, 'sorc').own].find(s => D.SKILLS[s]?.type === 'mag' && D.SKILLS[s].tgt === 'enemy');
  P.addItem(S, 'sr_spread', 1); const sock = sp ? T.socketSkillRune(S, 'sorc', sp, 'sr_spread') : false;
  const R = sp && T.withRune(S, 'sorc', sp, D.SKILLS[sp]);
  // paragon
  S.heroes.barb.lv = 99; const before = P.heroStats(S, 'barb').atk; P.gainExp(S, 2000000); const pg = S.paragon; T.spendParagon(S, 'atk'); T.spendParagon(S, 'atk'); const after = P.heroStats(S, 'barb').atk; S.heroes.barb.lv = 30;
  // enchanting
  let uid = null; for (let k = 0; k < 200 && !uid; k++) { const g = L.rollItem(S, 50, { rarity: 2 }); if (L.canEnchant(S, g)) uid = g; }
  const a0 = JSON.stringify(S.loot[uid].a), rolls = L.enchantRolls(S, uid, 0); L.applyEnchant(S, uid, 0, rolls[0]);
  return { rows, sp, sock, rtgt: R?.tgt, rpow: R && D.SKILLS[sp].pow ? R.pow / D.SKILLS[sp].pow : null, pg: { lv: pg.lv, free: pg.free }, atk: [before, after], ench: { rolls: rolls.length, changed: a0 !== JSON.stringify(S.loot[uid].a), en: S.loot[uid].en, name: D.GEAR[uid].name } };
});
console.log(JSON.stringify(r1));
ok(r1.rows.sorc === 'back' && r1.rows.barb === 'front', 'default rows: barbarian front, sorceress back');
ok(!r1.sp || (r1.sock && r1.rtgt === 'enemies'), 'spread rune turns a single-target spell into an all-enemies spell');
ok(r1.pg.lv >= 1, 'experience at level 99 fills the paragon bar');
ok(r1.atk[1] > r1.atk[0], 'paragon attack points raise attack');
ok(r1.ench.rolls >= 1 && r1.ench.changed && r1.ench.en === 1, 'enchanting rerolls one affix');
// a battle with a full gauge on auto: the party should use a combo skill
await page.evaluate(() => { CE.S.settings.auto = true; window.__msgs = []; const B = CE.battle, m = B.msg.bind(B); B.msg = (t) => { window.__msgs.push(t); return m(t); }; const c = B.comboAttack.bind(B); B.comboAttack = (u, mate, C, t) => { window.__msgs.push('COMBO ' + C.name + ' by ' + u.name + '+' + mate.name); return c(u, mate, C, t); }; });
page.evaluate(() => { CE.fight({ troop: ['m_gkn1', 'm_wyg1', 'm_shg2'], bg: 'forest', random: true }); });
await sleep(3500);
await page.evaluate(() => { CE.battle.gauge = 100; CE.battle.ui.gaugeBar(); });
await sleep(400);
await page.screenshot({ path: out + '/m_battle.png' });
for (let t = 0; t < 90 && await page.evaluate(() => CE.mode === 'battle' && !CE.battle.result); t++) { await sleep(1000); if (t % 10 === 0) console.log('  t', t, await page.evaluate(() => JSON.stringify({ round: CE.battle.round, cur: CE.battle.current?.name, gauge: CE.battle.gauge, foes: CE.battle.foes?.length, fps: CE._fps }))); }
const r2 = await page.evaluate(() => ({ dbg: { mode: CE.mode, result: CE.battle.result, active: CE.battle.active, toasts: document.querySelector('#toasts').innerText, log: (CE.battle.log || []).slice(-10) }, msgs: window.__msgs.slice(0, 40), banners: [...document.querySelectorAll('.b-banner')].map(b => b.textContent), mode: CE.mode, result: CE.battle.result, gaugeShown: !!document.querySelector('#bgauge') }));
console.log(JSON.stringify(r2.msgs), JSON.stringify(r2.dbg));
ok(r2.gaugeShown, 'combo gauge is shown');
ok(r2.msgs.some(m => m.startsWith('COMBO')), 'auto battle uses a combo skill when the gauge is full');
await sleep(4000);
await page.screenshot({ path: out + '/m_after.png' });
ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' | ') : ''));
console.log(fails ? `${fails} FAILED` : 'all passed');
await browser.close(); process.exit(fails ? 1 : 0);

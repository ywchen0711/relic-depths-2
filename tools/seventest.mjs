// node tools/seventest.mjs [shots dir]
// The seven heroes: they are placed on the levels, one walks about the map it is on, meeting it starts a fight
// (auto battle), beating it sends it away to heal in its next form, and they grow after every battle.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [, , shots] = process.argv;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.text().startsWith('DBG')) return console.log(m.text()); m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text()); });
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] }); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let fails = 0; const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fails++; };
await page.goto('http://local.test/index.html'); await sleep(2500);
await page.evaluate(() => document.querySelector('#title button[data-v=new]').click()); await sleep(2000);
await page.keyboard.press('KeyZ'); await sleep(2500);
for (let i = 0; i < 6; i++) { await page.keyboard.press('KeyZ'); await sleep(300); }
await page.evaluate(async () => {
  const P = await import('/js/party.js?v=1');
  for (const c of ['paladin', 'sorc']) try { P.addHero(CE.S, c, 30); } catch (e) { }
  for (const id of CE.S.party) CE.S.heroes[id].lv = Math.max(30, CE.S.heroes[id].lv);
  { const L = await import('/js/loot.js?v=1'); for (let k = 0; k < 60; k++) P.addItem(CE.S, L.rollItem(CE.S, 25, { rarity: 2 }), 1); for (const id of CE.S.party) CE.ui.optimize(id); }
  P.healAll(CE.S); CE.S.settings.auto = true; CE.S.settings.speed = 4; CE.noEncounters = true; CE.ui.hud();
});
const S = (js, ...a) => page.evaluate(js, ...a);
const st0 = await S(async () => { const M = await import('/js/seven.js?v=1'); return JSON.parse(JSON.stringify(M.sevenState(CE.S))); });
check(Object.keys(st0).length === 7, `seven heroes placed: ${Object.entries(st0).map(([k, s]) => k + '@' + s.loc + ' Lv' + s.lv).join(', ')}`);
// put the frost wolf on the first level and go there
await S(async () => { CE.S.seven.vorn.loc = 'd0_0'; CE.S.seven.vorn.cd = 0; for (const k of Object.keys(CE.S.seven)) if (k !== 'vorn' && CE.S.seven[k].loc === 'd0_0') CE.S.seven[k].loc = 'd0_3'; await CE.warp('d0_0', -1, -1, 'up', { quiet: true }); });
await sleep(800);
const w0 = await S(() => { const w = CE.seven.walkers[0]; return w && { id: w.h7, x: w.x, z: w.z, d: Math.hypot(w.x - CE.field.player.x, w.z - CE.field.player.z) }; });
check(w0 && w0.id === 'vorn' && w0.d > 10, `the hero walks on the level, far from the party: ${JSON.stringify(w0)}`);
await sleep(5000);
const w1 = await S(() => { const w = CE.seven.walkers[0]; return { x: w.x, z: w.z, path: w.path.length }; });
check(Math.hypot(w1.x - w0.x, w1.z - w0.z) > 1, `it roams: moved ${Math.hypot(w1.x - w0.x, w1.z - w0.z).toFixed(1)} (path ${w1.path})`);
// bring the party next to it: the meeting starts by itself
if (shots) { await S(() => { const w = CE.seven.walkers[0]; CE.field.placePlayer(Math.floor(w.x), Math.floor(w.z) + 5, 'up'); w.path = []; }); await sleep(1500); await page.screenshot({ path: `${shots}/seven_field.png` }); }
await S(() => { const w = CE.seven.walkers[0]; w.path = []; w.wait = 99; CE.field.placePlayer(Math.floor(w.x), Math.floor(w.z) + 1, 'up'); });
let sawBattle = false, sawDialog = false;
for (let t = 0; t < 400; t++) {
  const s = await S(() => ({ mode: CE.mode, dlg: document.querySelector('#dialog.on')?.innerText || '', ch: document.querySelector('.chooser')?.innerText || '', meeting: CE.seven.meeting }));
  if (s.dlg) sawDialog = true;
  if (s.mode === 'battle') { if (!sawBattle && shots) { await sleep(2500); await page.screenshot({ path: `${shots}/seven_battle.png` }); } sawBattle = true; }
  if (!s.meeting && sawBattle && s.mode === 'field') break;
  await page.keyboard.press('KeyZ'); await sleep(sawBattle ? 300 : 400);
}
const r = await S(() => ({ s: CE.S.seven.vorn, walkers: CE.seven.walkers.length, battles: CE.S.battles }));
check(sawDialog && sawBattle, `meeting: dialog ${sawDialog}, battle ${sawBattle}`);
check(r.s.beaten === 1 && r.s.form === 1 && r.s.cd > 0 && r.walkers === 0, `beaten: next form, away healing (${JSON.stringify(r)})`);
const before = await S(() => CE.S.seven.lyra.lv * 100 + CE.S.seven.lyra.xp);
await S(async () => { const M = await import('/js/seven.js?v=1'); for (let i = 0; i < 30; i++) M.sevenAfterBattle(CE, 'win'); });
const after = await S(() => ({ g: CE.S.seven.lyra.lv * 100 + CE.S.seven.lyra.xp, lv: CE.S.seven.lyra.lv, vorn: CE.S.seven.vorn }));
check(after.g > before, `they grow after battles: lyra Lv ${after.lv}; vorn back: cd ${after.vorn.cd} at ${after.vorn.loc}`);
if (shots) { await S(() => { CE.ui.sevenMenu(); }); await sleep(1500); await page.screenshot({ path: `${shots}/seven_menu.png` }); await page.keyboard.press('KeyX'); }
check(!errs.length, `no page errors${errs.length ? ': ' + errs.join(' | ') : ''}`);
console.log(fails ? `${fails} check(s) failed` : 'all seven checks passed');
await browser.close();
process.exit(fails ? 1 : 0);

// node tools/beastbattle.mjs <shots dir>
// Paper monsters in real battles: a few troops of different families, shot at rest, rearing back, striking and flinching;
// then auto battles run for a while to catch errors (attacks, hits, deaths, summons, minions).
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [, , shots = 'shots'] = process.argv; fs.mkdirSync(shots, { recursive: true });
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
const S = (js, ...a) => page.evaluate(js, ...a);
await S(async () => { const P = await import('/js/party.js?v=1'); for (const c of ['barb', 'sorc', 'ranger', 'gunner']) try { P.addHero(CE.S, c, 30); } catch (e) { } CE.S.party = ['barb', 'sorc', 'ranger', 'gunner'].filter(c => CE.S.heroes[c]); P.healAll(CE.S); CE.S.settings.auto = false; CE.noEncounters = true; });
const TROOPS = [['wolf', 'goblin', 'm_drg2'], ['m_spi3', 'crab', 'm_mim1'], ['m_skel4', 'shadowknight', 'deepmage'], ['m_ogre3', 'm_bat3', 'm_el1']];
for (const [n, troop] of TROOPS.entries()) {
  await S((troop) => { CE.battle?.clearUnits?.(); CE.fight({ troop, bg: 'field', noFlee: true }); }, troop);
  await sleep(3200);
  const info = await S(() => CE.battle.foes.map(u => ({ id: u.id, beast: !!u.spr.beast, h: +u.spr.h.toFixed(2), w: +u.spr.w.toFixed(2) })));
  console.log('troop', JSON.stringify(info));
  check(info.every(i => i.beast), `troop ${n}: all paper monsters`);
  await page.screenshot({ path: `${shots}/t${n}_idle.png` });
  await S(() => { for (const u of CE.battle.foes) u.spr.attack('wind'); }); await sleep(350); await page.screenshot({ path: `${shots}/t${n}_wind.png` });
  await S(() => { for (const u of CE.battle.foes) u.spr.strike(); }); await sleep(160); await page.screenshot({ path: `${shots}/t${n}_strike.png` });
  await S(() => { for (const u of CE.battle.foes) { u.spr.setFrame(0); u.spr.hurt(); } }); await sleep(90); await page.screenshot({ path: `${shots}/t${n}_hurt.png` });
  const tip = await S(() => { const u = CE.battle.foes[0], v = u.spr.tipWorld(); return [v.x - u.x, v.y, u.spr.h]; });
  check(tip[1] > 0.2 && tip[1] < tip[2] * 1.3, `troop ${n}: attack origin at the monster (${tip.map(v => v.toFixed(2))})`);
}
// auto battles: everyone fights on its own for a while
await S(() => { CE.S.settings.auto = true; CE.battle.auto = true; });
for (const troop of [['m_hyd3', 'm_oct2'], ['m_gst3', 'm_frog4', 'm_tur3'], ['m_imp5', 'm_garg2', 'm_mech3']]) {
  await S((troop) => { CE.battle?.clearUnits?.(); CE.fight({ troop, bg: 'field', noFlee: true }); CE.S.settings.auto = true; }, troop);
  await sleep(1500); await S(() => { CE.battle.auto = true; });
  await sleep(9000);
  await page.screenshot({ path: `${shots}/auto_${troop[0]}.png` });
}
check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' | ') : ''));
await browser.close();
process.exit(fails ? 1 : 0);

// node tools/menushot.mjs outdir : opens the new menus (formation, skill runes, paragon, smith enchant) and screenshots them
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' }[path.extname(f)] }); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await page.goto('http://local.test/index.html'); await sleep(2500);
await page.evaluate(() => { localStorage.clear(); document.querySelector('#title button[data-v=new]').click(); }); await sleep(2000);
await page.keyboard.press('KeyZ'); await sleep(2500);
for (let i = 0; i < 8; i++) { await page.keyboard.press('KeyZ'); await sleep(300); }
await page.evaluate(async () => {
  const P = await import('/js/party.js?v=1'), M = await import('/js/menus.js?v=2'), L = await import('/js/loot.js?v=1');
  const S = CE.S; for (const c of ['paladin', 'sorc', 'druid']) { P.addHero(S, c, 30); M.autoBuild(S, c); }
  for (const r of ['sr_fire', 'sr_spread', 'sr_echo', 'sr_leech']) P.addItem(S, r, 2);
  S.paragon = { lv: 12, exp: 120000, pts: { atk: 5, mf: 4 }, free: 3 }; S.gil = 999999;
  for (let k = 0; k < 3; k++) P.addItem(S, L.rollItem(S, 50, { rarity: 2 }), 1);
});
const shots = [['formation', 'CE.ui.formationMenu()'], ['srune', "CE.ui.skillRuneMenu('sorc')"], ['paragon', 'CE.ui.paragonMenu()'], ['smith', 'CE.ui.smith(9)']];
for (const [n, js] of shots) {
  page.evaluate(js).catch(() => {}); await sleep(1200);
  if (n === 'smith') { for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowDown'); await sleep(150); } await page.keyboard.press('KeyZ'); await sleep(800); await page.keyboard.press('KeyZ'); await sleep(800); await page.keyboard.press('KeyZ'); await sleep(1000); }
  await page.screenshot({ path: `${out}/menu_${n}.png` });
  for (let i = 0; i < 6; i++) { await page.keyboard.press('KeyX'); await sleep(200); }
}
console.log(errs.join('\n') || 'no errors');
await browser.close();

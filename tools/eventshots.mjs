// node tools/eventshots.mjs <outdir> [levels, e.g. d0_0,d0_2] [seed]
// For each level: the full map (fog lifted) and a close look at every shrine and event on it (the hero placed just in
// front of it), so the layouts and the new props can be checked by eye.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [, , out = 'shots', lv = 'd0_0,d0_2', seed] = process.argv;
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] }); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await page.goto('http://local.test/index.html'); await sleep(2500);
await page.evaluate(() => document.querySelector('#title button[data-v=new]').click()); await sleep(2000);
await page.keyboard.press('KeyZ'); await sleep(2500);
for (let i = 0; i < 6; i++) { await page.keyboard.press('KeyZ'); await sleep(300); }
await page.evaluate(() => { CE.noEncounters = true; });
for (const id of lv.split(',')) {
  const devs = await page.evaluate(async (id, seed) => {
    delete CE.MAPS[id]; CE.S.seeds = { ...(CE.S.seeds || {}), [id]: seed ? +seed : undefined }; if (!seed) delete CE.S.seeds[id];
    await CE.warp(id, -1, -1, 'up', { quiet: true });
    const A = CE.automap; A.bits.fill(1); A.fctx.clearRect(0, 0, A.W, A.H);
    return CE.field.def.objs.filter(o => o.k === 'dev' || o.k === 'chest' && o.big).map(o => ({ ev: o.ev || 'chest', x: o.x, z: o.z, id: o.id }));
  }, id, seed);
  await sleep(1500);
  page.evaluate(() => CE.openMap()); await sleep(800);
  await page.screenshot({ path: `${out}/${id}_map.png` });
  await page.keyboard.press('KeyX'); await sleep(500);
  const seen = new Set();
  for (const d of devs) {
    if (seen.has(d.ev) && d.ev !== 'shrine') continue; seen.add(d.ev);
    await page.evaluate((d) => { const f = CE.field; f.zoom = 0.5; f.placePlayer(d.x - 3, d.z + 2, 'right'); f.cam.x = f.player.x; f.cam.z = f.player.z; }, d);
    await sleep(900);
    await page.screenshot({ path: `${out}/${id}_${d.ev}_${d.x}_${d.z}.png` });
  }
}
console.log(errs.join('\n') || 'no page errors');
await browser.close();

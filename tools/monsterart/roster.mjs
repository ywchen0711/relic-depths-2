// node tools/monsterart/roster.mjs > roster.txt : every monster id by kind (id:name:habitats:level), for build.py
// node tools/mechtest.mjs [outdir] : plays the Relic Depths II battle systems headlessly and checks them
// rows, combo skills, skill runes, paragon, enchanting; screenshots a battle with a full combo gauge
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = process.argv[2] || ROOT;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && !m.text().includes('404') && errs.push(m.text()));
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' }[path.extname(f)] }); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await page.goto('http://local.test/gallery.html'); await sleep(4000);
const r = await page.evaluate(async () => { const D = await import('/js/data.js?v=1'); const E = D.ENEMIES; const k = {};
  for (const id in E) { const e = E[id]; const key = e.kind; (k[key] = k[key] || []).push(id + ':' + e.name + (e.boss ? '*' : '') + ':' + (e.hab || '') + ':' + (e.lv||'')); } return k; });
let n = 0; for (const key in r) { n += r[key].length; console.log(key, r[key].length, r[key].join(' | ')); } console.error('total', n, Object.keys(r).length, 'kinds', errs.slice(0, 3));
await browser.close();

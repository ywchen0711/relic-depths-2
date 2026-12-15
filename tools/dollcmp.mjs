// node tools/dollcmp.mjs <out.png> [cls,cls] — flat vs painted paper dolls, side by side at 2x
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [, , out = 'dollcmp.png', cls = 'barb,paladin'] = process.argv;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const page = await browser.newPage(); await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && errs.push(m.text()));
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp' }[path.extname(f)] || 'text/plain' }); });
await page.goto('http://local.test/gallery.html?x=1#music');
await page.waitForFunction(() => document.querySelector('#tabs button'), { timeout: 60000 });
await page.evaluate(async (cls) => {
  const P = await import('/js/paperdoll.js?v=4'), C = await import('/js/classes.js');
  document.body.innerHTML = ''; document.body.style.cssText = 'background:#2a2230;margin:0;display:flex;flex-wrap:wrap';
  for (const c of cls.split(',')) for (const mode of ['full', 'battle']) for (const st of ['flat', 'paint']) {
    P.setDollStyle(st); const im = new Image(); im.src = P.renderPortrait(C.CLASSES[c].look, mode); im.style.cssText = 'width:384px;image-rendering:auto'; document.body.appendChild(im);
  }
}, cls);
await new Promise(r => setTimeout(r, 500));
await page.screenshot({ path: out, fullPage: true });
console.log('errors:', JSON.stringify(errs));
await browser.close();

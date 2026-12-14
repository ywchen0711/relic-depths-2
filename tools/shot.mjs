// node tools/shot.mjs <path+query> <out.png> [waitMs] [w] [h] [js to run after load, then waits again]
// Serves the repo locally (puppeteer-core + Chrome) and screenshots the page; prints page errors.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [, , url, out, wait = '2000', w = '1440', h = '900', js] = process.argv;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new' });
const page = await browser.newPage(); await page.setViewport({ width: +w, height: +h });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => (m.type() === 'error' || m.text().startsWith('[t]')) && errs.push(m.text()));
page.on('dialog', d => d.accept());
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] }); });
await page.goto('http://local.test/' + url);
await new Promise(r => setTimeout(r, +wait));
if (js) { const res = await page.evaluate(js); if (res !== undefined) console.log('[js]', typeof res === 'string' ? res : JSON.stringify(res)); await new Promise(r => setTimeout(r, +wait)); }
await page.screenshot({ path: out, fullPage: true });
console.log(errs.join('\n'));
await browser.close();

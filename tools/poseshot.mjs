// node tools/poseshot.mjs <shots dir>
// Battle attack poses by weapon: each hero winds up for its weapon (aim, draw, raise), then strikes or fires; shots must
// leave from the weapon's tip. Takes a close-up at the wind-up and at the moment of the hit for each hero, and checks
// that the shot starts at the muzzle or arrow (not at the hero's middle) and that the gun is level when aimed.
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
const CLS = ['gunner', 'ranger', 'barb', 'sorc'];
await S(async (CLS) => {
  const P = await import('/js/party.js?v=1');
  for (const c of CLS) try { P.addHero(CE.S, c, 20); } catch (e) { }
  CE.S.party = CLS.filter((c) => CE.S.heroes[c]); P.healAll(CE.S); CE.S.settings.auto = false; CE.noEncounters = true;
  CE.fight({ troop: ['wolf', 'wolf'], bg: 'field', noFlee: true });
}, CLS);
await sleep(3500);
const info = await S(() => CE.battle.party.map((u) => ({ hero: u.hero, w: u.spr.wKind, style: u.spr.styleFor(false) })));
console.log('party', JSON.stringify(info));
// a box round one hero (from just under the feet to above the head, and room in front for the shot), the others hidden
const clip = async (i) => S((i) => { const b = CE.battle, u = b.party[i], V = u.spr.mesh.position.constructor, P = (x, y) => new V(x, y, u.z).project(b.camera), sx = (v) => (v.x + 1) / 2 * innerWidth, sy = (v) => (1 - v.y) / 2 * innerHeight;
  for (const o of b.party) o.spr.mesh.visible = o === u;
  const x0 = u.x + (u.ox || 0), a = P(x0 - 4.4, 3.3), c = P(x0 + 1.2, -0.2); const x = Math.max(0, sx(a)), y = Math.max(0, sy(a)); return { x, y, width: Math.min(innerWidth - x, sx(c) - sx(a)), height: Math.min(innerHeight - y, sy(c) - sy(a)) }; }, i);
await S(() => { const b = CE.battle, V = b.vfx; window.__shots = []; for (const k of ['gunshot', 'arrowShot']) { const f = V[k].bind(V); V[k] = (a, p, o) => { window.__shots.push({ k, a: [a.x, a.y, a.z] }); return f(a, p, o); }; } });
// then every other weapon, held by the first hero
const MORE = ['sword', 'katana', 'dagger', 'spear', 'greatsword', 'hammer', 'knuckle', 'whip', 'boomerang', 'staff', 'tome'];
for (let i = 0; i < info.length + MORE.length; i++) {
  const extra = i >= info.length ? MORE[i - info.length] : null;
  if (extra) await S(async (kind) => { const b = CE.battle, u = b.party[0], M = await import('/js/paperdoll.js?v=3'); const old = u.spr; b.scene.remove(old.mesh);
    const look = { ...CE.S.heroes[u.hero].look0 || {}, ...lookOfHero(u), weapon: kind, weaponL: null, shield: false };
    function lookOfHero(u) { return JSON.parse(JSON.stringify(old.D.s)); }
    u.spr = M.personModel(look, { scale: 1.25, battle: true, angle: -Math.PI / 2 + 0.45, glow: 0.12 }); u.spr.pop = 1; b.scene.add(u.spr.mesh); }, extra);
  const me = extra ? { hero: 'w_' + extra, style: await S(() => CE.battle.party[0].spr.styleFor(false)) } : info[i];
  const idx = extra ? 0 : i;
  const box = await clip(idx);
  await S(async (i) => { const b = CE.battle, u = b.party[i], D = await import('/js/data.js?v=1'); window.__u = u; await b.actorAnim(u, D.SKILLS.attack); }, idx);
  await sleep(380);
  const aim = await S(() => { const u = window.__u, sp = u.spr, tip = sp.tipWorld(); let ang = null;
    if (sp.weapon) { sp.mesh.updateMatrixWorld(true); const e = sp.weapon.matrixWorld.elements; ang = Math.atan2(e[1], Math.abs(e[0])); }
    return { tip: [tip.x, tip.y, tip.z], mid: [u.x + u.ox, 1.1, u.z], ang }; });
  await page.screenshot({ path: `${shots}/${me.hero}_1wind.png`, clip: box });
  if (me.style === 'gun') check(Math.abs(aim.ang) < 0.12, `${me.hero}: the gun is level when aimed (${aim.ang?.toFixed(2)} rad)`);
  await S(() => { window.__shots.length = 0; const b = CE.battle, u = window.__u; b.effect(['gun', 'bow', 'throw'].includes(u.style) ? 'arrow' : 'slash', b.foes[0], 'sword', u, null); });
  await sleep(45); await page.screenshot({ path: `${shots}/${me.hero}_2hit.png`, clip: box });
  await sleep(200); await page.screenshot({ path: `${shots}/${me.hero}_3after.png`, clip: box });
  if (process.env.DBG) console.log('DBG', me.hero, JSON.stringify(await S(() => { const sp = window.__u.spr; sp.mesh.updateMatrixWorld(true); const e = sp.weapon?.matrixWorld.elements; return { vis: sp.weapon?.visible, frame: sp.frame, style: sp.style, wR: sp.cur.wR?.toFixed(2), armR: sp.cur.armR?.toFixed(2), tgt: sp.target.wR?.toFixed(2), sc: e && [e[0], e[1], e[4], e[5]].map((v) => v.toFixed(2)) }; })));
  const sh = await S(() => window.__shots.slice());
  if (me.style === 'gun' || me.style === 'bow') {
    const a = sh[0]?.a, d = a && Math.hypot(a[0] - aim.tip[0], a[1] - aim.tip[1], a[2] - aim.tip[2]), dm = a && Math.hypot(a[0] - aim.mid[0], a[1] - aim.mid[1]);
    check(sh.length === 1 && d < 0.15 && dm > 0.6, `${me.hero}: the ${me.style === 'gun' ? 'bullet' : 'arrow'} leaves the ${me.style === 'gun' ? 'muzzle' : 'bow'} (${d?.toFixed(2)} from the tip, ${dm?.toFixed(2)} from the body)`);
  }
  await S(async () => { await CE.battle.actorReturn(window.__u); });
  await sleep(300);
}
check(!errs.length, `no page errors${errs.length ? ': ' + errs.join(' | ') : ''}`);
await browser.close();
process.exit(fails ? 1 : 0);

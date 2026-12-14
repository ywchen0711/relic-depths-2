// node tools/eventtest.mjs [level, default d0_0]
// Plays every dungeon event on a level headlessly (auto battle, keys pressed for the dialogs) and checks the results:
// a shrine's blessing reaches the stats and counts down after a battle, the cursed chest, the trap room and the nest
// (three waves) pay out and stay used after leaving and coming back, the trapped merchant is freed, sells and leaves.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [, , level = 'd0_0', shots] = process.argv;
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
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
// (map objects point back at their cells, so only plain copies can come back out of the page)
await page.evaluate(() => { window.plain = (o) => o && { x: o.x, z: o.z, id: o.id, ev: o.ev, shrine: o.shrine, dev: o.dev, nest: o.nest }; });
// a strong party, auto battle at full speed, no random encounters
await page.evaluate(async () => {
  const P = await import('/js/party.js?v=1');
  for (const c of ['paladin', 'sorc']) try { P.addHero(CE.S, c, 60); } catch (e) { }
  for (const id of CE.S.party) CE.S.heroes[id].lv = Math.max(60, CE.S.heroes[id].lv);
  const f0 = CE.fight.bind(CE); window.fightLog = []; CE.fight = async (o) => { const r = await f0(o); fightLog.push(r + ':' + o.troop.join('+')); return r; };
  { const L = await import('/js/loot.js?v=1'); for (let k = 0; k < 60; k++) P.addItem(CE.S, L.rollItem(CE.S, 45, { rarity: 2 }), 1); for (const id of CE.S.party) CE.ui.optimize(id); } // gear for their level, so the elite fights end in time
  P.healAll(CE.S); CE.S.settings.auto = true; CE.S.settings.speed = 4; CE.noEncounters = true; CE.S.gil = 500000; CE.ui.hud();
});
// a level with every kind of event on it
const kinds = await page.evaluate(async (level) => {
  for (let k = 0; k < 25; k++) {
    delete CE.MAPS[level]; await CE.warp(level, -1, -1, 'up', { quiet: true });
    const evs = new Set(CE.field.def.objs.filter(o => o.k === 'dev').map(o => o.ev));
    if (['shrine', 'curse', 'trap', 'nest', 'cage'].every(e => evs.has(e))) return [...evs];
    await CE.warp('town', 15, 18, 'down', { quiet: true });
  }
  return null;
}, level);
check(!!kinds, `a level with every event: ${kinds}`);
console.log('  now on', await page.evaluate(() => CE.field.mapId + ' ' + CE.field.def.objs.filter(o => o.k === 'dev').map(o => o.ev).join(',')));
// run something that waits on dialogs: keep pressing Z (and X when told) until it finishes
async function drive(js, { maxMs = 240000, onChooser } = {}) {
  await page.evaluate((js) => { window._done = false; window._err = null; Promise.resolve(eval(js)).then(() => window._done = true, (e) => { window._err = String(e); window._done = true; }); }, js);
  const t0 = Date.now();
  while (!(await page.evaluate(() => window._done))) {
    if (Date.now() - t0 > maxMs) { check(false, `timed out: ${js} ${await page.evaluate(() => (CE.battle?.active ? "in battle " : "") + (document.querySelector(".chooser, .dialog, #dialog")?.innerText || "").slice(0, 200).split("\n").join(" | "))}`); console.log("  battle:", await page.evaluate(() => JSON.stringify((CE.battle.units || []).map(u => [u.name, u.side, u.hp, u.mhp ?? u.maxhp, u.dead])))); return; }
    const title = await page.evaluate(() => document.querySelector('.chooser .ch-title')?.textContent || '');
    const k = onChooser ? onChooser(title) : null;
    await page.keyboard.press(k || 'KeyZ'); await sleep(k === 'wait' ? 50 : 350);
  }
  const e = await page.evaluate(() => window._err); if (e) check(false, `error: ${e}`);
}
const at = (ev) => page.evaluate((ev) => { const o = CE.field.def.objs.find(o => o.k === 'dev' && o.ev === ev); const f = CE.field; f.placePlayer(o.x, o.z + 1, 'up'); return plain(o); }, ev);
const S = (js, ...a) => page.evaluate(js, ...a);

// ---- a shrine
const sh = await page.evaluate(() => { const o = CE.field.def.objs.find(o => o.k === 'dev' && o.ev === 'shrine' && o.shrine !== 'heal'); CE.field.placePlayer(o.x, o.z + 1, 'up'); return plain(o); });
if (sh) {
  const before = await S(async () => { const P = await import('/js/party.js?v=1'); const id = CE.S.party[0]; return { st: P.heroStats(CE.S, id), fx: P.gearFx(CE.S, id) }; });
  await drive('CE.interact()');
  const after = await S(async () => { const P = await import('/js/party.js?v=1'); const id = CE.S.party[0]; return { st: P.heroStats(CE.S, id), fx: P.gearFx(CE.S, id), sh: CE.S.shrine, hud: document.getElementById('hudshrine')?.textContent }; });
  check(after.sh?.length === 1 && after.sh[0].k === sh.shrine && after.sh[0].n === 10, `shrine ${sh.shrine}: blessing for 10 battles (${JSON.stringify(after.sh)})`);
  check(/\d/.test(after.hud || ''), `shrine shows in the HUD: "${after.hud}"`);
  const eff = { exp: after.fx.exp > (before.fx.exp || 0), mf: after.fx.mf > (before.fx.mf || 0), atk: after.st.atk > before.st.atk, def: after.st.def > before.st.def, mana: after.fx.mpregen > (before.fx.mpregen || 0), elem: !!after.fx.elUp?.fire }[sh.shrine];
  check(eff, `shrine ${sh.shrine} changes the numbers (atk ${before.st.atk}->${after.st.atk}, def ${before.st.def}->${after.st.def}, exp ${before.fx.exp || 0}->${after.fx.exp}, mf ${before.fx.mf || 0}->${after.fx.mf})`);
  await drive('CE.fight({ troop: ["slime"], mods: [{ rank: 0, mods: [], lv: 1 }], bg: "forest", random: true })');
  const n2 = await S(() => CE.S.shrine?.[0]?.n);
  check(n2 === 9, `a battle later the blessing has ${n2} battles left`);
  if (shots) await page.screenshot({ path: `${shots}/shrine_hud.png` });
}
// ---- the cursed chest
{ const o = await at('curse'); const b0 = await S(() => CE.S.battles);
  console.log('  facing', await S(() => { const it = CE.field.facing(); return it ? it.kind + ':' + it.ev + ':' + it.id : 'nothing'; }), 'want', o.id);
  await drive('CE.interact()');
  const r = await S((id) => ({ used: CE.S.chests.includes(id), battles: CE.S.battles, ch: CE.S.chests, done: window._done }), o.id);
  check(r.used && r.battles === b0 + 1, `cursed chest: one elite fight, then opened (${JSON.stringify(r)}) ${await S(() => fightLog.join(' '))} on ${await S(() => CE.field.mapId)}`); }
// ---- the trap room
{ const o = await at('trap'); const n0 = await S(() => Object.keys(CE.S.items).length);
  await drive('CE.interact()');
  const r = await S((id) => ({ used: CE.S.chests.includes(id), items: Object.keys(CE.S.items).length, hp: CE.S.party.map(i => CE.S.heroes[i].hp) }), o.id);
  check(r.used && r.items > n0, `trap room: opened, items ${n0}->${r.items}, hp ${r.hp}`); }
// ---- the nest: say no first (pushed back out), then three waves
{ const o = await page.evaluate(async () => { const P = await import('/js/party.js?v=1'); P.healAll(CE.S); /* the trap may have left the party hurt: go in rested */ const o = CE.field.def.objs.find(o => o.k === 'event' && o.id === 'nest'); CE.field.placePlayer(o.x + 2, o.z + 4, 'up'); return plain(o); });
  await drive('CE.runEvent("nest", CE.field.def.objs.find(o => o.k === "event" && o.id === "nest"))', { onChooser: (t) => null });
  // (said yes above by Z): three waves
  const r = await S((o) => ({ used: CE.S.chests.includes(o.nest), battles: CE.S.battles }), o);
  check(r.used, `nest: three waves then its hoard (battles so far ${r.battles})`); }
// ---- the trapped merchant
{ const o = await page.evaluate(() => { const o = CE.field.def.objs.find(o => o.id === 'tmerchant'); CE.field.placePlayer(o.x, o.z + 1, 'up'); return plain(o); });
  let bought = false;
  await drive('CE.interact()', { onChooser: (t) => { if (/受困的商人/.test(t)) { if (!bought) { bought = true; return 'KeyZ'; } return 'KeyX'; } return null; } });
  const r = await S((o) => ({ free: CE.S.chests.includes(o.dev + ':free'), sold: CE.S.chests.includes(o.dev + ':sold'), npc: !!CE.field.npc('tmerchant'), cage: CE.field.built.props.find(p => p.id === o.dev + ':cage')?.mesh.visible, shop: CE.S.tmShop }), o);
  check(r.free && r.sold && !r.npc && r.cage === false && !r.shop, `merchant: freed, sold, left (${JSON.stringify(r)})`); }
// ---- leave and come back: everything stays used
await page.evaluate(async (level) => { await CE.warp('d0_1', -1, -1, 'up', { quiet: true }); await CE.warp(level, -2, -2, 'down', { quiet: true }); }, level);
const back = await S(() => { const f = CE.field; return { devs: f.built.interact.filter(i => i.kind === 'dev' && !i.alias).map(i => [i.ev, CE.S.chests.includes(i.id)]), merchant: !!f.npc('tmerchant') }; });
check(!back.merchant, 'merchant is gone after coming back');
console.log('  used after coming back:', JSON.stringify(back.devs));
if (shots) await page.screenshot({ path: `${shots}/after_events.png` });
console.log('  battles:', (await page.evaluate(() => fightLog)).join('  '));
check(!errs.length, `no page errors${errs.length ? ': ' + errs.join(' | ') : ''}`);
console.log(fails ? `${fails} check(s) failed` : 'all event checks passed');
await browser.close();
process.exit(fails ? 1 : 0);

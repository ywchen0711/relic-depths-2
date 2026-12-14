// node tools/maptest.mjs [outdir] [only]
// Starts a new game headlessly, warps into every act's four levels (and a palace floor and a rift), and for each one
// checks that the map builds without page errors, that the exit (or the boss) can be reached from the entrance by
// walking (a path search over open cells, after props are placed), and logs the map size, the floor area, the build
// time and a rough frame rate. With an outdir it also saves a screenshot of every level.
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire('C:/WulinBricks/package.json');
const puppeteer = require('puppeteer-core');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [, , out, only] = process.argv;
if (out) fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: 'new', args: process.env.SWIFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); await page.setViewport({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
page.on('dialog', d => d.accept());
await page.setRequestInterception(true);
page.on('request', req => { const u = new URL(req.url()); if (u.hostname !== 'local.test') return req.respond({ status: 404, body: '' });
  const f = path.join(ROOT, decodeURIComponent(u.pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, body: '' });
  req.respond({ status: 200, body: fs.readFileSync(f), contentType: { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' }[path.extname(f)] }); });
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
await page.goto('http://local.test/index.html'); await sleep(2500);
await page.evaluate(() => document.querySelector('#title button[data-v=new]').click()); await sleep(2000);
await page.keyboard.press('KeyZ'); await sleep(2500);
for (let i = 0; i < 6; i++) { await page.keyboard.press('KeyZ'); await sleep(300); }
await page.evaluate(() => { CE.noEncounters = true; CE.S.settings.quality = 1; });

const targets = [];
for (let a = 0; a < 5; a++) for (let l = 0; l < 4; l++) targets.push(`d${a}_${l}`);
targets.push('p1', 'p10', 'r1');
const list = only ? targets.filter(t => only.split(',').includes(t)) : targets;
let fails = 0;
for (const id of list) {
  const nErr = errs.length;
  const res = await page.evaluate(async (id) => {
    const G = CE;
    if (id[0] === 'p') { G.S.palace = { open: 1, best: 100, ckpt: 100 }; }
    if (id === 'r1') { const R = await import('/js/rift.js?v=1'); G.S.palace = { open: 1, best: 100, ckpt: 100 }; G.S.riftCur = R.rollKey(3); }
    const t0 = performance.now();
    delete G.MAPS[id]; if (G.S.seeds) delete G.S.seeds[id];
    await G.warp(id, -1, -1, 'up', { quiet: true });
    const ms = performance.now() - t0;
    const f = G.field, map = f.map, def = f.def;
    // walkable: what the player can stand on (blocked() also checks ledges, which dungeon levels have none of)
    const open = (i, j) => { const c = map.at(i, j); return c && !c.block && !c.shallow; };
    const [sx, sz] = f.freeCell(def.spawn[0], def.spawn[1]);
    const seen = new Uint8Array(map.W * map.H), q = [[sx, sz]]; seen[sz * map.W + sx] = 1;
    while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = x + dx, j = z + dz; if (open(i, j) && !seen[j * map.W + i]) { seen[j * map.W + i] = 1; q.push([i, j]); } } }
    // the goal: the way on (a warp leading deeper), or the boss trigger on the last level
    const goals = def.objs.filter(o => (o.k === 'warp' && o.dir === 'up' && o.to !== 'town' && !/返回|離開|上一層/.test(o.label || '')) || (o.k === 'event' && /boss/.test(o.id)));
    const reach = (o) => { for (let dz = 0; dz < (o.d || 1); dz++) for (let dx = 0; dx < (o.w || 1); dx++) if (seen[(o.z + dz) * map.W + o.x + dx]) return true; return false; };
    const okGoal = goals.length > 0 && goals.every(reach);
    // every interactive thing (chests, shrines, events) must be reachable from some open neighbour
    const things = f.built.interact.filter(it => it.c), bad = [];
    for (const it of things) { const { i, j } = it.c; if (![[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]].some(([a, b]) => seen[(j + b) * map.W + i + a])) bad.push(it.kind + ':' + (it.id || '') + '@' + i + ',' + j); }
    const evs = def.objs.filter(o => o.k === 'event'); for (const o of evs) if (!reach(o)) bad.push('event:' + o.id + '@' + o.x + ',' + o.z);
    let floor = 0, reached = 0; for (const c of map.cells) if (!c.wall && !c.void) { floor++; if (seen[c.j * map.W + c.i]) reached++; }
    const dist = Math.hypot(def.spawn[0] - (def.exitSpawn?.[0] ?? 0), def.spawn[1] - (def.exitSpawn?.[1] ?? 0));
    // frame rate over a second while walking toward the map centre
    await new Promise(r => setTimeout(r, 1200)); // let the pop-up settle
    let frames = 0; const t1 = performance.now(); await new Promise(r => { const loop = () => { frames++; if (performance.now() - t1 < 2000) requestAnimationFrame(loop); else r(); }; requestAnimationFrame(loop); });
    frames = Math.round(frames / 2);
    // what one frame draws (all passes)
    const R = G.renderer; R.info.autoReset = false; R.info.reset(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const calls = R.info.render.calls, drawn = R.info.render.triangles; R.info.autoReset = true;
    const kinds = {}; for (const o of def.objs) { const k = o.k === 'dev' ? 'dev:' + o.ev : o.k; kinds[k] = (kinds[k] || 0) + 1; }
    let tris = 0; f.built.root.traverse(o => { if (o.isMesh && o.geometry) { const n = o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; tris += n / 3 * (o.isInstancedMesh ? o.count : 1); } });
    return { id, name: def.name, W: map.W, H: map.H, floor, reached, ms: Math.round(ms), okGoal, goals: goals.length, bad, dist: Math.round(dist), fps: frames, meshes: f.built.root.children.length, tris: Math.round(tris), encRate: def.encRate, kinds, calls, drawn };
  }, id);
  const e = errs.slice(nErr);
  const ok = res.okGoal && !res.bad.length && !e.length;
  if (!ok) fails++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${res.id.padEnd(6)} ${res.name.padEnd(16)} ${res.W}x${res.H} floor ${res.floor} (reached ${res.reached}) entrance->exit ${res.dist} build ${res.ms}ms fps~${res.fps} meshes ${res.meshes} tris ${res.tris} (per frame: ${res.calls} draws, ${res.drawn} tris) enc ${res.encRate} ${JSON.stringify(res.kinds)}${res.bad.length ? ' UNREACHABLE ' + res.bad.join(' ') : ''}${!res.okGoal ? ' NO PATH TO EXIT' : ''}${e.length ? ' ERRORS ' + e.join(' | ') : ''}`);
  if (out) { await sleep(600); await page.screenshot({ path: `${out}/${id}.png` }); }
}
console.log(fails ? `${fails} level(s) failed` : 'all levels passed');
await browser.close();
process.exit(fails ? 1 : 0);

// node tools/paint/manifest.mjs — writes js/monart.js: every reviewed painting in art/mon with its size, the monster's family,
// element and body colour (so cousins without a painting can borrow one and turn it to their colour), and a version tag.
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
globalThis.Image = class {}; globalThis.document = { createElement: () => ({ getContext: () => ({}) }) };
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
process.chdir(ROOT);
const log = console.log; console.log = console.warn = () => {};
await import(pathToFileURL(path.join(ROOT, 'js/horde.js')).href);
const { ENEMIES } = await import(pathToFileURL(path.join(ROOT, 'js/data.js')).href + '?v=1');
console.log = log;
// WebP size: VP8X (extended), VP8L (lossless) or VP8 (lossy)
function webpSize(b) {
  const t = b.toString('ascii', 12, 16);
  if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (t === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
const dir = path.join(ROOT, 'art/mon'), out = {};
// only paintings that passed review (tools/paint/ok.txt: one id a line)
const okF = path.join(ROOT, 'tools/paint/ok.txt'), OK = fs.existsSync(okF) ? new Set(fs.readFileSync(okF, 'utf8').split(/\s+/).filter(Boolean)) : null;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.webp')).sort()) {
  const id = f.slice(0, -5), E = ENEMIES[id]; if (!E) { log('no monster', id); continue; }
  if (OK && !OK.has(id)) continue;
  const b = fs.readFileSync(path.join(dir, f)), [w, h] = webpSize(b);
  let v = 0; for (const x of b.subarray(0, 4096)) v = (v * 31 + x) >>> 0;
  out[id] = [w + 6, h + 6, E.kind, E.el || E.colors?.elem || '', E.colors?.body || '#888888', v.toString(36).slice(0, 5)];
}
fs.writeFileSync(path.join(ROOT, 'js/monart.js'), '// written by tools/paint/manifest.mjs: id: [width, height, family, element, body colour, version]\nexport const ART = ' +
  JSON.stringify(out).replace(/\],"/g, '],\n"') + ';\n');
log(Object.keys(out).length, 'paintings');

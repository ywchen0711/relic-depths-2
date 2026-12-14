// Relic Depths II: pictures for the things the first game showed only as text or emoji. Rings, amulets, runes and
// the bag's consumables are drawn in the same paper cut-out style as the dolls: flat shapes, a dark ink edge, soft
// cel shading lit from the top left. Each picture is cached as a data URL.
const INK = '#2b1d2c', TAU = Math.PI * 2;
const cache = new Map();
function hex(c) { const n = parseInt(c.slice(1, 7), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
export function tone(c, k) { const [r, g, b] = hex(c); const f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))).toString(16).padStart(2, '0'); return '#' + f(r) + f(g) + f(b); }

function pic(key, size, draw) {
  if (cache.has(key)) return cache.get(key);
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round'; g.scale(size / 32, size / 32);
  draw(g);
  const url = cv.toDataURL(); cache.set(key, url); return url;
}
// a shape with its ink edge, then a soft shade on the lower right and a highlight on the upper left
function ink(g, path, fill, lw = 1.1) { g.beginPath(); path(g); g.lineWidth = lw * 2; g.strokeStyle = INK; g.stroke(); g.fillStyle = fill; g.fill(); }
function shadeIn(g, path, col, from = [0.35, 0.3], to = [0.85, 0.9]) {
  g.save(); g.beginPath(); path(g); g.clip();
  const gr = g.createLinearGradient(from[0] * 32, from[1] * 32, to[0] * 32, to[1] * 32); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, col);
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32); g.restore();
}
const shine = (g, x, y, r) => { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, -0.6, 0, TAU); g.fill(); };
const METALS = ['#b08850', '#b8bcc6', '#e8c050', '#e8c050', '#c8d4e4', '#e8c050', '#e2d6b8', '#a898f8', '#e8c050', '#d84a8a'];

// ---------------------------------------------------------------- rings and amulets
// tier picks the metal and how fancy the setting is; gem is the accent colour of the piece (its element or affix)
export function jewelIcon(kind, tier = 0, gem = null, rare = 0) {
  const metal = METALS[Math.min(9, tier)], stone = gem || ['#d84a4a', '#4a8ae8', '#3ac87a', '#b84ae8', '#e8a030'][tier % 5];
  return pic(`j${kind}${tier}${gem}${rare}`, 64, (g) => {
    if (kind === 'ring') {
      const band = (p) => { p.ellipse(16, 19, 10, 8.5, 0, 0, TAU); p.ellipse(16, 19.6, 6.6, 5.2, 0, 0, TAU); };
      g.beginPath(); band(g); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke(); g.fillStyle = metal; g.fill('evenodd');
      g.save(); g.beginPath(); band(g); g.clip('evenodd'); const gr = g.createLinearGradient(6, 10, 26, 28); gr.addColorStop(0, tone(metal, 0.45)); gr.addColorStop(0.5, metal); gr.addColorStop(1, tone(metal, -0.45)); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); g.restore();
      // the setting: prongs, and a cut stone that grows with the tier
      const r = 3.4 + Math.min(3, tier * 0.35);
      if (tier >= 3) for (const a of [-0.9, 0, 0.9]) ink(g, (p) => { p.moveTo(16 + Math.sin(a) * (r + 1.4), 10.6 - Math.cos(a) * (r + 1.4)); p.lineTo(16 + Math.sin(a) * 1.2, 10.6); p.closePath(); }, tone(metal, 0.2), 0.5);
      const cut = (p) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; p[i ? 'lineTo' : 'moveTo'](16 + Math.cos(a) * r, 10.6 + Math.sin(a) * r * 0.86); } p.closePath(); };
      ink(g, cut, stone, 0.8); shadeIn(g, cut, 'rgba(20,10,30,0.55)'); shine(g, 14.8, 9.4, r * 0.32);
      if (tier >= 6) { g.fillStyle = '#fff6c8'; for (const [x, y] of [[8, 14], [24, 14]]) { g.beginPath(); g.arc(x, y, 0.9, 0, TAU); g.fill(); } }
    } else {
      // amulet: a chain over the top, a pendant hanging from it
      g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(16, 9, 9.5, Math.PI * 0.95, Math.PI * 0.05, false); g.stroke();
      g.strokeStyle = tone(metal, 0.15); g.lineWidth = 1.1; g.setLineDash([1.6, 1.1]); g.beginPath(); g.arc(16, 9, 9.5, Math.PI * 0.95, Math.PI * 0.05, false); g.stroke(); g.setLineDash([]);
      const shape = tier >= 7 ? 'star' : tier >= 4 ? 'drop' : 'disc';
      const frame = shape === 'star' ? (p) => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? 4.2 : 9; p[i ? 'lineTo' : 'moveTo'](16 + Math.cos(a) * rr, 21 + Math.sin(a) * rr); } p.closePath(); }
        : shape === 'drop' ? (p) => { p.moveTo(16, 11.5); p.quadraticCurveTo(24.5, 20, 21.6, 25.4); p.quadraticCurveTo(16, 31, 10.4, 25.4); p.quadraticCurveTo(7.5, 20, 16, 11.5); p.closePath(); }
        : (p) => p.ellipse(16, 21, 7.4, 7.4, 0, 0, TAU);
      ink(g, frame, metal); shadeIn(g, frame, 'rgba(40,20,10,0.5)');
      const st = shape === 'star' ? (p) => p.ellipse(16, 21, 3.4, 3.4, 0, 0, TAU) : shape === 'drop' ? (p) => p.ellipse(16, 22.6, 3.6, 4.4, 0, 0, TAU) : (p) => p.ellipse(16, 21, 4.4, 4.4, 0, 0, TAU);
      ink(g, st, stone, 0.6); shadeIn(g, st, 'rgba(20,10,30,0.6)'); shine(g, 14.8, 19.6, 1.3);
      ink(g, (p) => p.ellipse(16, 11.6, 1.6, 1.4, 0, 0, TAU), tone(metal, 0.2), 0.5);
    }
  });
}

// ---------------------------------------------------------------- runes: a worn stone tablet with the rune's character cut into it
export function runeIcon(ch, col, lv = 1) {
  return pic(`r${ch}${col}`, 64, (g) => {
    const stone = lv >= 50 ? '#4a3a5a' : lv >= 30 ? '#5a5a6a' : '#7a7066';
    const tab = (p) => { p.moveTo(9, 4.5); p.lineTo(23, 4.5); p.quadraticCurveTo(27.5, 5, 27, 10); p.lineTo(26, 25); p.quadraticCurveTo(25.6, 28.6, 21.5, 28.4); p.lineTo(10.5, 28.4); p.quadraticCurveTo(6.4, 28.6, 6, 25); p.lineTo(5, 10); p.quadraticCurveTo(4.5, 5, 9, 4.5); p.closePath(); };
    ink(g, tab, stone); shadeIn(g, tab, 'rgba(10,5,20,0.55)');
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(8, 7); g.lineTo(23, 6.6); g.stroke();
    g.font = '900 15px "Noto Serif TC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillText(ch, 16.6, 17.6);
    g.fillStyle = col; g.fillText(ch, 16, 16.8);
  });
}

// ---------------------------------------------------------------- the bag: potions, feathers, scrolls, books...
const POT = { potion: '#e8404a', hipotion: '#ff5a8a', xpotion: '#ffd040', megapotion: '#ff7a4a', ether: '#4a8ae8', hiether: '#7a5ae8', antidote: '#5ad86a', elixir: '#ffd040' };
export function bagIcon(id, name = '') {
  return pic('b' + id, 64, (g) => {
    const kind = POT[id] ? 'pot' : /feather|羽/.test(id + name) ? 'feather' : /tent|帳篷/.test(id + name) ? 'tent' : /bomb|炸彈/.test(id + name) ? 'bomb'
      : /scroll|卷軸/.test(id + name) ? 'scroll' : /book|書/.test(id + name) ? 'book' : /水/.test(name) ? 'water' : /果/.test(name) ? 'fruit' : /鑰匙|key/.test(id + name) ? 'key' : /寶石|gem/.test(id + name) ? 'gem' : 'pouch';
    if (kind === 'pot' || kind === 'water') {
      const liq = POT[id] || '#7ad8f8';
      const bottle = (p) => { p.moveTo(13, 6); p.lineTo(19, 6); p.lineTo(19, 11.5); p.quadraticCurveTo(26.5, 15, 25.5, 22); p.quadraticCurveTo(24.5, 28.5, 16, 28.5); p.quadraticCurveTo(7.5, 28.5, 6.5, 22); p.quadraticCurveTo(5.5, 15, 13, 11.5); p.closePath(); };
      ink(g, bottle, 'rgba(220,235,245,0.9)');
      g.save(); g.beginPath(); bottle(g); g.clip(); g.fillStyle = liq; g.fillRect(0, 16.5, 32, 16); g.fillStyle = tone(liq, 0.35); g.fillRect(0, 16.5, 32, 1.4); g.restore();
      shadeIn(g, bottle, 'rgba(20,10,40,0.45)');
      ink(g, (p) => p.roundRect(12, 3, 8, 4.2, 1), '#a8784a', 0.7); shine(g, 11, 19, 1.6);
    } else if (kind === 'feather') {
      const f = (p) => { p.moveTo(7, 27); p.quadraticCurveTo(6, 12, 22, 4); p.quadraticCurveTo(27, 13, 12, 25); p.closePath(); };
      ink(g, f, '#f8d070'); shadeIn(g, f, 'rgba(200,80,20,0.6)');
      g.strokeStyle = tone('#f8d070', -0.45); g.lineWidth = 0.8; g.beginPath(); g.moveTo(5.5, 29); g.quadraticCurveTo(12, 16, 22, 5); g.stroke();
    } else if (kind === 'tent') {
      const t = (p) => { p.moveTo(16, 5); p.lineTo(28, 26); p.lineTo(4, 26); p.closePath(); };
      ink(g, t, '#d8b878'); shadeIn(g, t, 'rgba(80,40,10,0.5)', [0.5, 0.2], [0.9, 0.8]);
      ink(g, (p) => { p.moveTo(16, 12); p.lineTo(20, 26); p.lineTo(12, 26); p.closePath(); }, '#5a3a2a', 0.6);
    } else if (kind === 'bomb') {
      const b = (p) => p.ellipse(15, 19, 9, 9, 0, 0, TAU); ink(g, b, '#3a3a4a'); shadeIn(g, b, 'rgba(0,0,0,0.6)'); shine(g, 12, 15, 2);
      g.strokeStyle = INK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(20, 11); g.quadraticCurveTo(23, 6, 26, 6); g.stroke();
      ink(g, (p) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 1.4 : 3; p[i ? 'lineTo' : 'moveTo'](26.5 + Math.cos(a) * r, 5.5 + Math.sin(a) * r); } p.closePath(); }, '#ffb03a', 0.5);
    } else if (kind === 'scroll') {
      const s = (p) => p.roundRect(7, 7, 18, 18, 1.5); ink(g, s, '#f0e2bc'); shadeIn(g, s, 'rgba(120,80,30,0.45)');
      for (const y of [5.5, 26.5]) ink(g, (p) => p.roundRect(5, y - 2, 22, 4, 2), '#a8784a', 0.7);
      g.strokeStyle = 'rgba(90,60,40,0.6)'; g.lineWidth = 0.8; for (const y of [11, 14, 17, 20]) { g.beginPath(); g.moveTo(10, y); g.lineTo(22, y); g.stroke(); }
      ink(g, (p) => p.ellipse(16, 16, 2.6, 2.6, 0, 0, TAU), '#4a8ae8', 0.5);
    } else if (kind === 'book') {
      const b = (p) => p.roundRect(7, 4.5, 19, 24, 1.5); ink(g, b, '#8a2a3a'); shadeIn(g, b, 'rgba(20,0,10,0.55)');
      ink(g, (p) => p.rect(9, 25.5, 17, 2.4), '#f0e2bc', 0.5); ink(g, (p) => p.ellipse(16.5, 15, 4, 4, 0, 0, TAU), '#e8c050', 0.6);
    } else if (kind === 'fruit') {
      const f = (p) => p.ellipse(16, 19, 9, 8.5, 0, 0, TAU); ink(g, f, '#e8504a'); shadeIn(g, f, 'rgba(60,0,20,0.55)'); shine(g, 12.5, 15.5, 2.2);
      ink(g, (p) => { p.moveTo(16, 11); p.quadraticCurveTo(21, 4, 25, 7); p.quadraticCurveTo(21, 11, 16, 11); p.closePath(); }, '#5ac85a', 0.6);
    } else if (kind === 'key') {
      ink(g, (p) => { p.ellipse(10, 11, 5.5, 5.5, 0, 0, TAU); }, '#e8c050'); ink(g, (p) => p.ellipse(10, 11, 2, 2, 0, 0, TAU), '#3a2a3a', 0.4);
      ink(g, (p) => { p.moveTo(13.5, 14); p.lineTo(26, 26.5); p.lineTo(24, 28.4); p.lineTo(11.6, 16); p.closePath(); }, '#e8c050');
      ink(g, (p) => { p.moveTo(21, 23.5); p.lineTo(24, 20.5); p.lineTo(25.8, 22.3); p.lineTo(22.8, 25.3); p.closePath(); }, '#e8c050', 0.6);
    } else if (kind === 'gem') {
      const d = (p) => { p.moveTo(9, 12); p.lineTo(13, 7); p.lineTo(19, 7); p.lineTo(23, 12); p.lineTo(16, 26); p.closePath(); };
      ink(g, d, '#4ac8e8'); shadeIn(g, d, 'rgba(10,20,60,0.55)'); shine(g, 13, 10, 1.6);
    } else {
      const b = (p) => { p.moveTo(10, 11); p.quadraticCurveTo(4, 27, 16, 27.5); p.quadraticCurveTo(28, 27, 22, 11); p.closePath(); };
      ink(g, b, '#b8885a'); shadeIn(g, b, 'rgba(60,30,10,0.55)');
      ink(g, (p) => p.roundRect(9, 8, 14, 4, 2), '#8a5a3a', 0.7);
    }
  });
}

// ---------------------------------------------------------------- signature looks for named pieces
// every unique gets its own colour pair from a palette of relic-like metals and dyes, every set its own colour with a
// green-gold trim, so a unique worn on the doll can be told from a plain piece of the same tier at a glance
const RELIC = [['#8a2a3a', '#e8c050'], ['#2a4a8a', '#8ae0ff'], ['#3a2a4a', '#c84ae8'], ['#6a4a1a', '#ffd06a'], ['#1a4a3a', '#6ae0a0'], ['#5a1a1a', '#ff6a3a'],
  ['#2a2a3a', '#e8e0c8'], ['#4a6a8a', '#ffffff'], ['#7a5a2a', '#ff8a4a'], ['#3a1a3a', '#ff4a8a'], ['#e8e0c8', '#c8a040'], ['#1a2a2a', '#4ae8d8']];
const SETC = ['#2e6a4a', '#4a5a2a', '#2a5a5a', '#3a4a6a', '#5a6a3a', '#2a3a2a'];
const hashS = (str) => { let h = 7; for (const ch of String(str)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
export function signatureColors(G) {
  if (!G) return null;
  if (G.uniq) { const [c, a] = RELIC[hashS(G.uniq) % RELIC.length]; return { c, a, t: 7 }; }
  if (G.lootSet) return { c: SETC[hashS(G.lootSet) % SETC.length], a: '#8aff9a', t: 6, set: true };
  return null;
}

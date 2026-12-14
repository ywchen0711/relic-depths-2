// Big level layouts, in the manner of the old action RPGs: the outdoor levels are wide open country with a ragged
// edge (clearings joined by winding ways, a road from the entrance to the far exit, branches that end in a side area
// with treasure, and loops), the indoor levels a maze of rooms and corridors with dead ends. Both only lay out the
// ground (a G painter); dungeon.js puts the exits, treasure, shrines and events on it.
import { G } from './maps.js?v=1';

const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2;
// a breadth-first fill over open ground: which cells are reached, and how far each is (in steps) from the start
export function flood(g, sx, sz, walk = (ch) => ch !== '#' && ch !== 'Y' && ch !== 'y' && ch !== 'x') {
  const W = g.w, H = g.hh, d = new Int32Array(W * H).fill(-1), q = new Int32Array(W * H);
  let h = 0, t = 0; d[sz * W + sx] = 0; q[t++] = sz * W + sx;
  while (h < t) {
    const k = q[h++], x = k % W, z = (k / W) | 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const i = x + dx, j = z + dz; if (i < 0 || j < 0 || i >= W || j >= H) continue;
      const kk = j * W + i; if (d[kk] >= 0 || !walk(g.g[j][i])) continue; d[kk] = d[k] + 1; q[t++] = kk;
    }
  }
  return d;
}
// cells that were not reached become wall, so nothing is ever cut off
function fillUnreached(g, d) { for (let j = 0; j < g.hh; j++) for (let i = 0; i < g.w; i++) if (d[j * g.w + i] < 0 && '.,:'.includes(g.g[j][i])) g.g[j][i] = '#'; } // (trees stay: they stand at the edges)
function border(g, n = 1) { const W = g.w, H = g.hh; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (i < n || j < n || i >= W - n || j >= H - n) g.g[j][i] = '#'; }
// the shortest way through a graph of nodes (Dijkstra over edge lengths)
function graphDist(nodes, adj, from) {
  const d = nodes.map(() => Infinity), prev = nodes.map(() => -1), done = nodes.map(() => false); d[from] = 0;
  for (;;) {
    let u = -1; for (let i = 0; i < nodes.length; i++) if (!done[i] && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i;
    if (u < 0) break; done[u] = true;
    for (const v of adj[u]) { const w = Math.sqrt(dist2(nodes[u], nodes[v])); if (d[u] + w < d[v]) { d[v] = d[u] + w; prev[v] = u; } }
  }
  return { d, prev };
}
function kruskal(n, edges) {
  const par = [...Array(n).keys()], find = (a) => par[a] === a ? a : (par[a] = find(par[a]));
  const out = []; for (const e of edges.slice().sort((a, b) => a[2] - b[2])) { const ra = find(e[0]), rb = find(e[1]); if (ra !== rb) { par[ra] = rb; out.push(e); } }
  return out;
}

// ---------------------------------------------------------------- outdoors
// o.forest: the edges are lined with trees and the clearings have thickets
export function genOutdoor(r, o = {}) {
  const W = 96 + Math.floor(r() * 18), H = 86 + Math.floor(r() * 14);
  const g = new G(W, H, '#');
  // clearings, spread out evenly (Poisson-disc sampling)
  const nodes = [], minD = 14 + r() * 2;
  for (let t = 0; t < 4000 && nodes.length < 48; t++) {
    const x = Math.round(7 + r() * (W - 14)), z = Math.round(7 + r() * (H - 14));
    if (nodes.every(n => dist2(n, { x, z }) >= minD * minD)) nodes.push({ x, z });
  }
  // roads between neighbours: a spanning tree (so there are branches that end somewhere) plus a few loops
  const cand = [], seen = new Set();
  nodes.forEach((a, i) => { nodes.map((b, j) => [j, dist2(a, b)]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 4).forEach(([j, d2]) => { const k = i < j ? i + ',' + j : j + ',' + i; if (!seen.has(k)) { seen.add(k); cand.push([Math.min(i, j), Math.max(i, j), Math.sqrt(d2)]); } }); });
  const tree = kruskal(nodes.length, cand);
  const adj = nodes.map(() => []); for (const [a, b] of tree) { adj[a].push(b); adj[b].push(a); }
  // the entrance on one side, the exit as far along the roads as it gets (on the far side)
  const side = Math.floor(r() * 4), score = (n) => [n.z, -n.z, -n.x, n.x][side]; // bottom, top, left, right
  const start = nodes.reduce((b, n, i) => score(n) > score(nodes[b]) ? i : b, 0);
  let gd = graphDist(nodes, adj, start);
  const far = (i) => gd.d[i] + 1.2 * Math.sqrt(dist2(nodes[i], nodes[start]));
  const exit = nodes.reduce((b, n, i) => far(i) > far(b) ? i : b, start === 0 ? 1 : 0);
  // side areas: the dead ends of the tree, kept as dead ends (no loop is added through them)
  const leaves = new Set(nodes.map((_, i) => i).filter(i => adj[i].length === 1 && i !== start && i !== exit));
  const extra = cand.filter(([a, b]) => !tree.some(e => e[0] === a && e[1] === b) && !leaves.has(a) && !leaves.has(b) && a !== start && b !== start);
  for (const e of extra) if (r() < 0.22) { tree.push(e); adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); }
  gd = graphDist(nodes, adj, start);
  const route = []; for (let u = exit; u >= 0; u = gd.prev[u]) route.unshift(u);
  const onRoute = new Set(route);
  // carve: each clearing is a few overlapping ellipses; each road wanders a little between its ends
  const core = new Uint8Array(W * H); // cells that must stay open (keeps everything joined up)
  const markCore = (x, z, rad) => { for (let j = Math.floor(z - rad); j <= z + rad; j++) for (let i = Math.floor(x - rad); i <= x + rad; i++) if (i > 0 && j > 0 && i < W - 1 && j < H - 1 && (i - x) ** 2 + (j - z) ** 2 <= rad * rad) core[j * W + i] = 1; };
  nodes.forEach((n, i) => {
    const big = i === start || i === exit, rad = big ? 6.5 + r() * 2 : leaves.has(i) ? 4 + r() * 2.5 : 4.5 + r() * 4.5;
    n.r = rad; n.leaf = leaves.has(i); n.main = onRoute.has(i); n.start = i === start; n.exit = i === exit;
    for (let k = 0; k < 4; k++) g.ell(n.x + (r() - 0.5) * rad, n.z + (r() - 0.5) * rad * 0.8, rad * (0.55 + r() * 0.5), rad * (0.45 + r() * 0.45), '.');
    g.ell(n.x, n.z, big ? 5 : 3, big ? 4 : 2.5, '.'); markCore(n.x, n.z, big ? 4.2 : 2);
  });
  const lines = new Map(); // edge -> its wandering polyline
  for (const [a, b] of tree) {
    const A = nodes[a], B = nodes[b], dx = B.x - A.x, dz = B.z - A.z, len = Math.hypot(dx, dz), px = -dz / len, pz = dx / len;
    const pts = [[A.x, A.z]]; const k = 2 + Math.floor(len / 9);
    for (let s = 1; s < k; s++) { const t = s / k, off = (r() - 0.5) * len * 0.32; pts.push([Math.max(4, Math.min(W - 5, Math.round(A.x + dx * t + px * off))), Math.max(4, Math.min(H - 5, Math.round(A.z + dz * t + pz * off)))]); }
    pts.push([B.x, B.z]);
    const main = onRoute.has(a) && onRoute.has(b) && Math.abs(route.indexOf(a) - route.indexOf(b)) === 1;
    g.path(pts, '.', main ? 5 : 4);
    for (const [x, z] of pts) if (r() < 0.7) g.ell(x, z, 2.5 + r() * 3, 2 + r() * 2.5, '.');
    for (let s = 0; s < pts.length - 1; s++) { const [x0, z0] = pts[s], [x1, z1] = pts[s + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(z1 - z0)) || 1; for (let i = 0; i <= n; i++) markCore(Math.round(x0 + (x1 - x0) * i / n), Math.round(z0 + (z1 - z0) * i / n), 1); }
    lines.set(a + ',' + b, pts); lines.set(b + ',' + a, pts.slice().reverse());
  }
  border(g, 2);
  // a ragged edge: nibble the walls, then smooth (cellular automaton) so the outline reads as land, not as boxes
  const isWall = (i, j) => i < 0 || j < 0 || i >= W || j >= H || g.g[j][i] === '#';
  for (let pass = 0; pass < 2; pass++) {
    const open = [];
    for (let j = 3; j < H - 3; j++) for (let i = 3; i < W - 3; i++) if (isWall(i, j) && (!isWall(i + 1, j) || !isWall(i - 1, j) || !isWall(i, j + 1) || !isWall(i, j - 1)) && r() < 0.34) open.push([i, j]);
    for (const [i, j] of open) g.g[j][i] = '.';
  }
  for (let pass = 0; pass < 2; pass++) {
    const next = g.g.map(row => row.slice());
    for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
      let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && isWall(i + a, j + b)) n++;
      if (!isWall(i, j) && n >= 6 && !core[j * W + i]) next[j][i] = '#';
      else if (isWall(i, j) && n <= 2) next[j][i] = '.';
    }
    g.g = next;
  }
  border(g, 2);
  // knock down the little islands of wall the nibbling left standing (single blocks in a field read as noise)
  { const seen = new Uint8Array(W * H);
    for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
      if (seen[j * W + i] || !isWall(i, j)) continue;
      const comp = [[i, j]], q = [[i, j]]; seen[j * W + i] = 1; let edge = false;
      while (q.length) { const [x, z] = q.pop(); for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = z + dz; if (a < 2 || b < 2 || a >= W - 2 || b >= H - 2) { if (isWall(a, b)) edge = true; continue; } if (!seen[b * W + a] && isWall(a, b)) { seen[b * W + a] = 1; comp.push([a, b]); q.push([a, b]); } } }
      if (!edge && comp.length < 7) for (const [x, z] of comp) g.g[z][x] = '.';
    } }
  // outcrops of rock in the bigger clearings, off the roads (never on a core cell, so nothing is cut off)
  nodes.forEach((n) => {
    if (n.start || n.exit || n.leaf || n.r < 5 || r() < 0.4) return;
    const a = r() * 6.28, d = n.r * 0.55, cx = n.x + Math.cos(a) * d, cz = n.z + Math.sin(a) * d, rad = 1 + r() * 1.2;
    for (let j = Math.floor(cz - rad); j <= cz + rad; j++) for (let i = Math.floor(cx - rad); i <= cx + rad; i++) if ((i - cx) ** 2 + (j - cz) ** 2 <= rad * rad && i > 2 && j > 2 && i < W - 3 && j < H - 3 && !core[j * W + i]) g.g[j][i] = '#';
  });
  // the road: a dirt track from the entrance to the exit
  for (let s = 0; s < route.length - 1; s++) g.path(lines.get(route[s] + ',' + route[s + 1]), ':', 2);
  // forests: trees line the edges, thickets stand in the clearings (again never on a core cell)
  if (o.forest) {
    for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) {
      if (core[j * W + i]) continue;
      if (isWall(i, j) && (!isWall(i + 1, j) || !isWall(i - 1, j) || !isWall(i, j + 1) || !isWall(i, j - 1)) && r() < 0.45) g.g[j][i] = 'Y';
    }
  }
  const S0 = nodes[start];
  fillUnreached(g, flood(g, S0.x, S0.z));
  const spots = nodes.map(n => ({ x: n.x, z: n.z, r: n.r, leaf: n.leaf, main: n.main, start: n.start, exit: n.exit }));
  const d = flood(g, S0.x, S0.z); for (const s of spots) s.d = d[s.z * W + s.x];
  return { g, W, H, start: [S0.x, S0.z], exit: [nodes[exit].x, nodes[exit].z], route: route.map(i => [nodes[i].x, nodes[i].z]), spots, core };
}

// ---------------------------------------------------------------- indoors
// a grid of rooms joined as a maze (a random depth-first tree: long branches, dead ends), a few loops, and short
// corridors that lead nowhere. o.boss: the last room is a hall big enough for the act boss. o.cave: rounded rooms
export function genIndoor(r, o = {}) {
  const C = 5 + (r() < 0.5 ? 1 : 0), R = 4 + (r() < 0.5 ? 1 : 0), SZ = 14;
  const W = C * SZ + 2, H = R * SZ + 2, g = new G(W, H, '#');
  const rooms = []; const at = (i, j) => i >= 0 && j >= 0 && i < C && j < R ? rooms[j * C + i] : null;
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) rooms.push({ i, j, adj: [] });
  // the maze over the room grid, from the entrance (a room on the bottom row)
  const s0 = at(Math.floor(r() * C), R - 1), stack = [s0], vis = new Set([s0]);
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => at(cur.i + a, cur.j + b)).filter(n => n && cur.i + (n.i - cur.i) >= 0 && n.i >= 0 && n.i < C && n.j >= 0 && n.j < R && Math.abs(n.i - cur.i) + Math.abs(n.j - cur.j) === 1 && !vis.has(n));
    if (!nb.length) { stack.pop(); continue; }
    const n = nb[Math.floor(r() * nb.length)]; vis.add(n); cur.adj.push(n); n.adj.push(cur); stack.push(n);
  }
  // a few loops, so it is not only one way through
  for (const a of rooms) for (const [di, dj] of [[1, 0], [0, 1]]) { const b = at(a.i + di, a.j + dj); if (b && a.i + di < C && !a.adj.includes(b) && r() < 0.1) { a.adj.push(b); b.adj.push(a); } }
  // the exit: the room furthest from the entrance through the maze
  const depth = new Map([[s0, 0]]), q = [s0]; while (q.length) { const a = q.shift(); for (const b of a.adj) if (!depth.has(b)) { depth.set(b, depth.get(a) + 1); q.push(b); } }
  const far = (m) => depth.get(m) * SZ + Math.hypot(m.i - s0.i, m.j - s0.j) * SZ * 1.5; // far through the maze, and far as the crow flies
  const e0 = rooms.reduce((b, x) => far(x) > far(b) ? x : b, s0);
  const route = []; { let cur = e0; route.unshift(cur); while (cur !== s0) { cur = cur.adj.find(b => depth.get(b) === depth.get(cur) - 1); route.unshift(cur); } }
  // the rooms themselves
  for (const m of rooms) {
    const big = m === e0 && o.boss, ent = m === s0 || m === e0;
    let w = big ? SZ - 2 : ent ? 8 + Math.floor(r() * 3) : 5 + Math.floor(r() * 6), h = big ? SZ - 2 : ent ? 8 + Math.floor(r() * 3) : 5 + Math.floor(r() * 6);
    if (!ent && m.adj.length >= 3 && r() < 0.35) { w = 3; h = 3; } // a crossing of corridors rather than a room
    const ox = 1 + m.i * SZ + 1 + Math.floor(r() * (SZ - 2 - w)), oz = 1 + m.j * SZ + 1 + Math.floor(r() * (SZ - 2 - h));
    Object.assign(m, { x0: ox, z0: oz, x1: ox + w - 1, z1: oz + h - 1, cx: Math.floor(ox + (w - 1) / 2), cz: Math.floor(oz + (h - 1) / 2), w, h });
    if (o.cave && w > 4 && !big) { g.ell(m.cx + 0.5, m.cz + 0.5, w / 2 + 0.3, h / 2 + 0.3, '.'); for (let k = 0; k < 3; k++) g.ell(m.cx + (r() - 0.5) * w * 0.6, m.cz + (r() - 0.5) * h * 0.6, 1.5 + r() * 1.5, 1.5 + r() * 1.2, '.'); g.rect(m.cx - 1, m.cz - 1, m.cx + 1, m.cz + 1, '.'); }
    else g.rect(m.x0, m.z0, m.x1, m.z1, '.');
  }
  // corridors: an L from room to room, two (now and then three) wide
  const corr = (a, b) => {
    const wd = r() < 0.25 ? 3 : 2, hFirst = r() < 0.5;
    const mid = hFirst ? [b.cx, a.cz] : [a.cx, b.cz];
    g.path([[a.cx, a.cz], mid, [b.cx, b.cz]], ':', wd, ['#', ':']);
  };
  const done = new Set();
  for (const a of rooms) for (const b of a.adj) { const k = [rooms.indexOf(a), rooms.indexOf(b)].sort().join(); if (!done.has(k)) { done.add(k); corr(a, b); } }
  // dead-end passages off some rooms, ending in a nook (somewhere to leave a little something)
  const nooks = [];
  for (const m of rooms) {
    if (m.w <= 3 || r() < 0.55) continue;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !m.adj.some(n => n.i === m.i + a && n.j === m.j + b));
    if (!dirs.length) continue;
    const [a, b] = dirs[Math.floor(r() * dirs.length)], len = 4 + Math.floor(r() * 4);
    const sx = a ? (a > 0 ? m.x1 : m.x0) : m.cx, sz = b ? (b > 0 ? m.z1 : m.z0) : m.cz;
    const ex = Math.max(3, Math.min(W - 4, sx + a * len)), ez = Math.max(3, Math.min(H - 4, sz + b * len));
    // keep the nook inside the room's own slot so it never breaks into another room
    const sl = { x0: 1 + m.i * SZ, z0: 1 + m.j * SZ, x1: m.i * SZ + SZ, z1: m.j * SZ + SZ };
    if (ex - 1 < sl.x0 || ex + 1 > sl.x1 || ez - 1 < sl.z0 || ez + 1 > sl.z1) continue;
    g.path([[sx, sz], [ex, ez]], ':', 2, ['#', ':']); g.rect(ex - 1, ez - 1, ex + 1, ez + 1, ':'); nooks.push({ x: ex, z: ez });
  }
  border(g, 1);
  const st = s0, ex = e0;
  fillUnreached(g, flood(g, st.cx, st.cz));
  const d = flood(g, st.cx, st.cz);
  const onRoute = new Set(route);
  const spots = rooms.map(m => ({ x: m.cx, z: m.cz, r: Math.min(m.w, m.h) / 2, w: m.w, h: m.h, x0: m.x0, z0: m.z0, x1: m.x1, z1: m.z1, room: m.w > 3, leaf: m.adj.length === 1 && m !== s0 && m !== e0, main: onRoute.has(m), start: m === s0, exit: m === e0, d: d[m.cz * W + m.cx] }));
  return { g, W, H, start: [st.cx, st.cz + 1], exit: [ex.cx, ex.cz], route: route.map(m => [m.cx, m.cz]), spots, nooks };
}

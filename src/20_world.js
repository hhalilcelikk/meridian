// ============================================================
// WORLD: a big archipelago of floating islands joined by causeways
// ground codes: 0 void · 1 meadow · 2 grove · 3 spires · 4 geode · 5 plaza · 6 bridge · 7 water
// ============================================================
var N = 220;
var GROUND_MAT = [null, ['grass', 'grassB', 'grassC'], ['grove', 'groveB'], ['spire', 'spireB'], ['geo', 'geoB'], ['plaza', 'plazaB'], ['bridge'], ['water']];
var BIOME_ID = { meadow: 1, grove: 2, spires: 3, geode: 4, ruins: 5 };

function idx(x, y) { return y * N + x; }
function groundAt(x, y) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= N || y >= N) return 0; return G.ground[y * N + x]; }
function walkable(x, y) { var g = groundAt(x, y); return g > 0 && g !== 7; }

function addObj(o) { o.id = o.id || ++G.uid; G.objects.push(o); var k = idx(Math.floor(o.x), Math.floor(o.y)); (G.cell[k] || (G.cell[k] = [])).push(o); return o; }
function removeObj(o) { o.dead = true; var k = idx(Math.floor(o.x), Math.floor(o.y)), a = G.cell[k]; if (a) { var i = a.indexOf(o); if (i >= 0) a.splice(i, 1); } var j = G.objects.indexOf(o); if (j >= 0) G.objects.splice(j, 1); }
function objsNear(x, y, r, fn) { var x0 = Math.floor(x - r), x1 = Math.floor(x + r), y0 = Math.floor(y - r), y1 = Math.floor(y + r);
  for (var j = y0; j <= y1; j++) for (var i = x0; i <= x1; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; var a = G.cell[j * N + i]; if (!a) continue; for (var k = 0; k < a.length; k++) { var o = a[k]; if (Math.abs(o.x - x) <= r && Math.abs(o.y - y) <= r) fn(o); } } }

var OBJ_DEF = {
  pine: { r: 0.28, hp: 4, tool: 'axe', name: 'Cone pine', verb: 'Chop', h: 2.4, w: 1.0 },
  bloom: { r: 0.25, hp: 3, tool: 'axe', name: 'Blossom orb', verb: 'Chop', h: 1.7, w: 1.0 },
  stump: { r: 0, name: 'Stump', h: 0.3, w: 0.5 },
  bush: { r: 0.25, name: 'Prism-berry bush', verb: 'Pick', h: 0.6, w: 0.8, regrow: 1.2 },
  grass: { r: 0, name: 'Grass tuft', verb: 'Pick', h: 0.5, w: 0.5, regrow: 1.5 },
  sapling: { r: 0, name: 'Sapling', verb: 'Pick', h: 0.7, w: 0.5, regrow: 1.2 },
  flint: { r: 0, name: 'Flint', verb: 'Pick up', h: 0.3, w: 0.4 },
  rocks: { r: 0, name: 'Loose stones', verb: 'Pick up', h: 0.3, w: 0.5 },
  boulder: { r: 0.42, hp: 5, tool: 'pickaxe', name: 'Cube boulder', verb: 'Mine', h: 0.8, w: 1.0 },
  geode: { r: 0.35, hp: 6, tool: 'pickaxe', name: 'Geode', verb: 'Mine', h: 1.0, w: 0.8 },
  pillar: { r: 0.35, name: 'Old pillar', h: 2.6, w: 0.8 },
  gnomon: { r: 1.05, name: 'The Great Gnomon', h: 7.2, w: 1.8 },
  altar: { r: 0.45, name: 'Eclipse altar', verb: 'Offer essence', h: 0.9, w: 1.0 },
  brazier: { r: 0.3, name: 'Brazier', verb: 'Add fuel', h: 1.4, w: 0.8 },
  burrow: { r: 0, name: 'Hare burrow', h: 0.2, w: 0.6 },
  campfire: { r: 0.4, name: 'Campfire', verb: 'Add fuel', h: 0.9, w: 1.0 },
  cookpot: { r: 0.4, name: 'Cookpot', verb: 'Cook', h: 1.1, w: 1.0 },
  tent: { r: 0.45, name: 'Prism tent', verb: 'Sleep', h: 1.0, w: 1.3 }
};
function mkObj(t, x, y, extra) { var d = OBJ_DEF[t], o = { t: t, x: x, y: y, r: d.r, hp: d.hp || 1, maxhp: d.hp || 1, ripe: true }; if (t === 'bloom') o.petals = true; if (extra) for (var k in extra) o[k] = extra[k]; return addObj(o); }

function genWorld(seed) {
  var R = rng(seed), noise = makeNoise(seed + 11), noise2 = makeNoise(seed + 29);
  G.ground = new Uint8Array(N * N); G.under = new Float32Array(N * N); G.explored = new Uint8Array(N * N); G.cell = new Array(N * N);
  var C = N / 2, isl = [];
  isl.push({ cx: C, cy: C, r: 21, b: 'meadow', name: 'Home Isle', home: true });
  var specs = [['grove', 'Blossom Reach', 17], ['spires', 'Pine Spires', 19], ['geode', 'Geode Fields', 16], ['meadow', 'Sunward Isle', 15], ['grove', 'Petal Rest', 14], ['spires', 'Cone Wood', 16], ['geode', 'Prism Shelf', 13]];
  var a0 = R() * TAU;
  specs.forEach(function (s, i) { var a = a0 + i / specs.length * TAU + (R() - 0.5) * 0.35, d = 52 + R() * 20; isl.push({ cx: C + Math.cos(a) * d, cy: C + Math.sin(a) * d, r: s[2], b: s[0], name: s[1] }); });
  var ba = a0 + 0.5 / specs.length * TAU; isl.push({ cx: C + Math.cos(ba) * 84, cy: C + Math.sin(ba) * 84, r: 16, b: 'ruins', name: 'The Sundial', boss: true });
  for (var i = 0; i < 12; i++) { var a = R() * TAU, d = 28 + R() * 72; isl.push({ cx: C + Math.cos(a) * d, cy: C + Math.sin(a) * d, r: 3.5 + R() * 4, b: ['meadow', 'grove', 'spires', 'geode'][i % 4], name: '', small: true }); }
  isl.forEach(function (s) { s.cx = clamp(s.cx, s.r + 6, N - s.r - 6); s.cy = clamp(s.cy, s.r + 6, N - s.r - 6); });
  G.islands = isl;
  // rasterise, big islands last so they win overlaps
  isl.slice().sort(function (a, b) { return a.r - b.r; }).forEach(function (s) {
    var r = s.r, x0 = Math.floor(s.cx - r * 1.5), x1 = Math.ceil(s.cx + r * 1.5), y0 = Math.floor(s.cy - r * 1.5), y1 = Math.ceil(s.cy + r * 1.5);
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue;
      var d = dist(x + 0.5, y + 0.5, s.cx, s.cy) / r, v = 1 - d + noise(x * 0.09, y * 0.09, 3) * 0.32;
      if (v > 0) { var k = idx(x, y); G.ground[k] = BIOME_ID[s.b];
        if (!s.boss && !s.home && !s.small && v > 0.38 && noise2(x * 0.12, y * 0.12, 2) > 0.38) G.ground[k] = 7;
        if (s.home && v > 0.42 && noise2(x * 0.12, y * 0.12, 2) > 0.45 && d > 0.3) G.ground[k] = 7; }
    }
  });
  // the Sundial: a plaza arena
  var B = isl.filter(function (s) { return s.boss; })[0];
  for (var y = Math.floor(B.cy - 11); y <= B.cy + 11; y++) for (var x = Math.floor(B.cx - 11); x <= B.cx + 11; x++) if (dist(x + 0.5, y + 0.5, B.cx, B.cy) < 10.5) G.ground[idx(x, y)] = 5;
  // causeways: minimum spanning tree over the big islands, L-shaped and two tiles wide
  var big = isl.filter(function (s) { return !s.small; }), inTree = [big[0]], rest = big.slice(1), edges = [];
  while (rest.length) { var best = null, bd = 1e9; inTree.forEach(function (a) { rest.forEach(function (b) { var d = dist(a.cx, a.cy, b.cx, b.cy); if (d < bd) { bd = d; best = [a, b]; } }); }); edges.push(best); inTree.push(best[1]); rest.splice(rest.indexOf(best[1]), 1); }
  isl.filter(function (s) { return s.small; }).forEach(function (s) { if (R() < 0.6) { var nb = null, nd = 1e9; big.forEach(function (b) { var d = dist(s.cx, s.cy, b.cx, b.cy); if (d < nd) { nd = d; nb = b; } }); edges.push([s, nb]); } });
  function bridgeTile(x, y) { if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) return; var k = idx(x, y); if (G.ground[k] === 0 || G.ground[k] === 7) G.ground[k] = 6; }
  edges.forEach(function (e) { var ax = Math.floor(e[0].cx), ay = Math.floor(e[0].cy), bx = Math.floor(e[1].cx), by = Math.floor(e[1].cy);
    var sx = bx > ax ? 1 : -1; for (var x = ax; x !== bx + sx; x += sx) { bridgeTile(x, ay); bridgeTile(x, ay + 1); }
    var sy = by > ay ? 1 : -1; for (var y = ay; y !== by + sy; y += sy) { bridgeTile(bx, y); bridgeTile(bx + 1, y); } });
  // undersides: stepped, deeper toward the middle of each island
  var ring = new Int16Array(N * N).fill(-1), q = [];
  for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var k = idx(x, y); if (!G.ground[k]) continue; if (!G.ground[k - 1] || !G.ground[k + 1] || !G.ground[k - N] || !G.ground[k + N]) { ring[k] = 0; q.push(k); } }
  for (var qi = 0; qi < q.length; qi++) { var k = q[qi]; [1, -1, N, -N].forEach(function (o) { var n = k + o; if (G.ground[n] && ring[n] < 0) { ring[n] = ring[k] + 1; q.push(n); } }); }
  for (var k = 0; k < N * N; k++) if (G.ground[k]) G.under[k] = G.ground[k] === 6 ? 0.5 : -(0.9 + Math.min(ring[k], 7) * 0.85);
  // ---- objects ----
  G.objects = []; G.uid = 0;
  var home = isl[0];
  var sp = nearestWalkable(home.cx, home.cy); G.spawn = sp;
  var DENS = { 1: { pine: 0.03, bloom: 0.018, bush: 0.03, grass: 0.09, sapling: 0.05, flint: 0.012, rocks: 0.014, boulder: 0.012, geode: 0.003 },
    2: { bloom: 0.09, bush: 0.055, grass: 0.06, sapling: 0.04, pine: 0.01, flint: 0.008, rocks: 0.01 },
    3: { pine: 0.15, sapling: 0.06, boulder: 0.025, grass: 0.03, flint: 0.015, rocks: 0.015, bush: 0.008 },
    4: { geode: 0.05, boulder: 0.05, flint: 0.03, rocks: 0.03, grass: 0.015, sapling: 0.01 },
    5: { boulder: 0.02, pillar: 0.02, grass: 0.03, sapling: 0.02, flint: 0.01 } };
  for (var y = 2; y < N - 2; y++) for (var x = 2; x < N - 2; x++) {
    var g = G.ground[idx(x, y)]; if (g < 1 || g > 5) continue;
    if (dist(x + 0.5, y + 0.5, sp[0], sp[1]) < 4) continue;
    if (dist(x + 0.5, y + 0.5, B.cx, B.cy) < 11.5) continue;
    var d = DENS[g], cl = noise2(x * 0.15 + 50, y * 0.15, 2), roll = R();
    var acc = 0; for (var t in d) { var p = d[t] * ((t === 'pine' || t === 'bloom' || t === 'geode') ? (0.4 + Math.max(0, cl) * 2.4) : 1); acc += p; if (roll < acc) { var ox = x + 0.5 + (R() - 0.5) * 0.4, oy = y + 0.5 + (R() - 0.5) * 0.4; mkObj(t, ox, oy, { s: 0.85 + R() * 0.35 }); break; } }
  }
  // starter kit around the spawn
  [['flint', 1.6, -0.8], ['flint', -1.2, 1.7], ['sapling', 2.4, 1.2], ['sapling', -2.2, -1.4], ['grass', 1.2, 2.3], ['grass', -2.6, 0.6], ['grass', 2.8, -1.8], ['bush', -1.8, 2.8], ['rocks', 3.1, 0.4]].forEach(function (s) { var x = sp[0] + s[1], y = sp[1] + s[2]; if (walkable(x, y)) mkObj(s[0], x, y); });
  // creatures' homes
  G.ents = [];
  isl.forEach(function (s) { if (s.small || s.boss) return;
    if (s.b === 'meadow' || s.b === 'grove') for (var i = 0; i < (s.home ? 2 : 3); i++) { var p = randomLand(s, R, 0.75); if (p) mkObj('burrow', p[0], p[1], { cd: 0 }); }
    if (s.b === 'meadow' || s.b === 'grove') for (var i = 0; i < (s.home ? 2 : 1); i++) { var p = randomLand(s, R, 0.6); if (p) spawnEnt('tortoise', p[0], p[1]); } });
  // the Sundial arena
  mkObj('gnomon', B.cx, B.cy); mkObj('altar', B.cx + 3.6, B.cy + 3.6);
  [[5.6, 0], [0, 5.6], [-5.6, 0], [0, -5.6]].forEach(function (o) { mkObj('brazier', B.cx + o[0], B.cy + o[1], { fuel: 0 }); });
  for (var i = 0; i < 16; i++) { var a = i / 16 * TAU + 0.2; if (i % 4 === 1) continue; mkObj('pillar', B.cx + Math.cos(a) * 9.2, B.cy + Math.sin(a) * 9.2, { h: 1.6 + R() * 1.2, broken: R() < 0.35 }); }
  G.boss_isle = B;
  genExtras(R, isl, sp); genStory(R, isl, sp);
}
function randomLand(s, R, frac) { for (var t = 0; t < 40; t++) { var a = R() * TAU, d = R() * s.r * frac, x = s.cx + Math.cos(a) * d, y = s.cy + Math.sin(a) * d; var g = groundAt(x, y); if (g >= 1 && g <= 4) { var free = true; objsNear(x, y, 0.8, function (o) { if (o.r > 0) free = false; }); if (free) return [x, y]; } } return null; }
function nearestWalkable(x, y) { for (var r = 0; r < 30; r++) for (var a = 0; a < 16; a++) { var px = x + Math.cos(a / 16 * TAU) * r * 0.5, py = y + Math.sin(a / 16 * TAU) * r * 0.5; var g = groundAt(px, py); if (g >= 1 && g <= 5) return [Math.floor(px) + 0.5, Math.floor(py) + 0.5]; } return [x, y]; }
function islandAt(x, y) { var best = null, bd = 1e9; G.islands.forEach(function (s) { var d = dist(x, y, s.cx, s.cy) / s.r; if (d < 1.4 && d < bd && s.name) { bd = d; best = s; } }); return best; }

// ============================================================
// SIMULATION: time, light, survival, the player, creatures, Hollows, the boss
// ============================================================
function freshState(seed) {
  return { seed: seed, now: 0, clock: 0, t: 0.06, day: 1, night: false, pt: 0, eclipse: false, uid: 0, ents: [], objects: [], fires: [], particles: [], floats: [], toasts: [], banner: null,
    inv: new Array(INV_MAX).fill(null), invSize: INV_SIZE, eq: { hand: null, head: null, body: null }, flashes: [], sel: 0, place: null, tab: null, cookUI: null, invFlash: 0, flags: {},
    stats: { kills: 0, crafted: 0, days: 1 }, hollowT: 6, lights: [], erase: null, boss: null, sleep: null, mode: 'play', won: false, picks: [],
    story: storyInit(), tick: null, zoneName: null, vigil: null, shrineUI: null, msPop: [] };
}
function freshPlayer(x, y) { return { x: x, y: y, fx: 0.7, fy: 0.7, hp: 150, hunger: 150, san: 150, act: null, target: null, moveTo: null, walk: 0, hurt: 0, dark: 0, darkTick: 0, stuck: 0, moving: false }; }
function newGame(seed) {
  G = freshState(seed);
  genWorld(seed);
  G.objects.forEach(function (o) { if (o.t === 'brazier' || o.t === 'campfire') G.fires.push(o); }); censusInit();
  G.p = freshPlayer(G.spawn[0], G.spawn[1]);
  cam.x = G.p.x; cam.y = G.p.y; cam.u = cam.x - cam.y; cam.v = cam.x + cam.y;
  banner('Day 1', 'Gather what you can before dark');
}
function ptOf(t) { if (t < 0.04) return lerp(0.75, 0, sst(0, 0.04, t)); if (t < PH_DUSK - 0.03) return 0; if (t < PH_NIGHT) return sst(PH_DUSK - 0.03, PH_NIGHT, t); if (t < PH_DAWN) return 1; return lerp(1, 0.75, sst(PH_DAWN, 1, t)); }

// ---------------- light ----------------
function updateLights() {
  var L = G.lights = [];
  G.fires.forEach(function (f) { if (f.dead) return;
    if (f.t === 'sunlamp') { if (f.fuel > 0 && (G.pt > 0.35 || G.eclipse)) L.push({ x: f.x, y: f.y, r: 5.4, i: 0.95, fire: f, sun: true }); return; }
    if (f.fuel > 0) L.push({ x: f.x, y: f.y, r: f.flame ? 5.6 : f.t === 'brazier' ? 4.6 : f.t === 'hearth' ? 3.2 + 5.0 * Math.min(1, f.fuel / 80) : 2.4 + 4.4 * Math.min(1, f.fuel / 60), i: 1, fire: f }); });
  var h = G.vigil ? null : G.eq.hand, hi = h && ITEMS[h.id]; if (hi && hi.light) L.push({ x: G.p.x, y: G.p.y, r: hi.light, i: h.id === 'torch' ? 0.74 : 0.84 }); if (hi && hi.glow) L.push({ x: G.p.x, y: G.p.y, r: hi.glow, i: 0.62 });
  G.flashes.forEach(function (fl) { L.push({ x: fl.x, y: fl.y, r: fl.r, i: clamp(fl.t / fl.T, 0, 1) }); });
}
function lightAt(x, y) { var m = 0; for (var i = 0; i < G.lights.length; i++) { var l = G.lights[i], d = dist(x, y, l.x, l.y); if (d < l.r) { var v = l.i * (1 - sst(l.r * 0.3, l.r, d)); if (v > m) m = v; } } return m; }
function decayAt(x, y, night) { if (night <= 0) return 0; var m = dist(x, y, G.p.x, G.p.y) + 2.6; for (var i = 0; i < G.lights.length; i++) { var l = G.lights[i], d = dist(x, y, l.x, l.y) - l.r * 0.8; if (d < m) m = d; } return night * sst(0, 5.5, m); }
function nearestFire(r) { var best = null, bd = r; G.fires.forEach(function (f) { var d = dist(f.x, f.y, G.p.x, G.p.y); if (d < bd && !f.dead) { bd = d; best = f; } }); return best; }

// ---------------- feedback ----------------
function toast(t) { if (G.toasts.length && G.toasts[G.toasts.length - 1].text === t) { G.toasts[G.toasts.length - 1].t = 2.6; return; } G.toasts.push({ text: t, t: 2.6 }); if (G.toasts.length > 3) G.toasts.shift(); }
function banner(a, b) { G.banner = { title: a, sub: b, t: 3.6 }; }
function floatText(x, y, s, c) { var n = G.floats.length; G.floats.push({ x: x + (Math.random() - 0.5) * 0.7, y: y + (Math.random() - 0.5) * 0.7, z: 2.2 + (n % 3) * 0.25, s: s, c: c, t: 1.3 }); }
function burst(x, y, z, c, n, spd) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (spd || 1.6) * (0.4 + Math.random()); G.particles.push({ x: x, y: y, z: z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 1 + Math.random() * 2.5, t: 0.6 + Math.random() * 0.5, c: c, s: 2 + Math.random() * 2.5 }); } }

// ---------------- entities ----------------
function spawnEnt(type, x, y, extra) {
  var e = { id: ++G.uid, type: type, x: x, y: y, hp: 1, max: 1, hurt: 0, t: 0, fx: 1 };
  if (type === 'hare') { e.hp = e.max = 18; e.st = 'wander'; e.dir = Math.random() * TAU; e.hop = 0; e.r = 0.2; }
  if (type === 'tortoise') { e.hp = e.max = 9999; e.ripe = true; e.dir = Math.random() * TAU; e.r = 0.45; }
  if (type === 'hollow') { var lesser = extra && extra.lesser; e.hp = e.max = lesser ? 30 : 55; e.h = lesser ? 1.45 : 2.05; e.speed = lesser ? 3.4 : 2.85; e.dmg = lesser ? 8 : 13; e.st = 'stalk'; e.cd = 1; e.rise = 0; e.r = 0.3; }
  if (type === 'boss') { e.hp = e.max = 1500; e.st = 'rise'; e.rise = 0; e.cd = 2.5; e.r = 1.0; e.phase = 1; e.contact = 0; }
  if (type === 'orb') { e.r = 0.2; }
  if (CRE[type]) creInit(e);
  if (extra) for (var k in extra) e[k] = extra[k];
  if (e.elite) eliteInit(e);
  G.ents.push(e); return e;
}
function spawnDrop(id, n, x, y, dur) { return spawnEnt('drop', x + (Math.random() - 0.5) * 0.3, y + (Math.random() - 0.5) * 0.3, { item: id, n: n, dur: dur, z: 0.6, vz: 2.2, r: 0.2 }); }
function killEnt(e) {
  e.dead = true;
  if (e.type === 'hare') { spawnDrop('meat', 1, e.x, e.y); burst(e.x, e.y, 1.3, '#F6DEC8', 10); }
  if (e.type === 'hollow') { spawnDrop('essence', 1, e.x, e.y); burst(e.x, e.y, 1.8, '#B8AFF6', 18, 2.4); G.stats.kills++; sfx('shatter'); }
  if (CRE[e.type]) creLoot(e);
}
function canStand(x, y, r, self, ox, oy) {
  if (!walkable(x, y) || !walkable(x + r, y) || !walkable(x - r, y) || !walkable(x, y + r) || !walkable(x, y - r)) return false;
  var ok = true; objsNear(x, y, r + 1.3, function (o) { if (o.r > 0 && !o.dead) { var d = dist(x, y, o.x, o.y), lim = o.r + r; if (d < lim && d < dist(ox, oy, o.x, o.y) + 0.001) ok = false; } }); return ok;
}
function moveBody(e, dx, dy, r) { var ox = e.x, oy = e.y, moved = false;
  if (dx && canStand(e.x + dx, e.y, r, e, ox, oy)) { e.x += dx; moved = true; }
  if (dy && canStand(e.x, e.y + dy, r, e, ox, oy)) { e.y += dy; moved = true; }
  return moved; }


// ---------------- path finding: A* over tiles, so clicks route around pools and boulders ----------------
function findPath(sx, sy, tx, ty, tgt) { var r = astar(sx, sy, tx, ty, tgt, false); return r === false ? astar(sx, sy, tx, ty, tgt, true) : r; }
function astar(sx, sy, tx, ty, tgt, soft) {
  var x0 = Math.floor(sx), y0 = Math.floor(sy), x1 = Math.floor(tx), y1 = Math.floor(ty);
  if (x0 === x1 && y0 === y1) return [];
  var pad = 12, bx0 = Math.max(1, Math.min(x0, x1) - pad), by0 = Math.max(1, Math.min(y0, y1) - pad), bx1 = Math.min(N - 2, Math.max(x0, x1) + pad), by1 = Math.min(N - 2, Math.max(y0, y1) + pad);
  var W = bx1 - bx0 + 1, H = by1 - by0 + 1; if (W * H > 12000) return null;
  var gs = new Float32Array(W * H).fill(1e9), came = new Int32Array(W * H).fill(-1), closed = new Uint8Array(W * H), heap = [];
  // tile cost: -1 blocked; anything solid (trees, fires, pots) blocks, or costs extra in the soft retry
  var CC = new Float32Array(W * H);
  function cost(x, y) { if (x < bx0 || y < by0 || x > bx1 || y > by1) return -1; var ci = (y - by0) * W + (x - bx0); if (CC[ci]) return CC[ci];
    var c = 1, cx = x + 0.5, cy = y + 0.5;
    if (!walkable(cx, cy)) c = -1; else if (!(x === x1 && y === y1)) objsNear(cx, cy, 1.6, function (o) { if (c < 0 || !(o.r > 0) || o.dead || o === tgt) return; var d = dist(cx, cy, o.x, o.y); if (d < o.r + 0.32) c = soft && d > o.r * 0.6 ? 6 : -1; });
    CC[ci] = c; return c; }
  function h(x, y) { var dx = Math.abs(x - x1), dy = Math.abs(y - y1); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); }
  function push(f, i) { heap.push([f, i]); var c = heap.length - 1; while (c > 0) { var pp = (c - 1) >> 1; if (heap[pp][0] <= heap[c][0]) break; var t = heap[pp]; heap[pp] = heap[c]; heap[c] = t; c = pp; } }
  function pop() { var top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; var c = 0; for (;;) { var l = c * 2 + 1, r = l + 1, m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; var t = heap[m]; heap[m] = heap[c]; heap[c] = t; c = m; } } return top; }
  var si = (y0 - by0) * W + (x0 - bx0); gs[si] = 0; push(h(x0, y0), si);
  var D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]], n = 0;
  while (heap.length && n++ < 9000) {
    var cur = pop()[1]; if (closed[cur]) continue; closed[cur] = 1;
    var cx = cur % W + bx0, cy = (cur / W | 0) + by0;
    if (cx === x1 && cy === y1) { var out = [], c2 = cur; while (c2 !== si && c2 >= 0) { out.push([c2 % W + bx0 + 0.5, (c2 / W | 0) + by0 + 0.5]); c2 = came[c2]; } out.reverse(); if (out.length) out.pop(); return out; }
    for (var d = 0; d < 8; d++) { var nx = cx + D[d][0], ny = cy + D[d][1], c = cost(nx, ny); if (c < 0) continue; if (D[d][2] > 1 && (cost(cx + D[d][0], cy) < 0 || cost(cx, cy + D[d][1]) < 0)) continue;
      var ni = (ny - by0) * W + (nx - bx0); if (closed[ni]) continue; var g2 = gs[cur] + D[d][2] * c; if (g2 < gs[ni]) { gs[ni] = g2; came[ni] = cur; push(g2 + h(nx, ny), ni); } }
  }
  return false;
}
function routeTo(x, y, tgt) { var p = G.p, r = findPath(p.x, p.y, x, y, tgt); if (r === false) { toast("Can't reach that"); return false; } p.path = r; return true; }
function followPath(p, spd, dt) { if (!p.path || !p.path.length) return false; var w = p.path[0], d = dist(p.x, p.y, w[0], w[1]); if (d < 0.32) { p.path.shift(); return p.path.length > 0; } var mx = (w[0] - p.x) / d, my = (w[1] - p.y) / d; p.fx = mx; p.fy = my; if (moveBody(p, mx * Math.min(spd * dt, d), my * Math.min(spd * dt, d), 0.28)) { p.walk += dt * 9; p.wedge = 0; } else { p.wedge = (p.wedge || 0) + dt; if (p.wedge > 0.3) { p.wedge = 0; p.path.shift(); } } return true; }

// ---------------- the player ----------------
var KEYS = {};
function inputDir() { var ix = 0, iy = 0;
  if (KEYS.KeyW || KEYS.ArrowUp) { ix -= 1; iy -= 1; } if (KEYS.KeyS || KEYS.ArrowDown) { ix += 1; iy += 1; }
  if (KEYS.KeyA || KEYS.ArrowLeft) { ix -= 1; iy += 1; } if (KEYS.KeyD || KEYS.ArrowRight) { ix += 1; iy -= 1; }
  var n = Math.hypot(ix, iy); return n ? [ix / n, iy / n] : null; }
function isEnemy(t) { return !!t && (t.type === 'hollow' || t.type === 'boss' || t.type === 'hare' || !!CRE[t.type]); }
function speedMod() { var m = 1, b = G.eq.body && ITEMS[G.eq.body.id], h = G.eq.head && ITEMS[G.eq.head.id]; if (b && b.slow) m *= 1 - b.slow; if (h && h.fast) m *= 1 + h.fast; if (G.p.thorn) m *= 0.55; return m; }
function targetValid(t) { return t && !t.dead && (t.type !== 'boss' || t.st !== 'dying'); }
function actionFor(t) {
  var hand = G.eq.hand ? ITEMS[G.eq.hand.id] : null, tool = hand && hand.tool, strike = hand && hand.thrown ? { k: 'throw', dur: 0.36, range: hand.range } : { k: 'attack', dur: (hand && hand.spd) || 0.42 };
  if (isEnemy(t)) return strike;
  if (t.type === 'tortoise') return t.ripe ? { k: 'pick', dur: 0.45 } : { msg: 'Its garden is still growing' };
  if (t.type === 'drop') return { k: 'pick', dur: 0.2 };
  if (t.type) return null;
  switch (t.t) {
    case 'bloom': if (t.petals && tool !== 'axe') return { k: 'pick', dur: 0.45 }; return tool === 'axe' ? { k: 'chop', dur: 0.5, rep: 1 } : { msg: 'You need an axe to chop this' };
    case 'pine': return tool === 'axe' ? { k: 'chop', dur: 0.5, rep: 1 } : { msg: 'You need an axe (twigs + flint)' };
    case 'bramble': return tool === 'axe' ? { k: 'chop', dur: 0.5, rep: 1 } : { msg: 'Thorny · chop it with an axe' };
    case 'boulder': case 'geode': case 'vein': return tool === 'pickaxe' ? { k: 'mine', dur: 0.6, rep: 1 } : { msg: 'You need a pickaxe (twigs + flint)' };
    case 'bush': case 'grass': case 'sapling': case 'reeds': case 'redcap': case 'bluecap': return t.ripe ? { k: 'pick', dur: 0.45 } : { msg: 'Nothing to pick yet' };
    case 'flint': case 'rocks': case 'plume': return { k: 'pick', dur: 0.4 };
    case 'ripple': if (tool !== 'rod') return { msg: 'You need a fishing rod (twigs + silk)' }; return t.ripe ? { k: 'fish', dur: 2.2, rep: 1 } : { msg: 'The fish have gone quiet here' };
    case 'hive': return t.honey && !(hand && (hand.dmg >= 20 || hand.thrown)) ? { k: 'harvest', dur: 0.7 } : strike;
    case 'nest': return strike;
    case 'campfire': case 'brazier': case 'hearth': case 'cookpot': case 'tent': case 'altar': case 'workbench': case 'forge': case 'sunlamp': case 'ward': case 'trap': case 'chest': case 'shrine': case 'echo': return { k: 'use', dur: 0.3 };
    case 'broodnest': return strike;
  }
  return null;
}
function setTarget(t) { var p = G.p; p.moveTo = null; p.path = null; var a = actionFor(t); if (!a) { p.target = null; return; } if (a.msg) { toast(a.msg); p.target = null; return; } if ((!t.type || t.type === 'drop') && dist(p.x, p.y, t.x, t.y) > 1.4 && !routeTo(t.x, t.y, t)) { p.target = null; return; } p.target = t; p.stuck = 0; }
function faceTo(x, y) { var dx = x - G.p.x, dy = y - G.p.y, n = Math.hypot(dx, dy); if (n > 0.01) { G.p.fx = dx / n; G.p.fy = dy / n; } }
function updatePlayer(dt) {
  var p = G.p; if (G.sleep) return;
  p.hurt = Math.max(0, p.hurt - dt); p.repath = (p.repath || 0) - dt;
  p.thorn = inBramble(p.x, p.y); if (p.thorn) { p.thornT = (p.thornT || 0) - dt; if (p.thornT <= 0) { p.thornT = 0.9; hurtPlayer(4, 'bramble'); toast('Brambles · chop them with an axe or go around'); } } else p.thornT = 0;
  var dir = inputDir(), spd = 3.7 * (p.act ? 0.5 : 1) * speedMod();
  if (dir) { p.target = null; p.moveTo = null; p.path = null; }
  if (p.act) {
    var a = p.act; a.t += dt;
    if (!a.done && a.t >= a.dur * 0.6) { a.done = true; applyAction(a); }
    if (a.t >= a.dur) { p.act = null; if (a.rep && targetValid(a.target) && !dir) { var na = actionFor(a.target); if (na && na.k) p.target = a.target; } }
  } else if (p.target) {
    var tg = p.target;
    if (!targetValid(tg)) p.target = null;
    else { var ac0 = actionFor(tg), reach = ac0 && ac0.range ? ac0.range : 0.75 + ((!tg.type && OBJ_DEF[tg.t].reach) || tg.r || 0.25) + (tg.type === 'boss' ? 0.8 : 0), d = dist(p.x, p.y, tg.x, tg.y);
      if (isEnemy(tg) && d > 9) { p.target = null; }
      else if (d > reach) { if (!followPath(p, spd, dt)) { var dx = (tg.x - p.x) / d, dy = (tg.y - p.y) / d; faceTo(tg.x, tg.y); if (!moveBody(p, dx * spd * dt, dy * spd * dt, 0.28)) { p.stuck += dt;
          // blocked on the straight line (a fire, a pot, a pool): route around it, re-planning for moving targets
          if (p.stuck > 0.2 && p.repath <= 0) { p.repath = 0.45; var rp = findPath(p.x, p.y, tg.x, tg.y, tg); if (rp && rp.length) { p.path = rp; p.stuck = 0; } }
          if (p.stuck > 1.6) { p.target = null; toast("Can't reach that"); } } else p.walk += dt * 9; } }
      else { var ac = actionFor(tg); faceTo(tg.x, tg.y); if (ac && ac.k) { p.act = { k: ac.k, target: tg, t: 0, dur: ac.dur, rep: ac.rep || ac.k === 'attack' || ac.k === 'throw' }; p.target = null; p.path = null; } else { if (ac && ac.msg) toast(ac.msg); p.target = null; } } }
  } else if (p.moveTo) {
    var d2 = dist(p.x, p.y, p.moveTo[0], p.moveTo[1]);
    if (d2 < 0.15) p.moveTo = null; else if (followPath(p, spd, dt)) {} else { var mx = (p.moveTo[0] - p.x) / d2, my = (p.moveTo[1] - p.y) / d2; p.fx = mx; p.fy = my; if (!moveBody(p, mx * Math.min(spd * dt, d2), my * Math.min(spd * dt, d2), 0.28)) { p.stuck += dt; if (p.stuck > 0.6) p.moveTo = null; } else p.walk += dt * 9; }
  }
  if (dir && !p.act) { p.fx = dir[0]; p.fy = dir[1]; if (moveBody(p, dir[0] * spd * dt, dir[1] * spd * dt, 0.28)) p.walk += dt * 9; }
  p.moving = !!(dir || p.moveTo || (p.target && !p.act));
  // pick up drops underfoot
  G.ents.forEach(function (e) { if (e.type === 'drop' && !e.dead && e.z <= 0.05) { var d = dist(p.x, p.y, e.x, e.y); if (d < 1.3) { e.x += (p.x - e.x) * Math.min(1, dt * 6); e.y += (p.y - e.y) * Math.min(1, dt * 6); } if (d < 0.5) { var left = invAdd(e.item, e.n, e.dur, true); if (left < e.n) { sfx('pick'); if (!left) e.dead = true; else e.n = left; } } } });
}
function applyAction(a) {
  var t = a.target, p = G.p; if (!targetValid(t)) return;
  var hand = G.eq.hand, hi = hand ? ITEMS[hand.id] : null, pw = (hi && hi.power) || 1;
  if (a.k === 'attack') {
    var dmg = hi ? hi.dmg : 5; if (hand && !hi.burn && !hi.thrown) wear('hand', 1);
    if (hi && hi.vsNight && (NIGHTLY[t.type] || t.type === 'boss')) dmg = Math.round(dmg * hi.vsNight);
    if (!t.type) { hitObj(t, dmg); return; }
    hitEnt(t, dmg, p.x, p.y); return; }
  if (a.k === 'throw') { if (!hand || !hi.thrown) return; throwAt(t, hand, hi); return; }
  if (a.k === 'chop') { t.hp -= pw; wear('hand', 1); sfx('chop'); burst(t.x, t.y, 1.4, t.t === 'bramble' ? '#8C5E78' : '#E9B79D', 5); cam.shake = 0.08;
    if (t.hp <= 0) { if (t.t === 'bramble') { spawnDrop('twigs', 2, t.x, t.y); removeObj(t); return; }
      if (t.t === 'pine') spawnDrop('log', 2, t.x, t.y); else { spawnDrop('log', 1, t.x, t.y); if (t.petals) spawnDrop('petals', 2, t.x, t.y); }
      var s = { t: 'stump', x: t.x, y: t.y }; removeObj(t); mkObj('stump', s.x, s.y); } return; }
  if (a.k === 'mine') { t.hp -= pw; wear('hand', 1); sfx('mine'); burst(t.x, t.y, 1.4, t.t === 'geode' ? '#99D8DD' : t.t === 'vein' ? '#F9CD80' : '#F3E2D6', 6); cam.shake = 0.1;
    if (t.hp <= 0) { if (t.t === 'boulder') { spawnDrop('stone', 2, t.x, t.y); if (Math.random() < 0.6) spawnDrop('flint', 1, t.x, t.y); }
      else if (t.t === 'vein') { spawnDrop('sunstone', 2 + (Math.random() < 0.35 ? 1 : 0), t.x, t.y); spawnDrop('stone', 1, t.x, t.y); }
      else spawnDrop('crystal', 2, t.x, t.y); removeObj(t); } return; }
  if (a.k === 'fish') { wear('hand', 1); sfx('splash'); burst(t.x, t.y, 1.05, '#E9FBF8', 8, 1.2);
    if (Math.random() < 0.7) { invAdd('fish', 1); G.stats.fish = (G.stats.fish || 0) + 1; floatText(t.x, t.y, '+1 fish', '#99D8DD'); t.fish = (t.fish || 3) - 1; if (t.fish <= 0) { t.ripe = false; t.regrow = G.clock + DAY_LEN; t.fish = 3; } }
    else toast('It got away'); return; }
  if (a.k === 'harvest') { t.honey = false; t.regrow = G.clock + DAY_LEN * 0.9; invAdd('honey', 2); sfx('pick'); floatText(t.x, t.y, '+2 honey', '#F9CD80');
    if (!G.night) { angerHive(t, t.x, t.y); toast('The hums are angry · run, or harvest at night while they sleep'); } return; }
  if (a.k === 'pick') {
    if (t.type === 'drop') { var left = invAdd(t.item, t.n, t.dur, true); if (!left) t.dead = true; else t.n = left; sfx('pick'); return; }
    if (t.type === 'tortoise') { t.ripe = false; t.regrow = G.clock + DAY_LEN * 1.3; invAdd('berries', 3); sfx('pick'); floatText(t.x, t.y, '+3 berries', '#F8B19F'); return; }
    sfx('pick');
    switch (t.t) {
      case 'bloom': t.petals = false; t.regrow = G.clock + DAY_LEN; invAdd('petals', 1); p.san = Math.min(150, p.san + 3); break;
      case 'bush': t.ripe = false; t.regrow = G.clock + DAY_LEN * 1.2; invAdd('berries', 2); break;
      case 'grass': t.ripe = false; t.regrow = G.clock + DAY_LEN * 1.5; invAdd('grass', 1); break;
      case 'sapling': t.ripe = false; t.regrow = G.clock + DAY_LEN * 1.2; invAdd('twigs', 1); break;
      case 'reeds': t.ripe = false; t.regrow = G.clock + DAY_LEN * 1.5; invAdd('reeds', 2); break;
      case 'redcap': case 'bluecap': t.ripe = false; t.regrow = G.clock + DAY_LEN * 2; invAdd(t.t, 1); break;
      case 'flint': removeObj(t); invAdd('flint', 1); break;
      case 'rocks': removeObj(t); invAdd('stone', 1); break;
      case 'plume': removeObj(t); invAdd('feather', 1); break;
    } return; }
  if (a.k === 'use') useObj(t);
}
function throwAt(t, hand, hi) {
  var p = G.p, lead = t.type && !t.dead ? 0.25 : 0, tx = t.x + (t.vx || 0) * lead, ty = t.y + (t.vy || 0) * lead, d = dist(p.x, p.y, tx, ty) || 1;
  if (hi.thrown === 'flask') spawnEnt('flask', p.x, p.y, { sx: p.x, sy: p.y, tx: tx, ty: ty, life: 0.45 + d * 0.05, T0: 0.45 + d * 0.05, dmg: hi.dmg, aoe: hi.aoe, r: 0.15 });
  else spawnEnt('dart', p.x, p.y, { vx: (tx - p.x) / d * 15, vy: (ty - p.y) / d * 15, life: 0.75, dmg: hi.dmg, poison: hi.poison || 0, r: 0.1, z: 0.6 });
  sfx('throw'); hand.n = (hand.n || 1) - 1; if (hand.n <= 0) { G.eq.hand = null; var nx = G.inv.findIndex(function (s) { return s && s.id === hand.id; }); if (nx >= 0) { G.eq.hand = { id: hand.id, n: G.inv[nx].n }; G.inv[nx] = null; } else toast('Out of ' + hi.n.toLowerCase()); }
}
function hitEnt(t, dmg, fx, fy) {
  if (t.type === 'boss') { if (t.st === 'rise') return; var mult = (lightAt(t.x, t.y) > 0.4 ? 2 : 1) * (t.st === 'stun' ? 1.5 : 1); dmg = dmg * mult; if (mult >= 2) t.burn = 1; }
  if (CRE[t.type]) dmg = creHit(t, dmg);
  dmg = Math.max(1, Math.round(dmg)); t.hp -= dmg; t.hurt = 0.18; sfx(NIGHTLY[t.type] || t.type === 'boss' || t.type === 'hound' ? 'glass' : t.type === 'cairn' ? 'mine' : 'hit');
  floatText(t.x, t.y, '' + dmg, dmg >= 40 ? '#FFE3A3' : '#FFFFFF'); burst(t.x, t.y, 1.4 + (t.z || 0), t.type === 'hare' ? '#F6DEC8' : (LOOTC[t.type] || '#B8AFF6'), 4);
  var kb = t.type === 'boss' ? 0 : t.type === 'hollow' ? 0.6 : CRE[t.type] ? CRE[t.type].kb : 0.3; if (t.type === 'snapper' && (t.st === 'shell' || t.st === 'buried')) kb = 0;
  if (kb) { var d = dist(fx, fy, t.x, t.y) || 1, nx = t.x + (t.x - fx) / d * kb, ny = t.y + (t.y - fy) / d * kb;
    if (CRE[t.type] && !CRE[t.type].fly && !NIGHTLY[t.type]) { if (canStand(nx, ny, (t.r || 0.3) * 0.7, t, t.x, t.y)) { t.x = nx; t.y = ny; } } else { t.x = nx; t.y = ny; } }
  if (t.type === 'hollow' && t.st === 'windup') { t.st = 'recover'; t.t = 0; }
  if (t.type === 'hare') { t.st = 'flee'; t.t = 0; }
  if (t.hp <= 0 && t.type !== 'boss') killEnt(t);
}
function useObj(o) {
  var p = G.p, sel = G.inv[G.sel];
  if (o.t === 'shrine') { useShrine(o); return; }
  if (o.t === 'echo') { readEcho(o); return; }
  if (o.t === 'brazier' && !o.flame && G.boss_isle && dist(o.x, o.y, G.boss_isle.cx, G.boss_isle.cy) < 12 && FLAME_ORDER.some(function (q) { return G.story.flames[q] === 'held'; })) { setFlame(o); return; }
  if (o.t === 'brazier' && o.flame) { toast(FLAMES[o.flame].n + ' · it burns without fuel'); return; }
  if (o.t === 'campfire' || o.t === 'brazier' || o.t === 'hearth') {
    if (sel && ITEMS[sel.id].cook && o.fuel > 0) { var c = ITEMS[sel.id].cook; takeSlot(G.sel, 1); invAdd(c, 1); sfx('sizzle'); burst(o.x, o.y, 1.5, '#FFE3A3', 6); floatText(o.x, o.y, ITEMS[c].n, '#F9CD80'); return; }
    if (sel && ITEMS[sel.id].cook && o.fuel <= 0) { toast('Light the fire before cooking'); }
    return addFuel(o, sel && ITEMS[sel.id].fuel ? sel.id : null, sel && ITEMS[sel.id].fuel ? G.sel : -1);
  }
  if (o.t === 'cookpot') { if (o.cooking) { toast('Cooking… ' + Math.ceil(o.cooking.t) + 's'); return; } G.cookUI = o; G.tab = null; G.chestUI = null; return; }
  if (o.t === 'tent') { trySleep(); return; }
  if (o.t === 'workbench' || o.t === 'forge') { G.tab = G.lastTab || (o.t === 'forge' ? 'refine' : 'tools'); G.cookUI = null; sfx('tick'); toast((o.t === 'forge' ? 'Prism forge' : 'Workbench') + ' recipes unlocked while you stand here'); return; }
  if (o.t === 'chest') { openInv(o); return; }
  if (o.t === 'sunlamp') { toast('Sun lamp · ' + Math.round(o.fuel) + '% charged · fills by day, shines by night'); return; }
  if (o.t === 'ward') { toast('Ward stone · Hollows, husks and wisps cannot cross its circle'); return; }
  if (o.t === 'trap') { if (o.caught) { if (o.caught === 'hare') { invAdd('meat', 1); floatText(o.x, o.y, '+1 meat', '#F2A6A0'); } else { invAdd('feather', 2); if (Math.random() < 0.35) invAdd('meat', 1); floatText(o.x, o.y, '+2 feathers', '#FFFFFF'); }
      sfx('pick'); o.caught = null; o.vis = ''; o.uses = (o.uses == null ? 4 : o.uses) - 1; if (o.uses <= 0) { removeObj(o); toast('The snare wore out'); } return; }
    removeObj(o); invAdd('trap', 1); sfx('pick'); toast('Snare picked up · nothing caught yet'); return; }
  if (o.t === 'altar') { if (G.eclipse) { toast('The eclipse has already begun'); return; } if (!G.story.gnomon) { toast('The Gnomon is dark · set the four Hour Flames in its braziers first (' + setCount() + ' / 4)'); return; } var n = invCount('essence'); if (n < 3) { toast('The altar asks for 3 Hollow essence · you have ' + n); return; } invTake({ essence: 3 }); startBoss(); return; }
}
function trySleep(roll) {
  var p = G.p; if (!G.night || G.eclipse) { toast('You can only sleep at night'); return false; }
  if (huntersNear(p.x, p.y, 10)) { toast('Not with something hunting this close'); return false; }
  G.sleep = { t: 0 }; sfx('sleep'); return true;
}
function addFuel(f, id, slot) {
  var cap = f.t === 'hearth' ? 150 : 100;
  if (f.fuel >= cap - 1) { toast('The fire is full'); return; }
  if (!id) { var order = ['grass', 'twigs', 'petals', 'log']; for (var i = 0; i < order.length; i++) if (invCount(order[i]) > 0) { id = order[i]; break; } }
  if (!id) { toast('No fuel · grass, twigs or logs'); sfx('deny'); return; }
  if (slot >= 0 && G.inv[slot] && G.inv[slot].id === id) takeSlot(slot, 1); else { var o = {}; o[id] = 1; invTake(o); }
  var was = f.fuel; f.fuel = Math.min(cap, f.fuel + ITEMS[id].fuel); sfx(was <= 0 ? 'ignite' : 'fuel'); burst(f.x, f.y, 1.5, '#FFB86B', 8, 1.2);
}

// ---------------- the world ticks ----------------
function updateObjects(dt) {
  G.fires.forEach(function (f) { if (f.dead) return;
    if (f.t === 'sunlamp') { if (G.pt < 0.3 && !G.eclipse) f.fuel = Math.min(100, f.fuel + dt * 1.0); else if (G.pt > 0.35 || G.eclipse) f.fuel = Math.max(0, f.fuel - dt * 1.1); return; }
    if (f.flame) { f.fuel = 999; return; }
    if (f.fuel > 0) { f.fuel -= dt * (f.t === 'brazier' ? (G.eclipse ? 1.0 : 0.6) : (G.night ? 0.85 : 0.55) * (f.t === 'hearth' ? 0.6 : 1)); if (f.fuel <= 0) { f.fuel = 0; if (dist(f.x, f.y, G.p.x, G.p.y) < 8) toast(f.t === 'brazier' ? 'A brazier went out' : 'Your fire went out'); } } });
  G.flashes.forEach(function (fl) { fl.t -= dt; }); G.flashes = G.flashes.filter(function (fl) { return fl.t > 0; });
  var sec = Math.floor(G.now); if (sec !== G._sec) { G._sec = sec; G.objects.forEach(function (o) {
    if (o.regrow && G.clock >= o.regrow) { o.regrow = 0; if (o.t === 'bloom') o.petals = true; else if (o.t === 'hive') o.honey = true; else o.ripe = true; }
    if (o.t === 'nest' || o.t === 'hive') homeTick(o);
    if (o.t === 'burrow' && !G.night && G.pt < 0.3) { o.cd = (o.cd || 0) - 1; if (o.cd <= 0 && !(o.hare && !o.hare.dead) && dist(o.x, o.y, G.p.x, G.p.y) < 40) { o.hare = spawnEnt('hare', o.x, o.y, { home: o }); o.cd = 45; } }
  }); }
  G.objects.forEach(function (o) { if (o.cooking) { o.cooking.t -= dt; if (o.cooking.t <= 0) { spawnDrop(o.cooking.dish, 1, o.x + 0.6, o.y + 0.6); sfx('ding'); floatText(o.x, o.y, ITEMS[o.cooking.dish].n + ' ready', '#F9CD80'); o.cooking = null; } } });
}
function updateEnts(dt) {
  var p = G.p;
  G.ents.forEach(function (e) {
    if (e.dead) return; e.hurt = Math.max(0, (e.hurt || 0) - dt); e.t += dt;
    if (e.type === 'drop') { if (e.z > 0 || e.vz > 0) { e.vz -= 9 * dt; e.z += e.vz * dt; if (e.z <= 0) { e.z = 0; e.vz = e.vz < -1.5 ? -e.vz * 0.35 : 0; } } return; }
    if (e.type === 'hare') return updateHare(e, dt);
    if (e.type === 'tortoise') { if (e.regrow && G.clock > e.regrow) { e.ripe = true; e.regrow = 0; } if (e.t > 3) { e.t = 0; e.dir += (Math.random() - 0.5) * 2; } var m = moveBody(e, Math.cos(e.dir) * 0.45 * dt, Math.sin(e.dir) * 0.45 * dt, 0.4); if (!m) e.dir += 2; e.fx = Math.cos(e.dir) - Math.sin(e.dir); return; }
    if (e.type === 'hollow') return updateHollow(e, dt);
    if (e.type === 'boss') return updateBoss(e, dt);
    if (CRE[e.type]) return updateCre(e, dt);
    if (PROJ[e.type]) return updateProj(e, dt);
    if (e.type === 'orb') { e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt; if (e.life <= 0 || lightAt(e.x, e.y) > 0.65) { e.dead = true; burst(e.x, e.y, 1.3, '#B8AFF6', 4); return; } if (dist(e.x, e.y, p.x, p.y) < 0.45) { hurtPlayer(10, 'orb'); e.dead = true; } return; }
  });
  G.ents = G.ents.filter(function (e) { return !e.dead; });
}
function updateHare(e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y), spd = 1.1;
  if (G.night) { e.fade = (e.fade == null ? 1 : e.fade) - dt; if (e.fade <= 0) { e.dead = true; return; } }
  var tr = null; objsNear(e.x, e.y, 0.8, function (o) { if (o.t === 'trap' && !o.caught && dist(e.x, e.y, o.x, o.y) < 0.45) tr = o; }); if (tr) { tr.caught = 'hare'; tr.vis = 'hare'; e.dead = true; sfx('snare'); return; }
  if (d < 4.2 || e.st === 'flee') { e.st = d > 7 ? 'wander' : 'flee'; e.dir = Math.atan2(e.y - p.y, e.x - p.x) + Math.sin(e.t * 3) * 0.5; spd = 4.3; }
  else if (e.t > 2) { e.t = 0; var bt = null; objsNear(e.x, e.y, 6, function (o) { if (o.t === 'trap' && !o.caught) bt = o; }); if (bt && Math.random() < 0.6) e.dir = Math.atan2(bt.y - e.y, bt.x - e.x); else e.dir += (Math.random() - 0.5) * 2.4; }
  var vx = Math.cos(e.dir) * spd * dt, vy = Math.sin(e.dir) * spd * dt;
  if (!moveBody(e, vx, vy, 0.2)) e.dir += 1.7 + Math.random(); else e.hop += dt * (spd > 2 ? 16 : 9);
  e.fx = vx - vy;
}
function updateHollow(e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y);
  if (e.rise < 1) { e.rise = Math.min(1, e.rise + dt * 1.2); return; }
  var dissolve = (!G.night && !e.summoned && !e.shade) || (e.shade && e.t > 22) || G.sleep;
  if (dissolve) { e.fade = (e.fade == null ? 1 : e.fade) - dt * 0.8; if (e.fade <= 0) e.dead = true; return; }
  var L = lightAt(e.x, e.y);
  if (L > 0.5) { e.hp -= 26 * dt; e.hurt = 0.05; var b = null, bl = 0; G.lights.forEach(function (l) { var dd = dist(e.x, e.y, l.x, l.y); if (dd < l.r && (1 - dd / l.r) > bl) { bl = 1 - dd / l.r; b = l; } }); if (b) { var dd = dist(e.x, e.y, b.x, b.y) || 1; e.x += (e.x - b.x) / dd * 2.2 * dt; e.y += (e.y - b.y) / dd * 2.2 * dt; } if (e.hp <= 0) killEnt(e); if (e.st !== 'lunge') { e.st = 'stalk'; return; } }
  if (wardPush(e, dt)) { if (e.st !== 'lunge') e.st = 'stalk'; return; }
  e.cd -= dt;
  if (e.st === 'stalk') {
    var dx = (p.x - e.x) / (d || 1), dy = (p.y - e.y) / (d || 1);
    var nx = e.x + dx * e.speed * dt, ny = e.y + dy * e.speed * dt;
    if (lightAt(nx, ny) > 0.45) { var sx = -dy, sy = dx; nx = e.x + sx * e.speed * 0.8 * dt; ny = e.y + sy * e.speed * 0.8 * dt; if (lightAt(nx, ny) > 0.45) { nx = e.x - dx * e.speed * 0.5 * dt; ny = e.y - dy * e.speed * 0.5 * dt; } }
    e.x = nx; e.y = ny; e.fx = dx - dy;
    if (d < 1.4 && e.cd <= 0 && !safeFrom(e)) { e.st = 'windup'; e.t = 0; e.ldx = dx; e.ldy = dy; sfx('whisper'); }
  } else if (e.st === 'windup') { if (e.t > 0.55) { e.st = 'lunge'; e.t = 0; e.hit = false; } }
  else if (e.st === 'lunge') { e.x += e.ldx * 7.5 * dt; e.y += e.ldy * 7.5 * dt; if (!e.hit && dist(e.x, e.y, p.x, p.y) < 0.75 && !safeFrom(e)) { e.hit = true; hurtPlayer(e.dmg, 'hollow'); } if (e.t > 0.24) { e.st = 'recover'; e.t = 0; } }
  else if (e.st === 'recover') { if (e.t > 0.8) { e.st = 'stalk'; e.cd = 1.1 + Math.random() * 0.6; } }
}
function hurtPlayer(dmg, src) {
  var p = G.p; if (G.mode !== 'play' || p.hp <= 0) return;
  if (QS.god) dmg = 0;
  var a1 = G.eq.body ? ITEMS[G.eq.body.id].armor || 0 : 0, a2 = G.eq.head ? ITEMS[G.eq.head.id].armor || 0 : 0;
  if (a1 + a2 > 0) { var absorbed = dmg * (1 - (1 - a1) * (1 - a2)); dmg -= absorbed; if (a1) wear('body', absorbed * a1 / (a1 + a2)); if (a2) wear('head', absorbed * a2 / (a1 + a2)); }
  dmg = Math.round(dmg); if (dmg <= 0) return;
  p.hp -= dmg; p.hurt = 0.35; cam.shake = 0.25; sfx('hurt'); floatText(p.x, p.y, '-' + dmg, '#FF8A8A');
  if (src === 'hollow' || src === 'boss' || src === 'husk' || src === 'wisp') p.san = Math.max(0, p.san - 4);
  if (p.hp <= 0) die(src);
}
function die(src) { G.p.hp = 0; G.mode = 'dead'; G.cause = { hollow: 'A Hollow', boss: 'Umbra', orb: 'Umbra', dark: 'The Unmaking', starve: 'Hunger', erase: 'Umbra', tuft: 'A tuftback', weaver: 'A weaver', hum: 'The hums', snapper: 'A snapper', cairn: 'A cairn', wisp: 'A wisp', hound: 'The gloam hounds', husk: 'A husk', bramble: 'The brambles' }[src] || 'The night'; sfx('death'); var best = store('best') || 0; if (G.day > best) store('best', G.day); }

// ---------------- survival ----------------
function updateSurvival(dt) {
  var p = G.p; if (G.sleep) return;
  p.hunger -= 0.36 * dt; if (p.hunger <= 0) { p.hunger = 0; p.starveT = (p.starveT || 0) + dt; if (p.starveT > 1.5) { p.starveT = 0; hurtPlayer(2, 'starve'); } }
  var L = lightAt(p.x, p.y), ds = 0, night = G.night;
  var loss = 0; if (night) loss += 0.25; if (night && L < 0.12) loss += 1.1;
  var near = 0; G.ents.forEach(function (e) { if ((NIGHTLY[e.type] || e.type === 'hound') && !e.dead && dist(e.x, e.y, p.x, p.y) < 6) near++; }); loss += Math.min(3, near) * (p.haven ? 0.12 : 0.3);
  var bi = G.eq.body && ITEMS[G.eq.body.id], hd = G.eq.head && ITEMS[G.eq.head.id]; if (bi && bi.warm && night) loss *= 0.5;
  ds -= loss; if (!night && G.pt < 0.2) ds += 0.05; if (L > 0.45 && night) ds += 0.3; if (hd && hd.calm) ds += hd.calm;
  p.san = clamp(p.san + ds * dt, 0, 150);
  if (night && L < 0.1 && !G.eclipse && !G.vigil) { p.dark += dt; if (p.dark > 2.5) { p.darkTick -= dt; if (p.darkTick <= 0) { p.darkTick = 2; hurtPlayer(14, 'dark'); toast('The world is forgetting you · find light'); } } }
  else { p.dark = Math.max(0, p.dark - dt * 2); p.darkTick = 0.6; }
}
function spawnHollows(dt) {
  if (G.eclipse || G.sleep) return; var p = G.p, count = 0; G.ents.forEach(function (e) { if (NIGHTLY[e.type] && !e.dead) count++; });
  var shades = p.san < 40 && !G.night;
  if (!G.night && !shades) return;
  G.hollowT -= dt; if (G.hollowT > 0) return;
  var cap = shades ? 2 : Math.min(8, 1 + G.day); G.hollowT = shades ? 18 : Math.max(3, 8.5 - G.day * 0.6);
  if (count >= cap) return;
  var type = spiritType(shades);
  for (var tries = 0; tries < 12; tries++) { var a = Math.random() * TAU, r = 8 + Math.random() * 4, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (lightAt(x, y) < 0.1) { spawnEnt(type, x, y, type === 'hollow' ? { lesser: Math.random() < 0.35, shade: shades } : {}); return; } }
}

// ---------------- the Eclipse: Umbra, the Unmade Hour ----------------
function startBoss() {
  var B = G.boss_isle; G.eclipse = true; G.ents.forEach(function (e) { if (NIGHTLY[e.type] || e.type === 'hound' || e.type === 'bolt') e.dead = true; });
  G.fires.forEach(function (f) { if (f.t === 'brazier' && !f.flame) f.fuel = 70; });
  G.boss = spawnEnt('boss', B.cx + 0.2, B.cy + 2.2); banner('The Eclipse', 'Umbra, the Unmade Hour, rises'); sfx('boss'); cam.shake = 0.6;
}
function eraseTiles(kind) { var p = G.p, cx = Math.floor(p.x), cy = Math.floor(p.y), out = [];
  for (var j = -6; j <= 6; j++) for (var i = -6; i <= 6; i++) { var x = cx + i, y = cy + j; if (!walkable(x + 0.5, y + 0.5)) continue; var d = Math.hypot(i, j), on = false;
    if (kind === 0) on = Math.abs(d - 1.6) < 0.75 || Math.abs(d - 4) < 0.75; else if (kind === 1) on = (Math.abs(i) <= 0 || Math.abs(j) <= 0) && d < 6.5; else on = ((i + j) & 1) === 0 && d < 4.8;
    if (on) out.push([x, y]); }
  return out; }
function updateBoss(e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y), B = G.boss_isle;
  e.burn = Math.max(0, (e.burn || 0) - dt * 2); e.contact -= dt;
  if (e.st === 'rise') { e.rise = Math.min(1, e.rise + dt * 0.45); if (e.rise >= 1) { e.st = 'move'; e.t = 0; } return; }
  if (e.st === 'dying') { e.fade = 1 - e.t / 2.6; if ((e.t * 20 | 0) % 2 === 0) burst(e.x + (Math.random() - 0.5) * 2, e.y + (Math.random() - 0.5) * 2, 2 + Math.random() * 4, Math.random() < 0.5 ? '#FFFFFF' : '#B8AFF6', 3, 3); if (e.t > 2.6) { e.dead = true; winBoss(e); } return; }
  if (e.hp <= 0) { e.st = 'dying'; e.t = 0; G.erase = null; sfx('bossdie'); cam.shake = 1; G.ents.forEach(function (o) { if (o.type === 'orb' || (o.type === 'hollow' && o.summoned)) o.dead = true; }); return; }
  e.phase = e.hp > e.max * 0.65 ? 1 : e.hp > e.max * 0.3 ? 2 : 3;
  var sp = e.phase === 3 ? 1.25 : 1;
  if (e.phase >= 2) G.fires.forEach(function (f) { if (f.t === 'brazier' && f.fuel > 0 && dist(f.x, f.y, e.x, e.y) < 2.2) { f.fuel = Math.max(0, f.fuel - 22 * dt); if (Math.random() < dt * 4) burst(f.x, f.y, 1.9, '#B8AFF6', 2); } });
  if (d < 1.5 && e.contact <= 0 && e.st !== 'stun') { e.contact = 1; hurtPlayer(15, 'boss'); }
  if (e.st === 'move') {
    var home = dist(e.x, e.y, B.cx, B.cy) > 13, tx = home ? B.cx : p.x, ty = home ? B.cy : p.y, dd = dist(e.x, e.y, tx, ty) || 1;
    if (home || d > 2.6) { e.x += (tx - e.x) / dd * 1.5 * sp * dt; e.y += (ty - e.y) / dd * 1.5 * sp * dt; }
    e.cd -= dt * sp;
    if (e.cd <= 0) { var opts = ['lunge', 'erase']; if (e.phase >= 2) opts.push('summon'); if (e.phase >= 3) opts.push('spray', 'spray'); var pick = opts[Math.floor(Math.random() * opts.length)]; if (pick === e.last && opts.length > 1) pick = opts[(opts.indexOf(pick) + 1) % opts.length]; e.last = pick; e.st = 'tele_' + pick; e.t = 0;
      if (pick === 'lunge') { var n = d || 1; e.ldx = (p.x - e.x) / n; e.ldy = (p.y - e.y) / n; sfx('charge'); }
      if (pick === 'erase') { G.erase = { tiles: eraseTiles(Math.floor(Math.random() * 3)), t: 0, live: false, hit: false }; sfx('charge'); }
      if (pick === 'summon' || pick === 'spray') sfx('charge'); }
  } else if (e.st === 'tele_lunge') { if (e.t > 0.9) { e.st = 'lunge'; e.t = 0; e.hit = false; sfx('whoosh'); } }
  else if (e.st === 'lunge') { e.x += e.ldx * 10 * dt; e.y += e.ldy * 10 * dt; if (!e.hit && dist(e.x, e.y, p.x, p.y) < 1.5) { e.hit = true; hurtPlayer(26, 'boss'); } if (e.t > 0.55) { e.st = 'stun'; e.t = 0; cam.shake = 0.3; burst(e.x, e.y, 1.2, '#B8AFF6', 14, 3); } }
  else if (e.st === 'stun') { if (e.t > 1.5) { e.st = 'move'; e.cd = 2.6 - e.phase * 0.35; } }
  else if (e.st === 'tele_erase') { if (e.t > 1.6) { e.st = 'move'; e.cd = 2.8 - e.phase * 0.35; } }
  else if (e.st === 'tele_summon') { if (e.t > 0.9) { for (var i = 0; i < 2; i++) { var a = Math.random() * TAU; spawnEnt('hollow', e.x + Math.cos(a) * 2.5, e.y + Math.sin(a) * 2.5, { lesser: true, summoned: true }); } e.st = 'move'; e.cd = 3; } }
  else if (e.st === 'tele_spray') { if (e.t > 0.85) { var n2 = 16; for (var i = 0; i < n2; i++) { var a = i / n2 * TAU + e.t; spawnEnt('orb', e.x, e.y, { vx: Math.cos(a) * 4.2, vy: Math.sin(a) * 4.2, life: 4 }); } sfx('spray'); e.st = 'move'; e.cd = 2.6; } }
  if (G.erase) { var er = G.erase; er.t += dt;
    if (!er.live && er.t > 1.1) { er.live = true; sfx('erase'); }
    if (er.live) { var on = er.tiles.some(function (t) { return Math.floor(p.x) === t[0] && Math.floor(p.y) === t[1]; }); if (on && !er.hit) { er.hit = true; hurtPlayer(18, 'erase'); } if (er.t > 2.5) G.erase = null; } }
}
function winBoss(e) {
  G.eclipse = false; G.t = 0.06; G.boss = null; G.won = true; G.erase = null;
  spawnDrop('sunstone', 1, e.x, e.y); G.fires.forEach(function (f) { if (f.t === 'brazier') f.fuel = 100; });
  banner('The Meridian holds', 'Umbra is unmade. The sun keeps its hour.'); sfx('victory'); G.mode = 'win'; say('win');
}

// ---------------- step ----------------
function step(dt) {
  if (G.mode !== 'play') return;
  G.now += dt; G.clock += dt;
  if (G.sleep) { G.sleep.t += dt; if (G.sleep.t > 1.6 && !G.sleep.done) { G.sleep.done = true; G.clock += (G.t > 0.03 ? 1.03 - G.t : 0.03 - G.t) * DAY_LEN; G.t = 0.03; G.day++; G.stats.days = G.day; G.p.hunger = Math.max(0, G.p.hunger - 35); G.p.san = Math.min(150, G.p.san + 40); G.p.hp = Math.min(150, G.p.hp + 20); G.ents.forEach(function (e) { if (NIGHTLY[e.type] || e.type === 'hound' || e.type === 'bolt') e.dead = true; }); G.wave = null; banner('Day ' + G.day, 'You slept through the night'); } if (G.sleep.t > 2.6) G.sleep = null; }
  if (!G.eclipse && !G.sleep) { G.t += dt / DAY_LEN; if (G.t >= 1) { G.t -= 1; G.day++; G.stats.days = G.day; banner('Day ' + G.day, G.day % 5 === 0 ? 'The Hollows grow bolder' : 'You lasted the night'); sfx('dawn'); } }
  var wasNight = G.night; G.night = G.eclipse || (G.t >= PH_NIGHT && G.t < PH_DAWN); G.pt = G.eclipse ? 1 : ptOf(G.t);
  if (G.night && !wasNight && !G.eclipse) { toast('Night falls · stay in the light'); sfx('dusk'); }
  if (!G.night && G.t > PH_DUSK && G.t < PH_DUSK + dt / DAY_LEN * 1.5) toast('Dusk · build or feed a fire');
  updateLights(); updatePlayer(dt); updateEnts(dt); updateObjects(dt); updateSurvival(dt); spawnHollows(dt); nightEvents(dt); census(dt); storyTick(dt);
  var hd = G.eq.head; if (hd && ITEMS[hd.id].perish) { hd.dur -= dt; if (hd.dur <= 0) { toast('Your ' + ITEMS[hd.id].n.toLowerCase() + ' wilted'); G.eq.head = null; } }
  var h = G.eq.hand; if (h && ITEMS[h.id].burn) { h.dur -= dt; if (h.dur <= 0) { toast('Your ' + ITEMS[h.id].n.toLowerCase() + ' burned out'); G.eq.hand = null; } }
  G.particles.forEach(function (q) { q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vz -= 6 * dt; q.z = Math.max(1, q.z + q.vz * dt); });
  G.particles = G.particles.filter(function (q) { return q.t > 0; });
  G.floats.forEach(function (f) { f.t -= dt; f.z += dt * 0.9; }); G.floats = G.floats.filter(function (f) { return f.t > 0; });
  G.toasts.forEach(function (t) { t.t -= dt; }); G.toasts = G.toasts.filter(function (t) { return t.t > 0; });
  if (G.banner) { G.banner.t -= dt; if (G.banner.t <= 0) G.banner = null; }
  G.invFlash = Math.max(0, G.invFlash - dt);
  var px = Math.floor(G.p.x), py = Math.floor(G.p.y);
  if ((G.now * 4 | 0) !== (G._ex || 0)) { G._ex = G.now * 4 | 0; for (var j = -9; j <= 9; j++) for (var i = -9; i <= 9; i++) { if (i * i + j * j > 81) continue; var x = px + i, y = py + j; if (x >= 0 && y >= 0 && x < N && y < N && !G.explored[y * N + x]) { G.explored[y * N + x] = 1; G.mapDirty = true; } } }
  cam.x += (G.p.x - cam.x) * Math.min(1, dt * 6); cam.y += (G.p.y - cam.y) * Math.min(1, dt * 6);
  cam.shake = Math.max(0, cam.shake - dt);
  var sh = cam.shake > 0 ? cam.shake * 0.25 : 0; cam.u = cam.x - cam.y + (Math.random() - 0.5) * sh; cam.v = cam.x + cam.y + (Math.random() - 0.5) * sh;
}

// ============================================================
// FEATURES: garden plots (seeds → sunroot), the dodge roll (Shift),
// map pins and your camps marked on the map.
// ============================================================
// ---------------- GARDEN PLOTS ----------------
var GROW_T = DAY_LEN * 0.8; // seconds from seed to sunroot
Object.assign(ITEMS, {
  seeds: { n: 'Seeds', stack: 20 },
  sunroot: { n: 'Sunroot', stack: 20, food: { h: 18, hp: 2, s: 2 }, cook: 'sunroot_c' },
  sunroot_c: { n: 'Roast sunroot', stack: 20, food: { h: 32, hp: 6, s: 6 } },
  garden: { n: 'Garden plot kit', place: 'garden' },
  hash: { n: 'Sunroot hash', stack: 10, food: { h: 65, hp: 18, s: 12 } },
  rootpie: { n: 'Sunroot pie', stack: 10, food: { h: 50, hp: 10, s: 28 } }
});
RECIPES.splice(RECIPES.findIndex(function (r) { return r.id === 'tent'; }) + 1, 0, { id: 'garden', tab: 'survival', cost: { log: 3, grass: 4, stone: 2 }, st: 'bench', d: 'Plant seeds in it. In about a day it gives sunroot, and seeds to plant again.' });
DISHES.push({ id: 'hash', cost: { sunroot: 2, meat: 1 } }, { id: 'rootpie', cost: { sunroot: 2, berries: 2 } });
SRC.seeds = 'Berry bushes and tortoise gardens, sometimes · harvests'; SRC.sunroot = 'Grow it from seeds in a garden plot';
Object.assign(ITEM_DESC, { seeds: 'Plant them in a garden plot (Survival tab, at a workbench).', sunroot: 'A sweet root grown in a garden plot. Better roasted.', sunroot_c: 'Roasted sunroot. Warm and filling.', hash: 'Sunroot and meat, fried together. Hearty.', rootpie: 'Sunroot and berries baked in a crust. Lifts the spirits.' });
OBJ_DEF.garden = { name: 'Garden plot', r: 0.5, w: 1.2, h: 1, verb: 'Plant' }; LIVE.garden = 1;
MAT.soil = ['#A9775F', '#8A5C49', '#74493B']; MAT.bedwood = ['#E8C29E', '#D3A07F', '#BD8A6C'];
TICK_LINES.seeds = ['Seeds! Plant them in a garden plot. A workbench can make one.'];
TICK_LINES.ripe = ['Your garden is ripe. Sunroot, and seeds for the next crop.'];
function gardenQ(o) { return o.plantedAt == null ? -1 : clamp((G.clock - o.plantedAt) / GROW_T, 0, 1); }
function useGarden(o) {
  var q = gardenQ(o);
  if (q < 0) { if (invCount('seeds') < 1) { toast('Plant seeds here · berry bushes sometimes drop them'); sfx('deny'); return; }
    invTake({ seeds: 1 }); o.plantedAt = G.clock; G.flags.planted = true; sfx('pick'); toast('Planted · ripe in about a day'); burst(o.x, o.y, 1.15, '#9ED47E', 8); return; }
  if (q < 1) { toast('Sunroot · ' + Math.round(q * 100) + '% grown'); return; }
  var n = 2 + (Math.random() < 0.5 ? 1 : 0); invAdd('sunroot', n); if (Math.random() < 0.65) invAdd('seeds', 1);
  o.plantedAt = null; G.stats.harvests = (G.stats.harvests || 0) + 1; sfx('pick'); floatText(o.x, o.y, '+' + n + ' sunroot', '#F2A35E'); burst(o.x, o.y, 1.3, '#F2A35E', 10);
}
var _actionForF = actionFor; actionFor = function (t) { if (t && !t.type && t.t === 'garden') return { k: 'use', dur: 0.4 }; return _actionForF(t); };
var _useObjF = useObj; useObj = function (o) { if (o.t === 'garden') { useGarden(o); return; } _useObjF(o); };
// berry bushes and tortoise gardens sometimes give seeds
var _applyActionF = applyAction; applyAction = function (a) {
  var t = a.target, seedy = a.k === 'pick' && t && ((t.type === 'tortoise' && t.ripe) || (!t.type && t.t === 'bush' && t.ripe));
  _applyActionF(a);
  if (seedy && !t.ripe && Math.random() < (t.type === 'tortoise' ? 0.6 : 0.4)) { invAdd('seeds', 1); floatText(t.x + 0.3, t.y, '+1 seeds', '#B9D98A'); if (G.tick) sayOnce('seeds'); }
};
PROP.garden = function (o, L) {
  var x = o.x, y = o.y, k = S / 34, q = gardenQ(o);
  box(x - 0.58, y - 0.58, 1, 1.16, 1.16, 0.1, MAT.bedwood, L); box(x - 0.5, y - 0.5, 1.02, 1.0, 1.0, 0.1, MAT.soil, L);
  ctx.strokeStyle = col('#6A4236', L); ctx.lineWidth = 1.2 * k; [-0.25, 0, 0.25].forEach(function (f) { var a = P(x - 0.42, y + f, 1.12), b = P(x + 0.42, y + f, 1.12); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
  if (q < 0) return;
  var ripe = q >= 1, hgt = (4 + 13 * Math.min(1, q * 1.25)) * k, sway = Math.sin(G.now * 1.6 + o.id) * 1.2 * k;
  [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]].forEach(function (d, i) {
    var c = P(x + d[0], y + d[1], 1.12), cx = c[0], cy = c[1], lf = col(i % 2 ? '#7CC47A' : '#68B26E', L), lf2 = col('#9AD88A', L);
    if (ripe) { ctx.fillStyle = col('#F2A35E', L); ctx.beginPath(); ctx.ellipse(cx, cy - 0.5 * k, 6 * k, 3.8 * k, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = col('#F7C27E', L); ctx.beginPath(); ctx.ellipse(cx - 1.5 * k, cy - 2.6 * k, 2.8 * k, 1.5 * k, 0, 0, TAU); ctx.fill(); }
    fpoly([[cx, cy - 1 * k], [cx - 4.5 * k + sway, cy - hgt * 0.7], [cx - 1 * k + sway, cy - hgt]], lf);
    fpoly([[cx, cy - 1 * k], [cx + 4.5 * k + sway, cy - hgt * 0.8], [cx + 1.2 * k + sway, cy - hgt * 0.95]], lf2);
    if (q > 0.35) fpoly([[cx, cy - 2 * k], [cx + sway * 0.5, cy - hgt * 1.15], [cx + 2 * k + sway * 0.5, cy - hgt * 0.6]], lf);
  });
  if (ripe) { var c2 = P(x, y, 1.9 + Math.sin(G.now * 2 + o.id) * 0.08); ctx.globalAlpha = 0.25 + 0.2 * Math.sin(G.now * 3 + o.id); disc(c2[0], c2[1], 7 * k, '#FFF3C4'); ctx.globalAlpha = 0.6 + 0.35 * Math.sin(G.now * 3 + o.id); disc(c2[0], c2[1], 2.6 * k, '#FFF8DC'); ctx.globalAlpha = 1; }
};
// hover text for a plot
var _hoverInfoF = hoverInfo; hoverInfo = function (k) { var o = UI.hoverObj; if (o && !o.type && o.t === 'garden') { var q = gardenQ(o); if (q < 0) { OBJ_DEF.garden.verb = invCount('seeds') ? 'Plant seeds' : 'Needs seeds'; } else OBJ_DEF.garden.verb = q >= 1 ? 'Harvest sunroot' : 'Growing · ' + Math.round(q * 100) + '%'; } _hoverInfoF(k); };
// a ripe plot nearby gets one line from Tick
var _storyTickF = storyTick; storyTick = function (dt) { _storyTickF(dt); if (G.tick && !(G.story.seen && G.story.seen.ripe) && G.flags.planted) objsNear(G.p.x, G.p.y, 6, function (o) { if (o.t === 'garden' && gardenQ(o) >= 1) sayOnce('ripe'); }); };
// icons for the new things
(function () {
  function E(x, y, rx, ry, k, c, a0, a1) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x * k, y * k, rx * k, ry * k, 0, a0 || 0, a1 == null ? TAU : a1); ctx.fill(); }
  function F(pts, k, c) { fpoly(pts.map(function (q) { return [q[0] * k, q[1] * k]; }), c); }
  function root(k, a, b, roast) { F([[-7, -2], [7, -2], [2, 11], [-1, 11]], k, a); F([[0, -2], [7, -2], [2, 11], [0, 11]], k, b); if (!roast) { F([[-1, -2], [-6, -11], [-1, -5]], k, '#7CC47A'); F([[1, -2], [5, -12], [2, -4]], k, '#9AD88A'); F([[0, -2], [0, -12], [2, -6]], k, '#68B26E'); }
    else { ctx.strokeStyle = 'rgba(255,246,236,0.7)'; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.moveTo(-3 * k, -5 * k); ctx.quadraticCurveTo(-5 * k, -9 * k, -2 * k, -12 * k); ctx.moveTo(3 * k, -5 * k); ctx.quadraticCurveTo(1 * k, -9 * k, 4 * k, -12 * k); ctx.stroke(); } }
  ICON2.seeds = function (k) { [[-5, 2, 0.5], [3, -3, -0.4], [4, 5, 0.9]].forEach(function (q) { ctx.save(); ctx.translate(q[0] * k, q[1] * k); ctx.rotate(q[2]); E(0, 0, 3.6, 2.4, k, '#C99A6A'); E(-0.8, -0.6, 2, 1.1, k, '#E8C29E'); ctx.restore(); }); };
  ICON2.sunroot = function (k) { root(k, '#F2A35E', '#F7C27E'); }; ICON2.sunroot_c = function (k) { root(k, '#C9784A', '#DE9662', true); };
  ICON2.garden = function (k) { F([[0, -2], [11, 3], [0, 9], [-11, 3]], k, '#E8C29E'); F([[0, 0], [8, 3.5], [0, 7], [-8, 3.5]], k, '#A9775F'); F([[0, 3], [-5, -7], [-1, -1]], k, '#7CC47A'); F([[0, 3], [5, -8], [1, -1]], k, '#9AD88A'); };
  ICON2.hash = function (k) { F([[-10, -1], [10, -1], [7, 7], [-7, 7]], k, '#E5A693'); E(0, -1, 10, 3.6, k, '#C9784A'); [[-4, -2], [2, -1.5], [5, -2.5], [-1, -3]].forEach(function (q, i) { E(q[0], q[1], 2, 1.3, k, i % 2 ? '#F2A35E' : '#9C5B47'); }); };
  ICON2.rootpie = function (k) { E(0, 3, 11, 5, k, '#D99D86'); E(0, 1, 10, 4.4, k, '#F2C59A'); [[-5, 1], [0, 0], [5, 1]].forEach(function (q) { E(q[0], q[1], 2.2, 1.2, k, '#F2A35E'); }); E(-3, 2.5, 1.4, 0.9, k, '#C6467A'); E(3, 2.5, 1.4, 0.9, k, '#C6467A'); };
})();
// ---------------- DODGE ROLL (Shift) ----------------
TICK_LINES.roll = ['Hit Shift to roll out of the way. You can’t be hurt mid-roll.'];
function tryRoll() {
  var p = G.p; if (MODE !== 'game' || G.mode !== 'play' || G.sleep || p.roll || (p.rollCd || 0) > 0 || UI.inv || p.hp <= 0) return false;
  var d = inputDir(), dx, dy;
  if (d) { dx = d[0]; dy = d[1]; } else { var w = unproj(UI.mx, UI.my); dx = w[0] - p.x; dy = w[1] - p.y; var l = Math.hypot(dx, dy); if (l < 0.3) { dx = p.fx; dy = p.fy; l = Math.hypot(dx, dy) || 1; } dx /= l; dy /= l; }
  p.roll = { t: 0, dur: 0.3, dx: dx, dy: dy, spd: 10.5 }; p.rollCd = 0.85; p.rollDodged = false; p.act = null; p.target = null; p.moveTo = null; p.path = null;
  p.hunger = Math.max(0, p.hunger - 0.5); G.stats.rolls = (G.stats.rolls || 0) + 1; sfx('throw'); burst(p.x, p.y, 1.05, '#E9D9C8', 6, 1.2); return true;
}
var _updatePlayerR = updatePlayer; updatePlayer = function (dt) {
  var p = G.p; if (p.rollCd > 0) p.rollCd -= dt;
  if (p.roll && !G.sleep) { var r = p.roll; r.t += dt; p.hurt = Math.max(0, p.hurt - dt);
    var sp = r.spd * (1 - 0.55 * r.t / r.dur); if (!r.blocked && !moveBody(p, r.dx * sp * dt, r.dy * sp * dt, 0.28)) r.blocked = true; // a wall stops you, not your dodge
    p.walk += dt * 16; p.fx = r.dx; p.fy = r.dy; p.moving = true;
    if (r.t >= r.dur) { p.roll = null; burst(p.x, p.y, 1.05, '#E9D9C8', 4, 0.8); }
    return; }
  _updatePlayerR(dt);
  // a little dust where your feet fall
  if (p.moving && G.pt < 0.6) { p.dustT = (p.dustT || 0) - dt; if (p.dustT <= 0) { p.dustT = 0.26; var gnd = groundAt(p.x, p.y);
    if (gnd >= 1 && gnd <= 6 && gnd !== 7) G.particles.push({ x: p.x - p.fx * 0.18 + (Math.random() - 0.5) * 0.2, y: p.y - p.fy * 0.18 + (Math.random() - 0.5) * 0.2, z: 1.03, vx: -p.fx * 0.3, vy: -p.fy * 0.3, vz: 0.7, t: 0.42, c: gnd === 1 ? '#E3EBCF' : '#F2E2CF', s: 2.6 }); } } };
var _hurtPlayerR = hurtPlayer; hurtPlayer = function (dmg, src) {
  var p = G.p; if (p.roll && src !== 'starve' && src !== 'dark') { if (!p.rollDodged) { p.rollDodged = true; floatText(p.x, p.y, 'Dodged', '#F9CD80'); G.stats.dodges = (G.stats.dodges || 0) + 1; } return; }
  var hp0 = p.hp; _hurtPlayerR(dmg, src);
  if (p.hp < hp0 && src !== 'starve' && src !== 'dark' && src !== 'bramble' && !G.flags.rollTip && G.mode === 'play') { G.flags.rollTip = true; toast('Tip · press Shift to roll out of an attack'); if (G.tick) sayOnce('roll'); } };
var _drawPlayerR = drawPlayer; drawPlayer = function (L, ghost) { var p = G.p, r = p.roll;
  if (r && !ghost) { var ox = p.x, oy = p.y; for (var i = 2; i >= 1; i--) { p.x = ox - r.dx * 0.4 * i; p.y = oy - r.dy * 0.4 * i; _drawPlayerR(L, 0.2 / i); } p.x = ox; p.y = oy; }
  _drawPlayerR(L, ghost); };
// ---------------- MAP: your camps, and pins you drop ----------------
var CAMP_MARK = { hearth: '#FFB86B', sunlamp: '#FFE9A6', chest: '#F6DEC8', workbench: '#E8C29E', forge: '#C6B2E6', tent: '#F4A8A0', garden: '#9ED47E', cookpot: '#D9B9A3' };
var _drawMapAtF = drawMapAt; drawMapAt = function (cx, top, wHalf, k, big) {
  _drawMapAtF(cx, top, wHalf, k, big);
  var sx = wHalf / N, sy = sx * 0.58; function m(x, y) { return [cx + (x - y) * sx, top + (x + y) * sy]; }
  G.objects.forEach(function (o) { var c = CAMP_MARK[o.t]; if (!c || o.dead) return; var q = m(o.x, o.y), r = (big ? 3 : 1.8) * k;
    fpoly([[q[0], q[1] - r], [q[0] + r, q[1]], [q[0], q[1] + r], [q[0] - r, q[1]]], c); });
  (G.pins || []).forEach(function (pn, i) { var q = m(pn.x, pn.y), r = (big ? 6 : 3.2) * k;
    ctx.fillStyle = '#F2B95E'; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - r * 0.7, q[1] - r * 1.3); ctx.arc(q[0], q[1] - r * 1.6, r * 0.82, Math.PI * 0.82, Math.PI * 0.18); ctx.closePath(); ctx.fill();
    disc(q[0], q[1] - r * 1.6, r * 0.36, '#FFF6EC'); if (big) txt('' + (i + 1), q[0], q[1] - r * 2.6, 10 * k, '#FFF6EC', 700, 'center'); });
};
function bigMap(k) {
  ctx.fillStyle = 'rgba(10,8,30,0.86)'; ctx.fillRect(0, 0, VW, VH);
  var w = Math.min(VW * 0.42, VH * 0.75), top = VH / 2 - w * 0.58, sx = w / N, sy = sx * 0.58, cx = VW / 2;
  region(0, 0, VW, VH, function () { UI.mapBig = false; });
  region(cx - w, top, w * 2, N * 2 * sy, function (btn) { // the diamond itself: drop or lift a pin
    var u = (UI.mx - cx) / sx, v = (UI.my - top) / sy, x = (u + v) / 2, y = (v - u) / 2; if (x < 0 || y < 0 || x >= N || y >= N) { UI.mapBig = false; return; }
    G.pins = G.pins || []; var hit = -1; G.pins.forEach(function (pn, i) { var px = cx + (pn.x - pn.y) * sx, py = top + (pn.x + pn.y) * sy - 9 * k * 1.2; if (Math.hypot(UI.mx - px, UI.my - py) < 12 * k) hit = i; });
    if (hit >= 0) { G.pins.splice(hit, 1); sfx('tick'); return; } if (btn === 2) return;
    if (G.pins.length >= 12) { toast('Twelve pins at most · click a pin to lift it'); return; } G.pins.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }); sfx('pick'); });
  drawMapAt(cx, top, w, k * 1.2, true);
  txt('THE MERIDIAN ISLES', VW / 2, 50 * k, 22 * k, '#FFF6EC', 700, 'center', 5);
  var legend = [['#FFB86B', 'fires'], ['#F6DEC8', 'crates'], ['#E8C29E', 'workshops'], ['#9ED47E', 'gardens'], ['#F2B95E', 'your pins']], lx = VW / 2 - 230 * k;
  legend.forEach(function (l, i) { var x = lx + i * 96 * k, y = VH - 58 * k; fpoly([[x, y - 4 * k], [x + 4 * k, y], [x, y + 4 * k], [x - 4 * k, y]], l[0]); txt(l[1], x + 9 * k, y + 4 * k, 11.5 * k, 'rgba(255,246,236,0.75)', 600); });
  txt('Click the map to drop a pin · click a pin to lift it · M or Esc to close', VW / 2, VH - 28 * k, 13 * k, 'rgba(255,246,236,0.7)', 600, 'center', 1);
}

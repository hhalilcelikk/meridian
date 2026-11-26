// ============================================================
// WORLD, PART 2: resources and creature homes, by biome
// ============================================================
Object.assign(OBJ_DEF, {
  reeds: { r: 0, name: 'Glass reeds', verb: 'Pick', h: 0.9, w: 0.6, regrow: 1.5 },
  redcap: { r: 0, name: 'Red cap', verb: 'Pick', h: 0.45, w: 0.45, regrow: 2 },
  bluecap: { r: 0, name: 'Blue cap', verb: 'Pick', h: 0.45, w: 0.45, regrow: 2 },
  vein: { r: 0.4, hp: 7, tool: 'pickaxe', name: 'Sunstone vein', verb: 'Mine', h: 1.1, w: 1.0 },
  bramble: { r: 0, hp: 3, tool: 'axe', name: 'Bramble', verb: 'Chop', h: 0.75, w: 1.0 },
  nest: { r: 0.36, hp: 70, name: 'Weaver nest', verb: 'Attack', h: 1.5, w: 1.1, hit: true },
  hive: { r: 0.3, hp: 60, name: 'Hum hive', verb: 'Harvest', h: 1.8, w: 0.8, hit: true },
  ripple: { r: 0, name: 'Ripples', verb: 'Fish', h: 0.25, w: 0.9, reach: 1.45, regrow: 1 },
  plume: { r: 0, name: 'Molted feather', verb: 'Pick up', h: 0.3, w: 0.45 },
  trap: { r: 0, name: 'Snare', verb: 'Collect', h: 0.5, w: 0.7 },
  workbench: { r: 0.45, name: 'Workbench', verb: 'Craft here', h: 1.1, w: 1.3 }, chest: { r: 0.4, name: 'Crate', verb: 'Open', h: 0.8, w: 1.0 },
  forge: { r: 0.45, name: 'Prism forge', verb: 'Craft here', h: 1.8, w: 1.2 },
  hearth: { r: 0.45, name: 'Stone hearth', verb: 'Add fuel', h: 0.9, w: 1.3 },
  sunlamp: { r: 0.3, name: 'Sun lamp', h: 2.3, w: 0.8 },
  ward: { r: 0.35, name: 'Ward stone', h: 1.9, w: 0.8 }
});
function nearWater(x, y) { return groundAt(x + 1, y) === 7 || groundAt(x - 1, y) === 7 || groundAt(x, y + 1) === 7 || groundAt(x, y - 1) === 7; }
function tileFree(x, y, r) { var free = true; objsNear(x, y, r + 0.5, function (o) { if (dist(x, y, o.x, o.y) < r + (o.r || 0)) free = false; }); return free; }
function genExtras(R, isl, sp) {
  var B = G.boss_isle; G.shores = [];
  for (var y = 3; y < N - 3; y++) for (var x = 3; x < N - 3; x++) {
    var k = idx(x, y), g = G.ground[k]; if (!g) continue;
    var cx = x + 0.5, cy = y + 0.5, dsp = dist(cx, cy, sp[0], sp[1]);
    if (dist(cx, cy, B.cx, B.cy) < 12) continue;
    if (g === 7) { var a = G.ground[k - 1], b = G.ground[k + 1], c = G.ground[k - N], d = G.ground[k + N];
      if ((a && a !== 7) || (b && b !== 7) || (c && c !== 7) || (d && d !== 7)) { if (R() < 0.09) mkObj('ripple', cx, cy, { fish: 3, ph: R() * 6 }); } continue; }
    if (g > 4) continue;
    if (nearWater(x, y) && R() < 0.2 && tileFree(cx, cy, 0.5)) { mkObj('reeds', cx + (R() - 0.5) * 0.3, cy + (R() - 0.5) * 0.3); continue; }
    if (dsp < 5) continue;
    if ((g === 2 || g === 3) && R() < 0.013) { if (tileFree(cx, cy, 0.4)) mkObj(R() < 0.5 ? 'redcap' : 'bluecap', cx, cy); continue; }
    var vp = g === 4 ? 0.012 : g === 3 ? 0.006 : g === 1 ? 0.0012 : 0;
    if (R() < vp && dsp > 12 && tileFree(cx, cy, 0.8)) { mkObj('vein', cx, cy); continue; }
    var bp = g === 2 ? 0.014 : g === 1 ? 0.005 : g === 3 ? 0.004 : 0;
    if (R() < bp && dsp > 9 && tileFree(cx, cy, 0.6)) { mkObj('bramble', cx + (R() - 0.5) * 0.3, cy + (R() - 0.5) * 0.3); continue; }
  }
  isl.forEach(function (s, si) { if (s.boss) return; var home = !!s.home, small = !!s.small;
    function spot(frac, clear) { for (var t = 0; t < 30; t++) { var p = randomLand(s, R, frac); if (!p) return null; if (home && dist(p[0], p[1], sp[0], sp[1]) < 11) continue; if (!clear || tileFree(p[0], p[1], clear)) return p; } return null; }
    var nk = small ? (R() < 0.5 ? 2 : 0) : 3 + (R() * 3 | 0);
    for (var i = 0; i < nk; i++) { var p = randomLand(s, R, 0.8); if (p) spawnEnt('kite', p[0], p[1], { isle: si }); }
    if (small) return;
    for (var i = 0; i < (home ? 3 : 2); i++) { var p = randomLand(s, R, 0.8); if (p) mkObj('plume', p[0], p[1]); }
    if (s.b === 'meadow' || s.b === 'grove') {
      var herds = home ? 1 : s.b === 'meadow' ? 2 : 1;
      for (var h = 0; h < herds; h++) { var c = spot(0.7, 1.0); if (!c) continue; var hid = ++G.uid, n = 3 + (R() * 3 | 0);
        for (var i = 0; i < n; i++) { var px = c[0] + (R() - 0.5) * 3, py = c[1] + (R() - 0.5) * 3; if (walkable(px, py)) spawnEnt('tuft', px, py, { herd: hid, hx: c[0], hy: c[1] }); } }
      var hives = s.b === 'grove' ? 2 : 1;
      for (var h = 0; h < hives; h++) { var c = spot(0.75, 0.9); if (!c) continue; var hv = mkObj('hive', c[0], c[1], { honey: true, cd: 0 }); for (var i = 0; i < 3; i++) spawnEnt('hum', c[0] + R() - 0.5, c[1] + R() - 0.5, { hive: hv }); }
    }
    if (!home && s.b !== 'geode') {
      var nests = s.b === 'spires' ? 3 : 1;
      for (var h = 0; h < nests; h++) { var c = spot(0.75, 0.9); if (!c) continue; var ne = mkObj('nest', c[0], c[1], { cd: 30 }); for (var i = 0; i < 2 + (R() < 0.5 ? 1 : 0); i++) spawnEnt('weaver', c[0] + (R() - 0.5) * 1.5, c[1] + (R() - 0.5) * 1.5, { home: ne }); }
    }
    if (!home && (s.b === 'geode' || s.b === 'spires')) { var nc = s.b === 'geode' ? 2 : 1; for (var h = 0; h < nc; h++) { var c = spot(0.6, 1.3); if (c) spawnEnt('cairn', c[0], c[1], { hx: c[0], hy: c[1] }); } }
    var shore = [], x0 = Math.floor(s.cx - s.r * 1.4), x1 = Math.ceil(s.cx + s.r * 1.4), y0 = Math.floor(s.cy - s.r * 1.4), y1 = Math.ceil(s.cy + s.r * 1.4);
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var g = groundAt(x, y); if (g >= 1 && g <= 4 && nearWater(x, y) && dist(x + 0.5, y + 0.5, sp[0], sp[1]) > 9) shore.push([x + 0.5, y + 0.5]); }
    shore.forEach(function (q) { G.shores.push(q); });
    var ns = Math.min(home ? 2 : 4, shore.length >> 3);
    for (var i = 0; i < ns; i++) { var q = shore[R() * shore.length | 0]; if (tileFree(q[0], q[1], 0.6)) spawnEnt('snapper', q[0], q[1], { hx: q[0], hy: q[1] }); }
  });
}

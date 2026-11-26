// ============================================================
// HAVEN: from dusk to dawn no beast steps into firelight.
// Hunters come to the rim of a fire's light and prowl there, watching.
// Inside the ring you are safe; feed the fire and the ring stays wide.
// Bosses (the Colossus, the Weaver Queen, Umbra) and the vigil's spirits ignore it.
// ============================================================
var HAVEN = [];                        // safe circles this frame: { x, y, r, f: the fire, watch }
var HAVEN_K = 0.6;                     // safe radius as a share of the fire's light radius
var PROWL_SPD = { hound: 1.7, hollow: 1.2, husk: 0.8, wisp: 1.1, tuft: 1.1, weaver: 1.4, snapper: 1.0, cairn: 0.9, hum: 1.6 };
var FREE_MOVER = { hollow: 1, husk: 1, wisp: 1, hum: 1, kite: 1 };
var ATTACK_ST = { wind: 1, windup: 1, lunge: 1, rec: 1, recover: 1, slam: 1, toss: 1, shell: 1 };
function havenOn() { return !!G && !G.eclipse && G.pt > 0.55; }
function updateHaven() {
  HAVEN.length = 0; var p = G.p; p.haven = null; if (!havenOn()) return;
  G.lights.forEach(function (l) { if (l.fire && !l.fire.dead) HAVEN.push({ x: l.x, y: l.y, r: l.r * HAVEN_K, f: l.fire, watch: 0 }); });
  var best = 0; HAVEN.forEach(function (h) { var m = h.r - dist(p.x, p.y, h.x, h.y); if (m > best) { best = m; p.haven = h; } });
}
var _updateLightsH = updateLights; updateLights = function () { _updateLightsH(); updateHaven(); };
function inHaven(x, y, pad) { for (var i = 0; i < HAVEN.length; i++) { var h = HAVEN[i]; if (dist(x, y, h.x, h.y) < h.r + (pad || 0)) return h; } return null; }
// does this creature obey the firelight at all?
function feared(e) { return !!e && !e.elite && !e.vig && !e.summoned && (e.type === 'hollow' || !!CRE[e.type]); }
// is it hunting right now? (grazers and sleepers go about their business)
function hostileNow(e) {
  if (e.calm > 0) return false;
  if (NIGHTLY[e.type] || e.type === 'hound') return !e.shade;
  if (e.angry > 0) return true;
  if (e.type === 'weaver') return e.st !== 'idle';
  if (e.type === 'cairn') return e.st !== 'dormant' && e.st !== 'idle';
  if (e.type === 'snapper') return e.st !== 'buried' && e.st !== 'idle';
  if (e.type === 'tuft') return e.st === 'wind' || e.st === 'lunge' || e.st === 'rec';
  return false;
}
function safeFrom(e) { return !!G.p.haven && feared(e); }
function wrapA(a) { return ((a + Math.PI) % TAU + TAU) % TAU - Math.PI; }
function cancelAttack(e) {
  if (e.type === 'wisp') { e.cast = 0; return; }
  if (ATTACK_ST[e.st]) { e.st = e.type === 'hollow' ? 'stalk' : 'chase'; e.t = 0; e.done = false; e.cd = Math.max(e.cd || 0, 0.8); }
}
// the player is inside a ring: circle its rim instead of attacking
function prowl(e, dt) {
  var p = G.p, h = p.haven;
  if (!h || !feared(e) || !hostileNow(e)) { e.prowl = null; return false; }
  var nightly = NIGHTLY[e.type] || e.type === 'hound';
  if (nightly && (!G.night || G.sleep)) return false;          // dawn: let them fade as usual
  if (e.rise != null && e.rise < 1) return false;              // still climbing out of the ground
  cancelAttack(e);
  var pr = e.prowl; if (!pr || pr.f !== h.f) pr = e.prowl = { f: h.f, off: ((e.id * 0.618034) % 1 - 0.5) * 1.8, band: 0.2 + ((e.id * 0.371) % 1) * 0.55, t: 0 };
  pr.t += dt; h.watch++;
  if (!nightly) { e.angry = Math.max(0, (e.angry || 0) - dt); if (pr.t > 4) { e.calm = 12; e.angry = 0; e.prowl = null; e.path = null; return false; } } // day beasts give up
  var free = !!FREE_MOVER[e.type], spd = PROWL_SPD[e.type] || 1.2, shy = e.shy > 0;
  var hr = h.r + (e.r || 0.3) + 0.45, d = dist(e.x, e.y, h.x, h.y), a = Math.atan2(e.y - h.y, e.x - h.x);
  var rr = hr + pr.band + (e.type === 'wisp' ? 1.1 : 0) + (shy ? 3.5 : 0) + Math.sin(G.now * 1.3 + e.id) * 0.12;
  var bx = e.x, by = e.y;
  if (d > rr + 2.5 && !shy) { // still on its way: make for the rim on its own side
    var tx = h.x + Math.cos(a) * rr, ty = h.y + Math.sin(a) * rr;
    if (free) toward(e, tx, ty, spd * 1.7, dt, true); else chase(e, tx, ty, spd * 1.9, dt);
    e.mv = 1;
  } else { // pace the rim on the player's side, swaying to and fro
    var pd = dist(p.x, p.y, h.x, h.y), pa = Math.atan2(p.y - h.y, p.x - h.x), goal = pd > 0.9 ? pa + pr.off : a;
    var da = wrapA(goal + Math.sin(G.now * 0.45 + e.id * 1.7 + (pr.ph || 0)) * 0.35 - a);
    var vt = clamp(da * hr, -1, 1) * spd * 0.7, vr = clamp((rr - d) * 2, -1.5, 1.5) * spd * (shy ? 1.8 : 1);
    var ux = Math.cos(a), uy = Math.sin(a), mx = (ux * vr - uy * vt) * dt, my = (uy * vr + ux * vt) * dt;
    if (free) { e.x += mx; e.y += my; } else moveBody(e, mx, my, e.r * 0.8);
    // a little room between the hunters on the rim, so they read as a pack rather than a pile
    for (var i = 0; i < G.ents.length; i++) { var o = G.ents[i]; if (o === e || !o.prowl || o.dead) continue; var sx = e.x - o.x, sy = e.y - o.y, dd = sx * sx + sy * sy, lim = (e.r || 0.3) + (o.r || 0.3) + 0.2;
      if (dd < lim * lim) { var q = Math.sqrt(dd) || 0.01; if (dd < 1e-6) { sx = Math.cos(e.id); sy = Math.sin(e.id); } var push = Math.min(lim - q, 1.6 * dt) / q; if (free) { e.x += sx * push; e.y += sy * push; } else moveBody(e, sx * push, sy * push, e.r * 0.8); } }
    var moved = Math.hypot(e.x - bx, e.y - by);
    // blocked by a pond or a tree: settle here and turn back the other way
    if (!free && Math.abs(vt) > 0.25 && moved < Math.abs(vt) * dt * 0.3) { pr.stuck = (pr.stuck || 0) + dt; if (pr.stuck > 0.3) { pr.stuck = 0; pr.off = wrapA(a - pa) - (vt > 0 ? 0.3 : -0.3); pr.ph = (pr.ph || 0) + Math.PI; } } else pr.stuck = 0;
    e.mv = moved > 0.004 ? 1 : 0;
    e.fx = FREE_MOVER[e.type] || !e.mv ? (p.x - e.x) - (p.y - e.y) : (e.x - bx) - (e.y - by);
  }
  if (shy) e.shy -= dt;
  if (NIGHTLY[e.type]) wardPush(e, dt);
  if (e.type === 'hollow') e.st = 'stalk';
  return true;
}
// the barrier: whatever a hunter tried this frame, it ends outside every ring
function holdOut(e, ox, oy, dt) {
  if (!HAVEN.length || e.dead || !feared(e) || !(hostileNow(e) || e.calm > 0)) return;
  if ((NIGHTLY[e.type] || e.type === 'hound') && !G.night) return;
  if (e.rise != null && e.rise < 1) return;
  for (var i = 0; i < HAVEN.length; i++) { var h = HAVEN[i], hr = h.r + (e.r || 0.3) + 0.45, d = dist(e.x, e.y, h.x, h.y); if (d >= hr) continue;
    var od = dist(ox, oy, h.x, h.y), ux = 1, uy = 0; if (d > 0.01) { ux = (e.x - h.x) / d; uy = (e.y - h.y) / d; }
    var pushed = od < hr - 0.02, nd = pushed ? Math.min(hr, Math.max(d, od) + 3.2 * dt) : hr, nx = h.x + ux * nd, ny = h.y + uy * nd;
    if (!FREE_MOVER[e.type] && !walkable(nx, ny)) { if (walkable(ox, oy)) { e.x = ox; e.y = oy; } } else { e.x = nx; e.y = ny; }
    if (Math.random() < dt * (pushed ? 10 : 2.5)) burst(e.x, e.y, 1.1 + (e.z || 0), '#FFD49A', 1, 0.7);
    if (e.type === 'tuft' && e.st === 'lunge') { e.st = 'rec'; e.t = 0; }
  }
}
// every creature update goes through the rim rule
['hound', 'wisp', 'husk', 'tuft', 'weaver', 'snapper', 'cairn', 'hum'].forEach(function (t) { var fn = AI[t]; AI[t] = function (e, dt) { if (prowl(e, dt)) return; fn(e, dt); }; });
var _updateCreH = updateCre; updateCre = function (e, dt) { var ox = e.x, oy = e.y; if (e.calm > 0) e.calm -= dt; _updateCreH(e, dt); holdOut(e, ox, oy, dt); };
var _updateHollowH = updateHollow; updateHollow = function (e, dt) { var ox = e.x, oy = e.y; if (e.rise >= 1 && prowl(e, dt)) { holdOut(e, ox, oy, dt); return; } _updateHollowH(e, dt); holdOut(e, ox, oy, dt); };
// struck from inside the ring, a hunter slinks back into the dark for a moment
var _hitEntH = hitEnt; hitEnt = function (t, dmg, fx, fy) { _hitEntH(t, dmg, fx, fy); if (!t.dead && G.p.haven && feared(t) && hostileNow(t)) t.shy = 2.4; };
// the companion and the ring's warnings
function havenTick(dt) {
  var p = G.p, h = p.haven; if (!h) return;
  if (h.watch && G.tick) sayOnce('haven');
  var f = h.f, low = !f.flame && f.t !== 'sunlamp' && f.t !== 'brazier' && f.fuel < 14;
  if (f.fuel > 22) f.lowWarn = false;
  if (low && h.watch && !f.lowWarn) { f.lowWarn = true; toast('Your fire is fading · feed it before the ring closes'); say('fading'); sfx('deny'); }
}
var _storyTickH = storyTick; storyTick = function (dt) { _storyTickH(dt); havenTick(dt); };
// the ring itself: a quiet circle of embers on the ground
function drawHavens() {
  if (!HAVEN.length) return; var p = G.p, k = S / 34, fade = clamp((G.pt - 0.55) / 0.25, 0, 1); if (fade <= 0) return;
  HAVEN.forEach(function (h) {
    if (dist(p.x, p.y, h.x, h.y) > h.r + 16) return;
    var c = P(h.x, h.y, 1), rx = h.r * 1.2247 * S, ry = h.r * 0.7071 * S;
    if (c[0] + rx < -20 || c[0] - rx > VW + 20 || c[1] + ry < -20 || c[1] - ry > VH + 20) return;
    var f = h.f, low = !f.flame && f.t !== 'sunlamp' && f.t !== 'brazier' && f.fuel < 14, fl = low ? 0.45 + 0.55 * Math.abs(Math.sin(G.now * 5)) : 1;
    var a = (0.2 + (h.watch ? 0.3 : 0) + (p.haven === h ? 0.08 : 0)) * fl * fade;
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,186,118,' + (a * 0.3) + ')'; ctx.lineWidth = 6 * k; ctx.beginPath(); ctx.ellipse(c[0], c[1], rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,170,' + a + ')'; ctx.lineWidth = 2.4 * k; ctx.setLineDash([0.1, 10 * k]); ctx.lineDashOffset = -G.now * 5 * k;
    ctx.beginPath(); ctx.ellipse(c[0], c[1], rx, ry, 0, 0, TAU); ctx.stroke(); ctx.restore();
  });
}
var _drawTelegraphsH = drawTelegraphs; drawTelegraphs = function () { drawHavens(); _drawTelegraphsH(); };

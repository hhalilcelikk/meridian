// ============================================================
// CREATURES: day wildlife, night hunters, projectiles, hound waves
// ============================================================
var CRE = {
  tuft: { n: 'Tuftback', hp: 110, r: 0.42, dmg: 20, kb: 0.12, loot: [['meat', 2, 1], ['wool', 2, 1], ['wool', 1, 0.5]], info: 'Grazes in herds. Hit one and the herd charges.' },
  weaver: { n: 'Weaver', hp: 50, r: 0.3, dmg: 10, kb: 0.4, loot: [['silk', 1, 1], ['silk', 1, 0.45], ['meat', 1, 0.25]], info: 'Guards its nest in the pine woods.' },
  hum: { n: 'Hum', hp: 20, r: 0.2, dmg: 6, kb: 0.5, fly: true, loot: [['stinger', 1, 0.6], ['honey', 1, 0.15]], info: 'Peaceful until you touch its hive.' },
  snapper: { n: 'Snapper', hp: 80, r: 0.35, dmg: 13, kb: 0.2, loot: [['shell', 1, 1], ['shell', 1, 0.5], ['meat', 1, 0.6]], info: 'Hides by ponds and snaps when you come close.' },
  cairn: { n: 'Cairn', hp: 420, r: 0.65, dmg: 30, kb: 0, loot: [['stone', 4, 1], ['sunstone', 3, 1], ['crystal', 2, 1], ['heart', 1, 1]], info: 'A sleeping golem. Its slam shakes the ground.' },
  kite: { n: 'Kite', hp: 12, r: 0.2, dmg: 0, kb: 0.3, fly: true, loot: [['feather', 1, 1], ['feather', 1, 0.5], ['meat', 1, 0.25]], info: 'Skittish. Darts reach it, or a snare.' },
  wisp: { n: 'Wisp', hp: 35, r: 0.25, dmg: 9, kb: 0.5, night: true, fly: true, loot: [['glimmer', 1, 1], ['essence', 1, 0.3]], info: 'Casts from afar and blinks away. Light burns it.' },
  hound: { n: 'Gloam hound', hp: 60, r: 0.32, dmg: 11, kb: 0.35, loot: [['fang', 1, 0.8], ['meat', 1, 0.5]], info: 'Hunts in packs at night. It will not cross firelight.' },
  husk: { n: 'Husk', hp: 220, r: 0.5, dmg: 26, kb: 0.08, night: true, loot: [['essence', 2, 1], ['glimmer', 1, 0.6]], info: 'A great Hollow. Slow and heavy, it waits at the edge of the light.' }
};
var LOOTC = { tuft: '#FFF4E3', weaver: '#C6B2E6', hum: '#F9CD80', snapper: '#F7A894', cairn: '#F3E2D6', kite: '#FFFFFF', wisp: '#D6F3F2', hound: '#B8AFF6', husk: '#B8AFF6' };
var NIGHTLY = { hollow: 1, wisp: 1, husk: 1 };
var PROJ = { dart: 1, flask: 1, bolt: 1, rock: 1 };
var AI = {};
function creInit(e) { var c = CRE[e.type]; e.hp = e.max = c.hp; e.r = c.r; e.st = 'idle'; e.cd = 1 + Math.random(); e.dir = Math.random() * TAU; e.z = 0; e.angry = 0; if (e.type === 'husk') e.rise = 0; }
function creLoot(e) {
  var c = CRE[e.type]; c.loot.forEach(function (l) { if (Math.random() < l[2]) spawnDrop(l[0], l[1], e.x, e.y); });
  burst(e.x, e.y, 1.4 + (e.z || 0), LOOTC[e.type], 14, 2.2); if (e.type !== 'kite' && e.type !== 'hum') G.stats.kills++;
  sfx(c.night || e.type === 'hound' ? 'shatter' : e.type === 'cairn' ? 'crumble' : 'hit');
  if (e.type === 'cairn' && !e.elite) { cam.shake = 0.5; toast('The cairn crumbles · it left a heartstone'); }
  if (e.elite) { cam.shake = 0.6; eliteDown(e); }
}
// ---------------- movement helpers ----------------
function toward(e, x, y, spd, dt, free) { var dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy) || 1, vx = dx / d * spd * dt, vy = dy / d * spd * dt; e.fx = vx - vy; if (free) { e.x += vx; e.y += vy; return true; } return moveBody(e, vx, vy, e.r * 0.8); }
function wander(e, dt, spd, hx, hy, rad) {
  e.wt = (e.wt || 0) - dt;
  if (e.wt <= 0) { e.wt = 1.5 + Math.random() * 3; e.pause = Math.random() < 0.4; if (hx != null && dist(e.x, e.y, hx, hy) > rad) { e.dir = Math.atan2(hy - e.y, hx - e.x) + (Math.random() - 0.5) * 0.8; e.pause = false; } else e.dir += (Math.random() - 0.5) * 2.6; }
  if (e.pause) return false; var vx = Math.cos(e.dir) * spd * dt, vy = Math.sin(e.dir) * spd * dt;
  if (!moveBody(e, vx, vy, e.r * 0.8)) { e.dir += 1.5 + Math.random(); return false; } e.fx = vx - vy; return true;
}
// chase on land: straight when possible, A* around pools and edges when blocked
function chase(e, x, y, spd, dt) {
  if (e.path && e.path.length) { var w = e.path[0]; if (dist(e.x, e.y, w[0], w[1]) < 0.35) e.path.shift(); else { toward(e, w[0], w[1], spd, dt); } e.pt = (e.pt || 0) - dt; if (e.pt <= 0) e.path = null; return; }
  if (!toward(e, x, y, spd, dt)) { e.rp = (e.rp || 0) - dt; if (e.rp <= 0) { e.rp = 0.8; var r = findPath(e.x, e.y, x, y, G.p); if (r && r.length) { e.path = r; e.pt = 2.5; } } }
}
// windup → lunge → recover. Returns true while busy.
function melee(e, dt, d, o) {
  var p = G.p;
  if (e.st === 'wind') { if (e.t > o.wind) { e.st = 'lunge'; e.t = 0; e.hit = false; } return true; }
  if (e.st === 'lunge') { moveBody(e, e.ldx * o.spd * dt, e.ldy * o.spd * dt, e.r * 0.7);
    if (!e.hit && dist(e.x, e.y, p.x, p.y) < o.hitR && !safeFrom(e)) { e.hit = true; hurtPlayer(o.dmg, o.src); if (o.kbP) { var nx = p.x + e.ldx * o.kbP, ny = p.y + e.ldy * o.kbP; if (canStand(nx, ny, 0.28, p, p.x, p.y)) { p.x = nx; p.y = ny; } } }
    if (e.t > o.lunge) { e.st = 'rec'; e.t = 0; } return true; }
  if (e.st === 'rec') { if (e.t > o.rec) { e.st = 'chase'; e.cd = o.cd; } return true; }
  if (d < o.reach && e.cd <= 0 && !safeFrom(e)) { e.st = 'wind'; e.t = 0; var dd = d || 1; e.ldx = (p.x - e.x) / dd; e.ldy = (p.y - e.y) / dd; e.fx = e.ldx - e.ldy; if (o.snd) sfx(o.snd); return true; }
  return false;
}
function nightFade(e, dt) { if ((!G.night && !e.summoned) || G.sleep) { e.fade = (e.fade == null ? 1 : e.fade) - dt * 0.8; if (e.fade <= 0) e.dead = true; return true; } return false; }
function lightBurn(e, dt, dps, stay) {
  var L = lightAt(e.x, e.y); if (L <= 0.5) return false;
  e.hp -= dps * dt; e.hurt = Math.max(e.hurt, 0.05); if (e.hp <= 0) { killEnt(e); return true; }
  if (stay) return false;
  var b = null, bl = 0; G.lights.forEach(function (l) { var dd = dist(e.x, e.y, l.x, l.y); if (dd < l.r && 1 - dd / l.r > bl) { bl = 1 - dd / l.r; b = l; } });
  if (b) { var dd = dist(e.x, e.y, b.x, b.y) || 1; e.x += (e.x - b.x) / dd * 2.4 * dt; e.y += (e.y - b.y) / dd * 2.4 * dt; } return true;
}
function wardPush(e, dt) { var hit = false; objsNear(e.x, e.y, 4.4, function (o) { if (o.t !== 'ward' || hit) return; var dd = dist(e.x, e.y, o.x, o.y); if (dd < 4) { hit = true; dd = dd || 0.1; e.x += (e.x - o.x) / dd * 3.2 * dt; e.y += (e.y - o.y) / dd * 3.2 * dt; if (Math.random() < 0.1) burst(e.x, e.y, 1.5, '#C6B2E6', 2); } }); return hit; }

// ---------------- day creatures ----------------
AI.tuft = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y);
  if (e.angry > 0) { e.angry -= dt; if (d > 16) e.angry = 0; }
  if (e.angry > 0 || e.st === 'wind' || e.st === 'lunge' || e.st === 'rec') {
    if (melee(e, dt, d, { reach: 3.0, wind: 0.65, lunge: 0.5, spd: 7.5, hitR: 0.9, dmg: CRE.tuft.dmg, src: 'tuft', rec: 0.8, cd: 1.3, snd: 'snort', kbP: 1.1 })) return;
    chase(e, p.x, p.y, 3.1, dt); e.mv = 1; return; }
  e.st = 'graze'; e.mv = wander(e, dt, 0.65, e.hx, e.hy, 5) ? 1 : 0;
};
AI.weaver = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y), h = e.home && !e.home.dead ? e.home : null;
  if (e.angry > 0) e.angry -= dt;
  var guard = !(e.calm > 0) && (h ? dist(p.x, p.y, h.x, h.y) < (G.night ? 8 : 5.5) : d < 7), leash = h && dist(e.x, e.y, h.x, h.y) > 13 && e.angry <= 0;
  if ((guard || e.angry > 0) && !leash && !G.sleep) {
    if (e.elite === 'queen') { e.spawnT -= dt; if (e.spawnT <= 0) { e.spawnT = 11; for (var i = 0; i < 2; i++) { var sp = spawnEnt('weaver', e.x + Math.random() - 0.5, e.y + Math.random() - 0.5, { angry: 20 }); sp.hp = sp.max = 25; sp.sc = 0.7; } sfx('skitter'); } }
    var sc = e.sc || 1; if (melee(e, dt, d, { reach: 1.25 * sc, wind: 0.3, lunge: 0.16, spd: 6.5, hitR: 0.75 * sc, dmg: e.dmg || CRE.weaver.dmg, src: 'weaver', rec: 0.55, cd: 0.9, snd: 'skitter' })) return;
    chase(e, p.x, p.y, 3.3, dt); e.mv = 1; return; }
  e.st = 'idle'; e.mv = wander(e, dt, 1.1, h ? h.x : e.x, h ? h.y : e.y, 2.6) ? 1 : 0;
};
AI.hum = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y), hv = e.hive && !e.hive.dead ? e.hive : null;
  e.z = 0.55 + Math.sin(G.now * 3 + e.id) * 0.12;
  if (e.angry > 0) { e.angry -= dt; if (d > 15) e.angry = 0;
    var a = G.now * 2.4 + e.id; toward(e, p.x + Math.cos(a) * 0.5, p.y + Math.sin(a) * 0.5, 4.1, dt, true);
    if (d < 0.65 && e.cd <= 0 && !safeFrom(e)) { e.cd = 1.1; hurtPlayer(CRE.hum.dmg, 'hum'); }
    return; }
  if (!hv) { e.angry = 8; return; }
  e.wt = (e.wt || 0) - dt;
  if (G.night) { e.tx = hv.x + Math.cos(e.id) * 0.4; e.ty = hv.y + Math.sin(e.id) * 0.4; }
  else if (e.wt <= 0 || e.tx == null) { e.wt = 2 + Math.random() * 3; var a2 = Math.random() * TAU, r = 1 + Math.random() * 4; e.tx = hv.x + Math.cos(a2) * r; e.ty = hv.y + Math.sin(a2) * r; }
  if (dist(e.x, e.y, e.tx, e.ty) > 0.15) toward(e, e.tx, e.ty, 1.4, dt, true);
};
AI.snapper = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y);
  if (e.st === 'idle' || e.st === 'buried') { e.st = 'buried'; if ((d < 2.4 || e.angry > 0) && !G.sleep && !(e.calm > 0)) { e.st = 'emerge'; e.t = 0; sfx('snap'); } return; }
  if (e.st === 'emerge') { if (e.t > 0.45) { e.st = 'chase'; e.t = 0; e.shellT = 4 + Math.random() * 3; } return; }
  if (e.st === 'shell') { if (e.t > 1.5) { e.st = 'chase'; e.t = 0; e.shellT = 4 + Math.random() * 3; } return; }
  if (e.angry > 0) e.angry -= dt;
  if ((d > 7.5 || e.calm > 0) && e.angry <= 0) { if (dist(e.x, e.y, e.hx, e.hy) < 0.3) { e.st = 'buried'; return; } toward(e, e.hx, e.hy, 1.6, dt); e.mv = 1; return; }
  if (melee(e, dt, d, { reach: 1.15, wind: 0.38, lunge: 0.14, spd: 5.5, hitR: 0.8, dmg: CRE.snapper.dmg, src: 'snapper', rec: 0.6, cd: 1.0, snd: 'snap' })) return;
  e.shellT -= dt; if (e.shellT <= 0) { e.st = 'shell'; e.t = 0; return; }
  var a = Math.atan2(p.y - e.y, p.x - e.x) + Math.sin(G.now * 2.2 + e.id) * 0.9; if (d > 0.9) moveBody(e, Math.cos(a) * 2.2 * dt, Math.sin(a) * 2.2 * dt, 0.28); e.fx = Math.cos(a) - Math.sin(a); e.mv = 1;
};
AI.cairn = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y);
  if (e.st === 'idle' || e.st === 'dormant') { e.st = 'dormant'; if ((d < 3.2 || e.angry > 0) && !G.sleep && !(e.calm > 0)) { e.st = 'wake'; e.t = 0; sfx('rumble'); cam.shake = 0.35; toast('A cairn wakes'); } return; }
  if (e.st === 'wake') { if (e.t > 1.2) { e.st = 'chase'; e.t = 0; e.cd = 1.2; } return; }
  if (e.st === 'slam') { if (e.t > 1.05 && !e.done) { e.done = true; cam.shake = 0.55; sfx('slam'); burst(e.x, e.y, 1.1, '#F3E2D6', 22, 3); if (dist(e.x, e.y, p.x, p.y) < (e.slamR || 2.3) && !safeFrom(e)) hurtPlayer(e.dmg || CRE.cairn.dmg, 'cairn'); }
    if (e.t > 1.9) { e.st = 'chase'; e.cd = 1.6; e.t = 0; } return; }
  if (e.st === 'toss') { if (e.t > 0.6 && !e.done) { e.done = true; spawnEnt('rock', e.x, e.y, { sx: e.x, sy: e.y, tx: p.x + (Math.random() - 0.5) * 0.6, ty: p.y + (Math.random() - 0.5) * 0.6, life: 1.1, T0: 1.1, r: 0.2, el: !!e.elite }); sfx('whoosh'); }
    if (e.t > 1.1) { e.st = 'chase'; e.cd = 2.0; e.t = 0; } return; }
  if (e.calm > 0) { if (dist(e.x, e.y, e.hx, e.hy) < 0.6) { e.st = 'dormant'; e.calm = 0; } else { chase(e, e.hx, e.hy, 1.35, dt); e.mv = 1; } return; }
  if (d > 20) { e.lost = (e.lost || 0) + dt; if (e.lost > 8) { e.st = 'dormant'; e.hp = e.max; e.x = e.hx; e.y = e.hy; e.lost = 0; e.angry = 0; return; } } else e.lost = 0;
  if (e.cd <= 0 && d < (e.slamR ? e.slamR * 0.85 : 2.1) && !safeFrom(e)) { e.st = 'slam'; e.t = 0; e.done = false; sfx('charge'); return; }
  if (e.cd <= 0 && d > 4 && d < 9 && !safeFrom(e)) { e.st = 'toss'; e.t = 0; e.done = false; return; }
  if (d > 1.4) { chase(e, p.x, p.y, 1.35, dt); e.mv = 1; } else e.mv = 0;
};
function kiteFly(e) {
  e.angry = 0; e.st = 'fly'; e.t = 0; sfx('flap'); var p = G.p, trap = null;
  objsNear(e.x, e.y, 14, function (o) { if (o.t === 'trap' && !o.caught && !trap) trap = o; });
  if (trap && Math.random() < 0.45) { e.tx = trap.x; e.ty = trap.y; e.trap = trap; return; }
  for (var i = 0; i < 14; i++) { var a = Math.atan2(e.y - p.y, e.x - p.x) + (Math.random() - 0.5) * 1.8, r = 7 + Math.random() * 7, x = e.x + Math.cos(a) * r, y = e.y + Math.sin(a) * r, g = groundAt(x, y); if (g >= 1 && g <= 5) { e.tx = x; e.ty = y; return; } }
  e.tx = e.x; e.ty = e.y;
}
AI.kite = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y);
  if (e.st === 'idle') e.st = 'peck';
  if (e.st === 'fly') { e.z = Math.min(2.6, e.z + dt * 3); toward(e, e.tx, e.ty, 5, dt, true); if (dist(e.x, e.y, e.tx, e.ty) < 0.25) { e.st = 'land'; e.t = 0; } return; }
  if (e.st === 'land') { e.z = Math.max(0, e.z - dt * 2.4); if (e.z <= 0) { e.st = 'peck'; e.t = 0;
      if (e.trap && !e.trap.dead && !e.trap.caught && dist(e.x, e.y, e.trap.x, e.trap.y) < 0.6) { e.trap.caught = 'kite'; e.trap.vis = 'kite'; e.dead = true; sfx('snare'); } e.trap = null; } return; }
  if ((G.night ? d < 1.4 : d < 3.6) || e.angry > 0) { kiteFly(e); return; }
  e.mv = wander(e, dt, 0.35) ? 1 : 0;
  e.molt = (e.molt == null ? 20 + Math.random() * 30 : e.molt) - dt;
  if (e.molt <= 0) { e.molt = 30 + Math.random() * 40; if (Math.random() < 0.3 && G.objects.filter(function (o) { return o.t === 'plume'; }).length < 26) mkObj('plume', e.x, e.y); }
};
// ---------------- night hunters ----------------
AI.wisp = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y);
  e.z = 0.9 + Math.sin(G.now * 2 + e.id) * 0.2;
  if (nightFade(e, dt)) return; if (lightBurn(e, dt, 30)) return; if (wardPush(e, dt)) return;
  e.blink = (e.blink || 0) - dt;
  if (d < 2.6 && e.blink <= 0) { e.blink = 4; burst(e.x, e.y, 1.8, '#D6F3F2', 10, 2); sfx('blink');
    for (var i = 0; i < 12; i++) { var a = Math.random() * TAU, r = 5 + Math.random() * 2, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (lightAt(x, y) < 0.3) { e.x = x; e.y = y; break; } } return; }
  var a2 = Math.atan2(e.y - p.y, e.x - p.x) + dt * 0.45 * (e.id % 2 ? 1 : -1), r2 = d + clamp(5.6 - d, -1, 1) * dt * 2.2, nx = p.x + Math.cos(a2) * r2, ny = p.y + Math.sin(a2) * r2;
  if (lightAt(nx, ny) < 0.45) { e.x = nx; e.y = ny; } e.fx = (p.x - e.x) - (p.y - e.y);
  if (e.cd <= 0 && d < 9 && !safeFrom(e)) { e.cd = 2.4 + Math.random() * 0.8; e.cast = 0.55; }
  if (e.cast > 0) { e.cast -= dt; if (e.cast <= 0) { var dd = d || 1; spawnEnt('bolt', e.x, e.y, { vx: (p.x - e.x) / dd * 3.6, vy: (p.y - e.y) / dd * 3.6, life: 4, r: 0.15 }); sfx('cast'); } }
};
AI.hound = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y);
  if (!G.night || G.sleep) { e.fade = (e.fade == null ? 1 : e.fade) - dt * 0.6; if (e.fade <= 0) { e.dead = true; return; } var a = Math.atan2(e.y - p.y, e.x - p.x); moveBody(e, Math.cos(a) * 4 * dt, Math.sin(a) * 4 * dt, 0.25); e.fx = Math.cos(a) - Math.sin(a); e.mv = 1; return; }
  if (melee(e, dt, d, { reach: 1.1, wind: 0.26, lunge: 0.14, spd: 7, hitR: 0.75, dmg: CRE.hound.dmg, src: 'hound', rec: 0.5, cd: 0.9, snd: 'bark' })) return;
  var off = ((e.id % 5) - 2) * 0.45, tx = p.x + Math.cos(off + e.id) * (d > 2.5 ? 1.2 : 0), ty = p.y + Math.sin(off + e.id) * (d > 2.5 ? 1.2 : 0);
  if (d > 0.9) { chase(e, tx, ty, 4.4, dt); e.mv = 1; } else e.mv = 0;
};
AI.husk = function (e, dt) {
  var p = G.p, d = dist(e.x, e.y, p.x, p.y);
  if (e.rise < 1) { e.rise = Math.min(1, e.rise + dt * 0.9); return; }
  if (nightFade(e, dt)) return; lightBurn(e, dt, 9, true); if (e.dead) return; if (wardPush(e, dt)) return;
  if (e.st === 'slam') { if (e.t > 0.9 && !e.done) { e.done = true; cam.shake = 0.4; sfx('slam'); burst(e.x, e.y, 1.2, '#B8AFF6', 18, 2.6); if (d < 1.9 && !safeFrom(e)) hurtPlayer(CRE.husk.dmg, 'husk'); }
    if (e.t > 1.6) { e.st = 'chase'; e.cd = 1.4; e.t = 0; } return; }
  if (e.cd <= 0 && d < 1.8 && !safeFrom(e)) { e.st = 'slam'; e.t = 0; e.done = false; sfx('whisper'); return; }
  toward(e, p.x, p.y, 1.6, dt, true); e.mv = 1;
};
// ---------------- the shared update ----------------
function updateCre(e, dt) {
  if (dist(e.x, e.y, G.p.x, G.p.y) > 48 && !CRE[e.type].night && e.type !== 'hound') return; // asleep far away
  e.cd -= dt;
  if (e.psn) { e.psn.t -= dt; e.hp -= e.psn.dps * dt; e.hurt = Math.max(e.hurt, 0.03); if (Math.random() < 0.15) burst(e.x, e.y, 1.3, '#B9E77D', 1, 0.6); if (e.psn.t <= 0) e.psn = null; if (e.hp <= 0) { killEnt(e); return; } }
  AI[e.type](e, dt);
}
function updateProj(e, dt) {
  var p = G.p;
  if (e.type === 'dart') { e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt; if (e.life <= 0 || !groundAt(e.x, e.y) && e.life < 0.3) { e.dead = true; return; }
    for (var i = 0; i < G.ents.length; i++) { var o = G.ents[i]; if (o.dead || o === e || !isEnemy(o) || (o.type === 'boss' && o.st === 'rise')) continue;
      if (dist(o.x, o.y, e.x, e.y) < (o.r || 0.3) + 0.28) { var dmg = e.dmg; hitEnt(o, dmg, e.x - e.vx * 0.05, e.y - e.vy * 0.05); if (e.poison && !o.dead) o.psn = { t: 4, dps: e.poison / 4 }; e.dead = true; return; } }
    objsNear(e.x, e.y, 0.6, function (o) { if (!e.dead && OBJ_DEF[o.t].hit && dist(o.x, o.y, e.x, e.y) < o.r + 0.2) { hitObj(o, e.dmg); e.dead = true; } });
    return; }
  if (e.type === 'flask' || e.type === 'rock') {
    e.life -= dt; var f = clamp(1 - e.life / e.T0, 0, 1); e.x = lerp(e.sx, e.tx, f); e.y = lerp(e.sy, e.ty, f); e.z = Math.sin(f * Math.PI) * (e.type === 'rock' ? 2.6 : 1.8);
    if (e.life > 0) return; e.dead = true;
    if (e.type === 'flask') { G.flashes.push({ x: e.tx, y: e.ty, r: 4.2, t: 0.8, T: 0.8 }); cam.shake = 0.25; sfx('burst'); burst(e.tx, e.ty, 1.3, '#FFE3A3', 28, 3.4);
      G.ents.forEach(function (o) { if (!o.dead && isEnemy(o) && dist(o.x, o.y, e.tx, e.ty) < e.aoe + (o.r || 0.3)) hitEnt(o, e.dmg, e.tx, e.ty); });
      objsNear(e.tx, e.ty, e.aoe + 0.5, function (o) { if (OBJ_DEF[o.t].hit && dist(o.x, o.y, e.tx, e.ty) < e.aoe + o.r) hitObj(o, e.dmg); }); }
    else { cam.shake = 0.3; sfx('slam'); burst(e.tx, e.ty, 1.2, '#F3E2D6', 16, 2.4); if (dist(p.x, p.y, e.tx, e.ty) < 1.15 && !(G.p.haven && !e.el)) hurtPlayer(18, 'cairn'); }
    return; }
  if (e.type === 'bolt') {
    var a = Math.atan2(e.vy, e.vx), want = Math.atan2(p.y - e.y, p.x - e.x), da = ((want - a + Math.PI * 3) % TAU) - Math.PI, sp = Math.hypot(e.vx, e.vy);
    a += clamp(da, -1, 1) * 1.3 * dt; e.vx = Math.cos(a) * sp; e.vy = Math.sin(a) * sp; e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt;
    if (e.life <= 0 || lightAt(e.x, e.y) > 0.65 || (HAVEN.length && inHaven(e.x, e.y))) { e.dead = true; burst(e.x, e.y, 1.3, '#D6F3F2', 5); return; }
    if (dist(e.x, e.y, p.x, p.y) < 0.45) { hurtPlayer(CRE.wisp.dmg, 'wisp'); e.dead = true; } }
}
// reactions when struck; returns the damage actually taken
function creHit(t, dmg) {
  if (t.type === 'snapper') { if (t.st === 'shell') { dmg = Math.max(1, Math.round(dmg * 0.25)); } if (t.st === 'buried') { t.st = 'emerge'; t.t = 0; } t.angry = 8; }
  if (t.type === 'cairn' && (t.st === 'dormant' || t.st === 'idle')) { t.st = 'wake'; t.t = 0; t.angry = 1; sfx('rumble'); cam.shake = 0.35; }
  if (t.type === 'tuft') G.ents.forEach(function (o) { if (o.type === 'tuft' && o.herd === t.herd && !o.dead && dist(o.x, o.y, t.x, t.y) < 10) o.angry = 12; });
  if (t.type === 'weaver') G.ents.forEach(function (o) { if (o.type === 'weaver' && !o.dead && (o === t || (o.home && o.home === t.home))) o.angry = 10; });
  if (t.type === 'hum') angerHive(t.hive, t.x, t.y);
  if (t.type === 'kite' && t.st !== 'fly' && t.hp - dmg > 0) kiteFly(t);
  return dmg;
}
function angerHive(hv, x, y) {
  var n = 0; G.ents.forEach(function (o) { if (o.type === 'hum' && !o.dead && (o.hive === hv || dist(o.x, o.y, x, y) < 6)) { o.angry = 15; if (o.hive === hv) n++; } });
  if (hv && !hv.dead) for (; n < 5; n++) spawnEnt('hum', hv.x + Math.random() - 0.5, hv.y + Math.random() - 0.5, { hive: hv, angry: 15 });
}
function hitObj(o, dmg) {
  o.hp -= dmg; o.shakeAt = G.now; sfx('hit'); floatText(o.x, o.y, '' + Math.round(dmg), '#FFFFFF'); burst(o.x, o.y, 1.4, o.t === 'hive' ? '#F9CD80' : '#E5D7F5', 6);
  if (o.t === 'hive') angerHive(o, o.x, o.y);
  if (o.t === 'nest') G.ents.forEach(function (e) { if (e.type === 'weaver' && e.home === o && !e.dead) e.angry = 12; });
  if (o.t === 'broodnest') hitBrood(o, dmg);
  if (o.hp > 0) return;
  if (o.t === 'broodnest') { spawnDrop('silk', 6, o.x, o.y); broodBroken(o); }
  if (o.t === 'hive') { spawnDrop('honey', 3, o.x, o.y); spawnDrop('stinger', 1, o.x, o.y); toast('The hive breaks open'); }
  if (o.t === 'nest') { spawnDrop('silk', 4, o.x, o.y); for (var i = 0; i < 2; i++) spawnEnt('weaver', o.x + Math.random() - 0.5, o.y + Math.random() - 0.5, { angry: 15 }); toast('The nest tears · its brood pours out'); }
  burst(o.x, o.y, 1.4, o.t === 'hive' ? '#F9CD80' : '#F4F0FA', 20, 2.4); sfx('crumble'); removeObj(o);
}
// ---------------- spawners: homes refill, the census keeps the isles alive ----------------
function homeTick(o) {
  if (o.t === 'nest') { o.cd = (o.cd || 0) - 1; if (o.cd <= 0) { o.cd = 45; var n = 0; G.ents.forEach(function (e) { if (e.type === 'weaver' && e.home === o) n++; }); if (n < 3 && (dist(o.x, o.y, G.p.x, G.p.y) > 7 || G.night)) spawnEnt('weaver', o.x + 0.5, o.y + 0.5, { home: o }); } }
  if (o.t === 'hive') { o.cd = (o.cd || 0) - 1; if (o.cd <= 0) { o.cd = 40; var m = 0; G.ents.forEach(function (e) { if (e.type === 'hum' && e.hive === o) m++; }); if (m < 3) spawnEnt('hum', o.x, o.y, { hive: o }); } }
}
function censusInit() {
  var b = G.base = { kite: 0, snapper: 0, herds: {} };
  G.ents.forEach(function (e) { if (e.type === 'kite') b.kite++; if (e.type === 'snapper') b.snapper++; if (e.type === 'tuft') { var h = b.herds[e.herd] || (b.herds[e.herd] = { id: e.herd, x: e.hx, y: e.hy, n: 0 }); h.n++; } });
}
function census(dt) {
  G.censusT = (G.censusT == null ? 60 : G.censusT) - dt; if (G.censusT > 0) return; G.censusT = 75;
  var p = G.p, cnt = {}; G.ents.forEach(function (e) { cnt[e.type] = (cnt[e.type] || 0) + 1; });
  if ((cnt.kite || 0) < G.base.kite) { var s = G.islands[Math.random() * G.islands.length | 0]; if (!s.boss) { var q = randomLand(s, Math.random, 0.8); if (q && dist(q[0], q[1], p.x, p.y) > 18) spawnEnt('kite', q[0], q[1]); } }
  for (var id in G.base.herds) { var h = G.base.herds[id], n = 0; G.ents.forEach(function (e) { if (e.type === 'tuft' && e.herd == id) n++; }); if (n < h.n && dist(h.x, h.y, p.x, p.y) > 18 && walkable(h.x, h.y)) spawnEnt('tuft', h.x, h.y, { herd: h.id, hx: h.x, hy: h.y }); }
  if ((cnt.snapper || 0) < G.base.snapper && G.shores && G.shores.length) { var q2 = G.shores[Math.random() * G.shores.length | 0]; if (dist(q2[0], q2[1], p.x, p.y) > 16 && tileFree(q2[0], q2[1], 0.5)) spawnEnt('snapper', q2[0], q2[1], { hx: q2[0], hy: q2[1] }); }
}
// ---------------- night: spirits and hound packs ----------------
function nightEvents(dt) {
  if (G.eclipse) { G.wave = null; return; }
  if (G.night && !G._nightEv) { G._nightEv = true; if (G.day >= 2 && (G.day % 2 === 0 || Math.random() < 0.3)) G.wave = { t: 12 + Math.random() * 12, n: Math.min(6, 2 + (G.day >> 1)) }; }
  if (!G.night) G._nightEv = false;
  var w = G.wave; if (!w || G.sleep) return; w.t -= dt;
  if (!w.warned && w.t < 5) { w.warned = true; toast('A howl rolls across the isles · hounds are coming'); sfx('howl'); }
  if (w.t > 0) return; G.wave = null; var p = G.p;
  for (var tries = 0; tries < 40; tries++) { var a = Math.random() * TAU, r = 12 + Math.random() * 4, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!walkable(x, y)) continue;
    for (var i = 0; i < w.n; i++) { var px = x + (Math.random() - 0.5) * 2, py = y + (Math.random() - 0.5) * 2; if (!walkable(px, py)) { px = x; py = y; } spawnEnt('hound', px, py); } return; }
}
function spiritType(shades) { if (shades) return 'hollow'; var r = Math.random(); if (G.day >= 4 && r < 0.14) return 'husk'; if (G.day >= 2 && r < 0.36) return 'wisp'; return 'hollow'; }
function huntersNear(x, y, r) { return G.ents.some(function (e) { return !e.dead && dist(e.x, e.y, x, y) < r && (NIGHTLY[e.type] || e.type === 'hound' || e.angry > 0 || (e.type === 'weaver' && e.st !== 'idle') || (e.type === 'cairn' && e.st !== 'dormant')); }); }
function inBramble(x, y) { var hit = false; objsNear(x, y, 0.8, function (o) { if (o.t === 'bramble' && dist(x, y, o.x, o.y) < 0.46) hit = true; }); return hit; }

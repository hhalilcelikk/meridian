// ============================================================
// AMBIENT LIFE: fireflies at night, pollen and falling petals by day,
// cloud shadows drifting over the isles. Purely visual; paused with the world.
// Also: things you pick up fly into their slot on the hotbar.
// ============================================================
var AMBI = { list: [], g: null, last: 0, clouds: null };
function ambSpawnPoint(maxD) { // a random spot on land somewhere on screen
  for (var tries = 0; tries < 8; tries++) { var w = unproj(Math.random() * VW, Math.random() * VH * 0.92), g = groundAt(w[0], w[1]);
    if (g >= 1 && g <= 5 && dist(w[0], w[1], G.p.x, G.p.y) < maxD) return w; }
  return null; }
function ambUpdate(dt) {
  var L = AMBI.list, pt = G.pt, night = pt > 0.6 && !G.eclipse, day = pt < 0.5, want = { fly: night ? 22 : pt > 0.5 ? 6 : 0, pollen: day ? 16 : 0, petal: day ? 7 : 0 }, have = { fly: 0, pollen: 0, petal: 0 };
  for (var i = L.length - 1; i >= 0; i--) { var a = L[i]; a.age += dt; if (a.age > a.life) { L.splice(i, 1); continue; } have[a.k]++;
    if (a.k === 'fly') { a.ph += dt; a.vx += (Math.random() - 0.5) * dt * 1.6; a.vy += (Math.random() - 0.5) * dt * 1.6; var sp = Math.hypot(a.vx, a.vy); if (sp > 0.55) { a.vx *= 0.55 / sp; a.vy *= 0.55 / sp; } a.x += a.vx * dt; a.y += a.vy * dt; a.z = a.z0 + Math.sin(a.ph * 1.3) * 0.25; }
    else if (a.k === 'pollen') { a.x += (0.22 + Math.sin(a.age * 0.9 + a.ph) * 0.12) * dt; a.y += (Math.cos(a.age * 0.7 + a.ph) * 0.1 - 0.12) * dt; a.z += 0.12 * dt; }
    else { if (a.z > 0.06) { a.z -= 0.55 * dt; a.x += (0.18 + Math.sin(a.age * 2.6 + a.ph) * 0.45) * dt; a.y += Math.cos(a.age * 2.1 + a.ph) * 0.12 * dt; a.rot += dt * 2.4; } else { a.z = 0.04; if (!a.landed) { a.landed = a.age; a.life = a.age + 2.2; } } } }
  if (have.fly < want.fly && Math.random() < dt * 6) { var w = ambSpawnPoint(18); if (w) L.push({ k: 'fly', x: w[0], y: w[1], z0: 0.5 + Math.random() * 1.3, z: 1, vx: 0, vy: 0, ph: Math.random() * 9, age: 0, life: 7 + Math.random() * 7 }); }
  if (have.pollen < want.pollen && Math.random() < dt * 5) { var w2 = ambSpawnPoint(18); if (w2) L.push({ k: 'pollen', x: w2[0], y: w2[1], z: 0.3 + Math.random() * 1.5, ph: Math.random() * 9, age: 0, life: 5 + Math.random() * 5, c: Math.random() < 0.5 ? '#FFFFFF' : '#FFD9E2' }); }
  if (have.petal < want.petal && Math.random() < dt * 2.2 && G.picks) { var bl = G.picks.filter(function (q) { return q.o.t === 'bloom' && !q.o.dead; }); if (bl.length) { var o = bl[(Math.random() * bl.length) | 0].o, s = o.s || 1;
      L.push({ k: 'petal', x: o.x + (Math.random() - 0.5) * 0.7, y: o.y + (Math.random() - 0.5) * 0.7, z: 1.7 * s + Math.random() * 0.6, ph: Math.random() * 9, rot: Math.random() * 6, age: 0, life: 12, c: Math.random() < 0.5 ? '#F5A3B4' : '#FBC6D0' }); } }
}
function drawAmbient(night) {
  if (AMBI.g !== G) { AMBI.g = G; AMBI.list.length = 0; AMBI.last = G.now; }
  var dt = clamp(G.now - AMBI.last, 0, 0.1); AMBI.last = G.now; if (dt > 0) ambUpdate(dt);
  drawCloudShadows();
  var day = 1 - sst(0.45, 0.7, G.pt), nf = sst(0.5, 0.8, G.pt), flies = false;
  // fireflies first, all under one additive blend
  if (nf > 0) { ctx.globalCompositeOperation = 'lighter';
    AMBI.list.forEach(function (a) { if (a.k !== 'fly') return; var fade = Math.min(1, a.age / 0.8, (a.life - a.age) / 0.8); if (fade <= 0) return; var c = P(a.x, a.y, a.z); if (c[0] < -20 || c[0] > VW + 20 || c[1] < -20 || c[1] > VH + 20) return;
      var bl = Math.pow(0.5 + 0.5 * Math.sin(a.ph * 2.3), 3), al = fade * (0.25 + 0.75 * bl) * nf; ctx.globalAlpha = al * 0.3; disc(c[0], c[1], 7, '#DDFF92'); ctx.globalAlpha = al; disc(c[0], c[1], 2.1, '#FBFFE6'); });
    ctx.globalCompositeOperation = 'source-over'; }
  AMBI.list.forEach(function (a) { if (a.k === 'fly') return; var fade = Math.min(1, a.age / 0.8, (a.life - a.age) / 0.8); if (fade <= 0) return; var c = P(a.x, a.y, a.z);
    if (c[0] < -20 || c[0] > VW + 20 || c[1] < -20 || c[1] > VH + 20) return;
    if (a.k === 'pollen') { ctx.globalAlpha = fade * 0.7 * day; disc(c[0], c[1], 1.5, a.c); }
    else { ctx.globalAlpha = fade * 0.9 * Math.max(day, 0.3); ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(a.rot); ctx.fillStyle = a.c; ctx.beginPath(); ctx.moveTo(0, -3.8); ctx.lineTo(2.5, 0); ctx.lineTo(0, 3.8); ctx.lineTo(-2.5, 0); ctx.closePath(); ctx.fill(); ctx.restore(); } });
  ctx.globalAlpha = 1;
}
// big soft shadows of clouds you never see, sliding across the ground by day
function drawCloudShadows() {
  var a0 = 0.11 * (1 - sst(0.35, 0.6, G.pt)); if (a0 < 0.005) return;
  if (!AMBI.clouds) { AMBI.clouds = []; for (var i = 0; i < 4; i++) AMBI.clouds.push({ ox: Math.random() * 60, oy: Math.random() * 60, r: 8 + Math.random() * 6, sq: 0.6 + Math.random() * 0.3 }); }
  AMBI.clouds.forEach(function (cl, i) { var span = 60, t = G.now * 0.35;
    var wx = cam.x - 30 + ((cl.ox + t) % span + span) % span, wy = cam.y - 30 + ((cl.oy + t * 0.55) % span + span) % span, c = P(wx, wy, 1), rx = cl.r * S * 1.2, ry = cl.r * S * 0.7 * cl.sq;
    if (c[0] + rx < 0 || c[0] - rx > VW || c[1] + ry < 0 || c[1] - ry > VH) return;
    ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1, ry / rx); var g = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx); g.addColorStop(0, 'rgba(70,46,96,' + a0 + ')'); g.addColorStop(1, 'rgba(70,46,96,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore(); });
}
var _postFxA = postFx; postFx = function (night) { drawAmbient(night); _postFxA(night); };
// ---------------- the pickup flight: icon arcs from you into its slot ----------------
UI.flyers = []; UI.slotXY = [];
var _invAddF = invAdd; invAdd = function (id, n, dur, keep) {
  var before = invCount(id) + (G.eq.hand && G.eq.hand.id === id ? (G.eq.hand.n || 1) : 0), left = _invAddF(id, n, dur, keep);
  if (MODE === 'game' && G.mode === 'play' && !UI.inv && n - left > 0 && UI.flyers.length < 8 && G.p) { var to = -1; for (var i = 0; i < G.invSize; i++) if (G.inv[i] && G.inv[i].id === id) { to = i; break; }
    var c = P(G.p.x, G.p.y, 2.1); UI.flyers.push({ id: id, sx: c[0], sy: c[1], to: to < 0 ? 'hand' : to, t0: performance.now(), n: n - left, fresh: before === 0 }); }
  return left; };
function drawFlyers() {
  var now = performance.now(), k = UIK();
  UI.flyers = UI.flyers.filter(function (f) { var u = (now - f.t0) / 460, dst = UI.slotXY[f.to]; if (u >= 1.35 || !dst) return false;
    if (u < 1) { var e = u * u * (3 - 2 * u), x = f.sx + (dst[0] - f.sx) * e, y = f.sy + (dst[1] - f.sy) * e - Math.sin(u * Math.PI) * 70 * k, s = 1 + Math.sin(u * Math.PI) * 0.35;
      ctx.globalAlpha = 0.95; sh(true); disc(x, y, 13 * k * s, 'rgba(255,246,232,0.95)'); sh(false); icon(f.id, x, y - 1 * k, 9 * k * s); ctx.globalAlpha = 1; }
    else { var q = (u - 1) / 0.35; ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#F2B95E'; ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.arc(dst[0], dst[1], (14 + q * 16) * k, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    return true; });
}
var _drawUIF = drawUI; drawUI = function () { _drawUIF(); if (UI.inv || UI.mapBig || G.mode !== 'play') UI.flyers.length = 0; else if (UI.flyers.length) drawFlyers(); };

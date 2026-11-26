// ============================================================
// RENDER: sky, islands, the Unmaking, props, creatures, light
// ============================================================
var SKY = null, GRAIN = null;
function initSky() {
  var R = rng(99); SKY = { stars: [], far: [], clouds: [] };
  for (var i = 0; i < 260; i++) SKY.stars.push([R(), R() * 0.95, R()]);
  for (var i = 0; i < 7; i++) SKY.far.push({ x: R(), y: 0.08 + R() * 0.5, s: 10 + R() * 20, seed: i });
  for (var i = 0; i < 6; i++) SKY.clouds.push({ x: R(), y: 0.15 + R() * 0.75, s: 18 + R() * 22 });
  var c = document.createElement('canvas'); c.width = c.height = 180; var x = c.getContext('2d'), id = x.createImageData(180, 180);
  for (var i = 0; i < id.data.length; i += 4) { var v = Math.random() * 255 | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
  x.putImageData(id, 0, 0); GRAIN = ctx.createPattern(c, 'repeat');
}
function wrapX(v, w) { v = v % w; return v < 0 ? v + w : v; }
function drawSky(pt, night) {
  var top = mix(mix(hx('#F0B4A4'), hx('#8C7DC0'), sst(0, 0.5, pt)), hx('#0D0F2E'), sst(0.5, 1, pt));
  var bot = mix(mix(hx('#FDEBD8'), hx('#F5B0A0'), sst(0, 0.5, pt)), hx('#2C2558'), sst(0.5, 1, pt));
  var g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, rgb(top)); g.addColorStop(0.65, rgb(mix(top, bot, 0.7))); g.addColorStop(1, rgb(bot)); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  var bl = ctx.createRadialGradient(VW * 0.86, VH * 0.96, 10, VW * 0.86, VH * 0.96, VW * 0.6), bc = mix(hx('#FFF6E4'), hx('#4A3F86'), night);
  bl.addColorStop(0, rgba(bc, 0.7)); bl.addColorStop(1, rgba(bc, 0)); ctx.fillStyle = bl; ctx.fillRect(0, 0, VW, VH);
  var px = cam.u * 0.866 * S * 0.04, py = cam.v * 0.5 * S * 0.04;
  if (night > 0) for (var i = 0; i < SKY.stars.length; i++) { var s = SKY.stars[i], sx = wrapX(s[0] * VW * 1.3 - px * 0.5, VW * 1.3), sy = wrapX(s[1] * VH * 1.3 - py * 0.5, VH * 1.3); ctx.fillStyle = 'rgba(255,250,240,' + night * (0.25 + 0.75 * s[2] * s[2]) + ')'; var z = s[2] > 0.93 ? 1.6 : 0.9; ctx.fillRect(sx, sy, z, z); }
  if (night > 0.4) { var mx = VW * 0.62, my = VH * 0.14, mr = 20; ctx.fillStyle = rgba(hx('#F6F0DD'), night); ctx.beginPath(); ctx.arc(mx, my, mr, -Math.PI * 0.62, Math.PI * 0.62, false); ctx.arc(mx - mr * 0.55, my - mr * 0.1, mr * 0.86, Math.PI * 0.5, -Math.PI * 0.5, true); ctx.closePath(); ctx.fill(); }
  var hz = mix(mix(hx('#F6CDBF'), hx('#B9A5D6'), sst(0, 0.5, pt)), hx('#2A2A5E'), night);
  SKY.far.forEach(function (f) { var cx = wrapX(f.x * (VW + 300) - px, VW + 300) - 150, cy = f.y * VH - py * 0.3, s = f.s;
    function q(pts, c) { fpoly(pts, rgb(mix(tone(c, pt, 0), hz, 0.55 + night * 0.25))); }
    for (var i = 0; i < 4; i++) { var k = 1 - i * 0.22, yy = cy + i * s * 0.42; q([[cx - s * k, yy], [cx, yy + s * 0.5 * k], [cx, yy + s * 0.5 * k + s * 0.42], [cx - s * k, yy + s * 0.42]], hx(MAT.earth[2])); q([[cx + s * k, yy], [cx, yy + s * 0.5 * k], [cx, yy + s * 0.5 * k + s * 0.42], [cx + s * k, yy + s * 0.42]], hx(MAT.earth[1])); }
    q([[cx, cy - s * 0.5], [cx + s, cy], [cx, cy + s * 0.5], [cx - s, cy]], hx(MAT.grass[0]));
    for (var j = 0; j < 3; j++) { var tx = cx + (hash2(j, f.seed, 1) - 0.5) * s * 1.1, ty = cy + (hash2(j, f.seed, 2) - 0.5) * s * 0.3, th = s * (0.5 + hash2(j, f.seed, 3) * 0.5); q([[tx, ty - th], [tx + s * 0.16, ty], [tx - s * 0.16, ty]], hx(MAT.pine[1])); } });
  var c1 = mix(mix(hx('#FFF7EF'), hx('#E9C3D6'), sst(0, 0.5, pt)), hx('#2B2B63'), night), c2 = mix(mix(hx('#F7D9CF'), hx('#C9A0C4'), sst(0, 0.5, pt)), hx('#23235A'), night);
  SKY.clouds.forEach(function (c) { var cx = wrapX(c.x * (VW + 400) - px * 1.6 + G.now * 4, VW + 400) - 200, cy = c.y * VH - py * 0.6, s = c.s;
    ctx.fillStyle = rgba(c2, 0.85); ctx.beginPath(); ctx.roundRect(cx - s * 1.6, cy - s * 0.1, s * 3.2, s * 0.42, s * 0.21); ctx.fill();
    ctx.fillStyle = rgba(c1, 0.9); ctx.beginPath(); ctx.roundRect(cx - s * 1.5, cy - s * 0.22, s * 3.0, s * 0.42, s * 0.21); ctx.fill(); ctx.beginPath(); ctx.arc(cx - s * 0.5, cy - s * 0.25, s * 0.45, Math.PI, 0); ctx.arc(cx + s * 0.35, cy - s * 0.3, s * 0.6, Math.PI, 0); ctx.fill(); });
}

var VIEW = { kMin: 0, kMax: 0, mMin: 0, mMax: 0 };
// batched fills: one path per (colour, alpha) instead of one per face
var BK = new Map(), WK = new Map(), SK = new Map();
function bucket(map, f, al) { var aq = Math.round(al * 12), k = f + '|' + aq, b = map.get(k); if (!b) { b = { f: f, a: aq / 12, q: [] }; map.set(k, b); } return b.q; }
function flushFill(map) { map.forEach(function (b) { if (!b.q.length || b.a <= 0) return; ctx.globalAlpha = b.a; ctx.fillStyle = b.f; ctx.beginPath(); var q = b.q; for (var i = 0; i < q.length; i += 8) { ctx.moveTo(q[i], q[i + 1]); ctx.lineTo(q[i + 2], q[i + 3]); ctx.lineTo(q[i + 4], q[i + 5]); ctx.lineTo(q[i + 6], q[i + 7]); ctx.closePath(); } ctx.fill(); }); ctx.globalAlpha = 1; map.clear(); }
function flushStroke(map, w) { map.forEach(function (b) { if (!b.q.length || b.a <= 0) return; ctx.globalAlpha = b.a; ctx.strokeStyle = b.f; ctx.lineWidth = w; ctx.beginPath(); var q = b.q; for (var i = 0; i < q.length; i += 8) { ctx.moveTo(q[i], q[i + 1]); ctx.lineTo(q[i + 2], q[i + 3]); ctx.lineTo(q[i + 4], q[i + 5]); ctx.lineTo(q[i + 6], q[i + 7]); ctx.closePath(); } ctx.stroke(); }); ctx.globalAlpha = 1; map.clear(); }
var DOTS = new Map();
function dot(f, x, y, s, al) { var q = bucket(DOTS, f, al); q.push(x, y, x + s, y, x + s, y + s, x, y + s); }
var PROF = { on: false, t: {} };
function pmark(n) { if (!PROF.on) return; var t = performance.now(); PROF.t[n] = (PROF.t[n] || 0) + t - PROF.last; PROF.last = t; }
function render() {
  if (PROF.on) PROF.last = performance.now();
  var pt = G.pt, night = sst(0.55, 1, pt), lf = Math.min(1, sst(0.15, 0.8, pt) * 1.2); setPalette(pt);
  drawSky(pt, night); pmark('sky');
  var A = 0.866 * S, B = 0.5 * S;
  var kMin = Math.floor(cam.v - VH / B * 0.5) - 2, kMax = Math.ceil(cam.v + VH / B * 0.5) + 1, mMin = Math.floor(cam.u - VW / A * 0.5) - 2, mMax = Math.ceil(cam.u + VW / A * 0.5) + 2;
  VIEW.kMin = kMin; VIEW.kMax = kMax; VIEW.mMin = mMin; VIEW.mMax = mMax;
  for (var k = kMin - 20; k <= kMax; k++) for (var m = mMin; m <= mMax; m++) { if ((k + m) & 1) continue; var i = (k + m) >> 1, j = (k - m) >> 1; if (i < 0 || j < 0 || i >= N || j >= N) continue; var g = G.ground[j * N + i]; if (g) drawTile(i, j, g, k < kMin, night, lf, A, B); }
  pmark('tiles'); flushFill(SK); flushFill(BK); flushFill(DOTS); flushStroke(WK, 0.8); pmark('flush');
  if (G.erase) drawErase(G.erase);
  drawTelegraphs();
  var list = [];
  for (var k = kMin; k <= kMax + 1; k++) for (var m = mMin; m <= mMax; m++) { if ((k + m) & 1) continue; var i = (k + m) >> 1, j = (k - m) >> 1; if (i < 0 || j < 0 || i >= N || j >= N) continue; var a = G.cell[j * N + i]; if (a) for (var q = 0; q < a.length; q++) list.push(a[q]); }
  G.ents.forEach(function (e) { var c = P(e.x, e.y, 1); if (c[0] > -200 && c[0] < VW + 200 && c[1] > -60 && c[1] < VH + 300) list.push(e); });
  if (!G.sleep) list.push(G.p);
  list.sort(function (a, b) { return (a.x + a.y) - (b.x + b.y); });
  // shadows, batched
  var shCol = rgb(mix(hx('#B5737E'), hx('#140F2E'), sst(0.5, 1, PT)));
  list.forEach(function (o) { var t = o.type || o.t, dk = night > 0 ? decayAt(o.x, o.y, night) : 0, a = (1 - dk) * (0.22 - night * 0.12); if (a < 0.02) return;
    var len = 0, w = 0; if (t === 'pine') { len = 1.6 * (o.s || 1); w = 0.3; } else if (t === 'hive' || t === 'sunlamp' || t === 'ward') { len = 1.6; w = 0.22; } else if (t === 'nest' || t === 'forge' || t === 'cairn') { len = 1.4; w = 0.42; } else if (t === 'workbench' || t === 'hearth' || t === 'vein' || t === 'tuft') { len = 0.9; w = 0.42; } else if (t === 'bloom') { len = 1.4; w = 0.34; } else if (t === 'boulder' || t === 'geode') { len = 0.8; w = 0.32; } else if (t === 'pillar') { len = 2.2; w = 0.3; } else if (t === 'gnomon') { len = 6.5; w = 0.55; a *= 1.3; } else if (t === 'tent' || t === 'cookpot') { len = 1.0; w = 0.45; }
    if (len) { var dx = -0.94, dy = -0.36, px = -dy, py = dx, x = o.x, y = o.y, A1 = P(x + px * w, y + py * w, 1), B1 = P(x - px * w, y - py * w, 1), C1 = P(x + dx * len - px * w * 0.4, y + dy * len - py * w * 0.4, 1), D1 = P(x + dx * len + px * w * 0.4, y + dy * len + py * w * 0.4, 1); bucket(BK, shCol, a).push(A1[0], A1[1], D1[0], D1[1], C1[0], C1[1], B1[0], B1[1]); } });
  flushFill(BK);
  list.forEach(function (o) { var t = o.type || o.t; if (o === G.p || t === 'tortoise' || t === 'hare' || SHR[t]) { var dk = night > 0 ? decayAt(o.x, o.y, night) : 0; blobShadow(o.x, o.y, (SHR[t] || (t === 'tortoise' ? 0.5 : 0.28)) * (o.sc || 1), (1 - dk) * (0.26 - night * 0.12) * (o.type === 'snapper' && o.st === 'buried' ? 0.3 : 1)); } });
  pmark('shadows'); G.picks = [];
  var pc = G.sleep ? null : P(G.p.x, G.p.y, 1), pDrawn = false, occ = false;
  list.forEach(function (o) { drawThing(o, night, lf);
    if (o === G.p) pDrawn = true;
    else if (pDrawn && !occ && pc) { var q = G.picks[G.picks.length - 1]; if (q && q.o === o && o.t !== 'grass' && o.t !== 'flint' && o.t !== 'rocks' && o.t !== 'sapling' && q.x0 < pc[0] + 0.3 * S && q.x1 > pc[0] - 0.3 * S && q.y0 < pc[1] - 0.2 * S && q.y1 > pc[1] - 1.3 * S) occ = true; } });
  if (occ) drawPlayer(lf > 0 ? lightAt(G.p.x, G.p.y) * lf : 0, 0.5); // see-through ghost when something stands in front of you
  drawStoryFx();
  pmark('things');
  if (G.place) drawPlacement();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  G.lights.forEach(function (l) { var c = P(l.x, l.y, 1.35), r = l.r * S * 0.95, a = l.fire ? 0.08 + 0.3 * lf : 0.04 + 0.16 * lf; if (a < 0.01) return; var g2 = ctx.createRadialGradient(c[0], c[1], 2, c[0], c[1], r); g2.addColorStop(0, 'rgba(255,170,90,' + a + ')'); g2.addColorStop(0.4, 'rgba(255,140,80,' + a * 0.4 + ')'); g2.addColorStop(1, 'rgba(255,120,80,0)'); ctx.fillStyle = g2; ctx.fillRect(c[0] - r, c[1] - r, r * 2, r * 2); });
  ctx.restore();
  G.particles.forEach(function (q) { var c = P(q.x, q.y, q.z); ctx.globalAlpha = clamp(q.t * 2, 0, 1); ctx.fillStyle = q.c; ctx.fillRect(c[0] - q.s / 2, c[1] - q.s / 2, q.s, q.s); }); ctx.globalAlpha = 1;
  if (G.boss && G.boss.st === 'tele_lunge') drawLungeTele(G.boss);
  ctx.textAlign = 'center'; ctx.font = '700 ' + Math.round(15 * UIK()) + 'px ' + FONT;
  G.floats.forEach(function (f) { var c = P(f.x, f.y, f.z); ctx.globalAlpha = clamp(f.t * 1.5, 0, 1); ctx.fillStyle = 'rgba(30,20,40,0.55)'; ctx.fillText(f.s, c[0] + 1, c[1] + 1); ctx.fillStyle = f.c; ctx.fillText(f.s, c[0], c[1]); }); ctx.globalAlpha = 1;
  pmark('fx'); postFx(night); pmark('post');
}
function drawTile(i, j, g, onlySides, night, lf, A, B) {
  var sx = VW * 0.5 + (i - j - cam.u) * A, sy = VH * 0.5 + (i + j - cam.v) * B;
  if (sx < -A * 2 || sx > VW + A * 2) return;
  var cx = i + 0.5, cy = j + 0.5, dk = night > 0.02 ? decayAt(cx, cy, night) : 0;
  var drift = 0, ins = 0, al = 1;
  if (dk > 0.01) { var h = hash2(i, j, 7); drift = dk * (0.35 + h * 1.6) * (h < 0.25 ? -0.8 : 1) + Math.sin(G.now * 0.8 + h * 6) * dk * 0.08; ins = dk * 0.16; al = 1 - dk * 0.93; }
  if (onlySides && al < 0.2) return;
  var L = lf > 0 ? lightAt(cx, cy) * lf : 0;
  var zt = (g === 7 ? 0.72 : 1) + drift, oz = -(zt - 1) * S;
  var mats = GROUND_MAT[g], mat = MAT[mats[mats.length > 1 ? Math.floor(hash2(i, j, 3) * mats.length * 0.999) : 0]];
  if (g === 1 && hash2(i, j, 4) > 0.86) mat = MAT.grassC;
  // top-face corners (with inset)
  var i0 = ins, i1 = 1 - ins;
  var ax = sx + (i0 - i0) * A, ay = sy + (i0 + i0) * B + oz, bx = sx + (i1 - i0) * A, by = sy + (i1 + i0) * B + oz, ccx = sx, ccy = sy + (i1 + i1) * B + oz, dx = sx + (i0 - i1) * A, dy = sy + (i0 + i1) * B + oz;
  if (!(al < 0.03 && dk > 0.97)) {
    var k = j * N + i, gR = i + 1 < N ? G.ground[k + 1] : 0, gL = j + 1 < N ? G.ground[k + N] : 0, bot = G.under[k] + drift * 1.4;
    var ER = g === 4 ? MAT.earthG : MAT.earth, ED = g === 4 ? MAT.earthG : MAT.earthD;
    if (al >= 0.2) {
      // island edges and pool walls are few: drawn now, in depth order. Gaps between unmade tiles get a thin batched lip.
      var edgeR = !gR, edgeL = !gL, lipR = !edgeR && ins > 0.01, lipL = !edgeL && ins > 0.01, poolR = !edgeR && !lipR && gR === 7 && g !== 7, poolL = !edgeL && !lipL && gL === 7 && g !== 7;
      if (al < 1) ctx.globalAlpha = al;
      if (edgeR || poolR) sideFace(true, bx, by, ccx, ccy, zt, g === 6 ? bot : poolR ? 0.72 : bot, g === 6 ? 0 : (g === 7 ? 0 : 0.22), mat, g === 6 ? MAT.bridge : ER, g === 6 ? MAT.bridge : ED, L);
      if (edgeL || poolL) sideFace(false, dx, dy, ccx, ccy, zt, g === 6 ? bot : poolL ? 0.72 : bot, g === 6 ? 0 : (g === 7 ? 0 : 0.22), mat, g === 6 ? MAT.bridge : ER, g === 6 ? MAT.bridge : ED, L);
      if (al < 1) ctx.globalAlpha = 1;
      var lh = 0.22 * S;
      if (lipR) bucket(SK, col(mat[1], L), al).push(bx, by, ccx, ccy, ccx, ccy + lh, bx, by + lh);
      if (lipL) bucket(SK, col(mat[2], L), al).push(dx, dy, ccx, ccy, ccx, ccy + lh, dx, dy + lh);
    }
    if (!onlySides) {
      bucket(BK, col(mat[0], L), al).push(ax, ay, bx, by, ccx, ccy, dx, dy);
      if (dk < 0.5 && S > 24) {
        if (g === 7) { var w = (G.now * 0.4 + hash2(i, j, 9)) % 1; dot(col('#E9FBF8', L), ax - A * 0.15 + w * A * 0.3, ay + B * 0.85, A * 0.3, al * 0.45); }
        else if (g === 5 || g === 6) { var q = bucket(WK, col(mat[2], L), al * 0.35); q.push(sx, sy + 0.4 * B + oz, sx + 0.6 * A, sy + B + oz, sx, sy + 1.6 * B + oz, sx - 0.6 * A, sy + B + oz); }
        else if (hash2(i, j, 5) > 0.84) { dot(col(g === 4 ? '#FFFFFF' : '#FFF6EC', L), sx - 0.25 * A, sy + 0.95 * B + oz, 2.2, al); dot(col(g === 2 ? '#F0A19D' : g === 4 ? '#99D8DD' : '#F5A3A0', L), sx + 0.4 * A, sy + B + oz, 2.2, al); }
      }
    }
  }
  if (dk > 0.05 && !onlySides) { bucket(WK, '#B2A9F2', night * (dk < 0.45 ? dk / 0.45 * 0.62 : 0.62 - (dk - 0.45) * 0.86)).push(ax, ay, bx, by, ccx, ccy, dx, dy); if (dk > 0.6 && hash2(i, j, 1) < 0.3) { var hh = hash2(j, i, 2); dot('#B8AFF6', sx + (hh - 0.5) * A * 1.4, sy + B + oz - ((G.now * 0.15 + hh) % 1) * S * 1.6, 1.4, (dk - 0.6) * 1.4 * night); } }
}
function sideFace(right, x0, y0, x1, y1, zTop, zBot, lip, mat, ER, ED, L) {
  var idx = right ? 1 : 2, z = zTop;
  function quad(za, zb, f) { var ya = -(za - zTop) * S, yb = -(zb - zTop) * S; ctx.beginPath(); ctx.moveTo(x0, y0 + ya); ctx.lineTo(x1, y1 + ya); ctx.lineTo(x1, y1 + yb); ctx.lineTo(x0, y0 + yb); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); }
  if (lip > 0) { var zl = Math.max(zBot, zTop - lip); quad(zTop, zl, col(mat[idx], L)); z = zl; }
  var lvl = 0; while (z > zBot + 0.001 && lvl < 10) { var zn = Math.max(zBot, z - 0.85); quad(z, zn, col((lvl % 2 ? ED : ER)[idx], L * 0.6)); lvl++; z = zn; }
}
// static props are drawn once into a sprite and reused
var SPR = new Map(), SPR_S = 0, SPR_D = 0, LIVE = { campfire: 1, brazier: 1, cookpot: 1, altar: 1, ripple: 1, forge: 1, hearth: 1, sunlamp: 1, ward: 1, nest: 1, hive: 1, shrine: 1, echo: 1, broodnest: 1 };
var SHR = { tuft: 0.5, weaver: 0.38, hum: 0.1, snapper: 0.38, cairn: 0.72, kite: 0.15, dart: 0.06, flask: 0.1, rock: 0.16 };
function sprite(o, L) {
  if (S !== SPR_S || DPR !== SPR_D || SPR.size > 900) { SPR.clear(); SPR_S = S; SPR_D = DPR; }
  var lq = Math.round(L * 5), pq = Math.round(PT * 20), sc = o.s || 1;
  var key = o.t + (o.s ? Math.round(o.s * 20) : 0) + (o.petals ? 'p' : '') + (o.ripe ? 'r' : '') + (o.t === 'pillar' ? Math.round((o.h || 2) * 10) + (o.broken ? 'b' : '') : '') + (o.t === 'bush' || o.t === 'grass' || o.t === 'bramble' || o.t === 'reeds' ? o.id % 3 : '') + (o.vis || '') + '|' + pq + '|' + lq;
  var sp = SPR.get(key); if (sp) return sp;
  var d = OBJ_DEF[o.t], w = Math.ceil((d.w * sc * 1.8 + 0.6) * S), h = Math.ceil((d.h * sc * 1.1 + 1.0) * S), c = document.createElement('canvas');
  c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR);
  var ax = w / 2, ay = h - 0.6 * S, base = P(o.x, o.y, 1), saved = ctx; ctx = c.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, (ax - base[0]) * DPR, (ay - base[1]) * DPR);
  try { PROP[o.t](o, lq / 5); } finally { ctx = saved; }
  sp = { c: c, ax: ax, ay: ay, w: w, h: h }; SPR.set(key, sp); return sp;
}
function drawThing(o, night, lf) {
  var t = o.type || o.t, dk = night > 0.02 ? decayAt(o.x, o.y, night) : 0, L = lf > 0 ? lightAt(o.x, o.y) * lf : 0, al = 1 - dk * 0.85;
  if (o === G.p) { drawPlayer(L); return; }
  var spirit = NIGHTLY[t] || t === 'hound' || PROJ[t];
  if (al < 0.04 && t !== 'boss' && !spirit) return;
  ctx.globalAlpha = al;
  if (!o.type && PROP[o.t]) { var c = P(o.x, o.y, 1), d = OBJ_DEF[o.t];
    if (LIVE[o.t]) PROP[o.t](o, L); else { var sp = sprite(o, L); ctx.drawImage(sp.c, c[0] - sp.ax, c[1] - sp.ay, sp.w, sp.h); }
    G.picks.push({ o: o, x0: c[0] - d.w * S * 0.6, y0: c[1] - d.h * S, x1: c[0] + d.w * S * 0.6, y1: c[1] + 0.3 * S }); }
  else if (t === 'hollow') { ctx.globalAlpha = 1; drawHollow(o); var c2 = P(o.x, o.y, 1); G.picks.push({ o: o, x0: c2[0] - o.h * S * 0.3, y0: c2[1] - o.h * S, x1: c2[0] + o.h * S * 0.3, y1: c2[1] + 6 }); }
  else if (t === 'boss') { ctx.globalAlpha = 1; drawBoss(o); var c3 = P(o.x, o.y, 1); G.picks.push({ o: o, x0: c3[0] - 2.5 * S, y0: c3[1] - 5.4 * S, x1: c3[0] + 2.5 * S, y1: c3[1] + 10 }); }
  else if (CART[t]) { ctx.globalAlpha = spirit ? 1 : al; var sc = o.sc || 1; if (sc !== 1) { var cb = P(o.x, o.y, 1); ctx.save(); ctx.translate(cb[0], cb[1]); ctx.scale(sc, sc); ctx.translate(-cb[0], -cb[1]); CART[t](o, L); ctx.restore(); } else CART[t](o, L);
    if (CRE[t]) { var c9 = P(o.x, o.y, 1 + (o.z || 0)), sz = CSIZE[t]; G.picks.push({ o: o, x0: c9[0] - sz[0] * S * 0.6 * sc, y0: c9[1] - sz[1] * S * sc, x1: c9[0] + sz[0] * S * 0.6 * sc, y1: c9[1] + 0.25 * S }); } }
  else if (t === 'hare') { ctx.globalAlpha = al * (o.fade == null ? 1 : Math.max(0, o.fade)); drawHare(o, L); var c4 = P(o.x, o.y, 1); G.picks.push({ o: o, x0: c4[0] - 14, y0: c4[1] - 30, x1: c4[0] + 14, y1: c4[1] + 6 }); }
  else if (t === 'tortoise') { drawTortoise(o, L); var c5 = P(o.x, o.y, 1); G.picks.push({ o: o, x0: c5[0] - S * 0.8, y0: c5[1] - S * 1.2, x1: c5[0] + S * 0.8, y1: c5[1] + 8 }); }
  else if (t === 'drop') { ctx.globalAlpha = Math.max(al, 0.6); var c6 = P(o.x, o.y, 1 + o.z * 0.6 + 0.12 + Math.sin(G.now * 3 + o.id) * 0.05); blobShadow(o.x, o.y, 0.18, 0.2); icon(o.item, c6[0], c6[1] - 4, 9 * S / 34); if (o.n > 1) { ctx.font = '700 10px ' + FONT; ctx.fillStyle = '#FFF6EC'; ctx.textAlign = 'left'; ctx.fillText(o.n, c6[0] + 7, c6[1] + 2); } G.picks.push({ o: o, x0: c6[0] - 12, y0: c6[1] - 18, x1: c6[0] + 12, y1: c6[1] + 8 }); }
  else if (t === 'orb') { ctx.globalAlpha = 1; var c7 = P(o.x, o.y, 1.6); var g = ctx.createRadialGradient(c7[0], c7[1], 0, c7[0], c7[1], 12); g.addColorStop(0, 'rgba(200,190,255,0.9)'); g.addColorStop(1, 'rgba(120,100,255,0)'); ctx.fillStyle = g; ctx.fillRect(c7[0] - 12, c7[1] - 12, 24, 24); fpoly([[c7[0], c7[1] - 6], [c7[0] + 4, c7[1]], [c7[0], c7[1] + 6], [c7[0] - 4, c7[1]]], '#0B0A22'); }
  ctx.globalAlpha = 1;
  if (UI.hoverObj === o && t !== 'drop') { var c8 = P(o.x, o.y, 1), pulse = 0.5 + 0.5 * Math.sin(G.now * 6); ctx.strokeStyle = 'rgba(255,246,236,' + (0.5 + pulse * 0.4) + ')'; ctx.lineWidth = 1.5; var rr = (o.r || 0.3) + 0.25; ctx.beginPath(); ctx.ellipse(c8[0], c8[1], rr * S * 1.2, rr * S * 0.68, 0, 0, TAU); ctx.stroke(); }
}
function drawPlayer(L, ghost) {
  var p = G.p, c = P(p.x, p.y, 1), u = S * 1.55, fsx = p.fx - p.fy, fsy = p.fx + p.fy, view, flip = false;
  if (Math.abs(fsx) > Math.abs(fsy) * 0.9) { view = 'side'; flip = fsx < 0; } else view = fsy > 0 ? 'front' : 'back';
  var bob = p.moving ? Math.abs(Math.sin(p.walk)) * 2.2 : 0, sw = p.act ? Math.sin(Math.min(1, p.act.t / p.act.dur) * Math.PI) : 0, hand = G.eq.hand && G.eq.hand.id;
  drawHero(c[0], c[1], u, { alpha: ghost || 1, view: view, flip: flip, bob: bob, L: L, armor: G.eq.body && G.eq.body.id, head: G.eq.head && G.eq.head.id, flash: p.hurt > 0 ? p.hurt * 1.6 : 0, held: function (hx0, hy0) { drawHeld(hand, hx0, hy0, u, sw, L); } });
  if (p.act && p.act.k === 'fish' && !ghost) { var tg = P(p.act.target.x, p.act.target.y, 0.75), f0 = Math.min(1, p.act.t / 0.5); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(c[0] + u * 0.3, c[1] - u * 0.95); ctx.quadraticCurveTo((c[0] + tg[0]) / 2, Math.min(c[1], tg[1]) - u * 0.6, lerp(c[0] + u * 0.3, tg[0], f0), lerp(c[1] - u * 0.95, tg[1], f0)); ctx.stroke(); disc(lerp(c[0] + u * 0.3, tg[0], f0), lerp(c[1] - u * 0.95, tg[1], f0) + Math.sin(G.now * 6) * 1.5, 2.4, '#EC8C7D'); }
  if (hand && ITEMS[hand].light) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; var g = ctx.createRadialGradient(c[0], c[1] - u * 0.7, 2, c[0], c[1] - u * 0.7, u * 0.9); g.addColorStop(0, 'rgba(255,200,120,0.45)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(c[0] - u, c[1] - u * 1.7, u * 2, u * 2); ctx.restore(); }
}
function placeValid(x, y) { if (!walkable(x, y) || groundAt(x, y) === 6) return false; if (dist(x, y, G.p.x, G.p.y) > 6) return false; var ok = true; objsNear(x, y, 1.1, function (o) { if (dist(x, y, o.x, o.y) < 0.9 + (o.r || 0)) ok = false; }); return ok; }
function drawPlacement() {
  var w = unproj(UI.mx, UI.my), x = w[0], y = w[1], ok = placeValid(x, y), id = ITEMS[G.place.id].place, c = P(x, y, 1);
  ctx.globalAlpha = 0.35; ctx.fillStyle = ok ? '#B5F0C0' : '#FF9A9A'; ctx.beginPath(); ctx.ellipse(c[0], c[1], S * 0.9, S * 0.5, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = 0.6; PROP[id]({ x: x, y: y, fuel: 30, id: 0 }, 0); ctx.globalAlpha = 1;
}
function drawErase(er) {
  var A = 0.866 * S, B = 0.5 * S, pulse = 0.5 + 0.5 * Math.sin(G.now * 14);
  er.tiles.forEach(function (t) { var sx = VW * 0.5 + (t[0] - t[1] - cam.u) * A, sy = VH * 0.5 + (t[0] + t[1] - cam.v) * B, pts = [[sx, sy], [sx + A, sy + B], [sx, sy + 2 * B], [sx - A, sy + B]];
    if (!er.live) { ctx.globalAlpha = 0.25 + pulse * 0.35; ctx.fillStyle = 'rgba(178,169,242,0.35)'; path(pts); ctx.fill(); ctx.strokeStyle = '#E0DBFF'; ctx.lineWidth = 1.4; ctx.stroke(); }
    else { ctx.globalAlpha = 0.92; ctx.fillStyle = '#07061A'; path(pts); ctx.fill(); ctx.globalAlpha = 0.8; ctx.fillStyle = '#E8E4FF'; for (var i = 0; i < 3; i++) ctx.fillRect(sx + (hash2(t[0], t[1], i) - 0.5) * A, sy + B + (hash2(t[1], t[0], i) - 0.5) * B, 1.3, 1.3); ctx.strokeStyle = '#8F86D6'; ctx.lineWidth = 1; ctx.stroke(); } });
  ctx.globalAlpha = 1;
}
function drawLungeTele(e) {
  var px = -e.ldy, py = e.ldx, w = 0.8, L = 10, a = P(e.x + px * w, e.y + py * w, 1), b = P(e.x - px * w, e.y - py * w, 1), c = P(e.x - px * w + e.ldx * L, e.y - py * w + e.ldy * L, 1), d = P(e.x + px * w + e.ldx * L, e.y + py * w + e.ldy * L, 1);
  ctx.globalAlpha = 0.25 + 0.25 * Math.sin(G.now * 16); fpoly([a, b, c, d], '#B2A9F2'); ctx.globalAlpha = 1;
}
function postFx(night) {
  var p = G.p;
  var vg = ctx.createRadialGradient(VW / 2, VH * 0.52, VH * 0.35, VW / 2, VH * 0.52, Math.max(VW, VH) * 0.75); vg.addColorStop(0, 'rgba(20,10,40,0)'); vg.addColorStop(1, 'rgba(20,10,40,' + (0.12 + 0.38 * night) + ')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH);
  if (p.dark > 0.3) { var a = Math.min(0.55, p.dark * 0.15) * (0.75 + 0.25 * Math.sin(G.now * 5)); var g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.12, VW / 2, VH / 2, VH * 0.7); g.addColorStop(0, 'rgba(5,4,20,0)'); g.addColorStop(1, 'rgba(5,4,20,' + a * 1.6 + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }
  if (p.hurt > 0) { ctx.fillStyle = 'rgba(255,60,80,' + p.hurt * 0.35 + ')'; ctx.fillRect(0, 0, VW, VH); }
  if (p.san < 50) { var k = 1 - p.san / 50; ctx.fillStyle = 'rgba(120,90,200,' + k * 0.16 + ')'; ctx.fillRect(0, 0, VW, VH); if (Math.random() < k * 0.04) { ctx.globalAlpha = k * 0.5; starHole(Math.random() < 0.5 ? 40 + Math.random() * 80 : VW - 40 - Math.random() * 80, VH * (0.4 + Math.random() * 0.4), 60 + Math.random() * 40, HOLLOW_SHAPE, 3, [[0.065, -0.71], [-0.065, -0.71]]); ctx.globalAlpha = 1; } }
  if (G.sleep) { var s = G.sleep.t, a2 = s < 1.6 ? sst(0, 1.2, s) : 1 - sst(1.8, 2.6, s); ctx.fillStyle = 'rgba(8,6,26,' + a2 + ')'; ctx.fillRect(0, 0, VW, VH); if (a2 > 0.6) { ctx.fillStyle = 'rgba(240,236,255,' + (a2 - 0.6) * 2.5 + ')'; ctx.font = '400 22px ' + FONT; ctx.textAlign = 'center'; ctx.fillText('Z z z', VW / 2, VH / 2); } }
  if (GRAIN) { ctx.globalAlpha = 0.045; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; }
}

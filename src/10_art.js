// ============================================================
// ART: isometric projection, toned primitives, props, creatures, item icons
// ============================================================
function P(x, y, z) { return [VW * 0.5 + (x - y - cam.u) * 0.866 * S, VH * 0.5 + (x + y - cam.v) * 0.5 * S - (z - 1) * S]; }
function unproj(sx, sy) { var X = (sx - VW * 0.5) / (0.866 * S) + cam.u, Y = (sy - VH * 0.5) / (0.5 * S) + cam.v; return [(X + Y) / 2, (Y - X) / 2]; }
function path(p) { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); }
function fpoly(p, f) { path(p); ctx.fillStyle = f; ctx.fill(); }

// [top, right (lit), left (shade)] — light comes from the front-right
var MAT = {
  grass: ['#CFEBD1', '#A9D7B8', '#86BA9F'], grassB: ['#C4E5CA', '#9DD0B0', '#7AB096'], grassC: ['#DCEFCF', '#B5DBB4', '#90BE99'],
  grove: ['#E6EED3', '#C9DAB5', '#A9BF98'], groveB: ['#F3E0D9', '#E4C5BF', '#C9A6A7'],
  spire: ['#B9DDC8', '#8FC3AA', '#6DA38E'], spireB: ['#AED6C2', '#86BAA3', '#669B87'],
  geo: ['#E8DFF2', '#CDBFE3', '#A796C7'], geoB: ['#DED5EE', '#C3B6DE', '#9D8CBF'],
  plaza: ['#FFF5EA', '#F7DBC8', '#E1B09F'], plazaB: ['#FAEADD', '#F1CFBB', '#D8A395'],
  bridge: ['#F6E6D8', '#E8C9B4', '#CFA290'], water: ['#9DDDD8', '#74C5C7', '#58A9B8'],
  earth: ['#F1C4AF', '#E5A693', '#C8897D'], earthD: ['#E3AE9C', '#D49483', '#B87772'], earthG: ['#D9C8E6', '#C2ACD8', '#A08BBE'],
  pine: ['#88C9B2', '#66AD99', '#4E9084'], pineD: ['#6FB7A3', '#539B8C', '#3F7D76'], blossom: ['#F9C0B6', '#F0A19D', '#D8818A'],
  trunk: ['#EDBBA0', '#D99D86', '#B97B6F'], crystal: ['#D6F3F2', '#99D8DD', '#72B5CC'], lilac: ['#E5D7F5', '#C6B2E6', '#9E88C9'],
  gold: ['#FFEAB3', '#F9CD80', '#E3AB64'], cream: ['#FFF4E3', '#F6DEC8', '#E2C1A9'], coral: ['#F7A894', '#EC8C7D', '#CF7070'],
  teal: ['#7DD0CA', '#5CB4B0', '#3E918F'], stone: ['#F3E2D6', '#E2C6B6', '#C9A497'], dark: ['#7A6A86', '#5E4F6C', '#463A55'],
  iron: ['#A89BB0', '#8C7F96', '#6E627A']
};

function box(x, y, z, sx, sy, sz, m, L) {
  var a = P(x + sx, y, z + sz), b = P(x + sx, y + sy, z + sz), c = P(x + sx, y + sy, z), d = P(x + sx, y, z), e = P(x, y + sy, z + sz), f = P(x, y + sy, z), g = P(x, y, z + sz);
  fpoly([a, b, c, d], col(m[1], L)); fpoly([e, b, c, f], col(m[2], L)); fpoly([g, a, b, e], col(m[0], L));
}
function cone(cx, cy, z0, z1, r, m, L) {
  var c = P(cx, cy, z0), ap = P(cx, cy, z1), rx = r * 1.225 * S, ry = r * 0.707 * S;
  ctx.beginPath(); ctx.moveTo(ap[0], ap[1]); ctx.lineTo(c[0] - rx, c[1]); ctx.ellipse(c[0], c[1], rx, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fillStyle = col(m[2], L); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ap[0], ap[1]); ctx.lineTo(c[0] + rx * 0.12, c[1] + ry); ctx.ellipse(c[0], c[1], rx, ry, 0, Math.PI * 0.45, 0, true); ctx.closePath(); ctx.fillStyle = col(m[1], L); ctx.fill();
}
function orb(cx, cy, z, r, m, L) {
  var c = P(cx, cy, z), rr = r * S;
  ctx.beginPath(); ctx.arc(c[0], c[1], rr, 0, TAU); ctx.fillStyle = col(m[2], L); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.arc(c[0] + rr * 0.28, c[1] - rr * 0.22, rr * 0.92, 0, TAU); ctx.fillStyle = col(m[1], L); ctx.fill();
  ctx.beginPath(); ctx.arc(c[0] + rr * 0.42, c[1] - rr * 0.42, rr * 0.55, 0, TAU); ctx.fillStyle = col(m[0], L); ctx.fill();
  ctx.restore();
}
function octa(cx, cy, z, h, w, m, L) {
  var c = P(cx, cy, z + h / 2), tp = P(cx, cy, z + h), bt = P(cx, cy, z), ww = w * S, mid = [c[0], c[1] + ww * 0.32];
  fpoly([tp, [c[0] - ww, c[1]], mid], col(m[0], L)); fpoly([tp, [c[0] + ww, c[1]], mid], col(m[1], L));
  fpoly([bt, [c[0] - ww, c[1]], mid], col(m[2], L)); fpoly([bt, [c[0] + ww, c[1]], mid], col(m[2], L));
}
function shadowAt(x, y, len, w, a) { // cast toward the back-left (away from the camera)
  var dx = -0.94, dy = -0.36, px = -dy, py = dx;
  var A = P(x + px * w, y + py * w, 1), B = P(x - px * w, y - py * w, 1), C = P(x + dx * len - px * w * 0.4, y + dy * len - py * w * 0.4, 1), D = P(x + dx * len + px * w * 0.4, y + dy * len + py * w * 0.4, 1);
  ctx.globalAlpha = a; fpoly([A, D, C, B], rgb(mix(hx('#B5737E'), hx('#140F2E'), sst(0.5, 1, PT)))); ctx.globalAlpha = 1;
}
function blobShadow(x, y, r, a) { var c = P(x, y, 1); ctx.globalAlpha = a; ctx.fillStyle = rgb(mix(hx('#B5737E'), hx('#140F2E'), sst(0.5, 1, PT))); ctx.beginPath(); ctx.ellipse(c[0], c[1], r * S * 1.0, r * S * 0.55, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }

// ---------------- props (o: world object, L: firelight at it) ----------------
var PROP = {};
PROP.pine = function (o, L) { var x = o.x, y = o.y, s = o.s || 1;
  box(x - 0.06, y - 0.06, 1, 0.12, 0.12, 0.35 * s, MAT.trunk, L);
  cone(x, y, 1 + 0.3 * s, 1 + 1.25 * s, 0.42 * s, MAT.pineD, L); cone(x, y, 1 + 0.75 * s, 1 + 1.7 * s, 0.33 * s, MAT.pine, L); cone(x, y, 1 + 1.2 * s, 1 + 2.1 * s, 0.22 * s, MAT.pine, L); };
PROP.bloom = function (o, L) { var x = o.x, y = o.y, s = o.s || 1;
  box(x - 0.05, y - 0.05, 1, 0.1, 0.1, 0.75 * s, MAT.trunk, L);
  orb(x, y, 1 + 1.05 * s, 0.42 * s, o.petals ? MAT.blossom : MAT.pine, L); orb(x + 0.25 * s, y - 0.1, 1 + 0.82 * s, 0.22 * s, o.petals ? MAT.blossom : MAT.pineD, L); };
PROP.stump = function (o, L) { box(o.x - 0.12, o.y - 0.12, 1, 0.24, 0.24, 0.16, MAT.trunk, L); };
PROP.bush = function (o, L) { var c = P(o.x, o.y, 1), r = 0.36 * S;
  ctx.beginPath(); ctx.ellipse(c[0], c[1], r, r * 0.85, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = col(MAT.pineD[2], L); ctx.fill();
  ctx.beginPath(); ctx.ellipse(c[0] + r * 0.15, c[1] - r * 0.08, r * 0.78, r * 0.68, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = col(MAT.pine[1], L); ctx.fill();
  if (o.ripe) for (var i = 0; i < 6; i++) { var bx = c[0] + (hash2(i, o.id, 3) - 0.5) * r * 1.4, by = c[1] - hash2(i, o.id, 5) * r * 0.6 - 2, k = S / 34; ctx.beginPath(); ctx.moveTo(bx, by - 3.2 * k); ctx.lineTo(bx + 2.8 * k, by + 1.6 * k); ctx.lineTo(bx - 2.8 * k, by + 1.6 * k); ctx.closePath(); ctx.fillStyle = col(i % 2 ? '#EF8A7A' : '#F8B19F', L); ctx.fill(); } };
PROP.grass = function (o, L) { var c = P(o.x, o.y, 1), k = S / 34, h = o.ripe ? 13 : 4;
  for (var i = 0; i < 5; i++) { var bx = c[0] + (i - 2) * 2.6 * k, hh = (h + (i % 2) * 3) * k * (o.ripe ? 1 : 1); ctx.beginPath(); ctx.moveTo(bx - 1.6 * k, c[1]); ctx.lineTo(bx + (i - 2) * 1.2 * k, c[1] - hh); ctx.lineTo(bx + 1.6 * k, c[1]); ctx.closePath(); ctx.fillStyle = col(i % 2 ? MAT.pine[1] : MAT.grassB[2], L); ctx.fill(); } };
PROP.sapling = function (o, L) { var c = P(o.x, o.y, 1), k = S / 34;
  ctx.strokeStyle = col('#B07A64', L); ctx.lineWidth = 1.6 * k; ctx.beginPath();
  var h = o.ripe ? 20 : 6; ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] - 1 * k, c[1] - h * k); if (o.ripe) { ctx.moveTo(c[0], c[1] - 6 * k); ctx.lineTo(c[0] + 6 * k, c[1] - 14 * k); ctx.moveTo(c[0], c[1] - 9 * k); ctx.lineTo(c[0] - 6 * k, c[1] - 16 * k); } ctx.stroke();
  if (o.ripe) { [[-1, -20], [6, -14], [-6, -16]].forEach(function (q) { ctx.beginPath(); ctx.arc(c[0] + q[0] * k, c[1] + q[1] * k, 2.4 * k, 0, TAU); ctx.fillStyle = col(MAT.pine[0], L); ctx.fill(); }); } };
PROP.flint = function (o, L) { var c = P(o.x, o.y, 1), k = S / 34; fpoly([[c[0] - 5 * k, c[1] + 1], [c[0], c[1] - 7 * k], [c[0] + 1 * k, c[1] + 2 * k]], col('#7E7290', L)); fpoly([[c[0], c[1] - 7 * k], [c[0] + 5 * k, c[1]], [c[0] + 1 * k, c[1] + 2 * k]], col('#5C506E', L)); };
PROP.rocks = function (o, L) { box(o.x - 0.12, o.y - 0.05, 1, 0.16, 0.16, 0.12, MAT.stone, L); box(o.x + 0.05, o.y + 0.02, 1, 0.12, 0.12, 0.09, MAT.stone, L); };
PROP.boulder = function (o, L) { var x = o.x, y = o.y; box(x - 0.3, y - 0.3, 1, 0.6, 0.6, 0.42, MAT.stone, L); box(x - 0.1, y - 0.05, 1.42, 0.3, 0.3, 0.2, MAT.stone, L); };
PROP.geode = function (o, L) { var x = o.x, y = o.y; octa(x - 0.15, y + 0.1, 1, 0.9, 0.2, MAT.crystal, L); octa(x + 0.2, y - 0.05, 1, 0.62, 0.15, MAT.lilac, L); octa(x + 0.05, y + 0.3, 1, 0.45, 0.12, MAT.crystal, L); };
PROP.pillar = function (o, L) { var x = o.x, y = o.y, h = o.h || 2.2; box(x - 0.28, y - 0.28, 1, 0.56, 0.56, 0.18, MAT.plaza, L); box(x - 0.2, y - 0.2, 1.18, 0.4, 0.4, h, MAT.cream, L); if (!o.broken) box(x - 0.3, y - 0.3, 1.18 + h, 0.6, 0.6, 0.16, MAT.coral, L); };
PROP.gnomon = function (o, L) { var x = o.x, y = o.y;
  for (var i = 0; i < 12; i++) { var an = i / 12 * TAU, rx = x + Math.cos(an) * 2.6, ry = y + Math.sin(an) * 2.6; box(rx - 0.12, ry - 0.12, 1, 0.24, 0.24, i % 3 === 0 ? 0.3 : 0.14, i % 3 === 0 ? MAT.gold : MAT.stone, L); }
  box(x - 0.9, y - 0.9, 1, 1.8, 1.8, 0.4, MAT.plaza, L); box(x - 0.42, y - 0.42, 1.4, 0.84, 0.84, 5.2, MAT.cream, L); box(x - 0.55, y - 0.55, 6.6, 1.1, 1.1, 0.22, MAT.gold, L);
  var tp = P(x, y, 8.0), b1 = P(x - 0.55, y + 0.55, 6.82), b2 = P(x + 0.55, y + 0.55, 6.82), b3 = P(x + 0.55, y - 0.55, 6.82);
  fpoly([tp, b1, b2], col(MAT.gold[2], L)); fpoly([tp, b2, b3], col(MAT.gold[1], L)); };
PROP.altar = function (o, L) { var x = o.x, y = o.y; box(x - 0.45, y - 0.45, 1, 0.9, 0.9, 0.3, MAT.plaza, L); box(x - 0.3, y - 0.3, 1.3, 0.6, 0.6, 0.3, MAT.dark, L);
  var c = P(x, y, 1.75), t = G ? G.now : 0; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2); ctx.fillStyle = '#B2A9F2'; ctx.beginPath(); ctx.moveTo(c[0], c[1] - 7); ctx.lineTo(c[0] + 5, c[1]); ctx.lineTo(c[0], c[1] + 7); ctx.lineTo(c[0] - 5, c[1]); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; };
PROP.burrow = function (o, L) { var c = P(o.x, o.y, 1); ctx.fillStyle = col(MAT.earth[2], L); ctx.beginPath(); ctx.ellipse(c[0], c[1], 0.34 * S, 0.17 * S, 0, 0, TAU); ctx.fill(); ctx.fillStyle = col('#4A3A55', L); ctx.beginPath(); ctx.ellipse(c[0], c[1] + 1, 0.2 * S, 0.1 * S, 0, 0, TAU); ctx.fill(); };
function flame(cx, cy, k, f) {
  var t = G ? G.now : 0, w = 1 + 0.08 * Math.sin(t * 13 + cx), fl = [['#F27C66', 16, 30], ['#F9B26C', 11, 23], ['#FFE7A6', 6, 13]];
  fl.forEach(function (q, i) { var hh = q[2] * k * f * (i ? 1 : w), ww = q[1] * k * Math.max(0.5, f); ctx.beginPath(); ctx.moveTo(cx + Math.sin(t * 7 + i) * k, cy - hh); ctx.lineTo(cx + ww * 0.62, cy - hh * 0.3); ctx.lineTo(cx, cy + 2); ctx.lineTo(cx - ww * 0.62, cy - hh * 0.3); ctx.closePath(); ctx.fillStyle = q[0]; ctx.fill(); });
}
PROP.campfire = function (o, L) { var x = o.x, y = o.y, f = clamp(o.fuel / 60, 0, 1);
  for (var i = 0; i < 7; i++) { var an = i / 7 * TAU; box(x + Math.cos(an) * 0.42 - 0.08, y + Math.sin(an) * 0.42 - 0.08, 1, 0.16, 0.16, 0.12, MAT.stone, Math.max(L, f * 0.8)); }
  box(x - 0.3, y - 0.06, 1, 0.6, 0.12, 0.1, MAT.trunk, Math.max(L, f)); box(x - 0.06, y - 0.3, 1.06, 0.12, 0.6, 0.1, MAT.trunk, Math.max(L, f));
  if (o.fuel > 0) flame(P(x, y, 1.1)[0], P(x, y, 1.1)[1], S / 31, 0.45 + 0.75 * f);
  else { var c = P(x, y, 1.12); ctx.fillStyle = 'rgba(255,140,90,' + (0.3 + 0.2 * Math.sin((G ? G.now : 0) * 3)) + ')'; ctx.fillRect(c[0] - 4, c[1] - 2, 8, 3); } };
PROP.brazier = function (o, L) { var x = o.x, y = o.y, f = clamp(o.fuel / 60, 0, 1);
  box(x - 0.08, y - 0.08, 1, 0.16, 0.16, 0.7, MAT.iron, L); box(x - 0.34, y - 0.34, 1.7, 0.68, 0.68, 0.2, MAT.iron, Math.max(L, f));
  if (o.fuel > 0) { var c = P(x, y, 1.9); flame(c[0], c[1], S / 31, 0.5 + 0.7 * f); } };
PROP.cookpot = function (o, L) { var x = o.x, y = o.y, c = P(x, y, 1.0);
  [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].forEach(function (q) { box(x + q[0] - 0.05, y + q[1] - 0.05, 1, 0.1, 0.1, 0.35, MAT.iron, L); });
  var p = P(x, y, 1.55), r = 0.42 * S; ctx.fillStyle = col(MAT.dark[2], L); ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.75, 0, 0, Math.PI); ctx.lineTo(p[0] - r, p[1]); ctx.fill();
  ctx.fillStyle = col(MAT.dark[1], L); ctx.beginPath(); ctx.ellipse(p[0] + r * 0.1, p[1] + r * 0.05, r * 0.85, r * 0.6, 0, 0.15, Math.PI * 0.85); ctx.fill();
  ctx.fillStyle = col(MAT.dark[0], L); ctx.beginPath(); ctx.ellipse(p[0], p[1], r, r * 0.42, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = o.cooking ? '#F9CD80' : col('#3E3350', L); ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 0.78, r * 0.3, 0, 0, TAU); ctx.fill();
  if (o.cooking) { var t = G.now; for (var i = 0; i < 3; i++) { var yy = p[1] - 8 - ((t * 18 + i * 9) % 26); ctx.globalAlpha = 0.5 * (1 - ((t * 18 + i * 9) % 26) / 26); ctx.fillStyle = '#FFF6EC'; ctx.beginPath(); ctx.arc(p[0] + Math.sin(t * 2 + i) * 4, yy, 3.5, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; } };
PROP.tent = function (o, L) { var x = o.x - 0.55, y = o.y - 0.25, z = 1, len = 1.1, w = 0.5, h = 0.75;
  var rt1 = P(x, y + w / 2, z + h), rt2 = P(x + len, y + w / 2, z + h), f1 = P(x, y + w, z), f2 = P(x + len, y + w, z);
  fpoly([rt1, rt2, f2, f1], col(MAT.coral[2], L));
  for (var i = 0; i < 3; i++) { var s0 = x + len * (i * 2 + 1) / 7, s1 = x + len * (i * 2 + 2) / 7; fpoly([P(s0, y + w / 2, z + h), P(s1, y + w / 2, z + h), P(s1, y + w, z), P(s0, y + w, z)], col(MAT.cream[2], L)); }
  fpoly([P(x + len, y, z), P(x + len, y + w / 2, z + h), P(x + len, y + w, z)], col(MAT.cream[1], L));
  fpoly([P(x + len, y + w * 0.25, z), P(x + len, y + w / 2, z + h * 0.62), P(x + len, y + w * 0.75, z)], col('#7A4E5E', L)); };

// ---------------- the Cartographer ----------------
var HERO_FX = null;
function drawHero(x, y, u, o) {
  if (o.flash && !o.inner) { // the hurt tint needs its own layer, or 'source-atop' would tint the whole scene behind the hero
    var w = Math.ceil(u * 3.2), h = Math.ceil(u * 3.2), ax = w / 2, ay = h * 0.7, c = HERO_FX || (HERO_FX = document.createElement('canvas'));
    if (c.width !== Math.ceil(w * DPR) || c.height !== Math.ceil(h * DPR)) { c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR); }
    var saved = ctx, cx2 = c.getContext('2d'); cx2.setTransform(1, 0, 0, 1, 0, 0); cx2.clearRect(0, 0, c.width, c.height); cx2.setTransform(DPR, 0, 0, DPR, 0, 0);
    var al0 = saved.globalAlpha; ctx = cx2; try { var o2 = {}; for (var kk in o) o2[kk] = o[kk]; o2.inner = true; o2.alpha = 1; drawHero(ax, ay, u, o2); } finally { ctx = saved; }
    ctx.save(); ctx.globalAlpha = al0 * (o.alpha == null ? 1 : o.alpha); ctx.drawImage(c, x - ax, y - ay, w, h); ctx.restore(); return;
  }
  var view = o.view || 'front', flip = o.flip ? -1 : 1, al = o.alpha == null ? 1 : o.alpha, L = o.L || 0;
  function C(h) { return o.raw ? h : col(h, L); }
  function E(cx, cy, rx, ry, f) { ctx.fillStyle = f; ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(rx), ry, 0, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); if (flip < 0) ctx.scale(-1, 1); x = 0; y = 0;
  var bob = o.bob || 0; y -= bob;
  var ys = y - u * 0.62, yh = y - u * 0.06, hw = u * 0.25, sw = u * 0.1, hy = y - u * 0.76, hr = u * 0.15, by = hy - hr * 0.62;
  var side = view === 'side', back = view === 'back';
  if (side) E(x + u * 0.05, y - u * 0.012 + bob, u * 0.08, u * 0.035, C('#3B3150')); else { E(x - u * 0.08, y - u * 0.01 + bob, u * 0.07, u * 0.035, C('#3B3150')); E(x + u * 0.08, y - u * 0.01 + bob, u * 0.07, u * 0.035, C('#3B3150')); }
  function held() { if (o.held) o.held(x + (side ? u * 0.18 : u * 0.24), y - u * 0.38); }
  if (back) held();
  if (side) { ctx.save(); ctx.translate(x - u * 0.21, y - u * 0.47); ctx.rotate(-1.25); ctx.fillStyle = C('#FFF1DF'); ctx.beginPath(); ctx.roundRect(-u * 0.23, -u * 0.037, u * 0.46, u * 0.075, u * 0.037); ctx.fill(); ctx.fillStyle = C('#D97C6A'); ctx.fillRect(-u * 0.23, -u * 0.037, u * 0.07, u * 0.075); ctx.fillRect(u * 0.16, -u * 0.037, u * 0.07, u * 0.075); ctx.restore(); }
  if (side) {
    ctx.beginPath(); ctx.moveTo(x - u * 0.07, ys); ctx.lineTo(x + u * 0.06, ys); ctx.lineTo(x + u * 0.14, yh); ctx.quadraticCurveTo(x - u * 0.06, yh + u * 0.05, x - u * 0.28, yh - u * 0.01); ctx.closePath(); ctx.fillStyle = C('#2F7472'); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - u * 0.005, ys); ctx.lineTo(x + u * 0.06, ys); ctx.lineTo(x + u * 0.14, yh); ctx.lineTo(x + u * 0.02, yh + u * 0.02); ctx.closePath(); ctx.fillStyle = C('#4FA19C'); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - u * 0.255, yh - u * 0.065); ctx.lineTo(x + u * 0.125, yh - u * 0.06); ctx.lineTo(x + u * 0.14, yh); ctx.quadraticCurveTo(x - u * 0.06, yh + u * 0.05, x - u * 0.28, yh - u * 0.01); ctx.closePath(); ctx.fillStyle = C('#F2B95E'); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(x - sw, ys); ctx.lineTo(x + sw, ys); ctx.lineTo(x + hw, yh); ctx.quadraticCurveTo(x, yh + u * 0.05, x - hw, yh); ctx.closePath(); ctx.fillStyle = C('#2F7472'); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, ys); ctx.lineTo(x + sw, ys); ctx.lineTo(x + hw, yh); ctx.quadraticCurveTo(x + hw * 0.5, yh + u * 0.03, x, yh + u * 0.025); ctx.closePath(); ctx.fillStyle = C(back ? '#3B8783' : '#4FA19C'); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - hw * 0.93, yh - u * 0.06); ctx.lineTo(x + hw * 0.93, yh - u * 0.06); ctx.lineTo(x + hw, yh); ctx.quadraticCurveTo(x, yh + u * 0.05, x - hw, yh); ctx.closePath(); ctx.fillStyle = C('#F2B95E'); ctx.fill();
    if (back) { ctx.save(); ctx.translate(x + u * 0.01, y - u * 0.38); ctx.rotate(-0.95); ctx.fillStyle = C('#FFF1DF'); ctx.beginPath(); ctx.roundRect(-u * 0.25, -u * 0.04, u * 0.5, u * 0.08, u * 0.04); ctx.fill(); ctx.fillStyle = C('#D97C6A'); ctx.fillRect(-u * 0.25, -u * 0.04, u * 0.07, u * 0.08); ctx.fillRect(u * 0.18, -u * 0.04, u * 0.07, u * 0.08); ctx.restore(); }
    else { ctx.strokeStyle = C('#C2876A'); ctx.lineWidth = u * 0.035; ctx.beginPath(); ctx.moveTo(x - sw * 0.9, ys + u * 0.03); ctx.lineTo(x + hw * 0.55, yh - u * 0.22); ctx.stroke(); }
    if (o.armor) { ctx.fillStyle = C({ plate: '#99D8DD', coat: '#FFF1E2', shellmail: '#F7A894' }[o.armor] || '#B5DBB4'); ctx.globalAlpha = al * 0.85; ctx.beginPath(); ctx.moveTo(x - sw * 1.3, ys + u * 0.02); ctx.lineTo(x + sw * 1.3, ys + u * 0.02); ctx.lineTo(x + sw * 1.7, ys + u * 0.24); ctx.lineTo(x - sw * 1.7, ys + u * 0.24); ctx.closePath(); ctx.fill(); ctx.globalAlpha = al; }
  }
  if (!back) held();
  if (back) { E(x, hy, hr, hr, C('#6A4F6B')); E(x + hr * 0.25, hy - hr * 0.1, hr * 0.62, hr * 0.62, C('#7E6280')); }
  else if (side) { E(x + u * 0.01, hy, hr, hr, C('#FFF0E0')); ctx.fillStyle = C('#6A4F6B'); ctx.beginPath(); ctx.arc(x + u * 0.01, hy, hr, Math.PI * 0.55, Math.PI * 1.45); ctx.closePath(); ctx.fill(); E(x + u * 0.01 + hr * 0.45, hy + hr * 0.12, hr * 0.11, hr * 0.11, C('#3B3150')); E(x + u * 0.01 + hr * 0.6, hy + hr * 0.46, hr * 0.14, hr * 0.14, C('#F2A6A0')); }
  else { E(x, hy, hr, hr, C('#FFF0E0')); ctx.fillStyle = C('#F3D3BF'); ctx.beginPath(); ctx.arc(x, hy, hr, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(x - hr * 0.1, hy, hr * 0.92, Math.PI * 1.5, Math.PI * 0.5, true); ctx.fill();
    E(x - hr * 0.36, hy + hr * 0.12, hr * 0.11, hr * 0.11, C('#3B3150')); E(x + hr * 0.36, hy + hr * 0.12, hr * 0.11, hr * 0.11, C('#3B3150')); }
  var hx0 = side ? x + u * 0.01 : x, bry = side ? u * 0.022 : u * 0.065;
  E(hx0, by + u * 0.012, u * 0.27, bry + u * 0.006, C('#C46A5C')); E(hx0, by, u * 0.27, bry, C('#E58C77'));
  ctx.fillStyle = C('#C46A5C'); ctx.fillRect(hx0 - u * 0.09, by - u * 0.12, u * 0.18, u * 0.12); ctx.fillStyle = C('#D97C6A'); ctx.fillRect(hx0, by - u * 0.12, u * 0.09, u * 0.12);
  ctx.fillStyle = C('#F2B95E'); ctx.fillRect(hx0 - u * 0.09, by - u * 0.045, u * 0.18, u * 0.03); E(hx0, by - u * 0.12, u * 0.09, u * 0.025, C('#E58C77'));
  if (o.head === 'crown') { for (var ci = 0; ci < 5; ci++) E(hx0 + (ci - 2) * u * 0.1, by - u * 0.035, u * 0.048, u * 0.04, C(ci % 2 ? '#F9C0B6' : '#F0A19D')); }
  else if (o.head === 'helm') { ctx.fillStyle = C('#E88C7E'); ctx.beginPath(); ctx.ellipse(hx0, by - u * 0.02, u * 0.2, u * 0.17, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = C('#FBC3B2'); ctx.beginPath(); ctx.ellipse(hx0 + u * 0.03, by - u * 0.04, u * 0.13, u * 0.12, 0, Math.PI, 0); ctx.fill(); E(hx0, by, u * 0.24, u * 0.04, C('#C97A6E')); }
  else if (o.head === 'plumehat') { ctx.strokeStyle = C('#7DD0CA'); ctx.lineWidth = u * 0.045; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx0 + u * 0.06, by - u * 0.1); ctx.quadraticCurveTo(hx0 + u * 0.12, by - u * 0.34, hx0 - u * 0.1, by - u * 0.4); ctx.stroke(); ctx.strokeStyle = C('#FFFFFF'); ctx.lineWidth = u * 0.02; ctx.stroke(); }
  if (o.flash) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(255,90,90,' + o.flash + ')'; ctx.fillRect(-u, -u * 1.2, u * 2, u * 1.3); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
}
// item held in the hand, swinging when `sw` > 0
function drawHeld(id, hx0, hy0, u, sw, L) {
  if (!id) return; ctx.save(); ctx.translate(hx0, hy0); ctx.rotate(-0.5 + sw * 1.9);
  var k = u / 40; ctx.lineCap = 'round';
  function stick(len) { ctx.strokeStyle = col('#8C5E58', L); ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.moveTo(0, 6 * k); ctx.lineTo(0, -len * k); ctx.stroke(); }
  if (id === 'axe') { stick(20); fpoly([[0, -20 * k], [8 * k, -24 * k], [9 * k, -14 * k], [0, -15 * k]], col('#C9C3DC', L)); }
  else if (id === 'pickaxe') { stick(20); ctx.strokeStyle = col('#B9B1CF', L); ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(-9 * k, -15 * k); ctx.quadraticCurveTo(0, -24 * k, 9 * k, -15 * k); ctx.stroke(); }
  else if (id === 'spear') { stick(30); fpoly([[0, -40 * k], [3.5 * k, -29 * k], [0, -27 * k], [-3.5 * k, -29 * k]], col('#7E7290', L)); }
  else if (id === 'blade') { stick(6); ctx.fillStyle = col('#99D8DD', 0.6); fpoly([[0, -34 * k], [4 * k, -8 * k], [0, -5 * k], [-4 * k, -8 * k]], '#BDEFF0'); fpoly([[0, -34 * k], [4 * k, -8 * k], [0, -5 * k]], '#7FC9D3'); }
  else if (id === 'torch') { stick(18); var f = 0.9 + 0.1 * Math.sin(G.now * 15); fpoly([[0, -33 * k * f], [4 * k, -21 * k], [0, -18 * k], [-4 * k, -21 * k]], '#F9B26C'); fpoly([[0, -28 * k * f], [2.2 * k, -21 * k], [0, -19 * k], [-2.2 * k, -21 * k]], '#FFE7A6'); }
  else if (id === 'lantern') { stick(22); var c = [0, -14 * k], s = 6 * k; fpoly([[c[0], c[1] - s], [c[0] + s * 0.87, c[1] - s * 0.5], [c[0], c[1]], [c[0] - s * 0.87, c[1] - s * 0.5]], '#FFE9B0'); fpoly([[c[0], c[1]], [c[0] + s * 0.87, c[1] - s * 0.5], [c[0] + s * 0.87, c[1] + s * 0.5], [c[0], c[1] + s]], '#F9C46E'); fpoly([[c[0], c[1]], [c[0] - s * 0.87, c[1] - s * 0.5], [c[0] - s * 0.87, c[1] + s * 0.5], [c[0], c[1] + s]], '#E9A257'); }
  ctx.restore();
}

// ---------------- creatures ----------------
function drawHare(e, L) { var c = P(e.x, e.y, 1 + Math.abs(Math.sin(e.hop || 0)) * 0.35), k = S / 34, f = e.fx < 0 ? -1 : 1;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(f, 1);
  fpoly([[-8 * k, -2 * k], [6 * k, -2 * k], [8 * k, -12 * k], [-6 * k, -12 * k]], col('#F6DEC8', L)); fpoly([[6 * k, -2 * k], [8 * k, -12 * k], [10 * k, -9 * k], [9 * k, -1 * k]], col('#E2C1A9', L));
  fpoly([[2 * k, -12 * k], [4 * k, -24 * k], [6 * k, -12 * k]], col('#F6DEC8', L)); fpoly([[5 * k, -12 * k], [8 * k, -22 * k], [8 * k, -11 * k]], col('#EC8C7D', L));
  ctx.fillStyle = col('#3B3150', L); ctx.fillRect(4 * k, -9 * k, 2 * k, 2 * k); ctx.restore(); }
function drawTortoise(e, L) { var x = e.x - 0.4, y = e.y - 0.4, z = 1;
  [[0.05, 0.05], [0.55, 0.05], [0.05, 0.55], [0.55, 0.55]].forEach(function (o) { box(x + o[0], y + o[1], z, 0.14, 0.14, 0.16, MAT.teal, L); });
  orb(x + 0.95, y + 0.35, z + 0.32, 0.16, MAT.teal, L);
  box(x, y, z + 0.14, 0.8, 0.8, 0.22, MAT.plaza, L); box(x + 0.12, y + 0.12, z + 0.36, 0.56, 0.56, 0.2, MAT.plazaB, L); box(x + 0.24, y + 0.24, z + 0.56, 0.32, 0.32, 0.18, MAT.cream, L); box(x + 0.33, y + 0.33, z + 0.74, 0.14, 0.14, 0.14, MAT.gold, L);
  if (e.ripe) { var c = P(x + 0.4, y + 0.4, z + 0.62), k = S / 34; for (var i = 0; i < 4; i++) { var bx = c[0] + (i - 1.5) * 6 * k, by = c[1] + (i % 2) * 3 * k; ctx.beginPath(); ctx.moveTo(bx, by - 4 * k); ctx.lineTo(bx + 3.4 * k, by + 2 * k); ctx.lineTo(bx - 3.4 * k, by + 2 * k); ctx.closePath(); ctx.fillStyle = col(i % 2 ? '#EF8A7A' : '#F8B19F', L); ctx.fill(); } } }
var HOLLOW_SHAPE = [[0, -1], [0.12, -0.86], [0.2, -0.62], [0.24, -0.34], [0.31, -0.02], [0.2, -0.07], [0.12, 0], [0.03, -0.06], [-0.06, 0], [-0.15, -0.06], [-0.27, 0], [-0.24, -0.34], [-0.19, -0.62], [-0.11, -0.86]];
var BOSS_SHAPE = [[0, -1], [0.1, -0.9], [0.2, -0.98], [0.26, -0.8], [0.38, -0.86], [0.34, -0.62], [0.46, -0.5], [0.4, -0.3], [0.5, 0], [0.36, -0.05], [0.26, 0.02], [0.14, -0.05], [0, 0.02], [-0.14, -0.05], [-0.26, 0.02], [-0.36, -0.05], [-0.5, 0], [-0.4, -0.3], [-0.46, -0.5], [-0.34, -0.62], [-0.38, -0.86], [-0.26, -0.8], [-0.2, -0.98], [-0.1, -0.9]];
function starHole(cx, cy, hh, shape, seed, eyes, extra) {
  var pts = shape.map(function (p) { return [cx + p[0] * hh, cy + p[1] * hh]; });
  ctx.save(); path(pts); ctx.clip();
  var gg = ctx.createLinearGradient(0, cy - hh, 0, cy); gg.addColorStop(0, '#05061A'); gg.addColorStop(1, '#1B1746'); ctx.fillStyle = gg; ctx.fillRect(cx - hh, cy - hh * 1.05, hh * 2, hh * 1.15);
  var n = Math.min(160, 30 + hh | 0); for (var i = 0; i < n; i++) { var a = hash2(i, seed, 1); ctx.fillStyle = 'rgba(235,232,255,' + (0.3 + a * 0.7) + ')'; var z = a > 0.9 ? 1.8 : 1; ctx.fillRect(cx + (hash2(i, seed, 2) - 0.5) * hh * 0.9, cy - hash2(i, seed, 3) * hh, z, z); }
  ctx.restore();
  ctx.strokeStyle = extra && extra.flash ? 'rgba(255,255,255,0.95)' : 'rgba(190,180,255,0.8)'; ctx.lineWidth = extra && extra.flash ? 2.2 : 1.1; path(pts); ctx.stroke();
  eyes.forEach(function (e) { var ex = cx + e[0] * hh, ey = cy + e[1] * hh, r = hh * (e[2] || 0.09), g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(200,190,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ex, ey, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(ex - 1, ey - 1, 2, 2); });
}
function drawHollow(e) { var c = P(e.x, e.y, 1), hh = e.h * S * (e.rise == null ? 1 : e.rise);
  var stretch = e.state === 'windup' ? 1 + 0.12 * Math.sin(G.now * 30) : e.state === 'lunge' ? 1.15 : 1;
  ctx.save(); ctx.globalAlpha = e.fade == null ? 1 : e.fade; ctx.translate(c[0], c[1]); ctx.scale(e.state === 'lunge' ? 0.85 : 1, stretch);
  var eyes = e.state === 'windup' ? [[0.065, -0.71, 0.14], [-0.065, -0.71, 0.14]] : [[0.065, -0.71], [-0.065, -0.71]];
  starHole(0, 0, hh, HOLLOW_SHAPE, e.id, eyes, { flash: e.hurt > 0 }); ctx.restore(); }
function drawBoss(e) { var c = P(e.x, e.y, 1 + 0.25 + Math.sin(G.now * 1.6) * 0.15), hh = 5.2 * S * (e.rise == null ? 1 : e.rise);
  ctx.save(); ctx.globalAlpha = e.fade == null ? 1 : e.fade;
  // orbiting cubes
  for (var i = 0; i < 6; i++) { var a = G.now * 0.8 + i / 6 * TAU, ox = Math.cos(a) * hh * 0.55, oy = Math.sin(a) * hh * 0.16 - hh * 0.45, s = hh * 0.045; ctx.fillStyle = 'rgba(30,26,70,0.95)'; ctx.fillRect(c[0] + ox - s, c[1] + oy - s, s * 2, s * 2); ctx.strokeStyle = 'rgba(178,169,242,0.8)'; ctx.lineWidth = 1; ctx.strokeRect(c[0] + ox - s, c[1] + oy - s, s * 2, s * 2); }
  var eyes = [[0, -0.72, 0.07], [0.12, -0.66, 0.05], [-0.12, -0.66, 0.05], [0.07, -0.56, 0.04], [-0.07, -0.56, 0.04]];
  starHole(c[0], c[1], hh, BOSS_SHAPE, 77, eyes, { flash: e.hurt > 0 });
  if (e.burn > 0) { ctx.globalAlpha = 0.35 * e.burn; ctx.strokeStyle = '#FFB06C'; ctx.lineWidth = 3; path(BOSS_SHAPE.map(function (p) { return [c[0] + p[0] * hh, c[1] + p[1] * hh]; })); ctx.stroke(); }
  ctx.restore(); }

// ---------------- item icons (UI, not toned) ----------------
function icon(id, x, y, s) {
  var k = s / 14; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  function cube(cx, cy, r, c) { fpoly([[cx, cy - r], [cx + r * 0.87, cy - r * 0.5], [cx, cy], [cx - r * 0.87, cy - r * 0.5]], c[0]); fpoly([[cx, cy], [cx + r * 0.87, cy - r * 0.5], [cx + r * 0.87, cy + r * 0.5], [cx, cy + r]], c[1]); fpoly([[cx, cy], [cx - r * 0.87, cy - r * 0.5], [cx - r * 0.87, cy + r * 0.5], [cx, cy + r]], c[2]); }
  function oc(cx, cy, r, c) { fpoly([[cx, cy - r * 1.3], [cx - r * 0.8, cy], [cx, cy + r * 0.25]], c[0]); fpoly([[cx, cy - r * 1.3], [cx + r * 0.8, cy], [cx, cy + r * 0.25]], c[1]); fpoly([[cx, cy + r * 1.3], [cx - r * 0.8, cy], [cx, cy + r * 0.25]], c[2]); fpoly([[cx, cy + r * 1.3], [cx + r * 0.8, cy], [cx, cy + r * 0.25]], c[2]); }
  function tri(cx, cy, r, c) { fpoly([[cx, cy - r], [cx + r * 0.9, cy + r * 0.6], [cx - r * 0.9, cy + r * 0.6]], c); }
  function stick(x0, y0, x1, y1, w, c) { ctx.strokeStyle = c; ctx.lineWidth = w * k; ctx.beginPath(); ctx.moveTo(x0 * k, y0 * k); ctx.lineTo(x1 * k, y1 * k); ctx.stroke(); }
  function disc(cx, cy, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); }
  var T = { trunk: ['#EDBBA0', '#D99D86', '#B97B6F'], stone: ['#FFF4E3', '#F6DEC8', '#D9B9A3'], crystal: ['#D6F3F2', '#99D8DD', '#72B5CC'], gold: ['#FFEAB3', '#F9CD80', '#E3AB64'], dark: ['#7A6A86', '#5E4F6C', '#463A55'] };
  switch (id) {
    case 'log': cube(-4 * k, 1 * k, 6 * k, T.trunk); cube(5 * k, 3 * k, 6 * k, T.trunk); break;
    case 'twigs': stick(-8, 8, 7, -8, 2.2, '#B07A64'); stick(-3, 9, 9, -4, 2.2, '#9A6652'); stick(2, -2, 6, -9, 1.8, '#B07A64'); break;
    case 'grass': for (var i = 0; i < 5; i++) fpoly([[(i - 2) * 3.4 * k - 1.6 * k, 9 * k], [(i - 2) * 4.5 * k, -10 * k + (i % 2) * 4 * k], [(i - 2) * 3.4 * k + 1.6 * k, 9 * k]], i % 2 ? '#66AD99' : '#86BA9F'); break;
    case 'flint': fpoly([[-7 * k, 6 * k], [0, -9 * k], [1 * k, 7 * k]], '#7E7290'); fpoly([[0, -9 * k], [7 * k, 4 * k], [1 * k, 7 * k]], '#5C506E'); break;
    case 'stone': cube(0, 0, 9 * k, T.stone); break;
    case 'crystal': oc(0, 0, 7 * k, T.crystal); break;
    case 'petals': disc(-3 * k, 2 * k, 6 * k, '#F0A19D'); disc(4 * k, -2 * k, 5.5 * k, '#F9C0B6'); disc(4.5 * k, -3 * k, 2.2 * k, '#FFF4E3'); break;
    case 'berries': case 'berries_c': [[-5, 3], [3, -3], [5, 5]].forEach(function (q, i) { tri(q[0] * k, q[1] * k, 6 * k, id === 'berries' ? (i % 2 ? '#EF8A7A' : '#F8B19F') : (i % 2 ? '#C76A5A' : '#D98A6E')); }); if (id === 'berries_c') { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.moveTo(-6 * k, -8 * k); ctx.quadraticCurveTo(-2 * k, -12 * k, 2 * k, -9 * k); ctx.stroke(); } break;
    case 'meat': case 'meat_c': ctx.fillStyle = id === 'meat' ? '#F2A6A0' : '#B86F55'; ctx.beginPath(); ctx.ellipse(-1 * k, 0, 8 * k, 6 * k, -0.5, 0, TAU); ctx.fill(); ctx.fillStyle = id === 'meat' ? '#FFF1E2' : '#E9C9A8'; ctx.beginPath(); ctx.ellipse(-2 * k, -1 * k, 3 * k, 2 * k, -0.5, 0, TAU); ctx.fill(); stick(5, 4, 10, 9, 3, '#FFF1E2'); break;
    case 'essence': starHoleIcon(0, 6 * k, 15 * k); break;
    case 'sunstone': oc(0, 0, 8 * k, T.gold); ctx.strokeStyle = '#FFF6DC'; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.arc(0, 0, 11 * k, 0, TAU); ctx.stroke(); break;
    case 'axe': stick(-6, 9, 5, -7, 2.4, '#8C5E58'); fpoly([[3 * k, -7 * k], [11 * k, -10 * k], [12 * k, -1 * k], [5 * k, -2 * k]], '#C9C3DC'); break;
    case 'pickaxe': stick(-7, 9, 5, -5, 2.4, '#8C5E58'); ctx.strokeStyle = '#B9B1CF'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(-3 * k, -9 * k); ctx.quadraticCurveTo(5 * k, -9 * k, 11 * k, -1 * k); ctx.stroke(); break;
    case 'spear': stick(-8, 9, 6, -5, 2.2, '#8C5E58'); fpoly([[11 * k, -10 * k], [7 * k, -3 * k], [5 * k, -6 * k]], '#7E7290'); break;
    case 'blade': fpoly([[10 * k, -10 * k], [2 * k, 1 * k], [-1 * k, -2 * k]], '#BDEFF0'); fpoly([[10 * k, -10 * k], [2 * k, 1 * k], [4 * k, 3 * k]], '#7FC9D3'); stick(-6, 8, 1, 1, 3, '#8C5E58'); stick(-3, -2, 4, 5, 2, '#F9CD80'); break;
    case 'torch': stick(-5, 9, 3, -3, 2.6, '#8C5E58'); fpoly([[5 * k, -12 * k], [8 * k, -4 * k], [3 * k, -2 * k], [1 * k, -6 * k]], '#F9B26C'); fpoly([[5 * k, -9 * k], [6 * k, -4 * k], [3 * k, -3 * k]], '#FFE7A6'); break;
    case 'lantern': stick(0, -12, 0, -6, 1.5, '#8C5E58'); cube(0, 0, 8 * k, ['#FFE9B0', '#F9C46E', '#E9A257']); break;
    case 'cloak': fpoly([[-5 * k, -8 * k], [5 * k, -8 * k], [9 * k, 9 * k], [-9 * k, 9 * k]], '#86BA9F'); fpoly([[0, -8 * k], [5 * k, -8 * k], [9 * k, 9 * k], [0, 9 * k]], '#A9D7B8'); fpoly([[-9 * k, 6 * k], [9 * k, 6 * k], [9 * k, 9 * k], [-9 * k, 9 * k]], '#F2B95E'); break;
    case 'plate': fpoly([[-7 * k, -7 * k], [7 * k, -7 * k], [8 * k, 6 * k], [0, 10 * k], [-8 * k, 6 * k]], '#99D8DD'); fpoly([[0, -7 * k], [7 * k, -7 * k], [8 * k, 6 * k], [0, 10 * k]], '#72B5CC'); break;
    case 'salve': disc(0, 2 * k, 8 * k, '#FFF4E3'); disc(0, 2 * k, 5.5 * k, '#F0A19D'); fpoly([[-6 * k, -6 * k], [6 * k, -6 * k], [6 * k, -3 * k], [-6 * k, -3 * k]], '#D99D86'); break;
    case 'stew': case 'tart': case 'roast': case 'broth': case 'mush':
      fpoly([[-10 * k, -1 * k], [10 * k, -1 * k], [7 * k, 7 * k], [-7 * k, 7 * k]], '#E5A693'); ctx.fillStyle = { stew: '#C76A5A', tart: '#EF8A7A', roast: '#B86F55', broth: '#99D8DD', mush: '#9E8C7E' }[id]; ctx.beginPath(); ctx.ellipse(0, -1 * k, 10 * k, 3.6 * k, 0, 0, TAU); ctx.fill();
      if (id === 'tart') tri(0, -5 * k, 4 * k, '#F8B19F'); if (id === 'broth') oc(0, -4 * k, 2.6 * k, T.crystal); if (id === 'stew' || id === 'roast') { disc(-3 * k, -3 * k, 2 * k, '#F2B95E'); disc(3 * k, -2 * k, 2 * k, '#FFF1E2'); } break;
    case 'campfire': for (var j = 0; j < 6; j++) { var a = j / 6 * TAU; disc(Math.cos(a) * 8 * k, 4 * k + Math.sin(a) * 3.5 * k, 2.6 * k, '#E2C6B6'); } fpoly([[0, -11 * k], [5 * k, 0], [0, 4 * k], [-5 * k, 0]], '#F9B26C'); fpoly([[0, -6 * k], [2.6 * k, 0], [0, 3 * k], [-2.6 * k, 0]], '#FFE7A6'); break;
    case 'cookpot': ctx.fillStyle = '#5E4F6C'; ctx.beginPath(); ctx.ellipse(0, 1 * k, 9 * k, 7 * k, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = '#7A6A86'; ctx.beginPath(); ctx.ellipse(0, 1 * k, 9 * k, 3 * k, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#F9CD80'; ctx.beginPath(); ctx.ellipse(0, 1 * k, 6.5 * k, 2 * k, 0, 0, TAU); ctx.fill(); stick(-6, 7, -8, 11, 2, '#6E627A'); stick(6, 7, 8, 11, 2, '#6E627A'); break;
    case 'tent': fpoly([[-10 * k, 8 * k], [0, -9 * k], [10 * k, 8 * k]], '#EC8C7D'); fpoly([[-3 * k, 8 * k], [0, 0], [3 * k, 8 * k]], '#7A4E5E'); fpoly([[0, -9 * k], [3 * k, -9 * k], [13 * k, 8 * k], [10 * k, 8 * k]], '#F6DEC8'); break;
    default: disc(0, 0, 6 * k, '#999');
  }
  ctx.restore();
}
function starHoleIcon(x, y, h) { var pts = HOLLOW_SHAPE.map(function (p) { return [x + p[0] * h, y + p[1] * h]; }); ctx.save(); path(pts); ctx.fillStyle = '#14123A'; ctx.fill(); ctx.strokeStyle = '#B2A9F2'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - h * 0.08, y - h * 0.73, 2, 2); ctx.fillRect(x + h * 0.05, y - h * 0.73, 2, 2); ctx.fillStyle = 'rgba(235,232,255,.8)'; ctx.fillRect(x - 2, y - h * 0.4, 1, 1); ctx.fillRect(x + 1, y - h * 0.25, 1, 1); ctx.restore(); }

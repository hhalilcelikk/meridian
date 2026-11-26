// ============================================================
// ART, PART 2: new props, creatures, projectiles, icons, held gear
// ============================================================
MAT.wood = ['#F9D9BC', '#EDBBA0', '#D99D86']; MAT.wick = ['#EFD2A8', '#DDB688', '#BF9767'];
function shakeOf(o) { return G && G.now - (o.shakeAt || -9) < 0.25 ? Math.sin(G.now * 70) * 2 * S / 34 : 0; }
// ---------------- props ----------------
PROP.reeds = function (o, L) { var c = P(o.x, o.y, 1), k = S / 34, h = o.ripe ? 21 : 6;
  for (var i = 0; i < 6; i++) { var bx = c[0] + (i - 2.5) * 2.6 * k, hh = (h + hash2(i, o.id % 3, 2) * (o.ripe ? 8 : 2)) * k, lean = (i - 2.5) * 0.9 * k;
    fpoly([[bx - 1.2 * k, c[1]], [bx + lean, c[1] - hh], [bx + 1.2 * k, c[1]]], col(i % 2 ? '#BFE9E4' : '#86C9C1', L));
    if (o.ripe && i % 2 === 0) fpoly([[bx + lean - 1.7 * k, c[1] - hh + 5 * k], [bx + lean, c[1] - hh - 1.5 * k], [bx + lean + 1.7 * k, c[1] - hh + 5 * k], [bx + lean, c[1] - hh + 8 * k]], col('#F1FFFD', L)); } };
function mush(o, L, cap, capD) { var c = P(o.x, o.y, 1), k = S / 34;
  if (!o.ripe) { disc(c[0], c[1] - 1 * k, 1.6 * k, col('#FFF4E3', L)); return; }
  [[-4, 3, 0.62], [5, 2, 0.72], [0, 0, 1]].forEach(function (m) { var x = c[0] + m[0] * k, y = c[1] + m[1] * k, s = m[2] * k;
    ctx.fillStyle = col('#FFF4E3', L); ctx.fillRect(x - 1.7 * s, y - 7 * s, 3.4 * s, 7 * s);
    ctx.fillStyle = col(capD, L); ctx.beginPath(); ctx.ellipse(x, y - 7 * s, 6.4 * s, 5 * s, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col(cap, L); ctx.beginPath(); ctx.ellipse(x + 0.9 * s, y - 7.7 * s, 4.8 * s, 3.9 * s, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col('#FFF6EC', L); ctx.fillRect(x - 2.4 * s, y - 10.2 * s, 1.7 * s, 1.7 * s); ctx.fillRect(x + 2 * s, y - 9.4 * s, 1.4 * s, 1.4 * s); }); }
PROP.redcap = function (o, L) { mush(o, L, '#F7A894', '#E57D72'); };
PROP.bluecap = function (o, L) { mush(o, L, '#AFC3F2', '#7F98DA'); };
PROP.vein = function (o, L) { var x = o.x, y = o.y, Lg = Math.max(L, 0.28);
  box(x - 0.32, y - 0.3, 1, 0.62, 0.6, 0.42, MAT.stone, L); box(x - 0.14, y - 0.1, 1.42, 0.34, 0.3, 0.18, MAT.stone, L);
  octa(x - 0.22, y - 0.04, 1.4, 0.46, 0.11, MAT.gold, Lg); octa(x + 0.2, y + 0.12, 1.28, 0.6, 0.13, MAT.gold, Lg); octa(x - 0.04, y + 0.3, 1.16, 0.38, 0.1, MAT.gold, Lg); };
PROP.bramble = function (o, L) { var c = P(o.x, o.y, 1), k = S / 34, v = o.id % 3; ctx.lineCap = 'round';
  for (var i = 0; i < 7; i++) { var a0 = 0.25 + hash2(i, v, 3) * 2.6, r = (10 + hash2(v, i, 4) * 8) * k, x0 = c[0] + (hash2(i, v, 5) - 0.5) * 14 * k, y0 = c[1], x1 = x0 + Math.cos(Math.PI - a0) * r, y1 = y0 - Math.sin(a0) * r * 0.85 - 2 * k;
    ctx.strokeStyle = col(i % 2 ? '#8C5E78' : '#6E4A64', L); ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y1 - 3 * k, x1, y1); ctx.stroke();
    for (var j = 1; j < 4; j++) { var tx = lerp(x0, x1, j / 4), ty = lerp(y0, y1, j / 4) - 2.2 * k; fpoly([[tx - 1.4 * k, ty + 0.6 * k], [tx + (j % 2 ? 1 : -1) * 0.6 * k, ty - 3.4 * k], [tx + 1.4 * k, ty + 0.6 * k]], col('#E3AFC8', L)); } }
  disc(c[0] + 3 * k, c[1] - 9 * k, 1.8 * k, col('#B5547A', L)); disc(c[0] - 6 * k, c[1] - 6 * k, 1.5 * k, col('#B5547A', L)); };
PROP.nest = function (o, L) { var x = o.x, y = o.y, c = P(x, y, 1), k = S / 34, sh = shakeOf(o), top = P(x, y, 2.45);
  ctx.save(); ctx.strokeStyle = col('#E8E0F6', L); ctx.lineWidth = 0.9 * k; ctx.globalAlpha *= 0.8;
  for (var i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(top[0] + (i - 2.5) * 3 * k + sh, top[1] + 8 * k); ctx.lineTo(c[0] + (i - 2.5) * 9 * k, c[1] + ((i % 2) * 5 - 2) * k); ctx.stroke(); }
  ctx.restore();
  var cx = c[0] + sh, cy = c[1] - 0.95 * S;
  ctx.fillStyle = col('#D9CDEE', L); ctx.beginPath(); ctx.ellipse(cx, cy, 0.4 * S, 0.56 * S, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = col('#F4F0FA', L); ctx.beginPath(); ctx.ellipse(cx + 0.08 * S, cy - 0.08 * S, 0.3 * S, 0.44 * S, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = col('#BBA9DE', L); ctx.lineWidth = 1.1 * k; for (var j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(cx, cy - 0.3 * S + j * 0.28 * S, 0.37 * S, 0.1 * S, 0, 0, Math.PI); ctx.stroke(); }
  ctx.fillStyle = col('#4A3A62', L); ctx.beginPath(); ctx.ellipse(cx - 0.05 * S, cy + 0.34 * S, 0.13 * S, 0.08 * S, 0, 0, TAU); ctx.fill();
  disc(cx - 0.09 * S, cy + 0.33 * S, 1.2 * k, '#E8E4FF'); disc(cx - 0.01 * S, cy + 0.33 * S, 1.2 * k, '#E8E4FF'); };
PROP.hive = function (o, L) { var x = o.x, y = o.y, k = S / 34, sh = shakeOf(o);
  box(x - 0.06, y - 0.06, 1, 0.12, 0.12, 1.0, MAT.trunk, L); box(x - 0.3, y - 0.05, 1.86, 0.6, 0.1, 0.08, MAT.trunk, L);
  var c = P(x, y, 1.82), cx = c[0] + sh;
  [[0, 9, 9], [9, 13, 10], [19, 10, 8]].forEach(function (q) { var yy = c[1] + q[0] * k - 12 * k, w = q[1] * k, h = q[2] * k;
    ctx.fillStyle = col(MAT.gold[2], L); ctx.beginPath(); ctx.roundRect(cx - w, yy, w * 2, h, 4 * k); ctx.fill();
    ctx.fillStyle = col(MAT.gold[1], L); ctx.beginPath(); ctx.roundRect(cx - w * 0.1, yy, w * 1.1, h, 4 * k); ctx.fill();
    ctx.fillStyle = col(MAT.gold[0], L); ctx.fillRect(cx - w * 0.8, yy + 1 * k, w * 1.6, 1.6 * k); });
  ctx.fillStyle = col('#5E4F6C', L); ctx.beginPath(); ctx.ellipse(cx - 2 * k, c[1] + 2.5 * k, 3 * k, 2.2 * k, 0, 0, TAU); ctx.fill();
  if (o.honey) { disc(cx + 5 * k, c[1] + 13 * k, 1.8 * k, col('#F2B95E', L)); disc(cx - 6 * k, c[1] + 11 * k, 1.4 * k, col('#F2B95E', L)); } };
PROP.ripple = function (o, L) { var c = P(o.x, o.y, 0.72), t = (G ? G.now : 0) + (o.ph || 0), a0 = ctx.globalAlpha; ctx.save(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2;
  for (var i = 0; i < 2; i++) { var f = (t * 0.45 + i * 0.5) % 1; ctx.globalAlpha = a0 * (1 - f) * (o.ripe ? 0.75 : 0.25); ctx.beginPath(); ctx.ellipse(c[0], c[1], (0.12 + f * 0.42) * S, (0.06 + f * 0.21) * S, 0, 0, TAU); ctx.stroke(); }
  if (o.ripe) { ctx.globalAlpha = a0 * 0.3; ctx.fillStyle = '#2E6F7E'; ctx.beginPath(); ctx.ellipse(c[0] + Math.sin(t * 0.8) * 0.18 * S, c[1] + Math.cos(t * 0.6) * 0.06 * S, 0.11 * S, 0.04 * S, 0.3, 0, TAU); ctx.fill(); }
  ctx.restore(); };
PROP.plume = function (o, L) { var c = P(o.x, o.y, 1), k = S / 34; ctx.save(); ctx.translate(c[0], c[1] - 2 * k); ctx.rotate(-0.6 + hash2(o.id, 1, 1) * 1.2);
  fpoly([[-9 * k, 1 * k], [0, -3.4 * k], [9 * k, 0], [0, 2.8 * k]], col('#FFFFFF', L)); fpoly([[-9 * k, 1 * k], [0, -3.4 * k], [9 * k, 0]], col('#BFE9E4', L));
  ctx.strokeStyle = col('#5CB4B0', L); ctx.lineWidth = 1 * k; ctx.beginPath(); ctx.moveTo(-11 * k, 1.2 * k); ctx.lineTo(9 * k, 0); ctx.stroke(); ctx.restore(); };
PROP.trap = function (o, L) { var x = o.x, y = o.y, c = P(x, y, 1.0), k = S / 34; cone(x, y, 1, 1.5, 0.27, MAT.wick, L);
  ctx.strokeStyle = col('#A07E5A', L); ctx.lineWidth = 1 * k; for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(c[0], c[1] - (3 + i * 4) * k, (8 - i * 2.4) * k, (3 - i * 0.8) * k, 0, 0, Math.PI); ctx.stroke(); }
  if (o.caught === 'hare') { fpoly([[c[0] + 3 * k, c[1] - 12 * k], [c[0] + 5 * k, c[1] - 24 * k], [c[0] + 7 * k, c[1] - 12 * k]], col('#F6DEC8', L)); fpoly([[c[0] + 7 * k, c[1] - 12 * k], [c[0] + 10 * k, c[1] - 22 * k], [c[0] + 10 * k, c[1] - 11 * k]], col('#EC8C7D', L)); }
  else if (o.caught === 'kite') { fpoly([[c[0] - 2 * k, c[1] - 12 * k], [c[0] + 11 * k, c[1] - 20 * k], [c[0] + 6 * k, c[1] - 9 * k]], col('#FFFFFF', L)); fpoly([[c[0] + 6 * k, c[1] - 9 * k], [c[0] + 11 * k, c[1] - 20 * k], [c[0] + 12 * k, c[1] - 12 * k]], col('#7DD0CA', L)); } };
PROP.workbench = function (o, L) { var x = o.x - 0.5, y = o.y - 0.32, z = 1;
  [[0.04, 0.04], [0.86, 0.04], [0.04, 0.5], [0.86, 0.5]].forEach(function (q) { box(x + q[0], y + q[1], z, 0.1, 0.1, 0.5, MAT.trunk, L); });
  box(x, y, z + 0.5, 1.0, 0.64, 0.12, MAT.wood, L);
  box(x + 0.12, y + 0.14, z + 0.62, 0.2, 0.2, 0.16, MAT.stone, L); box(x + 0.5, y + 0.08, z + 0.62, 0.34, 0.07, 0.05, MAT.iron, L);
  fpoly([P(x + 0.45, y + 0.28, z + 0.625), P(x + 0.88, y + 0.28, z + 0.625), P(x + 0.88, y + 0.58, z + 0.625), P(x + 0.45, y + 0.58, z + 0.625)], col('#9BD3E0', L)); };
PROP.forge = function (o, L) { var x = o.x, y = o.y, g = 0.5 + 0.5 * Math.sin((G ? G.now : 0) * 2);
  box(x - 0.5, y - 0.5, 1, 1.0, 1.0, 0.35, MAT.plaza, L); box(x - 0.36, y - 0.36, 1.35, 0.72, 0.72, 0.25, MAT.coral, L);
  octa(x, y, 1.66, 0.95, 0.3, MAT.gold, Math.max(L, 0.45 + g * 0.35));
  var c = P(x, y, 2.1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; var gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], S * 0.9); gr.addColorStop(0, 'rgba(255,214,140,' + (0.22 + g * 0.16) + ')'); gr.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gr; ctx.fillRect(c[0] - S, c[1] - S, 2 * S, 2 * S); ctx.restore(); };
PROP.hearth = function (o, L) { var x = o.x, y = o.y, f = clamp(o.fuel / 80, 0, 1), Lf = Math.max(L, f * 0.8);
  [[-0.5, -0.5], [0, -0.5], [-0.5, 0], [0.5, -0.5], [-0.5, 0.5], [0.5, 0], [0, 0.5], [0.5, 0.5]].forEach(function (q) { box(x + q[0] - 0.15, y + q[1] - 0.15, 1, 0.3, 0.3, 0.2, MAT.plaza, Lf); });
  box(x - 0.32, y - 0.07, 1, 0.64, 0.14, 0.11, MAT.trunk, Math.max(L, f)); box(x - 0.07, y - 0.32, 1.07, 0.14, 0.64, 0.11, MAT.trunk, Math.max(L, f));
  if (o.fuel > 0) { var c = P(x, y, 1.12); flame(c[0], c[1], S / 27, 0.5 + 0.8 * f); }
  else { var c2 = P(x, y, 1.14); ctx.fillStyle = 'rgba(255,140,90,0.35)'; ctx.fillRect(c2[0] - 5, c2[1] - 2, 10, 3); } };
PROP.sunlamp = function (o, L) { var x = o.x, y = o.y, on = o.fuel > 0 && G && (G.pt > 0.35 || G.eclipse), ch = clamp(o.fuel / 100, 0, 1);
  box(x - 0.2, y - 0.2, 1, 0.4, 0.4, 0.16, MAT.plaza, L); box(x - 0.06, y - 0.06, 1.16, 0.12, 0.12, 1.35, MAT.cream, L);
  var c = P(x, y, 2.78), r = 0.3 * S;
  if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; var gr = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], S * 1.3); gr.addColorStop(0, 'rgba(255,226,150,0.55)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = gr; ctx.fillRect(c[0] - 1.4 * S, c[1] - 1.4 * S, 2.8 * S, 2.8 * S); ctx.restore(); }
  disc(c[0], c[1], r, col(MAT.gold[2], on ? 1 : L)); disc(c[0] + r * 0.12, c[1] - r * 0.12, r * 0.78, col(on ? '#FFF1C4' : MAT.gold[1], on ? 1 : L));
  ctx.strokeStyle = on ? '#FFFFFF' : col('#E3AB64', L); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c[0], c[1], r * 1.25, -Math.PI / 2, -Math.PI / 2 + ch * TAU); ctx.stroke(); };
PROP.ward = function (o, L) { var x = o.x, y = o.y, t = G ? G.now : 0;
  box(x - 0.24, y - 0.24, 1, 0.48, 0.48, 0.2, MAT.dark, L); box(x - 0.14, y - 0.14, 1.2, 0.28, 0.28, 0.85, MAT.dark, L);
  octa(x, y, 2.2 + Math.sin(t * 2) * 0.08, 0.5, 0.16, MAT.lilac, Math.max(L, 0.55));
  if (G && G.pt > 0.3) { var c = P(x, y, 1); ctx.save(); ctx.globalAlpha *= 0.35 + 0.1 * Math.sin(t * 3); ctx.strokeStyle = '#C6B2E6'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.ellipse(c[0], c[1], 4 * 1.2247 * S, 4 * 0.7071 * S, 0, 0, TAU); ctx.stroke(); ctx.restore(); } };

// ---------------- creatures ----------------
var CART = {};
CART.tuft = function (e, L) { var c = P(e.x, e.y, 1), k = S / 34, f = e.fx < 0 ? -1 : 1, t = G.now * 8 + e.id, bob = e.mv ? Math.abs(Math.sin(t)) * 1.5 * k : 0, wind = e.st === 'wind';
  ctx.save(); ctx.translate(c[0] + (wind ? Math.sin(G.now * 45) * 1.3 * k : 0), c[1]); ctx.scale(f, 1); if (e.st === 'lunge') ctx.rotate(0.12);
  [[-10, 0], [-5, 1], [5, 0], [10, 1]].forEach(function (q, i) { var lift = e.mv ? Math.max(0, Math.sin(t + i * 1.7)) * 2.4 * k : 0; ctx.fillStyle = col(i % 2 ? '#5E4F6C' : '#6E5E7C', L); ctx.fillRect(q[0] * k - 1.5 * k, -9 * k - lift, 3 * k, 9 * k + q[1] * k); });
  var wool = [[-9, -14, 8], [0, -18, 9.5], [9, -14, 8], [-4, -10, 8], [5, -10, 8]];
  wool.forEach(function (w) { disc(w[0] * k, w[1] * k - bob, w[2] * k, col('#E6D5C2', L)); });
  wool.forEach(function (w) { disc(w[0] * k + 1.3 * k, w[1] * k - 1.6 * k - bob, w[2] * k * 0.8, col('#FFF6EA', L)); });
  ctx.fillStyle = col('#6A4F6B', L); ctx.beginPath(); ctx.roundRect(11 * k, -21 * k - bob, 9.5 * k, 11.5 * k, 3.5 * k); ctx.fill();
  ctx.strokeStyle = col('#F2B95E', L); ctx.lineWidth = 2.6 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(13.5 * k, -18.5 * k - bob, 4.2 * k, -2.6, 0.9); ctx.stroke();
  disc(17.5 * k, -16 * k - bob, 1.4 * k, e.angry > 0 ? '#FF6B6B' : col('#FFF6EC', L)); ctx.restore(); };
CART.weaver = function (e, L) { var c = P(e.x, e.y, 1), k = S / 34, t = G.now * 16 + e.id, f = e.fx < 0 ? -1 : 1, cr = e.st === 'wind' ? 2.2 * k : 0, jump = e.st === 'lunge' ? 5 * k : 0, mad = e.angry > 0 || e.st !== 'idle';
  ctx.save(); ctx.translate(c[0], c[1] - jump); ctx.scale(f, 1); ctx.strokeStyle = col('#4A3A62', L); ctx.lineWidth = 1.7 * k; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (var i = 0; i < 4; i++) { var a = -0.9 + i * 0.6, ph = Math.sin(t + i * 1.4) * (e.mv ? 2.2 : 0.4) * k;
    [-1, 1].forEach(function (sd) { var bx = sd * (3 + i * 1.2) * k; ctx.beginPath(); ctx.moveTo(0, -8 * k + cr); ctx.lineTo(bx * 2 + ph * sd, -14 * k + cr + Math.abs(a) * 3 * k); ctx.lineTo(bx * 3.1 + ph, 0); ctx.stroke(); }); }
  ctx.fillStyle = col('#6E558E', L); ctx.beginPath(); ctx.ellipse(-5 * k, -10 * k + cr, 8 * k, 6.5 * k, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = col('#8F76B6', L); ctx.beginPath(); ctx.ellipse(-4 * k, -12 * k + cr, 5.5 * k, 3.8 * k, 0, 0, TAU); ctx.fill();
  fpoly([[-7 * k, -12 * k + cr], [-4 * k, -14.5 * k + cr], [-1 * k, -12 * k + cr], [-4 * k, -13 * k + cr]], col('#E5D7F5', L));
  ctx.fillStyle = col('#4F3D68', L); ctx.beginPath(); ctx.ellipse(5 * k, -8 * k + cr, 4.8 * k, 4.1 * k, 0, 0, TAU); ctx.fill();
  [[6.5, -9.5], [8.5, -8.6], [7.2, -7.4]].forEach(function (q) { disc(q[0] * k, q[1] * k + cr, 0.95 * k, mad ? '#FF8FA0' : '#E8E4FF'); }); ctx.restore(); };
CART.hum = function (e, L) { var c = P(e.x, e.y, 1 + (e.z || 0)), k = S / 34, f = e.fx < 0 ? -1 : 1, w = Math.abs(Math.sin(G.now * 42 + e.id));
  ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(f, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-1 * k, -4.5 * k, 2.6 * k, 4.4 * k * w + 0.6 * k, -0.3, 0, TAU); ctx.fill();
  ctx.fillStyle = col('#F9CD80', L); ctx.beginPath(); ctx.ellipse(0, 0, 4.6 * k, 3.4 * k, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = col('#5E4F6C', L); ctx.fillRect(-1.2 * k, -3.3 * k, 2.2 * k, 6.6 * k); fpoly([[-4.4 * k, -0.8 * k], [-7 * k, 0], [-4.4 * k, 0.8 * k]], col('#5E4F6C', L));
  disc(3 * k, -0.8 * k, 0.9 * k, e.angry > 0 ? '#FF6B6B' : '#3B3150'); ctx.restore(); };
CART.snapper = function (e, L) { var c = P(e.x, e.y, 1), k = S / 34, st = e.st, t = G.now * 12 + e.id;
  if (st === 'buried' || st === 'idle') { ctx.fillStyle = col('#E5A693', L); ctx.beginPath(); ctx.ellipse(c[0], c[1], 9 * k, 4.6 * k, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = col('#C97A6E', L); ctx.lineWidth = 1 * k; for (var i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(c[0] + i * 4 * k, c[1]); ctx.lineTo(c[0] + i * 2 * k, c[1] - 4 * k); ctx.stroke(); } return; }
  var rise = st === 'emerge' ? clamp(e.t / 0.45, 0, 1) : 1, shell = st === 'shell', f = e.fx < 0 ? -1 : 1, wind = st === 'wind';
  ctx.save(); ctx.translate(c[0], c[1] - 3 * k * rise); ctx.scale(f, 1);
  if (!shell) { ctx.strokeStyle = col('#CF7070', L); ctx.lineWidth = 1.6 * k; for (var j = 0; j < 3; j++) { var ph = Math.sin(t + j) * (e.mv ? 1.6 : 0) * k; [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.moveTo(sd * 4 * k, 0); ctx.lineTo(sd * (8 + j * 1.5) * k + ph, 2 * k); ctx.lineTo(sd * (9 + j * 2) * k, 4 * k); ctx.stroke(); }); }
    var op = wind ? 0.9 : st === 'lunge' ? 0.1 : 0.4;
    [[9, -4], [-8, -3]].forEach(function (q, i) { var cx = q[0] * k, cy = q[1] * k - (wind ? 3 * k : 0); fpoly([[cx, cy], [cx + 5 * k, cy - 3 * k - op * 3 * k], [cx + 7 * k, cy - 1 * k]], col('#EC8C7D', L)); fpoly([[cx, cy], [cx + 6 * k, cy + 1 * k + op * 2 * k], [cx + 7 * k, cy - 1 * k]], col('#D46F66', L)); });
    ctx.strokeStyle = col('#5E4F6C', L); ctx.lineWidth = 1 * k; [[2, -7], [-1, -7]].forEach(function (q) { ctx.beginPath(); ctx.moveTo(q[0] * k, -4 * k); ctx.lineTo(q[0] * k, (q[1] - 3) * k); ctx.stroke(); disc(q[0] * k, (q[1] - 3.4) * k, 1.3 * k, '#3B3150'); }); }
  ctx.fillStyle = col('#E88C7E', L); ctx.beginPath(); ctx.ellipse(0, 0, 8 * k, 6.5 * k, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = col('#FBC3B2', L); ctx.beginPath(); ctx.ellipse(1.5 * k, -1.2 * k, 5.6 * k, 4.4 * k, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = col('#C97A6E', L); ctx.lineWidth = 1 * k; for (var r2 = -1; r2 <= 1; r2++) { ctx.beginPath(); ctx.moveTo(r2 * 4 * k, 0); ctx.lineTo(r2 * 2 * k, -6 * k); ctx.stroke(); }
  if (shell) { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4 * k; ctx.beginPath(); ctx.arc(0, -2 * k, 10 * k, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  ctx.restore(); };
CART.cairn = function (e, L) { var x = e.x, y = e.y, st = e.st, Lh = Math.max(L, 0.35), t = G.now;
  if (st === 'dormant' || st === 'idle') { box(x - 0.45, y - 0.4, 1, 0.9, 0.8, 0.45, MAT.stone, L); box(x - 0.3, y - 0.22, 1.45, 0.56, 0.5, 0.34, MAT.stone, L); box(x - 0.12, y - 0.06, 1.79, 0.28, 0.26, 0.22, MAT.stone, L); octa(x + 0.05, y + 0.42, 1.12, 0.26, 0.08, MAT.gold, Math.max(L, 0.2 + 0.15 * Math.sin(t * 2))); return; }
  var rise = st === 'wake' ? clamp(e.t / 1.2, 0, 1) : 1, sl = st === 'slam' ? e.t : 0, up = sl && sl < 1.05 ? Math.min(1, sl / 0.8) : 0, bob = e.mv ? Math.abs(Math.sin(t * 5)) * 0.06 : 0, jit = st === 'wake' ? Math.sin(t * 50) * 0.03 : 0;
  box(x - 0.42 + jit, y + 0.08, 1, 0.26, 0.26, 0.5 * rise, MAT.stone, L); box(x + 0.08, y - 0.4, 1, 0.26, 0.26, 0.5 * rise, MAT.stone, L);
  var z0 = 1 + 0.5 * rise + bob;
  box(x - 0.45 + jit, y - 0.4, z0, 0.9, 0.8, 0.72 * rise, MAT.stone, L);
  octa(x + 0.02, y + 0.44, z0 + 0.22, 0.34, 0.11, MAT.gold, Math.max(Lh, 0.55 + 0.3 * Math.sin(t * 4)));
  box(x - 0.18, y - 0.18, z0 + 0.72 * rise, 0.36, 0.34, 0.3, MAT.stone, L);
  var hc = P(x + 0.18, y + 0.16, z0 + 0.72 * rise + 0.17); ctx.fillStyle = e.hurt > 0 ? '#FFFFFF' : '#F9CD80'; ctx.fillRect(hc[0] - 4, hc[1] - 1.5, 3, 3); ctx.fillRect(hc[0] + 2, hc[1] - 0.5, 3, 3);
  var az = z0 + 0.25 + up * 1.0 - (sl >= 1.05 && sl < 1.5 ? 0.35 : 0);
  box(x - 0.95, y + 0.25, az, 0.32, 0.32, 0.55, MAT.stone, L); box(x + 0.25, y - 0.95, az, 0.32, 0.32, 0.55, MAT.stone, L); };
CART.kite = function (e, L) { var z = 1 + (e.z || 0), c = P(e.x, e.y, z), k = S / 34, f = e.fx < 0 ? -1 : 1, fly = e.st === 'fly' || e.st === 'land' || e.z > 0.05;
  ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(f, 1);
  if (fly) { var w = Math.sin(G.now * 18 + e.id) * 7 * k; fpoly([[-2 * k, -6 * k], [-11 * k, -7 * k - w], [-5 * k, -3 * k]], col('#BFE9E4', L)); fpoly([[-6 * k, -4 * k], [6 * k, -7 * k], [9 * k, -5 * k], [0, -2 * k]], col('#FFFFFF', L)); fpoly([[-6 * k, -4 * k], [-10 * k, -2 * k], [-9 * k, -5.5 * k]], col('#7DD0CA', L)); fpoly([[1 * k, -6 * k], [8 * k, -9 * k - w * 0.8], [5 * k, -4 * k]], col('#E9FBF8', L)); fpoly([[9 * k, -5 * k], [12 * k, -5 * k], [9 * k, -4 * k]], col('#F2B95E', L)); }
  else { var pk = e.mv ? 0 : Math.max(0, Math.sin(G.now * 3 + e.id)) * 2.4 * k; ctx.strokeStyle = col('#E3AB64', L); ctx.lineWidth = 1 * k; ctx.beginPath(); ctx.moveTo(-1 * k, -2 * k); ctx.lineTo(-1 * k, 0); ctx.moveTo(1.5 * k, -2 * k); ctx.lineTo(1.5 * k, 0); ctx.stroke();
    fpoly([[-7 * k, -5 * k], [3 * k, -9 * k], [6 * k, -5 * k], [0, -2 * k]], col('#FFFFFF', L)); fpoly([[-7 * k, -5 * k], [3 * k, -9 * k], [0, -5.5 * k]], col('#BFE9E4', L)); fpoly([[-7 * k, -5 * k], [-11 * k, -4 * k], [-10 * k, -7 * k]], col('#7DD0CA', L));
    disc(5 * k, -9 * k + pk, 2.6 * k, col('#FFFFFF', L)); fpoly([[7 * k, -9.5 * k + pk], [10 * k, -8.5 * k + pk], [7 * k, -8 * k + pk]], col('#F2B95E', L)); disc(5.6 * k, -9.6 * k + pk, 0.7 * k, '#3B3150'); }
  ctx.restore(); };
CART.wisp = function (e, L) { var c = P(e.x, e.y, 1 + (e.z || 0)), k = S / 34, t = G.now * 4 + e.id, a = e.fade == null ? 1 : e.fade, cast = e.cast > 0;
  ctx.save(); ctx.globalAlpha *= a; ctx.save(); ctx.globalCompositeOperation = 'lighter'; var g = ctx.createRadialGradient(c[0], c[1] - 6 * k, 0, c[0], c[1] - 6 * k, (cast ? 26 : 18) * k); g.addColorStop(0, 'rgba(170,230,255,' + (cast ? 0.55 : 0.35) + ')'); g.addColorStop(1, 'rgba(120,160,255,0)'); ctx.fillStyle = g; ctx.fillRect(c[0] - 30 * k, c[1] - 36 * k, 60 * k, 60 * k); ctx.restore();
  var s1 = Math.sin(t * 2) * 2 * k; fpoly([[c[0] + s1, c[1] - 18 * k], [c[0] + 7 * k, c[1] - 5 * k], [c[0], c[1] + 3 * k], [c[0] - 7 * k, c[1] - 5 * k]], e.hurt > 0 ? '#FFFFFF' : '#BDEFF5');
  fpoly([[c[0] + s1 * 0.5, c[1] - 12 * k], [c[0] + 3.6 * k, c[1] - 4 * k], [c[0], c[1]], [c[0] - 3.6 * k, c[1] - 4 * k]], '#FFFFFF');
  ctx.fillStyle = '#14123A'; ctx.fillRect(c[0] - 2.6 * k, c[1] - 7 * k, 1.6 * k, 2 * k); ctx.fillRect(c[0] + 1.1 * k, c[1] - 7 * k, 1.6 * k, 2 * k);
  for (var i = 0; i < 3; i++) { var yy = c[1] + 4 * k + ((t * 3 + i * 7) % 12) * k; ctx.globalAlpha = a * (1 - ((t * 3 + i * 7) % 12) / 12); ctx.fillStyle = '#D6F3F2'; ctx.fillRect(c[0] + Math.sin(t + i) * 4 * k, yy, 1.6 * k, 1.6 * k); }
  ctx.restore(); };
var HOUND_SHAPE = [[0.96, -0.6], [0.8, -0.76], [0.7, -0.95], [0.62, -0.8], [0.53, -0.98], [0.46, -0.76], [0.3, -0.62], [-0.5, -0.6], [-0.74, -0.72], [-0.98, -0.9], [-0.8, -0.56], [-0.68, -0.42], [-0.66, 0], [-0.55, 0], [-0.5, -0.3], [-0.38, -0.3], [-0.36, 0], [-0.25, 0], [-0.22, -0.32], [0.28, -0.32], [0.3, 0], [0.41, 0], [0.44, -0.3], [0.52, -0.3], [0.55, 0], [0.66, 0], [0.67, -0.4], [0.92, -0.48]];
CART.hound = function (e, L) { var c = P(e.x, e.y, 1), hh = 0.6 * S, f = e.fx < 0 ? -1 : 1, run = e.mv ? Math.sin(G.now * 16 + e.id) : 0;
  ctx.save(); ctx.globalAlpha *= e.fade == null ? 1 : e.fade; ctx.translate(c[0], c[1] - Math.abs(run) * 2.5); ctx.scale(f * (e.st === 'lunge' ? 1.18 : 1), e.st === 'wind' ? 0.88 : 1);
  starHole(0, 0, hh, HOUND_SHAPE, e.id, [[0.74, -0.7, 0.1]], { flash: e.hurt > 0 }); ctx.restore(); };
var HUSK_SHAPE = [[0, -1], [0.09, -0.95], [0.12, -0.84], [0.3, -0.8], [0.42, -0.66], [0.47, -0.4], [0.53, -0.1], [0.44, -0.06], [0.38, -0.3], [0.3, -0.2], [0.28, 0], [0.12, 0], [0.06, -0.14], [-0.06, -0.14], [-0.12, 0], [-0.28, 0], [-0.3, -0.2], [-0.38, -0.3], [-0.44, -0.06], [-0.53, -0.1], [-0.47, -0.4], [-0.42, -0.66], [-0.3, -0.8], [-0.12, -0.84], [-0.09, -0.95]];
CART.husk = function (e, L) { var c = P(e.x, e.y, 1), hh = 2.7 * S * (e.rise == null ? 1 : e.rise), sl = e.st === 'slam' ? e.t : 0, sy = sl && sl < 0.9 ? 1 + sl * 0.14 : 1;
  ctx.save(); ctx.globalAlpha *= e.fade == null ? 1 : e.fade; ctx.translate(c[0], c[1]); ctx.scale(1, sy); starHole(0, 0, hh, HUSK_SHAPE, e.id + 9, [[0.04, -0.89, 0.045], [-0.04, -0.89, 0.045]], { flash: e.hurt > 0 }); ctx.restore(); };
// projectiles
CART.dart = function (e) { var c = P(e.x, e.y, 1 + (e.z || 0.6)), sx = (e.vx - e.vy) * 0.866, sy = (e.vx + e.vy) * 0.5, n = Math.hypot(sx, sy) || 1, ux = sx / n, uy = sy / n, k = S / 34;
  ctx.strokeStyle = '#8C5E58'; ctx.lineWidth = 1.6 * k; ctx.beginPath(); ctx.moveTo(c[0] - ux * 9 * k, c[1] - uy * 9 * k); ctx.lineTo(c[0] + ux * 5 * k, c[1] + uy * 5 * k); ctx.stroke();
  fpoly([[c[0] + ux * 9 * k, c[1] + uy * 9 * k], [c[0] + ux * 4 * k - uy * 2 * k, c[1] + uy * 4 * k + ux * 2 * k], [c[0] + ux * 4 * k + uy * 2 * k, c[1] + uy * 4 * k - ux * 2 * k]], e.poison ? '#B9E77D' : '#C9C3DC');
  fpoly([[c[0] - ux * 9 * k, c[1] - uy * 9 * k], [c[0] - ux * 12 * k - uy * 3 * k, c[1] - uy * 12 * k + ux * 3 * k], [c[0] - ux * 6 * k, c[1] - uy * 6 * k]], '#7DD0CA'); };
CART.flask = function (e) { var c = P(e.x, e.y, 1.1 + (e.z || 0)), k = S / 34; ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(G.now * 12);
  ctx.globalCompositeOperation = 'lighter'; var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 12 * k); g.addColorStop(0, 'rgba(255,220,140,0.6)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-12 * k, -12 * k, 24 * k, 24 * k); ctx.globalCompositeOperation = 'source-over';
  fpoly([[-4 * k, -1 * k], [4 * k, -1 * k], [3 * k, 5 * k], [-3 * k, 5 * k]], '#F9CD80'); ctx.fillStyle = '#C9C3DC'; ctx.fillRect(-1.5 * k, -5 * k, 3 * k, 4 * k); ctx.restore(); };
CART.bolt = function (e) { var c = P(e.x, e.y, 1.6), g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 11); g.addColorStop(0, 'rgba(200,245,255,0.95)'); g.addColorStop(1, 'rgba(120,180,255,0)'); ctx.fillStyle = g; ctx.fillRect(c[0] - 11, c[1] - 11, 22, 22); disc(c[0], c[1], 3, '#FFFFFF'); };
CART.rock = function (e) { box(e.x - 0.14, e.y - 0.14, 1 + (e.z || 0), 0.28, 0.28, 0.26, MAT.stone, 0); };
var CSIZE = { tuft: [0.75, 1.0], weaver: [0.6, 0.75], hum: [0.3, 1.0], snapper: [0.5, 0.55], cairn: [1.1, 2.3], kite: [0.4, 0.55], wisp: [0.4, 1.4], hound: [0.65, 0.75], husk: [1.5, 2.8] };
// ground telegraphs: where the slams and rocks will land
function drawTelegraphs() {
  G.ents.forEach(function (e) {
    if (e.type === 'cairn' && e.st === 'slam' && e.t < 1.05) ring(e.x, e.y, (e.slamR || 2.3) * Math.min(1, e.t / 0.9), e.slamR || 2.3, 'rgba(255,160,110,');
    else if (e.type === 'husk' && e.st === 'slam' && e.t < 0.9) ring(e.x, e.y, 1.9 * Math.min(1, e.t / 0.8), 1.9, 'rgba(190,175,255,');
    else if (e.type === 'rock') ring(e.tx, e.ty, 1.1 * clamp(1 - e.life / e.T0, 0, 1), 1.1, 'rgba(255,170,120,');
    else if (e.type === 'tuft' && e.st === 'wind') { var c0 = P(e.x, e.y, 1), c1 = P(e.x + e.ldx * 3.4, e.y + e.ldy * 3.4, 1); ctx.strokeStyle = 'rgba(255,150,110,0.45)'; ctx.lineWidth = 0.6 * S; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.stroke(); }
  });
  function ring(x, y, r, R, rgba) { var c = P(x, y, 1); ctx.fillStyle = rgba + '0.18)'; ctx.beginPath(); ctx.ellipse(c[0], c[1], R * 1.2247 * S, R * 0.7071 * S, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba + '0.32)'; ctx.beginPath(); ctx.ellipse(c[0], c[1], r * 1.2247 * S, r * 0.7071 * S, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = rgba + '0.8)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(c[0], c[1], R * 1.2247 * S, R * 0.7071 * S, 0, 0, TAU); ctx.stroke(); }
}
PROP.chest = function (o, L) { var x = o.x - 0.36, y = o.y - 0.28; box(x, y, 1, 0.72, 0.56, 0.46, MAT.wood, L); box(x - 0.02, y - 0.02, 1.46, 0.76, 0.6, 0.1, MAT.trunk, L);
  var a = P(x + 0.72, y + 0.12, 1.08), b = P(x + 0.72, y + 0.44, 1.08), c = P(x + 0.72, y + 0.12, 1.38), d = P(x + 0.72, y + 0.44, 1.38); ctx.strokeStyle = col('#C98F76', L); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.stroke();
  var m = P(x + 0.72, y + 0.28, 1.4); ctx.fillStyle = col('#F2B95E', L); ctx.fillRect(m[0] - 2, m[1] - 2, 4, 5); };

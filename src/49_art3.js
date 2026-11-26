// ============================================================
// ART, PART 3: the story's places and the companion
// ============================================================
PROP.shrine = function (o, L) { var x = o.x, y = o.y, fc = FLAMES[o.kind].c, taken = G && G.story && G.story.flames[o.kind], t = G ? G.now : 0;
  box(x - 0.78, y - 0.78, 1, 1.56, 1.56, 0.16, MAT.plaza, L); box(x - 0.56, y - 0.56, 1.16, 1.12, 1.12, 0.16, MAT.plazaB, L);
  box(x - 0.24, y - 0.24, 1.32, 0.48, 0.48, 0.95, MAT.cream, L); box(x - 0.38, y - 0.38, 2.27, 0.76, 0.76, 0.12, MAT.gold, L);
  var m = P(x + 0.24, y, 1.8); ctx.strokeStyle = col(fc[0], L); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(m[0] - 0.12 * S, m[1] + 0.06 * S, 0.12 * S, 0, TAU); ctx.stroke();
  var ang = { morning: -2.2, noon: -1.57, dusk: -0.9, midnight: 1.57 }[o.kind]; ctx.beginPath(); ctx.moveTo(m[0] - 0.12 * S, m[1] + 0.06 * S); ctx.lineTo(m[0] - 0.12 * S + Math.cos(ang) * 0.1 * S, m[1] + 0.06 * S + Math.sin(ang) * 0.1 * S); ctx.stroke();
  var c = P(x, y, 2.42);
  if (!taken) { var a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * (0.35 + 0.15 * Math.sin(t * 2 + o.id)); flame(c[0], c[1], S / 28, 0.95, fc); ctx.globalAlpha = a0; }
  else { disc(c[0], c[1] - 2, 2.2, col('#FFF1C4', L)); }
  if (G && G.vigil && G.vigil.o === o) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; var g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], S * 1.6); g.addColorStop(0, 'rgba(180,170,255,0.5)'); g.addColorStop(1, 'rgba(120,110,255,0)'); ctx.fillStyle = g; ctx.fillRect(c[0] - 1.6 * S, c[1] - 1.6 * S, 3.2 * S, 3.2 * S); ctx.restore(); } };
PROP.echo = function (o, L) { var x = o.x, y = o.y, read = o.vis === 'read', t = G ? G.now : 0, gl = read ? 0.35 : 0.6 + 0.4 * Math.sin(t * 2.4 + o.id);
  box(x - 0.26, y - 0.26, 1, 0.52, 0.52, 0.14, MAT.stone, L); box(x - 0.14, y - 0.14, 1.14, 0.28, 0.28, 1.4, MAT.cream, L);
  var a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * gl; ctx.strokeStyle = '#5CC7C0'; ctx.lineWidth = 1.6;
  for (var i = 0; i < 3; i++) { var z = 1.45 + i * 0.32, p1 = P(x + 0.14, y - 0.1, z), p2 = P(x + 0.14, y + 0.1, z + 0.1); ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); }
  var c = P(x, y, 2.85); ctx.strokeStyle = '#7FE0DA'; ctx.beginPath(); ctx.ellipse(c[0], c[1] + Math.sin(t * 2 + o.id) * 2, 0.26 * S, 0.13 * S, 0, 0, TAU); ctx.stroke();
  if (!read) { ctx.globalCompositeOperation = 'lighter'; var g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], S * 0.6); g.addColorStop(0, 'rgba(130,230,225,0.45)'); g.addColorStop(1, 'rgba(130,230,225,0)'); ctx.fillStyle = g; ctx.fillRect(c[0] - S * 0.6, c[1] - S * 0.6, S * 1.2, S * 1.2); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalAlpha = a0; };
PROP.broodnest = function (o, L) { var c = P(o.x, o.y, 1), k = S / 34; ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1.85, 1.85); ctx.translate(-c[0], -c[1]); PROP.nest(o, L); ctx.restore();
  var cy = c[1] - 1.75 * S; ctx.fillStyle = col('#3B2C52', L); ctx.beginPath(); ctx.ellipse(c[0] + shakeOf(o), cy + 0.62 * S, 0.24 * S, 0.14 * S, 0, 0, TAU); ctx.fill();
  [[-0.08, 0.6], [0.04, 0.58], [0.12, 0.62]].forEach(function (q) { disc(c[0] + q[0] * S, cy + q[1] * S, 1.4 * k, '#FF8FA0'); }); };
var _flame0 = flame;
flame = function (cx, cy, k, f, pal) { if (!pal) return _flame0(cx, cy, k, f);
  var t = G ? G.now : 0, w = 1 + 0.08 * Math.sin(t * 13 + cx), fl = [[pal[0], 16, 30], [pal[1], 11, 23], [pal[2], 6, 13]];
  fl.forEach(function (q, i) { var hh = q[2] * k * f * (i ? 1 : w), ww = q[1] * k * Math.max(0.5, f); ctx.beginPath(); ctx.moveTo(cx + Math.sin(t * 7 + i) * k, cy - hh); ctx.lineTo(cx + ww * 0.62, cy - hh * 0.3); ctx.lineTo(cx, cy + 2); ctx.lineTo(cx - ww * 0.62, cy - hh * 0.3); ctx.closePath(); ctx.fillStyle = q[0]; ctx.fill(); }); };
var _brazier0 = PROP.brazier;
PROP.brazier = function (o, L) { if (!o.flame) return _brazier0(o, L); var x = o.x, y = o.y;
  box(x - 0.08, y - 0.08, 1, 0.16, 0.16, 0.7, MAT.iron, L); box(x - 0.34, y - 0.34, 1.7, 0.68, 0.68, 0.2, MAT.gold, Math.max(L, 0.7));
  var c = P(x, y, 1.9); flame(c[0], c[1], S / 26, 1.15, FLAMES[o.flame].c); };
// the companion, and the glow of a woken Gnomon
function drawStoryFx() {
  var s = G.story; if (!s) return; var k = S / 34;
  if (s.gnomon && G.boss_isle) { var gc = P(G.boss_isle.cx, G.boss_isle.cy, 8.0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; var g = ctx.createRadialGradient(gc[0], gc[1], 0, gc[0], gc[1], S * 2.4); g.addColorStop(0, 'rgba(255,226,150,' + (0.45 + 0.15 * Math.sin(G.now * 2)) + ')'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(gc[0] - 2.4 * S, gc[1] - 2.4 * S, 4.8 * S, 4.8 * S); ctx.restore(); }
  if (G.vigil) { var v = G.vigil, c0 = P(v.o.x, v.o.y, 1), rx = 3.7 * 1.2247 * S, ry = 3.7 * 0.7071 * S; ctx.save(); ctx.strokeStyle = 'rgba(190,180,255,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -G.now * 20; ctx.beginPath(); ctx.ellipse(c0[0], c0[1], rx, ry, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(c0[0], c0[1], rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + TAU * v.t / v.need); ctx.stroke(); ctx.restore(); }
  var t = G.tick; if (!t || G.sleep) return; var c = P(t.x, t.y, t.z), fl = 0.85 + 0.15 * Math.sin(G.now * 9);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; var g2 = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], 17 * k); g2.addColorStop(0, 'rgba(255,230,170,0.6)'); g2.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g2; ctx.fillRect(c[0] - 17 * k, c[1] - 17 * k, 34 * k, 34 * k); ctx.restore();
  fpoly([[c[0] + Math.sin(G.now * 6) * 1.5 * k, c[1] - 10 * k * fl], [c[0] + 4 * k, c[1] - 1 * k], [c[0], c[1] + 3.6 * k], [c[0] - 4 * k, c[1] - 1 * k]], '#FFD98A');
  fpoly([[c[0], c[1] - 6 * k], [c[0] + 2.6 * k, c[1]], [c[0], c[1] + 2.6 * k], [c[0] - 2.6 * k, c[1]]], '#FFFBEA');
  ctx.fillStyle = '#5B4562'; ctx.fillRect(c[0] - 1.7 * k, c[1] - 1.6 * k, 1.1 * k, 1.5 * k); ctx.fillRect(c[0] + 0.6 * k, c[1] - 1.6 * k, 1.1 * k, 1.5 * k);
  t.sx = c[0]; t.sy = c[1];
}
FLAME_ORDER.forEach(function (kd) { ICON2['flame_' + kd] = function (k) { var c = FLAMES[kd].c; fpoly([[0, -11 * k], [7 * k, 1 * k], [0, 9 * k], [-7 * k, 1 * k]], c[0]); fpoly([[0, -6 * k], [4.2 * k, 2 * k], [0, 7 * k], [-4.2 * k, 2 * k]], c[1]); fpoly([[0, -1 * k], [2 * k, 3 * k], [0, 5.5 * k], [-2 * k, 3 * k]], c[2]); }; });

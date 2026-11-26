// ============================================================
// UI, PART 3: the story on screen. Quest tracker, companion speech,
// intro, echo cards, journal, shrine offering, vigil, zones, epilogue
// ============================================================
UI.journal = null; UI.echoCard = null; UI.intro = null; UI.zone = null;
function urgentHint() {
  var p = G.p, hounds = G.ents.some(function (e) { return e.type === 'hound' && !e.dead; });
  if (G.eclipse) return ['Unmake Umbra · lure it into the Hour Flames', 1];
  if (G.vigil) return null;
  var h = p.haven, low = h && !h.f.flame && h.f.t !== 'sunlamp' && h.f.t !== 'brazier' && h.f.fuel < 14;
  if (h && h.watch && low) return ['Your fire is fading · feed it before the ring closes', 2];
  if (h && (h.watch || hounds)) return ['Safe in the firelight · nothing crosses the ring', 1];
  if (hounds) return ['Gloam hounds! · get into firelight, or fight', 2];
  if (G.wave && G.wave.warned) return [h ? 'A pack is coming · stay inside the firelight' : 'A pack is coming · get to a fire, or get a weapon', 2];
  if (G.night && lightAt(p.x, p.y) < 0.12) return ['Find light · the dark is unmaking you', 2];
  if (!G.night && G.t > PH_DUSK - 0.04 && G.day <= 3) return ['Dusk is coming · stay close to a fire', 1];
  if (p.hunger < 25) return ['You are starving · eat something', 2];
  return null;
}
function flameRow(x, y, k, dark, big) { FLAME_ORDER.forEach(function (q, i) { var st = G.story.flames[q], cx = x + i * (big ? 96 : 22) * k; ctx.globalAlpha = st ? 1 : 0.28; icon('flame_' + q, cx, y, (big ? 11 : 7.5) * k); ctx.globalAlpha = 1;
  if (st === 'set') disc(cx + 6 * k, y + 5 * k, 3 * k, '#5CB4B0'); if (big) txt(FLAMES[q].n.replace('Flame of ', ''), cx + 14 * k, y + 4 * k, 11.5 * k, st ? INK : FADED, 700); }); }
function goalHUD(k) {
  if (G.mode !== 'play' || G.tab || G.cookUI || G.chestUI || G.shrineUI || !G.story) return;
  var s = G.story, c = CHAPTERS[s.ch], x = 104 * k, y = 92 * k, dark = G.pt > 0.5, ink = dark ? '#EDE8FF' : INK, fad = dark ? 'rgba(237,232,255,0.55)' : FADED;
  var rows = c.obj.map(function (o) { var d = !!o[1](); return [o[0] + (o[2] && !d ? '  ·  ' + o[2]() : ''), d]; }), u = urgentHint(), fl = s.ch >= 2 && s.ch <= 3;
  ctx.font = '600 ' + Math.round(11.5 * k) + 'px ' + FONT; var w = 220 * k; rows.forEach(function (r) { w = Math.max(w, ctx.measureText(r[0]).width + 48 * k); }); if (u) { ctx.font = '700 ' + Math.round(11.5 * k) + 'px ' + FONT; w = Math.max(w, ctx.measureText(u[0]).width + 48 * k); }
  var h = 30 * k + rows.length * 17 * k + (u ? 24 * k : 0) + (fl ? 22 * k : 0);
  var ba = G.banner ? clamp(Math.min(G.banner.t * 1.2, (3.6 - G.banner.t) * 2.5), 0, 1) : 0; ctx.globalAlpha = 1 - ba * 0.8;
  ctx.fillStyle = dark ? 'rgba(20,16,50,0.45)' : 'rgba(255,247,238,0.66)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12 * k); ctx.fill();
  var yy = y + 17 * k;
  if (u) { var pulse = 0.55 + 0.45 * Math.sin(G.now * (u[1] === 2 ? 9 : 4)); disc(x + 15 * k, yy - 4 * k, 3.6 * k, u[1] === 2 ? 'rgba(255,110,110,' + pulse + ')' : 'rgba(242,185,94,' + pulse + ')'); txt(u[0], x + 26 * k, yy, 11.5 * k, u[1] === 2 ? (dark ? '#FFB3B3' : '#B5534B') : ink, 700); yy += 24 * k; }
  txt('CHAPTER ' + c.n + ' · ' + c.title.toUpperCase(), x + 14 * k, yy, 9.5 * k, fad, 700, 'left', 1.5); yy += 17 * k;
  rows.forEach(function (r) { if (r[1]) txt('✓', x + 15 * k, yy, 11.5 * k, '#5CB4B0', 700); else { ctx.strokeStyle = ink; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.arc(x + 19 * k, yy - 4 * k, 3.6 * k, 0, TAU); ctx.stroke(); } txt(r[0], x + 30 * k, yy, 11.5 * k, r[1] ? fad : ink, 600); yy += 17 * k; });
  if (fl) flameRow(x + 22 * k, yy, k, dark); ctx.globalAlpha = 1;
  region(x, y, w, h, function () { UI.journal = 'story'; sfx('tick'); }, 'Journal (J) · the story so far');
}
function tickBubble(k) { var t = G.tick; if (!t || !t.line || t.sx == null || G.mode !== 'play' || UI.intro || G.tab || G.cookUI || G.chestUI || G.shrineUI) return;
  var lines = wrapText(t.line, 250 * k, 12 * k, 600), w = 0; ctx.font = '600 ' + Math.round(12 * k) + 'px ' + FONT; lines.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); }); w += 26 * k;
  var h = lines.length * 16 * k + 26 * k, x = clamp(t.sx - w / 2, 10 * k, VW - w - 10 * k), y = t.sy - 26 * k - h; if (y < 130 * k) y = t.sy + 22 * k;
  ctx.globalAlpha = clamp(t.lt * 2, 0, 1); sh(true); ctx.fillStyle = 'rgba(255,250,240,0.97)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12 * k); ctx.fill(); sh(false);
  var tx = clamp(t.sx, x + 14 * k, x + w - 14 * k); if (y < t.sy) fpoly([[tx - 6 * k, y + h - 1], [tx + 6 * k, y + h - 1], [t.sx, t.sy - 12 * k]], 'rgba(255,250,240,0.97)'); else fpoly([[tx - 6 * k, y + 1], [tx + 6 * k, y + 1], [t.sx, t.sy + 10 * k]], 'rgba(255,250,240,0.97)');
  txt('TICK', x + 13 * k, y + 15 * k, 8.5 * k, '#D08A3C', 700, 'left', 2); lines.forEach(function (l, i) { txt(l, x + 13 * k, y + 30 * k + i * 16 * k, 12 * k, INK, 600); }); ctx.globalAlpha = 1; }
function nextIntro() { var it = UI.intro; if (!it) return; if (it.i < INTRO.length - 1) { it.i++; it.start = performance.now(); sfx('tick'); } else endIntro(); }
function endIntro() { UI.intro = null; banner('Chapter I · ' + CHAPTERS[0].title, CHAPTERS[0].sub); sfx('dawn'); }
function introOverlay(k) { var it = UI.intro; if (!it) return; region(0, 0, VW, VH, function () { nextIntro(); });
  var t = (performance.now() - it.start) / 1000; ctx.fillStyle = 'rgba(12,10,36,0.8)'; ctx.fillRect(0, 0, VW, VH);
  if (it.i === 0) { ctx.globalAlpha = clamp(t * 1.2, 0, 1); logo(VH * 0.24, k, 54); txt('THE UNMADE HOUR', VW / 2, VH * 0.24 + 36 * k, 13 * k, '#F9CD80', 700, 'center', 6); }
  ctx.globalAlpha = clamp((t - 0.25) * 1.4, 0, 1); var lines = wrapText(INTRO[it.i], 620 * k, 21 * k, 400);
  lines.forEach(function (l, j) { txt(l, VW / 2, VH * 0.48 + (j - (lines.length - 1) / 2) * 32 * k, 21 * k, '#FFF4E6', 400, 'center', 0.3); });
  ctx.globalAlpha = 1; for (var j = 0; j < INTRO.length; j++) disc(VW / 2 + (j - 1) * 16 * k, VH * 0.66, 3.5 * k, j === it.i ? '#F2B95E' : 'rgba(255,244,230,0.3)');
  txt('Click to continue · Esc to skip', VW / 2, VH - 56 * k, 12 * k, 'rgba(255,244,230,0.55)', 600, 'center', 1); }
function echoCard(k) { var e = UI.echoCard; if (!e) return; region(0, 0, VW, VH, function () {}); shade(0.55);
  var w = Math.min(VW - 40, 560 * k), lines = wrapText(e.text, w - 90 * k, 17 * k, 400), h = 176 * k + lines.length * 27 * k, x = VW / 2 - w / 2, y = VH / 2 - h / 2;
  card(x, y, w, h, 18 * k); ctx.strokeStyle = '#5CC7C0'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.ellipse(VW / 2, y + 30 * k, 16 * k, 8 * k, 0, 0, TAU); ctx.stroke();
  txt('ECHO · ' + e.isle.toUpperCase(), VW / 2, y + 64 * k, 12 * k, '#2F7472', 700, 'center', 3);
  lines.forEach(function (l, i) { txt(l, VW / 2, y + 102 * k + i * 27 * k, 17 * k, INK, 400, 'center'); });
  txt('— the Keepers, long ago · echoes ' + echoCount() + ' / 8', VW / 2, y + h - 66 * k, 11.5 * k, FADED, 600, 'center', 0.5);
  button(VW / 2 - 70 * k, y + h - 50 * k, 140 * k, 36 * k, 'CLOSE', function () { UI.echoCard = null; if (e.first) say(echoCount() >= 8 ? 'All eight echoes. Now I remember everything. So do the isles.' : 'echo'); }, true); }
function shrinePanel(k) { var o = G.shrineUI; if (!o || o.dead || dist(o.x, o.y, G.p.x, G.p.y) > 3.4) { G.shrineUI = null; return; }
  var c = SHRINE.morning.cost, ids = Object.keys(c), w = 430 * k, rowH = 40 * k, intro = wrapText('What are mornings made of? Birdsong, blossoms and something sweet. Lay them on the stone and the first hour returns.', w - 48 * k, 12.5 * k), h = 132 * k + intro.length * 17 * k + ids.length * (rowH + 4 * k), x = VW / 2 - w / 2, y = VH / 2 - h / 2 - 20 * k;
  card(x, y, w, h); region(x, y, w, h, null); icon('flame_morning', x + 34 * k, y + 34 * k, 13 * k);
  txt('SHRINE OF MORNING', x + 58 * k, y + 39 * k, 14 * k, INK, 700, 'left', 3); button(x + w - 46 * k, y + 14 * k, 30 * k, 30 * k, '×', function () { G.shrineUI = null; });
  var yy = y + 72 * k; intro.forEach(function (l) { txt(l, x + 24 * k, yy, 12.5 * k, INK, 500); yy += 17 * k; }); yy += 6 * k;
  ids.forEach(function (id) { var have = invCount(id), need = c[id], ok = have >= need; ctx.fillStyle = ok ? 'rgba(92,180,176,0.12)' : 'rgba(236,140,125,0.14)'; ctx.beginPath(); ctx.roundRect(x + 16 * k, yy, w - 32 * k, rowH, 10 * k); ctx.fill();
    icon(id, x + 36 * k, yy + rowH / 2, 8.5 * k); txt(ITEMS[id].n, x + 56 * k, yy + 16 * k, 13 * k, INK, 700); txt(have + ' / ' + need, x + w - 28 * k, yy + 16 * k, 13 * k, ok ? OKC : BADC, 700, 'right'); txt(SRC[id] || '', x + 56 * k, yy + 31 * k, 10.5 * k, FADED, 500); yy += rowH + 4 * k; });
  if (hasCost(c)) button(x + 24 * k, yy + 8 * k, w - 48 * k, 40 * k, 'OFFER', offerMorning, true); else { ctx.fillStyle = 'rgba(91,69,98,0.1)'; ctx.beginPath(); ctx.roundRect(x + 24 * k, yy + 8 * k, w - 48 * k, 40 * k, 20 * k); ctx.fill(); txt('GATHER THE OFFERING', VW / 2, yy + 34 * k, 13 * k, FADED, 700, 'center', 1.5); } }
function storyHUD(k) {
  var z = UI.zone; if (z && !G.boss && !G.vigil && G.mode === 'play') { z.t = 3.2 - (performance.now() - z.start) / 1000; if (z.t <= 0) UI.zone = null; else { var a = Math.min(1, z.t, (3.2 - z.t) * 2.5), dark = G.pt > 0.5; ctx.globalAlpha = a; txt(z.name.toUpperCase(), VW / 2, 62 * k, 18 * k, dark ? '#FFF4E6' : INK, 300, 'center', 7 * k); if (z.sub) txt(z.sub, VW / 2, 84 * k, 11.5 * k, dark ? 'rgba(255,244,230,0.75)' : FADED, 600, 'center', 1); ctx.globalAlpha = 1; } }
  var q = G.msPop; if (q && q.length) { var m = q[0]; if (!m.start) m.start = performance.now(); m.t = 3.4 - (performance.now() - m.start) / 1000; if (m.t <= 0) q.shift(); else { var a2 = Math.min(1, m.t * 2, (3.4 - m.t) * 3), w = 250 * k, x = VW - w - 20 * k, y = 262 * k; ctx.globalAlpha = a2; ctx.fillStyle = 'rgba(20,16,40,0.85)'; ctx.beginPath(); ctx.roundRect(x, y, w, 54 * k, 12 * k); ctx.fill();
    disc(x + 26 * k, y + 27 * k, 13 * k, '#F2B95E'); txt('★', x + 26 * k, y + 32 * k, 13 * k, '#3B2440', 700, 'center'); txt('MILESTONE · ' + m.n.toUpperCase(), x + 48 * k, y + 23 * k, 10 * k, '#F9CD80', 700, 'left', 1.5); txt(m.d, x + 48 * k, y + 40 * k, 11.5 * k, '#FFF6EC', 500); ctx.globalAlpha = 1; } }
  tickBubble(k);
}
var _bossBar0 = bossBar;
bossBar = function (k) {
  if (G.boss) return _bossBar0(k);
  if (G.vigil) { var v = G.vigil, w = 380 * k, x = VW / 2 - w / 2, y = 38 * k; ctx.fillStyle = 'rgba(10,8,30,0.55)'; ctx.beginPath(); ctx.roundRect(x - 16 * k, y - 26 * k, w + 32 * k, 66 * k, 14 * k); ctx.fill();
    txt('THE VIGIL · STAY IN THE CIRCLE', VW / 2, y - 6 * k, 12 * k, '#E8E4FF', 700, 'center', 3); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(x, y, w, 10 * k, 5 * k); ctx.fill();
    ctx.fillStyle = '#C9C2FF'; ctx.beginPath(); ctx.roundRect(x, y, w * clamp(v.t / v.need, 0, 1), 10 * k, 5 * k); ctx.fill(); txt(Math.ceil(v.need - v.t) + 's until the flame comes', VW / 2, y + 28 * k, 11 * k, 'rgba(232,228,255,0.8)', 600, 'center', 1); return; }
  var e = null, bd = 14; G.ents.forEach(function (q) { if (q.elite && !q.dead && !(q.type === 'cairn' && q.st === 'dormant')) { var d = dist(q.x, q.y, G.p.x, G.p.y); if (d < bd) { bd = d; e = q; } } }); if (!e) return;
  var w2 = 420 * k, x2 = VW / 2 - w2 / 2, y2 = 38 * k; ctx.fillStyle = 'rgba(20,16,40,0.6)'; ctx.beginPath(); ctx.roundRect(x2 - 16 * k, y2 - 26 * k, w2 + 32 * k, 50 * k, 14 * k); ctx.fill();
  txt(ELITE[e.elite].n.toUpperCase(), VW / 2, y2 - 6 * k, 12 * k, '#FFF4E6', 700, 'center', 3); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(x2, y2, w2, 10 * k, 5 * k); ctx.fill();
  var g = ctx.createLinearGradient(x2, 0, x2 + w2, 0); g.addColorStop(0, '#EC8C7D'); g.addColorStop(1, '#F9CD80'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x2, y2, w2 * clamp(e.hp / e.max, 0, 1), 10 * k, 5 * k); ctx.fill();
};
function journalCard(k) {
  var tab = UI.journal; if (!tab) return; region(0, 0, VW, VH, function () {}); shade(0.6); var s = G.story;
  var w = Math.min(VW - 40, 740 * k), h = Math.min(VH - 30, 540 * k), x = VW / 2 - w / 2, y = VH / 2 - h / 2; card(x, y, w, h, 18 * k);
  txt('JOURNAL', x + 28 * k, y + 42 * k, 16 * k, INK, 700, 'left', 3); var msn = 0; for (var m in s.ms) msn++;
  var tabs = [['story', 'Story'], ['echoes', 'Echoes ' + echoCount() + '/8'], ['milestones', 'Milestones ' + msn + '/' + MILESTONES.length]], tx = x + 170 * k;
  tabs.forEach(function (t) { ctx.font = '700 ' + Math.round(11 * k) + 'px ' + FONT; var tw = ctx.measureText(t[1].toUpperCase()).width + 26 * k, on = tab === t[0]; ctx.fillStyle = on ? '#F2B95E' : 'rgba(91,69,98,0.08)'; ctx.beginPath(); ctx.roundRect(tx, y + 22 * k, tw, 28 * k, 14 * k); ctx.fill(); txt(t[1].toUpperCase(), tx + tw / 2, y + 40 * k, 11 * k, on ? '#3B2440' : INK, 700, 'center', 1); region(tx, y + 22 * k, tw, 28 * k, function () { UI.journal = t[0]; sfx('tick'); }); tx += tw + 8 * k; });
  button(x + w - 46 * k, y + 20 * k, 30 * k, 30 * k, '×', function () { UI.journal = null; });
  var yy = y + 84 * k, cx = x + 30 * k, cw = w - 60 * k;
  if (tab === 'story') {
    CHAPTERS.forEach(function (c, i) {
      if (i < s.ch) { txt('✓  Chapter ' + c.n + ' · ' + c.title, cx, yy, 13 * k, FADED, 700); yy += 24 * k; return; }
      if (i > s.ch) { txt('Chapter ' + c.n + ' · ???', cx, yy, 13 * k, 'rgba(91,69,98,0.35)', 700); yy += 24 * k; return; }
      yy += 4 * k; txt('Chapter ' + c.n + ' · ' + c.title, cx, yy + 4 * k, 18 * k, INK, 700); yy += 24 * k; txt(c.sub, cx, yy, 12 * k, FADED, 500); yy += 24 * k;
      c.obj.forEach(function (o) { var d = !!o[1](); ctx.fillStyle = d ? 'rgba(92,180,176,0.12)' : 'rgba(91,69,98,0.06)'; ctx.beginPath(); ctx.roundRect(cx, yy - 16 * k, cw, 26 * k, 8 * k); ctx.fill();
        txt(d ? '✓' : '○', cx + 14 * k, yy + 2 * k, 13 * k, d ? OKC : INK, 700); txt(o[0], cx + 34 * k, yy + 2 * k, 13 * k, d ? FADED : INK, 600); if (o[2] && !d) txt(o[2](), cx + cw - 14 * k, yy + 2 * k, 12 * k, OKC, 700, 'right'); yy += 30 * k; });
      if (i >= 2) { yy += 8 * k; txt('HOUR FLAMES', cx, yy, 9.5 * k, FADED, 700, 'left', 2); yy += 22 * k; flameRow(cx + 10 * k, yy, k, false, true); yy += 26 * k; }
      yy += 8 * k; });
  } else if (tab === 'echoes') {
    var colW = (cw - 20 * k) / 2, rowH2 = (h - 104 * k) / 4;
    ECHOES.forEach(function (e, i) { var ex = cx + (i % 2) * (colW + 20 * k), ey = yy + Math.floor(i / 2) * rowH2 - 10 * k, read = s.echo[e[0]];
      ctx.fillStyle = read ? 'rgba(92,180,176,0.1)' : 'rgba(91,69,98,0.05)'; ctx.beginPath(); ctx.roundRect(ex, ey, colW, rowH2 - 8 * k, 10 * k); ctx.fill();
      txt(e[0].toUpperCase(), ex + 14 * k, ey + 20 * k, 10 * k, read ? OKC : FADED, 700, 'left', 2);
      var body = read ? e[1] : s.visited[e[0]] ? 'An Echo Stone waits somewhere on this isle.' : 'An isle you have not visited yet.';
      wrapText(body, colW - 28 * k, 11.5 * k, read ? 500 : 600).slice(0, 5).forEach(function (l, j) { txt(l, ex + 14 * k, ey + 38 * k + j * 15 * k, 11.5 * k, read ? INK : FADED, read ? 500 : 600); }); });
  } else {
    var colW2 = (cw - 20 * k) / 2; MILESTONES.forEach(function (m, i) { var mx = cx + (i % 2) * (colW2 + 20 * k), my = yy + Math.floor(i / 2) * 64 * k - 8 * k, got = s.ms[m[0]];
      ctx.fillStyle = got ? 'rgba(242,185,94,0.16)' : 'rgba(91,69,98,0.05)'; ctx.beginPath(); ctx.roundRect(mx, my, colW2, 54 * k, 10 * k); ctx.fill();
      disc(mx + 27 * k, my + 27 * k, 14 * k, got ? '#F2B95E' : 'rgba(91,69,98,0.12)'); txt(got ? '★' : '?', mx + 27 * k, my + 32 * k, 13 * k, got ? '#3B2440' : FADED, 700, 'center');
      txt(m[1], mx + 52 * k, my + 23 * k, 13.5 * k, got ? INK : FADED, 700); txt(m[2], mx + 52 * k, my + 40 * k, 11.5 * k, FADED, 500); });
  }
}
function winScreen() { var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.55); txt('THE MERIDIAN HOLDS', VW / 2, VH * 0.22, 36 * k, '#FFF4E6', 300, 'center', 9 * k);
  var lines = wrapText(EPILOGUE, 620 * k, 16 * k, 400); lines.forEach(function (l, i) { txt(l, VW / 2, VH * 0.22 + 52 * k + i * 25 * k, 16 * k, '#FCE6C4', 400, 'center'); });
  var msn = 0; for (var m in G.story.ms) msn++; var yy = VH * 0.22 + 70 * k + lines.length * 25 * k;
  txt('Day ' + G.day + ' · ' + G.stats.kills + ' foes defeated · ' + G.stats.crafted + ' things crafted · ' + echoCount() + '/8 echoes · ' + msn + '/' + MILESTONES.length + ' milestones', VW / 2, yy, 13 * k, 'rgba(255,244,230,0.75)', 600, 'center', 1);
  button(VW / 2 - 110 * k, yy + 30 * k, 220 * k, 50 * k, 'KEEP PLAYING', function () { G.mode = 'play'; }, true); }

// banners that fit the screen; chapter banners get an eyebrow line
function bannerUI(k) { var b = G.banner; if (!b) return; var a = Math.min(1, b.t * 1.2, (3.6 - b.t) * 2.5); ctx.globalAlpha = clamp(a, 0, 1); var c = G.pt > 0.5 ? '#FFF6EC' : '#4A3450', y = Math.max(VH * 0.2, 128 * k), title = b.title, eyebrow = '';
  var m = /^Chapter ([IVX]+) · (.*)$/.exec(title); if (m) { eyebrow = 'CHAPTER ' + m[1]; title = m[2]; }
  var size = 40 * k; ctx.font = '700 ' + Math.round(size) + 'px ' + FONT; try { ctx.letterSpacing = (size * 0.25) + 'px'; } catch (e) {} var w = ctx.measureText(title.toUpperCase()).width; try { ctx.letterSpacing = '0px'; } catch (e) {}
  var maxW = Math.min(VW - 160 * k, 720 * k); if (w > maxW) size *= maxW / w;
  if (eyebrow) txt(eyebrow, VW / 2, y - size * 0.95, 13 * k, G.pt > 0.5 ? '#F9CD80' : '#C2876A', 700, 'center', 6 * k);
  txt(title.toUpperCase(), VW / 2, y, size, c, 700, 'center', size * 0.25); txt(b.sub, VW / 2, y + 30 * k, 16 * k, c, 400, 'center', 1); ctx.globalAlpha = 1; }

function deadScreen() { var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.7); txt('THE WORLD FORGOT YOU', VW / 2, VH * 0.3, 34 * k, '#E8E4FF', 300, 'center', 8 * k);
  txt((G.cause || 'The night') + ' unmade you on day ' + G.day, VW / 2, VH * 0.3 + 40 * k, 17 * k, '#F7D2C4', 400, 'center', 1);
  var c = CHAPTERS[G.story.ch]; txt('Chapter ' + c.n + ' · ' + c.title + ' · ' + flameCount() + ' of 4 Hour Flames · ' + echoCount() + ' of 8 echoes', VW / 2, VH * 0.3 + 70 * k, 14 * k, 'rgba(232,228,255,0.75)', 500, 'center', 1);
  txt(G.stats.kills + (G.stats.kills === 1 ? ' foe' : ' foes') + ' defeated · ' + G.stats.crafted + ' things crafted', VW / 2, VH * 0.3 + 92 * k, 13 * k, 'rgba(232,228,255,0.6)', 500, 'center', 1);
  button(VW / 2 - 110 * k, VH * 0.52, 220 * k, 50 * k, 'TRY AGAIN', function () { startPlay(); }, true);
  button(VW / 2 - 110 * k, VH * 0.52 + 62 * k, 220 * k, 42 * k, 'SAME WORLD', function () { startPlay(G.seed); }); }

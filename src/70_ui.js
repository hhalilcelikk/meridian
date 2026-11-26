// ============================================================
// UI: HUD, inventory, crafting, cookpot, minimap, screens (all drawn on the canvas)
// ============================================================
var FONT = '"Josefin Sans", "Avenir Next", "Futura", "Century Gothic", "Trebuchet MS", sans-serif';
var UI = { regions: [], mx: -1, my: -1, hoverObj: null, tip: null, help: false, mapBig: false, mute: false, hoverRegion: null };
var INK = '#5B4562', CREAM = 'rgba(255,247,238,0.95)';
function UIK() { return clamp(Math.min(VW / 1180, VH / 680), 0.62, 1.2); }
function region(x, y, w, h, fn, tip) { UI.regions.push({ x: x, y: y, w: w, h: h, fn: fn, tip: tip }); }
function inR(r, x, y) { return x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h; }
function sh(on) { ctx.shadowColor = on ? 'rgba(40,20,60,0.28)' : 'transparent'; ctx.shadowBlur = on ? 12 : 0; ctx.shadowOffsetY = on ? 3 : 0; }
function disc(x, y, r, f) { ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
function txt(s, x, y, size, color, weight, align, spacing) { ctx.font = (weight || 600) + ' ' + Math.round(size) + 'px ' + FONT; ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; try { ctx.letterSpacing = (spacing || 0) + 'px'; } catch (e) {} ctx.fillText(s, x, y); try { ctx.letterSpacing = '0px'; } catch (e) {} }
function card(x, y, w, h, r) { sh(true); ctx.fillStyle = CREAM; ctx.beginPath(); ctx.roundRect(x, y, w, h, r || 14); ctx.fill(); sh(false); }
function button(x, y, w, h, label, fn, primary) { var hov = UI.mx >= x && UI.mx <= x + w && UI.my >= y && UI.my <= y + h; sh(true); ctx.fillStyle = primary ? (hov ? '#F7C25F' : '#F2B95E') : (hov ? 'rgba(255,255,255,0.98)' : CREAM); ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); sh(false); txt(label, x + w / 2, y + h * 0.64, h * 0.4, primary ? '#3B2440' : INK, 700, 'center', 1.5); region(x, y, w, h, fn); UI.regions[UI.regions.length - 1].label = label; }
function phaseName() { if (G.eclipse) return 'THE ECLIPSE'; var t = G.t; return t < 0.05 ? 'DAWN' : t < 0.3 ? 'MORNING' : t < PH_DUSK ? 'AFTERNOON' : t < PH_NIGHT ? 'DUSK' : t < PH_DAWN ? 'NIGHT' : 'DAWN'; }

function drawUI() {
  UI.regions = []; UI.tip = null; var k = UIK();
  hudClock(k); goalHUD(k); hudBadges(k); minimap(k); hudInv(k); craftTabs(k);
  if (G.chestUI && !UI.inv) openInv(G.chestUI);
  if (G.tab) craftPanel(k); if (G.cookUI) cookPanel(k); if (G.shrineUI) shrinePanel(k);
  var calm = !UI.mapBig && !UI.inv; bossBar(k); hoverInfo(k); if (G.mode === 'play' && !G.tab && !G.cookUI && !G.chestUI && !G.shrineUI && !UI.intro && calm) bannerUI(k);
  if (G.story && calm) storyHUD(k);
  if (UI.inv) invScreen(k);
  toasts(k);
  if (UI.mapBig) bigMap(k);
  if (UI.guide) guideCard(k); if (UI.help && G.mode === 'play') helpCard(k);
  if (UI.journal) journalCard(k); if (UI.echoCard) echoCard(k); if (UI.intro) introOverlay(k);
  if (UI.tip) drawTip(k);
}
// one line of direction under the clock: the next thing worth doing
function nextGoal() {
  var p = G.p, F = G.flags, has = function (id) { return invCount(id) > 0 || (G.eq.hand && G.eq.hand.id === id); }, ess = invCount('essence');
  if (G.eclipse) return ['Unmake Umbra · lure it into a brazier’s light', 1];
  if (G.night) return lightAt(p.x, p.y) < 0.12 ? ['Find light · the dark is unmaking you', 2] : ['Keep the fire fed until dawn', 0];
  if (!F.axe && !has('axe')) return ['Pick up twigs and flint · craft an axe (C)', 0];
  if (!F.placed_campfire) return ['Chop logs, pick grass · build a campfire before dusk', G.t > PH_DUSK - 0.08 ? 1 : 0];
  if (G.t > PH_DUSK - 0.04) return ['Dusk is coming · stay close to your fire', 1];
  if (!F.spear && !F.blade) return ['Craft a spear (C · Fight) for the Hollows', 0];
  if (G.won) return ['The sun keeps its hour · survive as long as you can', 0];
  if (ess < 3) return ['Unmake Hollows at night · essence ' + ess + ' / 3', 0];
  return ['Take 3 essence to the Sundial · violet diamond on the map', 1];
}
function goalHUD(k) {
  if (G.mode !== 'play') return; var g = nextGoal(), x = 104 * k, y = 92 * k, dark = G.pt > 0.5;
  ctx.font = '600 ' + Math.round(12 * k) + 'px ' + FONT; var w = ctx.measureText(g[0]).width + 34 * k;
  ctx.fillStyle = dark ? 'rgba(20,16,50,0.42)' : 'rgba(255,247,238,0.62)'; ctx.beginPath(); ctx.roundRect(x, y, w, 24 * k, 12 * k); ctx.fill();
  var pulse = g[1] ? 0.55 + 0.45 * Math.sin(G.now * (g[1] === 2 ? 9 : 4)) : 1; disc(x + 13 * k, y + 12 * k, 3.4 * k, g[1] === 2 ? 'rgba(255,110,110,' + pulse + ')' : g[1] ? 'rgba(242,185,94,' + pulse + ')' : '#5CB4B0');
  txt(g[0], x + 23 * k, y + 16.5 * k, 12 * k, dark ? '#EDE8FF' : INK, 600);
}
function hudClock(k) {
  var cx = 58 * k, cy = 58 * k, r = 34 * k;
  sh(true); disc(cx, cy, r, CREAM); sh(false);
  var segs = G.eclipse ? [[0, 1, '#3A2E6E']] : [[0, PH_DUSK, '#F9CD80'], [PH_DUSK, PH_NIGHT, '#EC8C7D'], [PH_NIGHT, 1, '#6E64B5']];
  segs.forEach(function (s) { ctx.strokeStyle = s[2]; ctx.lineWidth = 7 * k; ctx.beginPath(); ctx.arc(cx, cy, r - 8 * k, -Math.PI / 2 + s[0] * TAU + 0.04, -Math.PI / 2 + s[1] * TAU - 0.04); ctx.stroke(); });
  var an = -Math.PI / 2 + G.t * TAU;
  fpoly([[cx + Math.cos(an) * (r - 3 * k), cy + Math.sin(an) * (r - 3 * k)], [cx + Math.cos(an + Math.PI / 2) * 3.4 * k, cy + Math.sin(an + Math.PI / 2) * 3.4 * k], [cx + Math.cos(an - Math.PI / 2) * 3.4 * k, cy + Math.sin(an - Math.PI / 2) * 3.4 * k]], INK);
  disc(cx, cy, 3.6 * k, '#F9CD80');
  var light = G.pt > 0.5; ctx.fillStyle = light ? 'rgba(20,16,50,0.35)' : 'rgba(255,247,238,0.55)'; ctx.beginPath(); ctx.roundRect(cx + r + 6 * k, cy - 24 * k, 150 * k, 44 * k, 10 * k); ctx.fill();
  txt('DAY ' + G.day, cx + r + 16 * k, cy - 2 * k, 15 * k, light ? '#F0ECFF' : INK, 700, 'left', 2.5);
  txt(phaseName(), cx + r + 16 * k, cy + 14 * k, 11 * k, light ? '#C8C0FF' : 'rgba(91,69,98,0.8)', 600, 'left', 2);
  region(cx - r, cy - r, r * 2, r * 2, null, 'The sundial. Gold is day, coral is dusk, indigo is night. Hollows come at night.');
}
function cubeI(x, y, s, c) { fpoly([[x, y - s], [x + s * 0.87, y - s * 0.5], [x, y], [x - s * 0.87, y - s * 0.5]], c[0]); fpoly([[x, y], [x + s * 0.87, y - s * 0.5], [x + s * 0.87, y + s * 0.5], [x, y + s]], c[1]); fpoly([[x, y], [x - s * 0.87, y - s * 0.5], [x - s * 0.87, y + s * 0.5], [x, y + s]], c[2]); }
function hudBadges(k) {
  var p = G.p, vals = [[p.hunger, '#EC8C7D', 'Hunger', 'Eat to refill. At zero you starve.'], [p.hp, '#5CB4B0', 'Health', 'Hollows, the dark and hunger take it. Cooked food and salve restore it.'], [p.san, '#9E88C9', 'Sanity', 'Darkness and Hollows drain it. Fires, petals, sleep and dishes restore it. Low sanity brings shades by day.']];
  vals.forEach(function (v, i) {
    var bx = VW - (50 + (2 - i) * 58) * k, by = 52 * k, r = 23 * k, low = v[0] < 40;
    sh(true); disc(bx, by, r, CREAM); sh(false);
    ctx.lineWidth = 4 * k; ctx.strokeStyle = 'rgba(91,69,98,0.12)'; ctx.beginPath(); ctx.arc(bx, by, r - 5 * k, 0, TAU); ctx.stroke();
    ctx.strokeStyle = low && (G.now * 3 | 0) % 2 ? '#FF6B6B' : v[1]; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(bx, by, r - 5 * k, -Math.PI / 2, -Math.PI / 2 + clamp(v[0] / 150, 0, 1) * TAU); ctx.stroke(); ctx.lineCap = 'butt';
    if (i === 0) cubeI(bx, by - 1 * k, 8 * k, ['#F9C0B0', '#EC8C7D', '#CF7070']);
    if (i === 1) { var s = 7 * k; fpoly([[bx, by - s * 1.25], [bx - s * 0.8, by], [bx, by + s * 0.25]], '#C9EEEA'); fpoly([[bx, by - s * 1.25], [bx + s * 0.8, by], [bx, by + s * 0.25]], '#7DD0CA'); fpoly([[bx, by + s * 1.25], [bx - s * 0.8, by], [bx, by + s * 0.25]], '#3E918F'); fpoly([[bx, by + s * 1.25], [bx + s * 0.8, by], [bx, by + s * 0.25]], '#3E918F'); }
    if (i === 2) { ctx.fillStyle = '#C6B2E6'; ctx.beginPath(); ctx.moveTo(bx - 9 * k, by); ctx.quadraticCurveTo(bx, by - 9 * k, bx + 9 * k, by); ctx.quadraticCurveTo(bx, by + 9 * k, bx - 9 * k, by); ctx.fill(); disc(bx, by, 3.6 * k, INK); }
    txt(Math.round(v[0]), bx, by + r + 15 * k, 12 * k, G.pt > 0.5 ? '#F0ECFF' : INK, 700, 'center', 1);
    region(bx - r, by - r, r * 2, r * 2 + 18 * k, null, v[2] + ' · ' + v[3]);
  });
}
var MAPC = null;
function rebuildMap() {
  if (!MAPC) { MAPC = document.createElement('canvas'); MAPC.width = N; MAPC.height = N; }
  var x = MAPC.getContext('2d'), id = x.createImageData(N, N), d = id.data;
  var C = [null, [170, 214, 180], [222, 214, 196], [126, 190, 160], [196, 180, 224], [244, 214, 196], [236, 210, 188], [120, 200, 204]];
  for (var i = 0; i < N * N; i++) { var g = G.ground[i]; if (g && G.explored[i]) { var c = C[g]; d[i * 4] = c[0]; d[i * 4 + 1] = c[1]; d[i * 4 + 2] = c[2]; d[i * 4 + 3] = 255; } }
  x.putImageData(id, 0, 0); G.mapDirty = false;
}
function drawMapAt(cx, top, wHalf, k, big) {
  if (!MAPC || G.mapDirty) rebuildMap();
  var sx = wHalf / N, sy = sx * 0.58;
  ctx.save(); ctx.translate(cx, top); ctx.transform(sx, sy, -sx, sy, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 0.95; ctx.drawImage(MAPC, 0, 0); ctx.globalAlpha = 1; ctx.restore();
  function m(x, y) { return [cx + (x - y) * sx, top + (x + y) * sy]; }
  G.fires.forEach(function (f) { if (f.t === 'campfire' && !f.dead) { var q = m(f.x, f.y); disc(q[0], q[1], 2.4 * k, f.fuel > 0 ? '#FFB86B' : '#8C7F96'); } });
  var B = G.boss_isle, bq = m(B.cx, B.cy), known = G.explored[Math.floor(B.cy) * N + Math.floor(B.cx)];
  ctx.fillStyle = '#8F86D6'; fpoly([[bq[0], bq[1] - 6 * k], [bq[0] + 4 * k, bq[1]], [bq[0], bq[1] + 6 * k], [bq[0] - 4 * k, bq[1]]], known ? '#B2A9F2' : 'rgba(178,169,242,0.6)');
  if (G.story) G.objects.forEach(function (o) { if ((o.t !== 'shrine' && o.t !== 'echo') || !G.explored[Math.floor(o.y) * N + Math.floor(o.x)]) return; var q = m(o.x, o.y);
    if (o.t === 'shrine') { var got = G.story.flames[o.kind]; fpoly([[q[0], q[1] - 5 * k], [q[0] + 3.4 * k, q[1]], [q[0], q[1] + 5 * k], [q[0] - 3.4 * k, q[1]]], got ? 'rgba(255,240,200,0.45)' : FLAMES[o.kind].c[1]); } else disc(q[0], q[1], 2 * k, o.vis === 'read' ? 'rgba(127,224,218,0.4)' : '#7FE0DA'); });
  if (big) G.islands.forEach(function (s) { if (!s.name || s.small) return; var e = G.explored[Math.floor(s.cy) * N + Math.floor(s.cx)]; if (!e && !s.boss) return; var q = m(s.cx, s.cy); txt(e ? s.name : '?', q[0], q[1] - 10 * k, 12 * k, '#FFF6EC', 700, 'center', 1); });
  var pq = m(G.p.x, G.p.y); disc(pq[0], pq[1], 3.6 * k, '#FFFFFF'); disc(pq[0], pq[1], 2.2 * k, '#2F7472');
}
function minimap(k) {
  var w = 92 * k, cx = VW - 110 * k, top = 104 * k, h = N * (w / N) * 0.58 * 2;
  ctx.fillStyle = 'rgba(20,16,50,0.28)'; ctx.beginPath(); ctx.moveTo(cx, top - 6 * k); ctx.lineTo(cx + w + 8 * k, top + h / 2); ctx.lineTo(cx, top + h + 6 * k); ctx.lineTo(cx - w - 8 * k, top + h / 2); ctx.closePath(); ctx.fill();
  drawMapAt(cx, top, w, k, false);
  txt('M · MAP', cx, top + h + 20 * k, 10 * k, G.pt > 0.5 ? 'rgba(240,236,255,0.7)' : 'rgba(91,69,98,0.7)', 700, 'center', 2);
  region(cx - w, top, w * 2, h, function () { UI.mapBig = !UI.mapBig; }, 'Map · the violet diamond is the Sundial, where the eclipse can be called');
}
function bigMap(k) {
  ctx.fillStyle = 'rgba(10,8,30,0.82)'; ctx.fillRect(0, 0, VW, VH);
  var w = Math.min(VW * 0.42, VH * 0.75), top = VH / 2 - w * 0.58;
  drawMapAt(VW / 2, top, w, k * 1.2, true);
  txt('THE MERIDIAN ISLES', VW / 2, 50 * k, 22 * k, '#FFF6EC', 700, 'center', 5);
  txt('Press M or click to close', VW / 2, VH - 30 * k, 13 * k, 'rgba(255,246,236,0.7)', 600, 'center', 1);
  region(0, 0, VW, VH, function () { UI.mapBig = false; });
}
function slotPts(x, y, w, h) { return [[x, y - h / 2], [x + w / 2, y], [x, y + h / 2], [x - w / 2, y]]; }
function hudInv(k) {
  var sw = 50 * k, shh = 29 * k, gap = 3 * k, n = INV_SIZE, tot = n * (sw + gap) + 22 * k + 2 * (sw + gap), x0 = VW / 2 - tot / 2 + sw / 2, y = VH - 34 * k;
  ctx.fillStyle = G.pt > 0.5 ? 'rgba(10,8,30,0.35)' : 'rgba(91,69,98,0.12)'; ctx.beginPath(); ctx.roundRect(x0 - sw / 2 - 10 * k, y - shh / 2 - 8 * k, tot + 20 * k, shh + 16 * k, 14 * k); ctx.fill();
  for (var i = 0; i < n; i++) (function (i) {
    var x = x0 + i * (sw + gap), s = G.inv[i], sel = G.sel === i;
    sh(true); fpoly(slotPts(x, y, sw, shh), CREAM); sh(false);
    if (sel) { ctx.strokeStyle = '#F2B95E'; ctx.lineWidth = 2.4 * k; path(slotPts(x, y, sw, shh)); ctx.stroke(); }
    if (s) { icon(s.id, x, y, 10 * k); if (s.n > 1) txt(s.n, x + 12 * k, y + 11 * k, 10 * k, INK, 700, 'center'); var it = ITEMS[s.id]; if (it.dur && s.dur < it.dur) { ctx.fillStyle = 'rgba(91,69,98,0.25)'; ctx.fillRect(x - 9 * k, y + shh / 2 - 1 * k, 18 * k, 2.4 * k); ctx.fillStyle = '#5CB4B0'; ctx.fillRect(x - 9 * k, y + shh / 2 - 1 * k, 18 * k * clamp(s.dur / it.dur, 0, 1), 2.4 * k); } }
    if (i < 10) txt(i === 9 ? '0' : '' + (i + 1), x - 15 * k, y - 6 * k, 8 * k, 'rgba(91,69,98,0.5)', 700, 'center');
    region(x - sw / 2, y - shh / 2, sw, shh, function (btn) { if (btn === 2) { dropSlot(i); return; } if (G.sel === i && G.inv[i]) useSlot(i); else G.sel = i; }, s ? itemTip(s) + ' · click again to use, right-click to drop' : null);
  })(i);
  ['hand', 'body'].forEach(function (slot, j) {
    var x = x0 + n * (sw + gap) + 22 * k + j * (sw + gap), e = G.eq[slot];
    sh(true); fpoly(slotPts(x, y, sw, shh), 'rgba(255,240,214,0.97)'); sh(false); ctx.strokeStyle = 'rgba(194,135,106,0.6)'; ctx.lineWidth = 1.4 * k; path(slotPts(x, y, sw, shh)); ctx.stroke();
    if (e) { icon(e.id, x, y, 10 * k); var it = ITEMS[e.id]; ctx.fillStyle = 'rgba(91,69,98,0.25)'; ctx.fillRect(x - 9 * k, y + shh / 2 - 1 * k, 18 * k, 2.4 * k); ctx.fillStyle = it.burn ? '#F2B95E' : '#5CB4B0'; ctx.fillRect(x - 9 * k, y + shh / 2 - 1 * k, 18 * k * clamp(e.dur / it.dur, 0, 1), 2.4 * k); }
    else txt(slot === 'hand' ? 'HAND' : 'BODY', x, y + 3 * k, 8 * k, 'rgba(91,69,98,0.5)', 700, 'center', 1.5);
    region(x - sw / 2, y - shh / 2, sw, shh, function () { unequip(slot); }, e ? ITEMS[e.id].n + ' · click to unequip' : (slot === 'hand' ? 'Hand: tools, weapons and lights' : 'Body: armour'));
  });
}
function itemTip(s) { var it = ITEMS[s.id], t = it.n; if (it.food) t += ' · +' + it.food.h + ' food' + (it.food.hp ? (it.food.hp > 0 ? ' +' : ' ') + it.food.hp + ' health' : '') + (it.food.s ? (it.food.s > 0 ? ' +' : ' ') + it.food.s + ' sanity' : '') + (it.cook ? ' · cook it at a fire' : ''); if (it.dmg && it.slot === 'hand') t += ' · ' + it.dmg + ' damage'; if (it.armor) t += ' · blocks ' + Math.round(it.armor * 100) + '%'; if (it.light) t += ' · light'; if (it.fuel && !it.food) t += ' · fuel'; return t; }
function craftTabs(k) {
  TABS.forEach(function (t, i) {
    var x = 36 * k, y = 160 * k + i * 58 * k, r = 22 * k, on = G.tab === t[0], any = RECIPES.some(function (r2) { return r2.tab === t[0] && hasCost(r2.cost); });
    sh(true); disc(x, y, r, on ? '#FFE6B0' : CREAM); sh(false); if (on) { ctx.strokeStyle = '#F2B95E'; ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
    icon(t[2], x, y + 1 * k, 10 * k); if (any) disc(x + r * 0.72, y - r * 0.72, 4 * k, '#5CB4B0');
    region(x - r, y - r, r * 2, r * 2, function () { G.tab = G.tab === t[0] ? null : t[0]; G.cookUI = null; sfx('tick'); }, t[1] + ' · crafting (C)');
  });
  txt('CRAFT', 36 * k, 124 * k, 9 * k, G.pt > 0.5 ? 'rgba(240,236,255,0.7)' : 'rgba(91,69,98,0.7)', 700, 'center', 2);
}
function costChips(cost, x, y, k) { Object.keys(cost).forEach(function (id) { var have = invCount(id), ok = have >= cost[id]; ctx.fillStyle = ok ? 'rgba(92,180,176,0.16)' : 'rgba(236,140,125,0.18)'; ctx.beginPath(); ctx.roundRect(x, y - 11 * k, 44 * k, 22 * k, 11 * k); ctx.fill(); icon(id, x + 11 * k, y, 7 * k); txt(cost[id], x + 30 * k, y + 4.5 * k, 11 * k, ok ? '#2F7472' : '#B5534B', 700, 'center'); x += 48 * k; }); }
function craftPanel(k) {
  var list = RECIPES.filter(function (r) { return r.tab === G.tab; }), x = 70 * k, y = 120 * k, w = 330 * k, rh = 62 * k, h = 46 * k + list.length * rh;
  card(x, y, w, h); txt(TABS.filter(function (t) { return t[0] === G.tab; })[0][1].toUpperCase(), x + 18 * k, y + 28 * k, 13 * k, INK, 700, 'left', 3);
  list.forEach(function (r, i) {
    var ry = y + 40 * k + i * rh, ok = hasCost(r.cost), hov = UI.mx > x && UI.mx < x + w && UI.my > ry && UI.my < ry + rh;
    if (hov) { ctx.fillStyle = 'rgba(242,185,94,0.16)'; ctx.fillRect(x + 6 * k, ry, w - 12 * k, rh - 4 * k); }
    disc(x + 32 * k, ry + rh / 2 - 2 * k, 20 * k, ok ? '#FFF0D2' : 'rgba(91,69,98,0.08)'); icon(r.id, x + 32 * k, ry + rh / 2 - 1 * k, 11 * k);
    txt(ITEMS[r.id].n, x + 62 * k, ry + 22 * k, 15 * k, ok ? INK : 'rgba(91,69,98,0.55)', 700);
    costChips(r.cost, x + 62 * k, ry + 41 * k, k);
    region(x, ry, w, rh - 4 * k, function () { craft(r); }, r.d);
  });
}
function cookPanel(k) {
  var pot = G.cookUI; if (!pot || pot.dead || dist(pot.x, pot.y, G.p.x, G.p.y) > 3.2) { G.cookUI = null; return; }
  var w = 420 * k, rh = 64 * k, h = 70 * k + DISHES.length * rh, x = VW / 2 - w / 2, y = VH / 2 - h / 2 - 30 * k;
  card(x, y, w, h); txt('COOKPOT', x + 20 * k, y + 32 * k, 14 * k, INK, 700, 'left', 3); txt('Raw ingredients in, a dish out in 6 seconds', x + 20 * k, y + 52 * k, 12 * k, 'rgba(91,69,98,0.7)', 500);
  button(x + w - 44 * k, y + 14 * k, 30 * k, 30 * k, '×', function () { G.cookUI = null; });
  DISHES.forEach(function (d, i) {
    var ry = y + 64 * k + i * rh, ok = hasCost(d.cost), it = ITEMS[d.id], hov = UI.mx > x && UI.mx < x + w && UI.my > ry && UI.my < ry + rh;
    if (hov) { ctx.fillStyle = 'rgba(242,185,94,0.16)'; ctx.fillRect(x + 6 * k, ry, w - 12 * k, rh - 4 * k); }
    disc(x + 36 * k, ry + rh / 2 - 2 * k, 21 * k, ok ? '#FFF0D2' : 'rgba(91,69,98,0.08)'); icon(d.id, x + 36 * k, ry + rh / 2 - 1 * k, 12 * k);
    txt(it.n, x + 68 * k, ry + 22 * k, 15 * k, ok ? INK : 'rgba(91,69,98,0.55)', 700);
    txt('+' + it.food.h + ' food  +' + it.food.hp + ' health  +' + it.food.s + ' sanity', x + w - 18 * k, ry + 22 * k, 11 * k, '#2F7472', 600, 'right');
    costChips(d.cost, x + 68 * k, ry + 42 * k, k);
    region(x, ry, w, rh - 4 * k, function () { if (!hasCost(d.cost)) { toast('Missing ingredients'); sfx('deny'); return; } invTake(d.cost); pot.cooking = { dish: d.id, t: 6 }; G.cookUI = null; sfx('ignite'); toast('Cooking ' + it.n.toLowerCase() + '…'); });
  });
}
function bossBar(k) {
  var b = G.boss; if (!b || b.st === 'rise' && b.rise < 0.3) return;
  var w = 460 * k, x = VW / 2 - w / 2, y = 34 * k;
  txt('UMBRA, THE UNMADE HOUR', VW / 2, y - 6 * k, 14 * k, '#E8E4FF', 700, 'center', 4);
  ctx.fillStyle = 'rgba(10,8,30,0.7)'; ctx.beginPath(); ctx.roundRect(x, y, w, 12 * k, 6 * k); ctx.fill();
  var f = clamp(b.hp / b.max, 0, 1), g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#8F86D6'); g.addColorStop(1, '#E0DBFF'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x, y, w * f, 12 * k, 6 * k); ctx.fill();
  [0.65, 0.3].forEach(function (m) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(x + w * m - 1, y - 2 * k, 2, 16 * k); });
  txt(lightAt(b.x, b.y) > 0.4 ? 'IN THE LIGHT · DOUBLE DAMAGE' : 'Lure it into a brazier’s light: it takes double damage', VW / 2, y + 30 * k, 11 * k, lightAt(b.x, b.y) > 0.4 ? '#FFD27A' : 'rgba(232,228,255,0.75)', 600, 'center', 1);
}
function hoverInfo(k) {
  var o = UI.hoverObj; if (!o || UI.overUI) return; var label = '', sub = '';
  if (!o.type) { var d = OBJ_DEF[o.t]; label = d.name; var a = actionFor(o); sub = a ? (a.msg || ({ chop: 'Chop', mine: 'Mine', pick: 'Pick', use: d.verb }[a.k] || '')) : '';
    if (o.t === 'campfire' || o.t === 'brazier') sub = (o.fuel > 0 ? 'Fuel ' + Math.round(o.fuel) + '%' : 'Out') + ' · click: add fuel' + (G.inv[G.sel] && ITEMS[G.inv[G.sel].id].cook ? ' · cook selected food' : '');
    if (o.t === 'cookpot' && o.cooking) sub = 'Cooking · ' + Math.ceil(o.cooking.t) + 's';
    if ((o.t === 'bush' || o.t === 'grass' || o.t === 'sapling') && !o.ripe) sub = 'Regrowing'; }
  else if (o.type === 'drop') { label = ITEMS[o.item].n + (o.n > 1 ? ' ×' + o.n : ''); sub = 'Pick up'; }
  else if (o.type === 'hollow') { label = o.shade ? 'Shade' : 'Hollow'; sub = 'Attack · light hurts it'; }
  else if (o.type === 'boss') { label = 'Umbra'; sub = 'Attack'; }
  else if (o.type === 'hare') { label = 'Tessel hare'; sub = 'Attack · meat'; }
  else if (o.type === 'tortoise') { label = 'Plinth tortoise'; sub = o.ripe ? 'Pick berries from its garden' : 'Its garden is regrowing'; }
  if (!label) return; ctx.font = '700 ' + Math.round(13 * k) + 'px ' + FONT; var w = Math.max(ctx.measureText(label).width, (ctx.font = '500 ' + Math.round(11 * k) + 'px ' + FONT, ctx.measureText(sub).width)) + 22 * k;
  var x = UI.mx + 16 * k, y = UI.my + 12 * k; if (x + w > VW) x = UI.mx - w - 10 * k;
  ctx.fillStyle = 'rgba(20,16,40,0.82)'; ctx.beginPath(); ctx.roundRect(x, y, w, sub ? 40 * k : 24 * k, 8 * k); ctx.fill();
  txt(label, x + 11 * k, y + 17 * k, 13 * k, '#FFF6EC', 700); if (sub) txt(sub, x + 11 * k, y + 33 * k, 11 * k, '#F9CD80', 500);
}
function toasts(k) { G.toasts.forEach(function (t, i) { var y = VH - 82 * k - (G.toasts.length - 1 - i) * 30 * k, a = clamp(t.t * 2, 0, 1); ctx.globalAlpha = a; ctx.font = '600 ' + Math.round(13 * k) + 'px ' + FONT; var w = ctx.measureText(t.text).width + 28 * k; ctx.fillStyle = 'rgba(20,16,40,0.78)'; ctx.beginPath(); ctx.roundRect(VW / 2 - w / 2, y - 18 * k, w, 26 * k, 13 * k); ctx.fill(); txt(t.text, VW / 2, y, 13 * k, '#FFF6EC', 600, 'center'); ctx.globalAlpha = 1; }); }
function bannerUI(k) { var b = G.banner; if (!b) return; var a = Math.min(1, b.t * 1.2, (3.6 - b.t) * 2.5); ctx.globalAlpha = clamp(a, 0, 1); var c = G.pt > 0.5 ? '#FFF6EC' : '#4A3450'; txt(b.title.toUpperCase(), VW / 2, VH * 0.26, 40 * k, c, 700, 'center', 10 * k); txt(b.sub, VW / 2, VH * 0.26 + 30 * k, 16 * k, c, 400, 'center', 1); ctx.globalAlpha = 1; }
function drawTip(k) { var t = UI.tip; ctx.font = '500 ' + Math.round(12 * k) + 'px ' + FONT; var words = t.split(' '), lines = [], line = ''; words.forEach(function (w) { var test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > 260 * k) { lines.push(line); line = w; } else line = test; }); lines.push(line);
  var w = 0; lines.forEach(function (l) { w = Math.max(w, ctx.measureText(l).width); }); w += 22 * k; var h = lines.length * 17 * k + 14 * k, x = UI.mx + 14 * k, y = UI.my - h - 8 * k; if (x + w > VW) x = VW - w - 6; if (y < 4) y = UI.my + 20 * k;
  ctx.fillStyle = 'rgba(20,16,40,0.9)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8 * k); ctx.fill(); lines.forEach(function (l, i) { txt(l, x + 11 * k, y + 20 * k + i * 17 * k, 12 * k, '#FFF6EC', 500); }); }

// ---------------- screens ----------------
function shade(a) { ctx.fillStyle = 'rgba(12,10,36,' + a + ')'; ctx.fillRect(0, 0, VW, VH); }
function logo(y, k, size) { var s = (size || 64) * k; txt('MERIDIAN', VW / 2, y, s, '#FFF4E6', 300, 'center', s * 0.32); }
function titleScreen() {
  var k = UIK(); shade(0.35); var g = ctx.createLinearGradient(0, VH * 0.4, 0, VH); g.addColorStop(0, 'rgba(12,10,36,0)'); g.addColorStop(1, 'rgba(12,10,36,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  logo(VH * 0.3, k, 72); txt('THE UNMADE HOUR', VW / 2, VH * 0.3 + 44 * k, 15 * k, '#F9CD80', 700, 'center', 7); txt('Find the four Hour Flames. Relight the Gnomon. End the thirteenth hour.', VW / 2, VH * 0.3 + 70 * k, 14 * k, '#F7D2C4', 400, 'center', 1);
  button(VW / 2 - 110 * k, VH * 0.48, 220 * k, 52 * k, 'BEGIN', function () { startPlay(); }, true);
  button(VW / 2 - 110 * k, VH * 0.48 + 66 * k, 220 * k, 44 * k, 'HOW TO PLAY', function () { UI.help = true; });
  var best = store('best'); if (best) txt('Longest survival: day ' + best, VW / 2, VH * 0.48 + 140 * k, 13 * k, 'rgba(255,244,230,0.8)', 600, 'center', 1);
  txt('Every shape and sound here is generated in code', VW / 2, VH - 26 * k, 11 * k, 'rgba(255,244,230,0.55)', 500, 'center', 1);
  if (UI.help) helpCard(k); if (UI.guide) guideCard(k);
}
function helpCard(k) {
  region(0, 0, VW, VH, function () {}); shade(0.6); var w = Math.min(VW - 40, 640 * k), h = 440 * k, x = VW / 2 - w / 2, y = VH / 2 - h / 2; card(x, y, w, h, 18 * k);
  txt('HOW TO SURVIVE', x + 28 * k, y + 42 * k, 16 * k, INK, 700, 'left', 3);
  var rows = [['WASD / arrows', 'Move'], ['Click', 'Walk to something and act: chop, mine, pick, attack, feed a fire'], ['Space', 'Act on the nearest thing'], ['1–0, click a slot', 'Select · click it again to eat, equip or place'], ['Right-click a slot', 'Drop it'], ['C', 'Crafting'], ['M', 'Map'], ['Esc', 'Pause']];
  rows.forEach(function (r, i) { txt(r[0], x + 28 * k, y + 82 * k + i * 26 * k, 13 * k, '#2F7472', 700); txt(r[1], x + 190 * k, y + 82 * k + i * 26 * k, 13 * k, INK, 500); });
  var tips = ['Before the first night: an axe, logs and grass, then a campfire.', 'Outside the light the world unbuilds itself, and it will unbuild you.', 'At night no beast steps into firelight. Stay in the ring, keep it fed.', 'Bring 3 Hollow essence to the Sundial to call the eclipse.'];
  tips.forEach(function (t, i) { txt('· ' + t, x + 28 * k, y + 304 * k + i * 22 * k, 12.5 * k, 'rgba(91,69,98,0.85)', 500); });
  button(x + w - 130 * k, y + h - 58 * k, 108 * k, 40 * k, 'GOT IT', function () { UI.help = false; }, true);
}
function pauseScreen() { var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.55); logo(VH * 0.28, k, 48); txt('Paused · day ' + G.day, VW / 2, VH * 0.28 + 34 * k, 16 * k, '#F7D2C4', 400, 'center', 1);
  var y = VH * 0.42; button(VW / 2 - 110 * k, y, 220 * k, 48 * k, 'RESUME', function () { G.mode = 'play'; }, true);
  button(VW / 2 - 110 * k, y + 60 * k, 220 * k, 42 * k, 'HOW TO PLAY', function () { UI.help = true; });
  button(VW / 2 - 110 * k, y + 114 * k, 220 * k, 42 * k, UI.mute ? 'SOUND: OFF' : 'SOUND: ON', function () { setMute(!UI.mute); });
  button(VW / 2 - 110 * k, y + 168 * k, 220 * k, 42 * k, 'NEW WORLD', function () { startPlay(); });
  if (UI.help) helpCard(k); if (UI.guide) guideCard(k); }
function deadScreen() { var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.7); txt('THE WORLD FORGOT YOU', VW / 2, VH * 0.3, 34 * k, '#E8E4FF', 300, 'center', 8 * k);
  txt((G.cause || 'The night') + ' unmade you on day ' + G.day, VW / 2, VH * 0.3 + 40 * k, 17 * k, '#F7D2C4', 400, 'center', 1);
  txt(G.stats.kills + (G.stats.kills === 1 ? ' Hollow' : ' Hollows') + ' unmade · ' + G.stats.crafted + ' things crafted', VW / 2, VH * 0.3 + 70 * k, 14 * k, 'rgba(232,228,255,0.75)', 500, 'center', 1);
  button(VW / 2 - 110 * k, VH * 0.5, 220 * k, 50 * k, 'TRY AGAIN', function () { startPlay(); }, true);
  button(VW / 2 - 110 * k, VH * 0.5 + 62 * k, 220 * k, 42 * k, 'SAME WORLD', function () { startPlay(G.seed); }); }
function winScreen() { var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.45); txt('THE MERIDIAN HOLDS', VW / 2, VH * 0.3, 36 * k, '#FFF4E6', 300, 'center', 9 * k);
  txt('Umbra is unmade on day ' + G.day + '. The sun keeps its hour.', VW / 2, VH * 0.3 + 40 * k, 17 * k, '#F9CD80', 400, 'center', 1);
  txt(G.stats.kills + (G.stats.kills === 1 ? ' Hollow' : ' Hollows') + ' unmade · ' + G.stats.crafted + ' things crafted', VW / 2, VH * 0.3 + 68 * k, 14 * k, 'rgba(255,244,230,0.8)', 500, 'center', 1);
  button(VW / 2 - 110 * k, VH * 0.5, 220 * k, 50 * k, 'KEEP PLAYING', function () { G.mode = 'play'; }, true); }

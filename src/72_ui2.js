// ============================================================
// UI, PART 2: inventory with head slot, crafting with full detail,
// cookpot grid, richer hover info, field guide
// ============================================================
var FADED = 'rgba(91,69,98,0.6)', OKC = '#2F7472', BADC = '#B5534B';
UI.craftSel = null; UI.guide = false;
function wrapText(s, maxW, size, weight) { ctx.font = (weight || 500) + ' ' + Math.round(size) + 'px ' + FONT; var words = String(s).split(' '), lines = [], cur = '';
  words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }); if (cur) lines.push(cur); return lines; }
function chip(id, need, x, y, k) { var have = invCount(id), ok = have >= need, w = 50 * k; ctx.fillStyle = ok ? 'rgba(92,180,176,0.16)' : 'rgba(236,140,125,0.2)'; ctx.beginPath(); ctx.roundRect(x, y - 10 * k, w, 20 * k, 10 * k); ctx.fill();
  icon(id, x + 10 * k, y, 6.5 * k); txt(Math.min(have, 99) + '/' + need, x + 32 * k, y + 4 * k, 10 * k, ok ? OKC : BADC, 700, 'center'); return w + 4 * k; }
function hudInv(k) {
  var n = G.invSize, sw = 50 * k, shh = 29 * k, gap = 3 * k, bagW = 38 * k, bagG = 12 * k, tot = bagW + bagG + n * (sw + gap) + 22 * k + 3 * (sw + gap);
  if (tot > VW - 24 * k) { var sc = (VW - 24 * k) / tot; sw *= sc; shh *= sc; gap *= sc; bagW *= sc; bagG *= sc; tot = VW - 24 * k; }
  var bagX = VW / 2 - tot / 2 + bagW / 2, x0 = bagX + bagW / 2 + bagG + sw / 2, y = VH - 34 * k, ik = sw / 50;
  ctx.fillStyle = G.pt > 0.5 ? 'rgba(10,8,30,0.35)' : 'rgba(91,69,98,0.12)'; ctx.beginPath(); ctx.roundRect(bagX - bagW / 2 - 10 * k, y - shh / 2 - 8 * k, tot + 20 * k, shh + 16 * k, 14 * k); ctx.fill();
  // the bag: opens the full inventory (I or Tab)
  var full = G.inv.slice(0, n).every(Boolean), br = bagW / 2; sh(true); disc(bagX, y, br, UI.inv ? '#FFE6B0' : CREAM); sh(false);
  ctx.strokeStyle = UI.inv ? '#F2B95E' : full ? 'rgba(224,122,110,0.9)' : 'rgba(194,135,106,0.55)'; ctx.lineWidth = (UI.inv ? 2.4 : 1.4) * k; ctx.beginPath(); ctx.arc(bagX, y, br, 0, TAU); ctx.stroke();
  icon('satchel', bagX, y - 1 * k, 9.5 * k * ik); txt('I', bagX + br * 0.78, y + br * 0.95, 8 * k, 'rgba(91,69,98,0.55)', 700, 'center');
  region(bagX - br, y - br, br * 2, br * 2, function () { if (UI.inv) closeInv(); else openInv(null); }, full ? 'Inventory (I) · your bag is full' : 'Inventory (I) · see everything you carry');
  for (var i = 0; i < n; i++) (function (i) {
    var x = x0 + i * (sw + gap), s = G.inv[i], sel = G.sel === i, hov = !UI.inv && Math.abs(UI.mx - x) / (sw / 2) + Math.abs(UI.my - y) / (shh / 2) < 1; UI.slotXY[i] = [x, y];
    sh(true); fpoly(slotPts(x, y - (hov ? 2 * k : 0), sw, shh), hov ? '#FFF9F0' : CREAM); sh(false); if (hov && !sel) { ctx.strokeStyle = 'rgba(194,135,106,0.55)'; ctx.lineWidth = 1.6 * k; path(slotPts(x, y - 2 * k, sw, shh)); ctx.stroke(); }
    if (sel) { ctx.strokeStyle = '#F2B95E'; ctx.lineWidth = 2.4 * k; path(slotPts(x, y, sw, shh)); ctx.stroke(); }
    if (s) { icon(s.id, x, y, 10 * k * ik); if (s.n > 1) txt(s.n, x + 12 * k * ik, y + 11 * k * ik, 10 * k, INK, 700, 'center'); var it = ITEMS[s.id]; if (it.dur && s.dur < it.dur && !it.thrown) { ctx.fillStyle = 'rgba(91,69,98,0.25)'; ctx.fillRect(x - 9 * k, y + shh / 2 - 1 * k, 18 * k, 2.4 * k); ctx.fillStyle = '#5CB4B0'; ctx.fillRect(x - 9 * k, y + shh / 2 - 1 * k, 18 * k * clamp(s.dur / it.dur, 0, 1), 2.4 * k); } }
    if (i < 10) txt(i === 9 ? '0' : '' + (i + 1), x - 15 * k * ik, y - 6 * k * ik, 8 * k, 'rgba(91,69,98,0.5)', 700, 'center');
    region(x - sw / 2, y - shh / 2, sw, shh, function (btn) { if (btn === 2) { dropSlot(i); return; } if (G.chestUI) { deposit(i); return; } if (G.sel === i && G.inv[i]) useSlot(i); else G.sel = i; }, s ? { item: s, hint: slotHint(s) } : null);
  })(i);
  ['hand', 'head', 'body'].forEach(function (slot, j) {
    var x = x0 + n * (sw + gap) + 22 * k + j * (sw + gap), e = G.eq[slot]; UI.slotXY[slot] = [x, y];
    sh(true); fpoly(slotPts(x, y, sw, shh), 'rgba(255,240,214,0.97)'); sh(false); ctx.strokeStyle = 'rgba(194,135,106,0.6)'; ctx.lineWidth = 1.4 * k; path(slotPts(x, y, sw, shh)); ctx.stroke();
    if (e) { var it = ITEMS[e.id]; icon(e.id, x, y, 10 * k * ik);
      if (it.thrown) txt(e.n, x + 12 * k * ik, y + 11 * k * ik, 10 * k, INK, 700, 'center');
      else if (it.dur) { ctx.fillStyle = 'rgba(91,69,98,0.25)'; ctx.fillRect(x - 9 * k, y + shh / 2 - 1 * k, 18 * k, 2.4 * k); ctx.fillStyle = it.burn || it.perish ? '#F2B95E' : '#5CB4B0'; ctx.fillRect(x - 9 * k, y + shh / 2 - 1 * k, 18 * k * clamp(e.dur / it.dur, 0, 1), 2.4 * k); } }
    else txt(slot.toUpperCase(), x, y + 3 * k, 8 * k, 'rgba(91,69,98,0.5)', 700, 'center', 1.5);
    region(x - sw / 2, y - shh / 2, sw, shh, function () { unequip(slot); }, e ? { item: e, hint: 'Click to take it off' } : ({ hand: 'Hand: tools, weapons, lights, darts', head: 'Head: crowns, helms, hats', body: 'Body: cloaks, coats and armour' })[slot]);
  });
}
function slotHint(s) { var it = ITEMS[s.id], use = it.food ? 'eat' : it.thrown ? 'hold' : it.slot ? 'equip' : it.place ? 'place' : it.heal || it.bag || it.sleep ? 'use' : ''; return (use ? 'Click again to ' + use + ' · ' : '') + 'right-click to drop'; }
function itemTip(s) { var it = ITEMS[s.id], t = it.n + (s.n > 1 ? ' ×' + s.n : ''), st = itemStats(s.id);
  if (st) t += ' · ' + st; if (it.cook) t += ' · cook it at a fire'; if (SRC[s.id]) t += ' · from: ' + SRC[s.id].charAt(0).toLowerCase() + SRC[s.id].slice(1);
  var use = it.food ? 'eat' : it.thrown ? 'hold' : it.slot ? 'equip' : it.place ? 'place' : it.heal || it.bag || it.sleep ? 'use' : '';
  return t + ' · ' + (use ? 'click again to ' + use + ', ' : '') + 'right-click to drop'; }
function craftTabs(k) {
  ctx.fillStyle = G.pt > 0.5 ? 'rgba(20,16,50,0.3)' : 'rgba(255,247,238,0.45)'; ctx.beginPath(); ctx.roundRect(10 * k, 110 * k, 52 * k, 156 * k + (TABS.length - 1) * 50 * k + 34 * k - 110 * k, 26 * k); ctx.fill();
  TABS.forEach(function (t, i) {
    var x = 36 * k, y = 156 * k + i * 50 * k, r = 21 * k, on = G.tab === t[0], any = RECIPES.some(function (r2) { return r2.tab === t[0] && canCraft(r2); });
    sh(true); disc(x, y, r, on ? '#FFE6B0' : CREAM); sh(false); if (on) { ctx.strokeStyle = '#F2B95E'; ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
    icon(t[2], x, y + 1 * k, 9.5 * k); if (any) disc(x + r * 0.72, y - r * 0.72, 4 * k, '#5CB4B0');
    region(x - r, y - r, r * 2, r * 2, function () { G.tab = G.tab === t[0] ? null : t[0]; G.lastTab = t[0]; G.cookUI = null; UI.craftSel = null; sfx('tick'); }, t[1] + ' · crafting (C)');
  });
  txt('CRAFT', 36 * k, 124 * k, 9 * k, G.pt > 0.5 ? 'rgba(240,236,255,0.7)' : 'rgba(91,69,98,0.7)', 700, 'center', 2);
}
function craftPanel(k) {
  var list = RECIPES.filter(function (r) { return r.tab === G.tab; }), x = 68 * k, y = 124 * k, w = 318 * k, rh = 50 * k, h = 50 * k + list.length * rh, hov = null;
  G.lastTab = G.tab; card(x, y, w, h);
  txt(TABS.filter(function (t) { return t[0] === G.tab; })[0][1].toUpperCase(), x + 18 * k, y + 28 * k, 13 * k, INK, 700, 'left', 3);
  var bn = nearStation('bench'), fn = nearStation('forge');
  txt((bn ? '● ' : '○ ') + 'WORKBENCH   ' + (fn ? '● ' : '○ ') + 'FORGE', x + w - 16 * k, y + 27 * k, 9 * k, bn || fn ? OKC : FADED, 700, 'right', 1);
  region(x, y, w, 40 * k, null, 'Filled dot: you are standing near that station, so its recipes can be crafted');
  list.forEach(function (r, i) {
    var ry = y + 42 * k + i * rh, ok = canCraft(r), near = nearStation(r.st), on = UI.mx > x && UI.mx < x + w && UI.my > ry && UI.my < ry + rh - 2 * k, sel = UI.craftSel === r.id, it = ITEMS[r.id];
    if (on) hov = r;
    if (sel || on) { ctx.fillStyle = sel ? 'rgba(242,185,94,0.22)' : 'rgba(242,185,94,0.12)'; ctx.beginPath(); ctx.roundRect(x + 6 * k, ry, w - 12 * k, rh - 4 * k, 10 * k); ctx.fill(); }
    disc(x + 30 * k, ry + rh / 2 - 2 * k, 17 * k, ok ? '#FFF0D2' : 'rgba(91,69,98,0.07)'); ctx.globalAlpha = ok ? 1 : 0.6; icon(r.id, x + 30 * k, ry + rh / 2 - 1 * k, 9.5 * k); ctx.globalAlpha = 1;
    txt(it.n + (r.n > 1 ? ' ×' + r.n : ''), x + 56 * k, ry + 18 * k, 13.5 * k, ok ? INK : FADED, 700);
    if (r.st) { ctx.font = '700 ' + Math.round(8.5 * k) + 'px ' + FONT; var lab = STATION[r.st].n.toUpperCase(), lw = ctx.measureText(lab).width + 14 * k; ctx.fillStyle = near ? 'rgba(92,180,176,0.18)' : 'rgba(236,140,125,0.2)'; ctx.beginPath(); ctx.roundRect(x + w - 14 * k - lw, ry + 6 * k, lw, 16 * k, 8 * k); ctx.fill(); txt(lab, x + w - 14 * k - lw / 2, ry + 17 * k, 8.5 * k, near ? OKC : BADC, 700, 'center'); }
    var cx = x + 56 * k; Object.keys(r.cost).forEach(function (id) { cx += chip(id, r.cost[id], cx, ry + 34 * k, k); });
    region(x, ry, w, rh - 2 * k, function () { if (UI.craftSel === r.id) craft(r); else { UI.craftSel = r.id; sfx('tick'); } }, null);
  });
  if (!UI.craftSel || !list.some(function (q) { return q.id === UI.craftSel; })) UI.craftSel = list[0].id;
  craftDetail(hov || list.filter(function (q) { return q.id === UI.craftSel; })[0], x + w + 10 * k, y, k);
}
function craftDetail(r, x, y, k) {
  var it = ITEMS[r.id], w = 310 * k, ids = Object.keys(r.cost), rowH = 38 * k, desc = wrapText(r.d, w - 40 * k, 12.5 * k), stats = itemStats(r.id), sl = stats ? wrapText(stats, w - 40 * k, 11.5 * k, 600) : [];
  var h = 84 * k + desc.length * 17 * k + sl.length * 16 * k + 22 * k + ids.length * (rowH + 4 * k) + (r.st ? 30 * k : 0) + 62 * k;
  card(x, y, w, h); region(x, y, w, h, null);
  disc(x + 36 * k, y + 38 * k, 24 * k, '#FFF0D2'); icon(r.id, x + 36 * k, y + 39 * k, 14 * k);
  txt(it.n + (r.n > 1 ? '  ×' + r.n : ''), x + 70 * k, y + 34 * k, 17 * k, INK, 700);
  txt(TABS.filter(function (t) { return t[0] === r.tab; })[0][1] + ' · ' + (r.st ? STATION[r.st].n + ' recipe' : 'craft anywhere'), x + 70 * k, y + 53 * k, 11 * k, FADED, 600);
  var yy = y + 86 * k; desc.forEach(function (l) { txt(l, x + 20 * k, yy, 12.5 * k, INK, 500); yy += 17 * k; });
  sl.forEach(function (l) { txt(l, x + 20 * k, yy, 11.5 * k, OKC, 600); yy += 16 * k; });
  yy += 8 * k; txt('NEEDS', x + 20 * k, yy, 9.5 * k, FADED, 700, 'left', 2); yy += 8 * k;
  ids.forEach(function (id) { var have = invCount(id), need = r.cost[id], ok = have >= need, sub = RECIPES.filter(function (q) { return q.id === id; })[0];
    ctx.fillStyle = ok ? 'rgba(92,180,176,0.12)' : 'rgba(236,140,125,0.14)'; ctx.beginPath(); ctx.roundRect(x + 14 * k, yy, w - 28 * k, rowH, 10 * k); ctx.fill();
    icon(id, x + 34 * k, yy + rowH / 2, 8.5 * k); txt(ITEMS[id].n, x + 54 * k, yy + 16 * k, 13 * k, INK, 700);
    txt(have + ' / ' + need, x + w - 24 * k, yy + 16 * k, 13 * k, ok ? OKC : BADC, 700, 'right');
    txt((SRC[id] || '') + (sub && !ok ? '  ›' : ''), x + 54 * k, yy + 31 * k, 10.5 * k, FADED, 500);
    if (sub) region(x + 14 * k, yy, w - 28 * k, rowH, function () { G.tab = sub.tab; UI.craftSel = sub.id; sfx('tick'); }, 'Show the ' + ITEMS[id].n.toLowerCase() + ' recipe');
    yy += rowH + 4 * k; });
  if (r.st) { var near = nearStation(r.st); txt(near ? '✓ ' + STATION[r.st].n + ' nearby' : '✗ Stand near a ' + STATION[r.st].n.toLowerCase() + (G.flags['placed_' + STATION[r.st].obj] ? '' : ' (build one first)'), x + 20 * k, yy + 18 * k, 12 * k, near ? OKC : BADC, 700); yy += 30 * k; }
  var ok2 = canCraft(r), label = ok2 ? 'CRAFT' : !nearStation(r.st) ? 'NEEDS ' + STATION[r.st].n.toUpperCase() : 'MISSING ITEMS';
  if (ok2) button(x + 20 * k, yy + 6 * k, w - 40 * k, 40 * k, label, function () { craft(r); }, true);
  else { ctx.fillStyle = 'rgba(91,69,98,0.1)'; ctx.beginPath(); ctx.roundRect(x + 20 * k, yy + 6 * k, w - 40 * k, 40 * k, 20 * k); ctx.fill(); txt(label, x + w / 2, yy + 32 * k, 13 * k, FADED, 700, 'center', 1.5); }
}
function cookPanel(k) {
  var pot = G.cookUI; if (!pot || pot.dead || dist(pot.x, pot.y, G.p.x, G.p.y) > 3.2) { G.cookUI = null; return; }
  var cols = 2, cw = 300 * k, rh = 68 * k, rows = Math.ceil(DISHES.length / cols), w = cols * cw + 24 * k, h = 80 * k + rows * rh, x = VW / 2 - w / 2, y = VH / 2 - h / 2 - 24 * k;
  card(x, y, w, h); region(x, y, w, h, null);
  txt('COOKPOT', x + 22 * k, y + 32 * k, 14 * k, INK, 700, 'left', 3); txt('Raw ingredients in, a dish out in 6 seconds · dishes restore far more than raw food', x + 22 * k, y + 52 * k, 11.5 * k, FADED, 500);
  button(x + w - 46 * k, y + 14 * k, 30 * k, 30 * k, '×', function () { G.cookUI = null; });
  DISHES.forEach(function (d, i) {
    var cx = x + 12 * k + (i % cols) * cw, ry = y + 66 * k + Math.floor(i / cols) * rh, ok = hasCost(d.cost), it = ITEMS[d.id], hov = UI.mx > cx && UI.mx < cx + cw - 8 * k && UI.my > ry && UI.my < ry + rh - 4 * k;
    if (hov) { ctx.fillStyle = 'rgba(242,185,94,0.16)'; ctx.beginPath(); ctx.roundRect(cx, ry, cw - 8 * k, rh - 4 * k, 10 * k); ctx.fill(); }
    disc(cx + 28 * k, ry + rh / 2 - 2 * k, 20 * k, ok ? '#FFF0D2' : 'rgba(91,69,98,0.07)'); icon(d.id, cx + 28 * k, ry + rh / 2 - 1 * k, 11 * k);
    txt(it.n, cx + 56 * k, ry + 20 * k, 13.5 * k, ok ? INK : FADED, 700);
    txt('+' + it.food.h + ' food  +' + it.food.hp + ' hp  +' + it.food.s + ' sanity', cx + 56 * k, ry + 35 * k, 10.5 * k, OKC, 600);
    var chx = cx + 56 * k; Object.keys(d.cost).forEach(function (id) { chx += chip(id, d.cost[id], chx, ry + 52 * k, k); });
    region(cx, ry, cw - 8 * k, rh - 4 * k, function () { if (!hasCost(d.cost)) { toast('Missing ingredients'); sfx('deny'); return; } invTake(d.cost); pot.cooking = { dish: d.id, t: 6 }; G.stats.dishes = (G.stats.dishes || 0) + 1; G.cookUI = null; sfx('ignite'); toast('Cooking ' + it.n.toLowerCase() + '…'); }, Object.keys(d.cost).map(function (id) { return ITEMS[id].n + ': ' + (SRC[id] || ''); }).join(' · '));
  });
}
function lootNames(c) { var seen = {}, out = []; c.loot.forEach(function (l) { if (!seen[l[0]]) { seen[l[0]] = 1; out.push(ITEMS[l[0]].n.toLowerCase()); } }); return out.slice(0, 3).join(', '); }
function hoverInfo(k) {
  var o = UI.hoverObj; if (!o || UI.overUI) return; var label = '', sub = '', sub2 = '';
  if (!o.type) { var d = OBJ_DEF[o.t], a = actionFor(o); label = d.name; sub = a ? (a.msg || ({ chop: 'Chop', mine: 'Mine', pick: 'Pick', fish: 'Fish', harvest: 'Harvest honey', attack: 'Attack', 'throw': 'Throw', use: d.verb }[a.k] || '')) : (d.verb || '');
    if (o.t === 'campfire' || o.t === 'brazier' || o.t === 'hearth') sub = (o.fuel > 0 ? 'Fuel ' + Math.round(o.fuel) + '%' : 'Out') + ' · click: add fuel' + (G.inv[G.sel] && ITEMS[G.inv[G.sel].id].cook ? ' · cook selected food' : '');
    if (o.t === 'cookpot' && o.cooking) sub = 'Cooking · ' + Math.ceil(o.cooking.t) + 's';
    if (OBJ_DEF[o.t].regrow && !o.ripe && o.t !== 'ripple') sub = 'Regrowing';
    if (o.t === 'hive') sub2 = o.honey ? (a && a.k === 'harvest' ? 'Gives 2 honey · angers the hums by day (safe at night)' : 'Put your weapon away to harvest · attacking breaks it') : 'No honey yet · attacking breaks it open';
    if (o.t === 'nest') sub2 = 'Weavers guard it · breaking it gives silk';
    if (o.t === 'vein') sub2 = 'Gold sunstone inside'; if (o.t === 'bramble') sub2 = 'Thorns hurt and slow you · chopping gives twigs';
    if (o.t === 'ripple') sub2 = o.ripe ? 'Fish here with a rod in hand' : 'Fished out · back tomorrow';
    if (o.t === 'trap') sub = o.caught ? 'Collect your catch' : 'Set · click to pick it up';
    if (o.t === 'workbench' || o.t === 'forge') sub2 = 'Stand near it and its recipes unlock';
    if (o.t === 'chest' && o.store) { var used = o.store.filter(Boolean), names = []; used.forEach(function (c) { var nm = ITEMS[c.id].n; if (names.indexOf(nm) < 0) names.push(nm); }); sub = 'Open · ' + used.length + ' of ' + Math.max(o.store.length, CRATE_SLOTS) + ' slots used'; sub2 = names.length ? names.slice(0, 3).join(', ') + (names.length > 3 ? ' and more' : '') : 'Empty'; }
    if (o.t === 'sunlamp') sub = Math.round(o.fuel) + '% sunlight stored'; if (o.t === 'ward') sub = 'Night spirits cannot enter its circle'; }
  else if (o.type === 'drop') { label = ITEMS[o.item].n + (o.n > 1 ? ' ×' + o.n : ''); sub = 'Pick up'; }
  else if (CRE[o.type]) { var c = CRE[o.type], act = actionFor(o); label = c.n; sub = (act && act.k === 'throw' ? 'Throw' : 'Attack') + ' · drops ' + lootNames(c); sub2 = c.info;
    if (o.type === 'snapper' && o.st === 'buried') { label = 'Sandy mound'; sub = 'Something shifts beneath it'; sub2 = ''; }
    if (o.type === 'cairn' && o.st === 'dormant') { label = 'Stone cairn'; sub = 'A heartstone glints inside · it might wake'; sub2 = ''; }
    if (o.angry > 0 && o.type !== 'cairn') label += ' · angry'; if (o.type === 'snapper' && o.st === 'shell') label += ' · shelled'; }
  else if (o.type === 'hollow') { label = o.shade ? 'Shade' : 'Hollow'; sub = 'Attack · drops hollow essence'; sub2 = 'Light burns it'; }
  else if (o.type === 'boss') { label = 'Umbra'; sub = 'Attack'; }
  else if (o.type === 'hare') { label = 'Tessel hare'; sub = 'Attack · meat · snares catch it'; }
  else if (o.type === 'tortoise') { label = 'Plinth tortoise'; sub = o.ripe ? 'Pick berries from its garden' : 'Its garden is regrowing'; }
  if (!o.type && o.t === 'shrine') { label = SHRINE[o.kind].n; sub = G.story.flames[o.kind] ? 'Its flame is yours' : ({ morning: 'Examine · it asks for an offering', noon: 'The Colossus sleeps nearby', dusk: 'The Weaver Queen\u2019s great nest is near', midnight: G.night ? 'Examine · begin the vigil' : 'Return at night to keep the vigil' })[o.kind]; sub2 = 'Holds one of the four Hour Flames'; }
  if (!o.type && o.t === 'echo') { label = 'Echo Stone · ' + o.isle; sub = o.vis === 'read' ? 'Listen again' : 'Listen'; sub2 = 'A memory left by the Keepers'; }
  if (!o.type && o.t === 'broodnest') sub2 = 'Break it to draw out the Weaver Queen';
  if (!o.type && o.t === 'brazier' && G.boss_isle && dist(o.x, o.y, G.boss_isle.cx, G.boss_isle.cy) < 12) { sub = o.flame ? FLAMES[o.flame].n + ' · burning forever' : FLAME_ORDER.some(function (q) { return G.story.flames[q] === 'held'; }) ? 'Set an Hour Flame here' : 'Waiting for an Hour Flame'; }
  if (o.elite) { label = ELITE[o.elite].n; sub2 = o.elite === 'colossus' ? 'Its heart is the Flame of Noon' : 'She carries the Flame of Dusk'; }
  if (!label) return; ctx.font = '700 ' + Math.round(13 * k) + 'px ' + FONT; var w = ctx.measureText(label).width; ctx.font = '500 ' + Math.round(11 * k) + 'px ' + FONT; w = Math.max(w, ctx.measureText(sub).width, ctx.measureText(sub2).width) + 22 * k;
  var x = UI.mx + 16 * k, y = UI.my + 12 * k, hh = (sub ? 40 : 24) * k + (sub2 ? 15 * k : 0); if (x + w > VW) x = UI.mx - w - 10 * k; if (y + hh > VH) y = UI.my - hh - 6 * k;
  ctx.fillStyle = 'rgba(20,16,40,0.84)'; ctx.beginPath(); ctx.roundRect(x, y, w, hh, 8 * k); ctx.fill();
  txt(label, x + 11 * k, y + 17 * k, 13 * k, '#FFF6EC', 700); if (sub) txt(sub, x + 11 * k, y + 33 * k, 11 * k, '#F9CD80', 500); if (sub2) txt(sub2, x + 11 * k, y + 48 * k, 11 * k, 'rgba(255,246,236,0.7)', 500);
}
function nextGoal() {
  var p = G.p, F = G.flags, has = function (id) { return invCount(id) > 0 || (G.eq.hand && G.eq.hand.id === id); }, ess = invCount('essence'), hounds = G.ents.some(function (e) { return e.type === 'hound' && !e.dead; });
  if (G.eclipse) return ['Unmake Umbra · lure it into a brazier’s light', 1];
  if (hounds) return [G.p.haven ? 'Gloam hounds · they won’t cross your firelight' : 'Gloam hounds! · get into firelight, or fight', 2];
  if (G.wave && G.wave.warned) return ['A pack is coming · get a weapon in hand', 2];
  if (G.night) return lightAt(p.x, p.y) < 0.12 ? ['Find light · the dark is unmaking you', 2] : ['Keep the fire fed until dawn', 0];
  if (!F.axe && !has('axe')) return ['Pick up twigs and flint · craft an axe (C)', 0];
  if (!F.placed_campfire && !F.placed_hearth) return ['Chop logs, pick grass · build a campfire before dusk', G.t > PH_DUSK - 0.08 ? 1 : 0];
  if (G.t > PH_DUSK - 0.04) return ['Dusk is coming · stay close to your fire', 1];
  if (!F.spear && !F.blade && !F.cleaver) return ['Craft a spear (C · Weapons) for what hunts you', 0];
  if (!F.placed_workbench) return ['Twist rope from grass · build a workbench (C · Build)', 0];
  if (!F.pickaxe && !has('pickaxe') && !has('sunpick')) return ['Craft a pickaxe · mine stone, crystal and sunstone', 0];
  if (!F.placed_forge) return ['Find gold sunstone veins · build a prism forge', 0];
  if (G.won) return ['The sun keeps its hour · survive as long as you can', 0];
  if (ess < 3) return ['Unmake Hollows at night · essence ' + ess + ' / 3', 0];
  return ['Take 3 essence to the Sundial · violet diamond on the map', 1];
}
// ---------------- field guide ----------------
var GUIDE = [['tuft', 'Meadows, by day · peaceful until hit', ['meat', 'wool']], ['weaver', 'Pine woods · guards its nest', ['silk', 'meat']], ['hum', 'Hives near blossoms · peaceful until disturbed', ['stinger', 'honey']],
  ['snapper', 'Pond shores · hides under sand', ['shell', 'meat']], ['kite', 'Everywhere · skittish', ['feather', 'meat']], ['cairn', 'Geode Fields, Pine Spires · sleeps', ['sunstone', 'heart', 'crystal']],
  ['hollow', 'Night, outside the light', ['essence']], ['wisp', 'Night, from day 2 · casts from afar', ['glimmer', 'essence']], ['hound', 'Night packs, from day 2 · circles firelight', ['fang', 'meat']],
  ['husk', 'Night, from day 4 · slow, hits hard', ['essence', 'glimmer']], ['boss', 'The Sundial · once the Gnomon is relit', []]];
function portrait(type, sx, sy, sc) {
  var w = unproj(sx, sy), e = { type: type, x: w[0], y: w[1], st: type === 'cairn' || type === 'snapper' ? 'chase' : 'idle', fx: 1, mv: 0, id: 7, z: 0, hurt: 0, t: 0, h: 2.05, rise: 1, angry: 0 };
  ctx.save(); ctx.translate(sx, sy); ctx.scale(sc, sc); ctx.translate(-sx, -sy);
  if (type === 'hollow') drawHollow(e); else if (type === 'boss') drawBoss(e); else CART[type](e, 0.2);
  ctx.restore();
}
function guideCard(k) {
  region(0, 0, VW, VH, function () {}); shade(0.6); var w = Math.min(VW - 40, 700 * k), cols = 2, rh = 60 * k, rows = Math.ceil(GUIDE.length / cols), h = 96 * k + rows * rh, x = VW / 2 - w / 2, y = VH / 2 - h / 2; card(x, y, w, h, 18 * k);
  txt('FIELD GUIDE', x + 28 * k, y + 40 * k, 16 * k, INK, 700, 'left', 3); txt('What lives on the Meridian Isles, and what it leaves behind', x + 28 * k, y + 60 * k, 12 * k, FADED, 500);
  GUIDE.forEach(function (g, i) { var cx = x + 20 * k + (i % cols) * (w - 40 * k) / cols, cy = y + 78 * k + Math.floor(i / cols) * rh, name = g[0] === 'hollow' ? 'Hollow' : g[0] === 'boss' ? 'Umbra, the Unmade Hour' : CRE[g[0]].n;
    ctx.fillStyle = 'rgba(91,69,98,0.06)'; ctx.beginPath(); ctx.roundRect(cx, cy, (w - 40 * k) / cols - 10 * k, rh - 6 * k, 10 * k); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(cx + 4 * k, cy + 3 * k, 48 * k, rh - 12 * k, 8 * k); ctx.clip(); ctx.fillStyle = 'rgba(91,69,98,0.08)'; ctx.fillRect(cx, cy, 60 * k, rh);
    portrait(g[0], cx + 28 * k, cy + rh - 14 * k, ({ cairn: 0.42, husk: 0.24, hollow: 0.34, boss: 0.1, tuft: 0.95, hound: 0.85, weaver: 1.1, snapper: 1.2, kite: 1.4, hum: 2.2, wisp: 0.8 })[g[0]] * 34 / S * k); ctx.restore();
    txt(name, cx + 62 * k, cy + 20 * k, 13.5 * k, INK, 700); txt(g[1], cx + 62 * k, cy + 36 * k, 10.5 * k, FADED, 500);
    var ix = cx + 62 * k; if (g[2].length) { txt('Drops', ix, cy + 51 * k, 9.5 * k, FADED, 700, 'left', 1); ix += 42 * k; } g[2].forEach(function (id) { icon(id, ix, cy + 47 * k, 7.5 * k); var nm = ITEMS[id].n.replace(/^(Raw |Hollow |Hum |Tuft |Weaver |Snapper |Kite |Gloam )/, ''); txt(nm, ix + 10 * k, cy + 51 * k, 10 * k, INK, 600); ctx.font = '600 ' + Math.round(10 * k) + 'px ' + FONT; ix += 22 * k + ctx.measureText(nm).width; }); });
  button(x + w - 130 * k, y + 18 * k, 108 * k, 36 * k, 'CLOSE', function () { UI.guide = false; }, true);
}
function deadScreen() { var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.7); txt('THE WORLD FORGOT YOU', VW / 2, VH * 0.3, 34 * k, '#E8E4FF', 300, 'center', 8 * k);
  txt((G.cause || 'The night') + ' unmade you on day ' + G.day, VW / 2, VH * 0.3 + 40 * k, 17 * k, '#F7D2C4', 400, 'center', 1);
  txt(G.stats.kills + (G.stats.kills === 1 ? ' foe' : ' foes') + ' defeated · ' + G.stats.crafted + ' things crafted', VW / 2, VH * 0.3 + 70 * k, 14 * k, 'rgba(232,228,255,0.75)', 500, 'center', 1);
  button(VW / 2 - 110 * k, VH * 0.5, 220 * k, 50 * k, 'TRY AGAIN', function () { startPlay(); }, true);
  button(VW / 2 - 110 * k, VH * 0.5 + 62 * k, 220 * k, 42 * k, 'SAME WORLD', function () { startPlay(G.seed); }); }
function winScreen() { var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.45); txt('THE MERIDIAN HOLDS', VW / 2, VH * 0.3, 36 * k, '#FFF4E6', 300, 'center', 9 * k);
  txt('Umbra is unmade on day ' + G.day + '. The sun keeps its hour.', VW / 2, VH * 0.3 + 40 * k, 17 * k, '#F9CD80', 400, 'center', 1);
  txt(G.stats.kills + (G.stats.kills === 1 ? ' foe' : ' foes') + ' defeated · ' + G.stats.crafted + ' things crafted', VW / 2, VH * 0.3 + 68 * k, 14 * k, 'rgba(255,244,230,0.8)', 500, 'center', 1);
  button(VW / 2 - 110 * k, VH * 0.5, 220 * k, 50 * k, 'KEEP PLAYING', function () { G.mode = 'play'; }, true); }
function helpCard(k) {
  region(0, 0, VW, VH, function () {}); shade(0.6); var w = Math.min(VW - 40, 660 * k), h = 520 * k, x = VW / 2 - w / 2, y = VH / 2 - h / 2; card(x, y, w, h, 18 * k);
  txt('HOW TO SURVIVE', x + 28 * k, y + 42 * k, 16 * k, INK, 700, 'left', 3);
  var rows = [['WASD / arrows', 'Move'], ['Click', 'Walk to something and act: chop, mine, pick, fish, attack, throw'], ['Space', 'Act on the nearest thing'], ['Shift', 'Dodge roll · nothing can hurt you mid-roll'], ['1–0, click a slot', 'Select · again to use · right-click drops'], ['I · Tab', 'Inventory · crates open beside it'], ['C', 'Crafting · stand near a workbench or forge for more'], ['G · J', 'Field guide · journal: story, echoes, milestones'], ['M · Esc · H', 'Map (drop pins on it) · pause · this card']];
  rows.forEach(function (r, i) { txt(r[0], x + 28 * k, y + 80 * k + i * 26 * k, 13 * k, '#2F7472', 700); txt(r[1], x + 190 * k, y + 80 * k + i * 26 * k, 13 * k, INK, 500); });
  var tips = ['Day 1: an axe, then logs and grass for a campfire before dusk.', 'Outside the light the world unbuilds itself, and it will unbuild you.', 'At night no beast steps into firelight. Stay in the ring, keep it fed.', 'Rope (3 grass) → workbench → better gear. Sunstone → prism forge.', 'Find the four Hour Flames (J), set them at the Sundial, then call the eclipse.'];
  tips.forEach(function (t, i) { txt('· ' + t, x + 28 * k, y + 330 * k + i * 22 * k, 12.5 * k, 'rgba(91,69,98,0.85)', 500); });
  button(x + 28 * k, y + h - 58 * k, 160 * k, 40 * k, 'FIELD GUIDE', function () { UI.help = false; UI.guide = true; });
  button(x + w - 130 * k, y + h - 58 * k, 108 * k, 40 * k, 'GOT IT', function () { UI.help = false; }, true);
}

// ---------------- the crate ----------------
function deposit(i) { var o = G.chestUI, s = G.inv[i]; if (!o || !s) return; var st = ITEMS[s.id].stack || 1;
  for (var j = 0; j < o.store.length && s.n > 0; j++) { var c = o.store[j]; if (c && c.id === s.id && c.n < st) { var kk = Math.min(st - c.n, s.n); c.n += kk; s.n -= kk; } }
  for (var j2 = 0; j2 < o.store.length && s.n > 0; j2++) if (!o.store[j2]) { o.store[j2] = { id: s.id, n: s.n, dur: s.dur }; s.n = 0; }
  if (s.n <= 0) G.inv[i] = null; else toast('The crate is full'); sfx('pick'); }
function chestPanel(k) {
  var o = G.chestUI; if (!o || o.dead || dist(o.x, o.y, G.p.x, G.p.y) > 3.2) { G.chestUI = null; return; }
  var cols = 6, sz = 54 * k, w = cols * sz + 40 * k, h = 2 * sz + 132 * k, x = VW / 2 - w / 2, y = VH - h - 84 * k;
  card(x, y, w, h); region(x, y, w, h, null);
  txt('CRATE', x + 20 * k, y + 30 * k, 14 * k, INK, 700, 'left', 3); txt('Click a slot here to take it · click your inventory to store', x + 20 * k, y + 50 * k, 11 * k, FADED, 500);
  button(x + w - 44 * k, y + 12 * k, 30 * k, 30 * k, '×', function () { G.chestUI = null; });
  o.store.forEach(function (s, i) { var cx = x + 20 * k + (i % cols) * sz + sz / 2, cy = y + 64 * k + Math.floor(i / cols) * sz + sz / 2, ww = sz - 6 * k, hh = ww * 0.6;
    sh(true); fpoly(slotPts(cx, cy, ww, hh), 'rgba(255,240,214,0.97)'); sh(false);
    if (s) { icon(s.id, cx, cy, 10 * k); if (s.n > 1) txt(s.n, cx + 12 * k, cy + 11 * k, 10 * k, INK, 700, 'center'); }
    region(cx - ww / 2, cy - hh / 2, ww, hh, function () { var c = o.store[i]; if (!c) return; var left = invAdd(c.id, c.n, c.dur, true); if (left) c.n = left; else o.store[i] = null; sfx('pick'); }, s ? ITEMS[s.id].n + (s.n > 1 ? ' ×' + s.n : '') + ' · click to take' : null); });
  button(x + 20 * k, y + h - 52 * k, w - 40 * k, 36 * k, 'STORE ALL MATERIALS', function () { for (var i = 0; i < G.invSize; i++) { var s = G.inv[i]; if (s && !ITEMS[s.id].slot && !ITEMS[s.id].food && !ITEMS[s.id].heal) deposit(i); } });
}

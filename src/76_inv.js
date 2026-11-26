// ============================================================
// INVENTORY SCREEN (I · Tab · the bag button): everything you carry, what it does,
// where it comes from and what it makes. Crates open beside it.
// Drag to move · click to inspect · double-click to use · right-click to drop.
// With a crate open: click moves a whole stack across, right-click moves one.
// ============================================================
var CRATE_SLOTS = 16;
UI.inv = false; UI.invSel = null; UI.invHover = null; UI.drag = null; UI.invSlots = []; UI.invClickT = 0; UI.invCard = null;
var CAT_RANK = { Weapon: 0, Tool: 1, Armour: 2, Light: 3, Healing: 4, Dish: 5, Food: 6, Gear: 7, Build: 8, Material: 9 };
var ITEM_DESC = {
  log: 'Chopped from pines and blossom orbs. Good fuel, and planed into boards.', twigs: 'Snapped from saplings. Handles for tools, kindling for fires.',
  grass: 'Cut from grass tufts. Twisted into rope or burned as kindling.', flint: 'A sharp stone for the edge of an axe or a spear.',
  stone: 'Loose rock. Squared into cut stone at a workbench.', crystal: 'Mined from geodes. Lanterns, blades and prism plate.',
  petals: 'From blossom orbs. Edible in a pinch, and it calms the mind.', berries: 'Sweet prism berries. Better roasted, or baked into a tart.',
  berries_c: 'Roasted on a fire. Warm and sweet.', meat: 'Raw. Upsets body and mind until it is cooked.', meat_c: 'Cooked over a fire. Filling.',
  essence: 'What remains of a Hollow. The altar at the Sundial asks for three.', sunstone: 'A warm gold stone. Melts into sun ingots at a prism forge.',
  glimmer: 'The light a wisp leaves behind. Fuel for a lantern.', heart: 'The core of a cairn golem. Forged into a sunlance.',
  honey: 'From hum hives. Sweet and soothing.', redcap: 'Hurts you raw. Roasted, it heals.', redcap_c: 'Roasted red cap. Heals well.',
  bluecap: 'Raw, it unsettles the mind. Roasted, it steadies it.', bluecap_c: 'Roasted blue cap. Calms the mind.',
  fish: 'Caught at pond ripples. Better grilled.', fish_c: 'Grilled on a fire.', reeds: 'Glass reeds from pond edges. Shafts for darts.',
  silk: 'Weaver silk. Rope, tents and fishing line.', wool: 'Tuftback wool. Warm coats and satchels.', shell: 'Snapper shell. Helms and shell mail.',
  feather: 'A kite feather. Darts and plume hats.', stinger: 'A hum stinger. Tips for sting darts.', fang: 'A gloam hound fang. Fang cleavers.',
  stew: 'Meat and berries, slow cooked. Hearty.', tart: 'Berries and petals. Lifts the spirits.', roast: 'Two cuts of meat with petals. Fills you right up.',
  broth: 'Crystal, fish and berries. Mends wounds.', skewers: 'Grilled fish on twigs.', glaze: 'Meat glazed in honey. The best of meals.',
  soup: 'Both caps and a berry. Body and mind.', salad: 'Petals, blue cap and honey. A clear head.'
};
function catOf(id) { var it = ITEMS[id];
  if (it.thrown || (it.slot === 'hand' && it.dmg >= 20 && !it.tool)) return 'Weapon';
  if (it.slot === 'head' || it.slot === 'body') return 'Armour';
  if (it.light || it.burn) return 'Light';
  if (it.tool || it.slot === 'hand') return 'Tool';
  if (it.heal) return 'Healing';
  if (it.food) return DISHES.some(function (d) { return d.id === id; }) ? 'Dish' : 'Food';
  if (it.place) return 'Build';
  if (it.bag || it.sleep) return 'Gear';
  return 'Material'; }
function recipeOf(id) { for (var i = 0; i < RECIPES.length; i++) if (RECIPES[i].id === id) return RECIPES[i]; return null; }
function itemDesc(id) { var r = recipeOf(id); return (r && r.d) || ITEM_DESC[id] || ''; }
function usedIn(id) { var out = []; RECIPES.forEach(function (r) { if (r.cost[id]) out.push(r.id); }); DISHES.forEach(function (d) { if (d.cost[id] && out.indexOf(d.id) < 0) out.push(d.id); }); return out; }
function cameFrom(id) { var r = recipeOf(id); if (r) { var tab = TABS.filter(function (t) { return t[0] === r.tab; })[0]; return 'Craft it · ' + (tab ? tab[1] : r.tab) + ' tab' + (r.st ? ' · at a ' + STATION[r.st].n.toLowerCase() : ''); }
  if (DISHES.some(function (d) { return d.id === id; })) return 'Cook it in a cookpot';
  for (var k in ITEMS) if (ITEMS[k].cook === id) return 'Cook ' + ITEMS[k].n.toLowerCase() + ' at a fire';
  return SRC[id] || ''; }
function actLabel(id) { var it = ITEMS[id]; if (!it) return null;
  if (it.food) return 'EAT'; if (it.heal) return 'USE'; if (it.thrown) return 'HOLD'; if (it.slot) return 'EQUIP'; if (it.place) return 'PLACE'; if (it.bag) return 'USE'; if (it.sleep) return 'SLEEP';
  if ((id === 'crystal' || id === 'glimmer') && G.eq.hand && G.eq.hand.id === 'lantern') return 'REFUEL';
  if (it.fuel && nearestFire(2.6)) return 'FEED FIRE'; return null; }
function stackOf(id) { return ITEMS[id].stack || 1; }
function padCrate(o) { if (o && o.store) while (o.store.length < CRATE_SLOTS) o.store.push(null); }
function nearCrate() { var best = null, bd = 2.6; objsNear(G.p.x, G.p.y, 2.6, function (o) { if (o.t === 'chest' && !o.dead) { var d = dist(o.x, o.y, G.p.x, G.p.y); if (d < bd) { bd = d; best = o; } } }); return best; }
function openInv(crate) { UI.invOpenT = performance.now(); UI.inv = true; G.chestUI = crate || null; padCrate(crate); G.tab = null; G.cookUI = null; G.shrineUI = null; G.place = null; UI.invSel = G.inv[G.sel] && !crate ? { kind: 'bag', i: G.sel } : null; UI.drag = null; sfx('tick'); }
function closeInv() { UI.inv = false; G.chestUI = null; UI.invSel = null; UI.drag = null; }
// ---------------- moving things ----------------
function moveStack(A, i, B, j, n) { // n items (default: all) from A[i] into B[j]: fill, merge, or swap whole stacks
  var a = A[i]; if (!a || (A === B && i === j)) return false; var b = B[j]; n = n == null ? a.n : Math.min(n, a.n);
  if (!b) { B[j] = { id: a.id, n: n, dur: a.dur }; a.n -= n; if (a.n <= 0) A[i] = null; return true; }
  if (b.id === a.id && stackOf(a.id) > 1) { var k = Math.min(n, stackOf(a.id) - b.n); if (k <= 0) return false; b.n += k; a.n -= k; if (a.n <= 0) A[i] = null; return true; }
  if (n < a.n) return false; A[i] = b; B[j] = a; return true; }
function slotItem(r) { return r.kind === 'bag' ? G.inv[r.i] : r.kind === 'crate' ? (G.chestUI ? G.chestUI.store[r.i] : null) : G.eq[r.i]; }
function slotAt(x, y) { for (var i = UI.invSlots.length - 1; i >= 0; i--) { var r = UI.invSlots[i]; if (x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h) return r; } return null; }
function unequipTo(slot, j) { var e = G.eq[slot]; if (!e) return; var s = G.inv[j];
  if (!s) { G.inv[j] = { id: e.id, n: e.n || 1, dur: e.dur }; G.eq[slot] = null; sfx('equip'); return; }
  if (ITEMS[s.id].slot === slot) { useSlot(j); return; } unequip(slot); }
function invMove(src, dst) {
  if (src.kind === dst.kind && src.i === dst.i) return;
  var st = G.chestUI ? G.chestUI.store : null, s = slotItem(src); if (!s) return; var it = ITEMS[s.id], ok = false;
  if (src.kind === 'eq') { if (dst.kind === 'bag') unequipTo(src.i, dst.i); else if (dst.kind === 'crate' && st && !st[dst.i]) { st[dst.i] = { id: s.id, n: s.n || 1, dur: s.dur }; G.eq[src.i] = null; sfx('pick'); } else toast('Put it in an empty slot'); return; }
  if (dst.kind === 'eq') {
    if (it.slot !== dst.i) { toast(it.n + ' doesn’t go there'); sfx('deny'); return; }
    if (src.kind === 'bag') { useSlot(src.i); return; }
    var cur = G.eq[dst.i]; G.eq[dst.i] = { id: s.id, dur: s.dur, n: it.thrown ? s.n : 1 }; st[src.i] = cur ? { id: cur.id, n: cur.n || 1, dur: cur.dur } : null; sfx('equip'); return; }
  var A = src.kind === 'bag' ? G.inv : st, B = dst.kind === 'bag' ? G.inv : st; if (!A || !B) return;
  ok = moveStack(A, src.i, B, dst.i); if (ok) { sfx('pick'); if (src.kind === 'bag' && dst.kind === 'bag' && UI.invSel && UI.invSel.kind === 'bag' && UI.invSel.i === src.i) UI.invSel = { kind: 'bag', i: dst.i }; }
}
function invDropOut(src) { var s = slotItem(src); if (!s) return;
  if (src.kind === 'bag') { dropSlot(src.i); sfx('pick'); }
  else if (src.kind === 'eq') { spawnDrop(s.id, s.n || 1, G.p.x + G.p.fx * 0.8, G.p.y + G.p.fy * 0.8, s.dur); G.eq[src.i] = null; sfx('pick'); } }
function takeCrate(i, one) { var st = G.chestUI && G.chestUI.store, c = st && st[i]; if (!c) return; var n = one ? 1 : c.n, left = invAdd(c.id, n, c.dur, true); c.n -= n - left; if (c.n <= 0) st[i] = null; if (left < n) sfx('pick'); }
function storeOne(i) { var o = G.chestUI, s = G.inv[i]; if (!o || !s) return; var st = o.store, sk = stackOf(s.id);
  for (var j = 0; j < st.length; j++) if (st[j] && st[j].id === s.id && st[j].n < sk) { st[j].n++; takeSlot(i, 1); sfx('pick'); return; }
  for (var j2 = 0; j2 < st.length; j2++) if (!st[j2]) { st[j2] = { id: s.id, n: 1, dur: s.dur }; takeSlot(i, 1); sfx('pick'); return; }
  toast('The crate is full'); }
function storeAll(filter) { for (var i = 0; i < G.invSize; i++) { var s = G.inv[i]; if (s && filter(s)) deposit(i); } }
function quickStack() { var have = {}; G.chestUI.store.forEach(function (c) { if (c) have[c.id] = 1; }); storeAll(function (s) { return have[s.id]; }); }
function takeAll() { var st = G.chestUI.store; for (var i = 0; i < st.length; i++) if (st[i]) { takeCrate(i); if (st[i]) break; } }
function sortStore(arr, len) { var items = [];
  for (var i = 0; i < len; i++) if (arr[i]) items.push(arr[i]);
  var merged = []; items.forEach(function (s) { var sk = stackOf(s.id); if (sk > 1) for (var m = 0; m < merged.length && s.n > 0; m++) { var t = merged[m]; if (t.id === s.id && t.n < sk) { var q = Math.min(sk - t.n, s.n); t.n += q; s.n -= q; } } if (s.n > 0) merged.push({ id: s.id, n: s.n, dur: s.dur }); });
  merged.sort(function (a, b) { return (CAT_RANK[catOf(a.id)] - CAT_RANK[catOf(b.id)]) || (a.id < b.id ? -1 : a.id > b.id ? 1 : b.n - a.n); });
  for (var j = 0; j < len; j++) arr[j] = merged[j] || null; sfx('tick'); }
function splitSlot(i) { var s = G.inv[i]; if (!s || s.n < 2) return; for (var j = 0; j < G.invSize; j++) if (!G.inv[j]) { var h = Math.floor(s.n / 2); G.inv[j] = { id: s.id, n: h, dur: s.dur }; s.n -= h; sfx('pick'); return; } toast('No free slot to split into'); }
function invUseSlot(i) { var s = G.inv[i]; if (!s) return; var it = ITEMS[s.id]; if (it.place || it.sleep) { closeInv(); useSlot(i); return; } useSlot(i); }
// ---------------- pointer: press starts a drag, release decides ----------------
function invPress(r, btn) {
  var s = slotItem(r);
  if (btn === 2) { if (!s) return; if (G.chestUI) { if (r.kind === 'bag') storeOne(r.i); else if (r.kind === 'crate') takeCrate(r.i, true); else unequip(r.i); } else if (r.kind === 'bag') { dropSlot(r.i); sfx('pick'); } else unequip(r.i); return; }
  if (!s) { var sel = UI.invSel, ss = sel && slotItem(sel); if (ss && !G.chestUI && (sel.kind === 'bag' || sel.kind === 'eq') && r.kind === 'bag') { invMove(sel, r); UI.invSel = G.inv[r.i] ? { kind: 'bag', i: r.i } : null; } return; }
  UI.drag = { r: r, x0: UI.mx, y0: UI.my, moved: false };
}
function invClick(r) { var s = slotItem(r); if (!s) return;
  if (G.chestUI) { if (r.kind === 'bag') deposit(r.i); else if (r.kind === 'crate') takeCrate(r.i); else unequip(r.i); return; }
  var now = performance.now(), sel = UI.invSel, same = sel && sel.kind === r.kind && sel.i === r.i;
  if (same && now - UI.invClickT < 400) { UI.invClickT = 0; if (r.kind === 'bag') invUseSlot(r.i); else unequip(r.i); return; }
  UI.invSel = { kind: r.kind, i: r.i }; UI.invClickT = now; if (r.kind === 'bag' && r.i < 10) G.sel = r.i; }
window.addEventListener('pointermove', function () { var d = UI.drag; if (d && !d.moved && Math.hypot(UI.mx - d.x0, UI.my - d.y0) > 6) d.moved = true; });
window.addEventListener('pointerup', function () { var d = UI.drag; UI.drag = null; if (!d || !UI.inv) return;
  if (d.moved) { var t = slotAt(UI.mx, UI.my), c = UI.invCard; if (t) invMove(d.r, t); else if (c && !(UI.mx >= c[0] && UI.my >= c[1] && UI.mx <= c[0] + c[2] && UI.my <= c[1] + c[3])) invDropOut(d.r); return; }
  invClick(d.r); });
// ---------------- drawing ----------------
function durBar(x, y, w, h, f, burn) { ctx.fillStyle = 'rgba(91,69,98,0.18)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); ctx.fillStyle = burn ? '#F2B95E' : f < 0.25 ? '#E07A6E' : '#5CB4B0'; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(f, 0, 1)), h, h / 2); ctx.fill(); }
function invSlot(r, x, y, sz, k, s, opt) {
  var hov = UI.invHover && UI.invHover.kind === r.kind && UI.invHover.i === r.i, sel = UI.invSel && UI.invSel.kind === r.kind && UI.invSel.i === r.i, dragging = UI.drag && UI.drag.moved && UI.drag.r.kind === r.kind && UI.drag.r.i === r.i;
  ctx.fillStyle = opt && opt.eq ? 'rgba(255,236,206,0.98)' : hov ? 'rgba(255,246,232,1)' : 'rgba(255,240,214,0.9)'; ctx.beginPath(); ctx.roundRect(x, y, sz, sz, 11 * k); ctx.fill();
  ctx.strokeStyle = sel ? '#F2B95E' : hov ? 'rgba(194,135,106,0.7)' : 'rgba(194,135,106,0.28)'; ctx.lineWidth = (sel ? 2.6 : 1.3) * k; ctx.beginPath(); ctx.roundRect(x, y, sz, sz, 11 * k); ctx.stroke();
  if (r.i < 10 && r.kind === 'bag') txt(r.i === 9 ? '0' : '' + (r.i + 1), x + 7 * k, y + 13 * k, 8.5 * k, 'rgba(91,69,98,0.45)', 700, 'left');
  if (s && !dragging) { var it = ITEMS[s.id]; icon(s.id, x + sz / 2, y + sz / 2 - 2 * k, 15.5 * k);
    if ((s.n || 1) > 1) txt(s.n, x + sz - 6 * k, y + sz - 6 * k, 11 * k, INK, 700, 'right');
    if (it.dur && !it.thrown && s.dur < it.dur) durBar(x + 7 * k, y + sz - 7 * k, sz - 14 * k - ((s.n || 1) > 1 ? 14 * k : 0), 3.2 * k, s.dur / it.dur, it.burn || it.perish); }
  else if (!s && opt && opt.label) txt(opt.label, x + sz / 2, y + sz / 2 + 3.5 * k, 8.5 * k, 'rgba(91,69,98,0.42)', 700, 'center', 1.5);
  UI.invSlots.push({ kind: r.kind, i: r.i, x: x, y: y, w: sz, h: sz });
  region(x, y, sz, sz, function (btn) { invPress(r, btn); }, s && opt && opt.tip ? { item: s, hint: opt.tip } : null);
}
function statRow(label, v, max, colr, x, y, w, k) { txt(label, x, y, 11 * k, FADED, 700, 'left', 1); txt(Math.round(v) + ' / ' + max, x + w, y, 11 * k, INK, 700, 'right'); ctx.fillStyle = 'rgba(91,69,98,0.14)'; ctx.beginPath(); ctx.roundRect(x, y + 6 * k, w, 6 * k, 3 * k); ctx.fill(); ctx.fillStyle = colr; ctx.beginPath(); ctx.roundRect(x, y + 6 * k, Math.max(6 * k, w * clamp(v / max, 0, 1)), 6 * k, 3 * k); ctx.fill(); }
function invScreen(k) {
  var crate = G.chestUI; if (crate && (crate.dead || dist(crate.x, crate.y, G.p.x, G.p.y) > 3.6)) { G.chestUI = crate = null; }
  if (UI.invSel && !slotItem(UI.invSel)) UI.invSel = null;
  UI.invSlots = []; var hit = slotAt(UI.mx, UI.my); UI.invHover = hit;
  var fin = clamp((performance.now() - (UI.invOpenT || 0)) / 140, 0, 1); ctx.save(); ctx.globalAlpha = fin;
  region(0, 0, VW, VH, function () { closeInv(); }); shade(0.42);
  var W = 900 * k, H = Math.min(440 * k, VH - 120 * k), x0 = VW / 2 - W / 2, y0 = Math.max(76 * k, (VH - 62 * k) / 2 - H / 2), pad = 24 * k, sz = 48 * k, cell = 54 * k;
  UI.invCard = [x0, y0, W, H]; card(x0, y0, W, H, 18 * k); region(x0, y0, W, H, function () {});
  txt('INVENTORY', x0 + pad, y0 + 36 * k, 16 * k, INK, 700, 'left', 3);
  txt(crate ? 'Click a stack to move it across · right-click moves one · drag to place exactly' : 'Click to inspect · double-click to use · drag to move · right-click to drop', x0 + 172 * k, y0 + 36 * k, 11 * k, FADED, 500);
  button(x0 + W - 46 * k, y0 + 14 * k, 30 * k, 30 * k, '×', closeInv);
  // A · what you wear, and how you are
  var ax = x0 + pad, ay = y0 + 70 * k, aw = 196 * k;
  txt('EQUIPPED', ax, ay, 10.5 * k, FADED, 700, 'left', 2.5);
  [['hand', 'Tools, weapons, lights'], ['head', 'Crowns, helms, hats'], ['body', 'Cloaks, coats, armour']].forEach(function (q, j) {
    var yy = ay + 12 * k + j * 58 * k, e = G.eq[q[0]]; invSlot({ kind: 'eq', i: q[0] }, ax, yy, sz, k, e, { eq: true, label: q[0].toUpperCase(), tip: crate ? 'click to take it off' : null });
    if (e) { var it = ITEMS[e.id]; txt(it.n, ax + sz + 10 * k, yy + 17 * k, 12.5 * k, INK, 700); var st = it.thrown ? e.n + ' left · ' + it.dmg + ' damage' : it.dmg && it.slot === 'hand' && !it.light ? it.dmg + ' damage' : it.armor ? 'blocks ' + Math.round(it.armor * 100) + '%' : it.light ? 'light ' + it.light : it.fast ? '+' + Math.round(it.fast * 100) + '% speed' : it.calm ? 'calms you' : '';
      txt(st, ax + sz + 10 * k, yy + 32 * k, 11 * k, OKC, 600); if (it.dur && !it.thrown) durBar(ax + sz + 10 * k, yy + 40 * k, aw - sz - 14 * k, 4 * k, e.dur / it.dur, it.burn || it.perish); }
    else txt(q[1], ax + sz + 10 * k, yy + 28 * k, 11 * k, 'rgba(91,69,98,0.45)', 500); });
  var sy = ay + 12 * k + 3 * 58 * k + 10 * k, p = G.p;
  txt('YOU', ax, sy, 10.5 * k, FADED, 700, 'left', 2.5);
  statRow('HEALTH', p.hp, 150, '#E07A6E', ax, sy + 20 * k, aw - 8 * k, k); statRow('FOOD', p.hunger, 150, '#F2B95E', ax, sy + 44 * k, aw - 8 * k, k); statRow('SANITY', p.san, 150, '#9C8FD6', ax, sy + 68 * k, aw - 8 * k, k);
  var arm = 1 - [G.eq.head, G.eq.body].reduce(function (a, e) { return a * (1 - (e && ITEMS[e.id].armor || 0)); }, 1), hand = G.eq.hand ? ITEMS[G.eq.hand.id] : null, spd = (G.eq.head && ITEMS[G.eq.head.id].fast || 0) - (G.eq.body && ITEMS[G.eq.body.id].slow || 0);
  txt('Armour ' + Math.round(arm * 100) + '%  ·  Damage ' + (hand && hand.dmg ? hand.dmg : 4) + (spd ? '  ·  Speed ' + (spd > 0 ? '+' : '') + Math.round(spd * 100) + '%' : ''), ax, sy + 98 * k, 11 * k, INK, 600);
  // B · the bag
  var bx = ax + aw + pad, by = ay, cols = 6, used = 0; for (var u = 0; u < G.invSize; u++) if (G.inv[u]) used++;
  txt('BAG', bx, by, 10.5 * k, FADED, 700, 'left', 2.5); txt(used + ' / ' + G.invSize + ' slots', bx + 36 * k, by, 10.5 * k, used >= G.invSize ? BADC : FADED, 600);
  for (var i = 0; i < G.invSize; i++) invSlot({ kind: 'bag', i: i }, bx + (i % cols) * cell, by + 12 * k + Math.floor(i / cols) * cell, sz, k, G.inv[i], { tip: crate ? 'click to store it · right-click stores one' : null });
  var rows = Math.ceil(G.invSize / cols), byE = by + 12 * k + rows * cell + 6 * k;
  button(bx, byE, 96 * k, 32 * k, 'SORT', function () { sortStore(G.inv, G.invSize); UI.invSel = null; });
  txt('Slots 1–10 are your hotbar', bx + 108 * k, byE + 20 * k, 11 * k, FADED, 500);
  if (G.invSize < INV_MAX) txt('A satchel (workbench) adds four slots', bx, byE + 54 * k, 11 * k, FADED, 500);
  if (!crate && !G.objects.some(function (o) { return o.t === 'chest' && !o.dead; })) txt('A crate (Build tab, at a workbench) stores sixteen stacks', bx, byE + (G.invSize < INV_MAX ? 72 : 54) * k, 11 * k, FADED, 500);
  // C · the crate, or the details of one item
  var cx = bx + cols * cell + pad - 6 * k, cw = x0 + W - pad - cx;
  if (crate) {
    var cu = crate.store.filter(Boolean).length; txt('CRATE', cx, by, 10.5 * k, FADED, 700, 'left', 2.5); txt(cu + ' / ' + crate.store.length + ' slots', cx + 56 * k, by, 10.5 * k, cu >= crate.store.length ? BADC : FADED, 600);
    button(cx + cw - 58 * k, by - 18 * k, 58 * k, 26 * k, 'SORT', function () { sortStore(crate.store, crate.store.length); });
    var ccols = 4, cc = Math.min(cell, (cw + 6 * k) / ccols); for (var j = 0; j < crate.store.length; j++) invSlot({ kind: 'crate', i: j }, cx + (j % ccols) * cc, by + 12 * k + Math.floor(j / ccols) * cc, cc - 6 * k, k, crate.store[j], { tip: 'click to take it · right-click takes one' });
    var cyE = by + 12 * k + Math.ceil(crate.store.length / ccols) * cc + 4 * k, hw = (cw - 8 * k) / 2;
    button(cx, cyE, cw, 32 * k, 'STORE MATERIALS', function () { storeAll(function (s) { return catOf(s.id) === 'Material'; }); });
    button(cx, cyE + 40 * k, hw, 32 * k, 'QUICK STACK', quickStack); button(cx + hw + 8 * k, cyE + 40 * k, hw, 32 * k, 'TAKE ALL', takeAll);
    button(cx + cw - 128 * k, y0 + H - pad - 30 * k, 128 * k, 30 * k, 'CLOSE CRATE', function () { G.chestUI = null; });
  } else { invDetails(UI.invHover && slotItem(UI.invHover) ? UI.invHover : UI.invSel, cx, by, cw, y0 + H - pad, k);
    var nc = nearCrate(); if (nc) button(cx + cw - 132 * k, by - 18 * k, 132 * k, 26 * k, 'OPEN CRATE', function () { G.chestUI = nc; padCrate(nc); UI.invSel = null; }); }
  // the stack being dragged follows the pointer
  if (UI.drag && UI.drag.moved) { var ds = slotItem(UI.drag.r); if (ds) { if (hit) { ctx.strokeStyle = '#F2B95E'; ctx.lineWidth = 2.4 * k; ctx.beginPath(); ctx.roundRect(hit.x, hit.y, hit.w, hit.h, 11 * k); ctx.stroke(); }
    sh(true); disc(UI.mx, UI.my, 24 * k, 'rgba(255,246,232,0.96)'); sh(false); icon(ds.id, UI.mx, UI.my - 2 * k, 15.5 * k); if ((ds.n || 1) > 1) txt(ds.n, UI.mx + 16 * k, UI.my + 18 * k, 11 * k, INK, 700, 'center'); } }
  ctx.restore();
}
function invDetails(r, x, y, w, yEnd, k) {
  var s = r && slotItem(r);
  if (!s) { txt('DETAILS', x, y, 10.5 * k, FADED, 700, 'left', 2.5); wrapText('Pick something in your bag to see what it does, where it comes from and what it makes.', w, 12.5 * k, 500).forEach(function (l, i) { txt(l, x, y + 34 * k + i * 19 * k, 12.5 * k, FADED, 500); }); return; }
  var it = ITEMS[s.id], cat = catOf(s.id), yy = y + 6 * k;
  disc(x + 26 * k, yy + 22 * k, 26 * k, 'rgba(249,205,128,0.32)'); icon(s.id, x + 26 * k, yy + 20 * k, 19 * k);
  var nl = wrapText(it.n + ((s.n || 1) > 1 ? ' ×' + s.n : ''), w - 62 * k, 15.5 * k, 700); nl.slice(0, 2).forEach(function (l, i) { txt(l, x + 62 * k, yy + 16 * k + i * 18 * k, 15.5 * k, INK, 700); });
  txt(cat.toUpperCase(), x + 62 * k, yy + 16 * k + Math.min(2, nl.length) * 18 * k, 10 * k, '#C2876A', 700, 'left', 2);
  yy += 66 * k;
  wrapText(itemDesc(s.id), w, 12.5 * k, 500).slice(0, 3).forEach(function (l) { txt(l, x, yy, 12.5 * k, INK, 500); yy += 18 * k; });
  var st = itemStats(s.id); if (st) { yy += 2 * k; wrapText(st, w, 12 * k, 700).slice(0, 3).forEach(function (l) { txt(l, x, yy, 12 * k, OKC, 700); yy += 17 * k; }); }
  if (it.dur && !it.thrown && s.dur != null) { durBar(x, yy, w * 0.6, 5 * k, s.dur / it.dur, it.burn || it.perish); txt(Math.round(s.dur / it.dur * 100) + '% left', x + w * 0.6 + 8 * k, yy + 6 * k, 11 * k, FADED, 600); yy += 18 * k; }
  var from = cameFrom(s.id); if (from) { yy += 4 * k; txt('COMES FROM', x, yy, 9.5 * k, FADED, 700, 'left', 2); yy += 15 * k; wrapText(from, w, 11.5 * k, 500).slice(0, 2).forEach(function (l) { txt(l, x, yy, 11.5 * k, INK, 500); yy += 16 * k; }); }
  var ui = usedIn(s.id); if (ui.length) { yy += 4 * k; txt('MAKES', x, yy, 9.5 * k, FADED, 700, 'left', 2); yy += 8 * k;
    ui.slice(0, 7).forEach(function (id, i) { var ix = x + i * 34 * k + 14 * k; disc(ix, yy + 14 * k, 14 * k, 'rgba(255,240,214,0.95)'); icon(id, ix, yy + 13 * k, 9 * k); region(ix - 14 * k, yy, 28 * k, 28 * k, null, ITEMS[id].n); });
    if (ui.length > 7) txt('+' + (ui.length - 7), x + 7 * 34 * k + 6 * k, yy + 18 * k, 11 * k, FADED, 700); yy += 34 * k; }
  // actions, for the item you picked (not one you only hover)
  if (!UI.invSel || UI.invSel.kind !== r.kind || UI.invSel.i !== r.i) return;
  var by = yEnd - 34 * k;
  if (r.kind === 'eq') { button(x, by, 120 * k, 34 * k, 'TAKE OFF', function () { unequip(r.i); }, true); button(x + 128 * k, by, 80 * k, 34 * k, 'DROP', function () { invDropOut(r); }); return; }
  var lab = actLabel(s.id), bx = x;
  if (lab) { button(bx, by, 118 * k, 34 * k, lab, function () { invUseSlot(r.i); }, true); bx += 126 * k; }
  if ((s.n || 1) > 1) { button(bx, by, 74 * k, 34 * k, 'SPLIT', function () { splitSlot(r.i); }); bx += 82 * k; }
  button(bx, by, 70 * k, 34 * k, 'DROP', function () { dropSlot(r.i); sfx('pick'); UI.invSel = null; });
}
// a rich card for item tooltips: icon, name, numbers, wear, and what a click does
function drawItemCard(tp, k) {
  var s = tp.item, it = ITEMS[s.id]; if (!it) return; var w = 268 * k, lines = [], st = itemStats(s.id), desc = itemDesc(s.id);
  var sl = st ? wrapText(st, w - 24 * k, 11.5 * k, 700) : [], dl = desc ? wrapText(desc, w - 24 * k, 11 * k, 500).slice(0, 2) : [], hasDur = it.dur && !it.thrown && s.dur != null;
  var h = 50 * k + sl.length * 16 * k + dl.length * 15 * k + (hasDur ? 16 * k : 0) + (tp.hint ? 20 * k : 0) + 8 * k;
  var x = UI.mx + 16 * k, y = UI.my - h - 10 * k; if (x + w > VW - 6) x = UI.mx - w - 12 * k; if (y < 6) y = UI.my + 22 * k; if (y + h > VH - 4) y = VH - h - 4;
  ctx.fillStyle = 'rgba(22,17,44,0.94)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10 * k); ctx.fill();
  disc(x + 26 * k, y + 26 * k, 17 * k, 'rgba(255,240,214,0.95)'); icon(s.id, x + 26 * k, y + 25 * k, 11 * k);
  txt(it.n + ((s.n || 1) > 1 ? ' ×' + s.n : ''), x + 52 * k, y + 24 * k, 13 * k, '#FFF6EC', 700); txt(catOf(s.id).toUpperCase(), x + 52 * k, y + 39 * k, 9.5 * k, '#F2B95E', 700, 'left', 2);
  var yy = y + 62 * k; sl.forEach(function (l) { txt(l, x + 12 * k, yy, 11.5 * k, '#8EE0D8', 700); yy += 16 * k; });
  if (hasDur) { durBar(x + 12 * k, yy - 7 * k, w * 0.55, 4 * k, s.dur / it.dur, it.burn || it.perish); txt(Math.round(s.dur / it.dur * 100) + '% left', x + 12 * k + w * 0.55 + 8 * k, yy - 2 * k, 10.5 * k, 'rgba(255,246,236,0.7)', 600); yy += 16 * k; }
  dl.forEach(function (l) { txt(l, x + 12 * k, yy, 11 * k, 'rgba(255,246,236,0.72)', 500); yy += 15 * k; });
  if (tp.hint) txt(tp.hint, x + 12 * k, yy + 4 * k, 10.5 * k, '#F9CD80', 600);
}
var _drawTipI = drawTip; drawTip = function (k) { if (UI.tip && typeof UI.tip === 'object') return drawItemCard(UI.tip, k); _drawTipI(k); };

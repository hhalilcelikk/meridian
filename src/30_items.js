// ============================================================
// ITEMS, RECIPES, INVENTORY
// ============================================================
var ITEMS = {
  log: { n: 'Log', stack: 20, fuel: 30 }, twigs: { n: 'Twigs', stack: 20, fuel: 10 }, grass: { n: 'Cut grass', stack: 20, fuel: 8 },
  flint: { n: 'Flint', stack: 20 }, stone: { n: 'Stone', stack: 20 }, crystal: { n: 'Crystal', stack: 20 },
  petals: { n: 'Petals', stack: 20, fuel: 4, food: { h: 2, hp: 0, s: 5 } },
  berries: { n: 'Prism berries', stack: 20, food: { h: 10, hp: 0, s: 0 }, cook: 'berries_c' },
  berries_c: { n: 'Roasted berries', stack: 20, food: { h: 15, hp: 3, s: 2 } },
  meat: { n: 'Raw meat', stack: 20, food: { h: 12, hp: -3, s: -10 }, cook: 'meat_c' },
  meat_c: { n: 'Cooked meat', stack: 20, food: { h: 30, hp: 6, s: 3 } },
  essence: { n: 'Hollow essence', stack: 20 }, sunstone: { n: 'Sunstone', stack: 1 },
  axe: { n: 'Axe', slot: 'hand', tool: 'axe', dmg: 10, dur: 80 }, pickaxe: { n: 'Pickaxe', slot: 'hand', tool: 'pickaxe', dmg: 10, dur: 80 },
  spear: { n: 'Spear', slot: 'hand', dmg: 22, dur: 120 }, blade: { n: 'Crystal blade', slot: 'hand', dmg: 38, dur: 220 },
  torch: { n: 'Torch', slot: 'hand', dmg: 6, dur: 90, light: 3.6, burn: true }, lantern: { n: 'Lantern', slot: 'hand', dmg: 6, dur: 300, light: 4.8, burn: true, refuel: 'crystal' },
  cloak: { n: 'Woven cloak', slot: 'body', armor: 0.45, dur: 260 }, plate: { n: 'Prism plate', slot: 'body', armor: 0.7, dur: 650 },
  salve: { n: 'Healing salve', stack: 10, heal: 35 },
  stew: { n: 'Meridian stew', stack: 10, food: { h: 60, hp: 20, s: 12 } }, tart: { n: 'Berry tart', stack: 10, food: { h: 35, hp: 6, s: 30 } },
  roast: { n: "Hunter's roast", stack: 10, food: { h: 75, hp: 14, s: 6 } }, broth: { n: 'Crystal broth', stack: 10, food: { h: 28, hp: 45, s: 15 } },
  campfire: { n: 'Campfire kit', place: 'campfire' }, cookpot: { n: 'Cookpot kit', place: 'cookpot' }, tent: { n: 'Tent kit', place: 'tent' }
};
var TABS = [['tools', 'Tools', 'axe'], ['light', 'Light', 'campfire'], ['survival', 'Survival', 'cookpot'], ['fight', 'Fight', 'spear']];
var RECIPES = [
  { id: 'axe', tab: 'tools', cost: { twigs: 1, flint: 1 }, d: 'Chops pines and blossom orbs.' },
  { id: 'pickaxe', tab: 'tools', cost: { twigs: 2, flint: 2 }, d: 'Mines boulders and geodes.' },
  { id: 'campfire', tab: 'light', cost: { log: 2, grass: 3 }, d: 'Light that holds the world together at night. Feed it fuel.' },
  { id: 'torch', tab: 'light', cost: { twigs: 2, grass: 2 }, d: 'A small light in your hand. Burns out.' },
  { id: 'lantern', tab: 'light', cost: { crystal: 2, essence: 1, twigs: 2 }, d: 'Bright, long-lasting hand light. Refuel with crystal.' },
  { id: 'cookpot', tab: 'survival', cost: { stone: 3, log: 3, twigs: 4 }, d: 'Combine ingredients into dishes.' },
  { id: 'tent', tab: 'survival', cost: { grass: 8, twigs: 4, petals: 3 }, d: 'Sleep through the night if no Hollows are near.' },
  { id: 'salve', tab: 'survival', cost: { petals: 3, grass: 1 }, d: 'Restores 35 health.' },
  { id: 'spear', tab: 'fight', cost: { twigs: 2, flint: 2, grass: 1 }, d: '22 damage. Your first real weapon.' },
  { id: 'cloak', tab: 'fight', cost: { grass: 8, twigs: 2 }, d: 'Blocks 45% of damage.' },
  { id: 'blade', tab: 'fight', cost: { crystal: 3, essence: 2, log: 1 }, d: '38 damage. Cut from crystal and night.' },
  { id: 'plate', tab: 'fight', cost: { stone: 6, crystal: 2, grass: 4 }, d: 'Blocks 70% of damage.' }
];
var DISHES = [
  { id: 'stew', cost: { meat: 1, berries: 2 } }, { id: 'tart', cost: { berries: 3, petals: 1 } },
  { id: 'roast', cost: { meat: 2, petals: 1 } }, { id: 'broth', cost: { crystal: 1, berries: 1, meat: 1 } }
];
var INV_SIZE = 14;
function invCount(id) { var n = 0; G.inv.forEach(function (s) { if (s && s.id === id) n += s.n; }); return n; }
function invAdd(id, n, dur, keep) {
  var it = ITEMS[id], st = it.stack || 1;
  if (it.thrown && G.eq.hand && G.eq.hand.id === id) { var k0 = Math.min(n, st - (G.eq.hand.n || 1)); if (k0 > 0) { G.eq.hand.n = (G.eq.hand.n || 1) + k0; n -= k0; } }
  if (st > 1) G.inv.forEach(function (s) { if (n > 0 && s && s.id === id && s.n < st) { var k = Math.min(n, st - s.n); s.n += k; n -= k; } });
  for (var i = 0; i < G.invSize && n > 0; i++) if (!G.inv[i]) { var k = Math.min(n, st); G.inv[i] = { id: id, n: k, dur: dur == null ? it.dur : dur }; n -= k; }
  if (n > 0) { if (!keep) spawnDrop(id, n, G.p.x + 0.4, G.p.y + 0.4, dur); toast('Inventory full'); } // picking up never spills a copy back out
  G.invFlash = 0.35; return n;
}
function invTake(cost) { for (var id in cost) { var need = cost[id]; for (var i = G.invSize - 1; i >= 0 && need > 0; i--) { var s = G.inv[i]; if (s && s.id === id) { var k = Math.min(need, s.n); s.n -= k; need -= k; if (s.n <= 0) G.inv[i] = null; } } } }
function hasCost(cost) { for (var id in cost) if (invCount(id) < cost[id]) return false; return true; }
function craft(r) {
  if (!hasCost(r.cost)) { toast('Missing ' + Object.keys(r.cost).filter(function (k) { return invCount(k) < r.cost[k]; }).map(function (k) { return (r.cost[k] - invCount(k)) + ' ' + ITEMS[k].n.toLowerCase(); }).join(', ')); sfx('deny'); return; }
  invTake(r.cost); invAdd(r.id, 1); G.stats.crafted++; G.flags[r.id] = true; sfx('craft'); burst(G.p.x, G.p.y, 1.4, '#FFE3A3', 10);
  toast('Crafted ' + ITEMS[r.id].n + (ITEMS[r.id].place ? ' · use it to place' : ''));
}
function eat(it, i) {
  var f = it.food; G.p.hunger = clamp(G.p.hunger + f.h, 0, 150); G.p.hp = clamp(G.p.hp + f.hp, 0, 150); G.p.san = clamp(G.p.san + f.s, 0, 150);
  takeSlot(i, 1); sfx('eat'); floatText(G.p.x, G.p.y, '+' + f.h + ' food', '#F9CD80');
}
function takeSlot(i, n) { var s = G.inv[i]; if (!s) return; s.n -= n; if (s.n <= 0) G.inv[i] = null; }
function useSlot(i) {
  var s = G.inv[i]; if (!s) return; var it = ITEMS[s.id];
  if (it.food) return eat(it, i);
  if (it.heal && G.p.hp >= 149.5) { toast('You are already at full health'); return; }
  if (it.heal) { G.p.hp = clamp(G.p.hp + it.heal, 0, 150); takeSlot(i, 1); sfx('eat'); floatText(G.p.x, G.p.y, '+' + it.heal + ' health', '#7DD0CA'); return; }
  if (it.slot) { var cur = G.eq[it.slot];
    if (it.thrown && cur && cur.id === s.id) { var k = Math.min(s.n, (it.stack || 20) - (cur.n || 1)); cur.n = (cur.n || 1) + k; s.n -= k; if (s.n <= 0) G.inv[i] = null; sfx('equip'); return; }
    G.eq[it.slot] = { id: s.id, dur: s.dur, n: it.thrown ? s.n : 1 }; G.inv[i] = cur ? { id: cur.id, n: cur.n || 1, dur: cur.dur } : null; sfx('equip');
    if (it.thrown) toast(it.n + ' ready · click a target to throw'); return; }
  if (it.bag) { if (G.invSize >= INV_MAX) { toast('You already carry a satchel'); return; } G.invSize = Math.min(INV_MAX, G.invSize + it.bag); takeSlot(i, 1); sfx('equip'); toast('Satchel · four more slots'); return; }
  if (it.sleep) { if (trySleep()) takeSlot(i, 1); return; }
  if (it.place) { G.place = { id: s.id, slot: i }; toast('Click to place the ' + it.place + ' · right-click to cancel'); return; }
  if ((s.id === 'crystal' || s.id === 'glimmer') && G.eq.hand && G.eq.hand.id === 'lantern') { G.eq.hand.dur = Math.min(ITEMS.lantern.dur, G.eq.hand.dur + 150); takeSlot(i, 1); sfx('craft'); toast('Lantern refuelled'); return; }
  if (it.fuel) { var f = nearestFire(2.6); if (f) { addFuel(f, s.id, i); return; } }
  toast(it.n + ' · ' + (it.fuel ? 'fuel for fires' : 'crafting material'));
}
function dropSlot(i) { var s = G.inv[i]; if (!s) return; spawnDrop(s.id, s.n, G.p.x + G.p.fx * 0.8, G.p.y + G.p.fy * 0.8, s.dur); G.inv[i] = null; }
function unequip(slot) { var e = G.eq[slot]; if (!e) return; for (var i = 0; i < G.invSize; i++) if (!G.inv[i]) { G.inv[i] = { id: e.id, n: e.n || 1, dur: e.dur }; G.eq[slot] = null; sfx('equip'); return; } toast('Inventory full'); }
function wear(slot, amt) { var e = G.eq[slot]; if (!e) return; e.dur -= amt; if (e.dur <= 0) { toast('Your ' + ITEMS[e.id].n.toLowerCase() + ' broke'); G.eq[slot] = null; sfx('break'); } }

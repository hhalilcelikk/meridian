// ============================================================
// CONTENT: the full item list, stations, recipes and dishes
// ============================================================
var INV_MAX = 18;
Object.assign(ITEMS, {
  // raw materials
  reeds: { n: 'Glass reeds', stack: 20, fuel: 6 }, silk: { n: 'Weaver silk', stack: 20 }, wool: { n: 'Tuft wool', stack: 20, fuel: 6 },
  shell: { n: 'Snapper shell', stack: 20 }, feather: { n: 'Kite feather', stack: 20, fuel: 3 }, stinger: { n: 'Hum stinger', stack: 20 },
  fang: { n: 'Gloam fang', stack: 20 }, sunstone: { n: 'Sunstone', stack: 20 }, glimmer: { n: 'Glimmer', stack: 20 }, heart: { n: 'Heartstone', stack: 10 },
  honey: { n: 'Hum honey', stack: 20, food: { h: 9, hp: 3, s: 4 } },
  redcap: { n: 'Red cap', stack: 20, food: { h: 6, hp: -12, s: -4 }, cook: 'redcap_c' }, redcap_c: { n: 'Roast red cap', stack: 20, food: { h: 8, hp: 14, s: -2 } },
  bluecap: { n: 'Blue cap', stack: 20, food: { h: 5, hp: 4, s: -12 }, cook: 'bluecap_c' }, bluecap_c: { n: 'Roast blue cap', stack: 20, food: { h: 6, hp: 2, s: 15 } },
  fish: { n: 'Raw fish', stack: 20, food: { h: 10, hp: 1, s: -4 }, cook: 'fish_c' }, fish_c: { n: 'Grilled fish', stack: 20, food: { h: 25, hp: 10, s: 4 } },
  // refined
  rope: { n: 'Rope', stack: 20 }, boards: { n: 'Boards', stack: 20, fuel: 45 }, bricks: { n: 'Cut stone', stack: 20 }, ingot: { n: 'Sun ingot', stack: 20 },
  // tools
  rod: { n: 'Fishing rod', slot: 'hand', tool: 'rod', dmg: 4, dur: 30 },
  sunaxe: { n: 'Sun axe', slot: 'hand', tool: 'axe', power: 2, dmg: 20, dur: 250 }, sunpick: { n: 'Sun pickaxe', slot: 'hand', tool: 'pickaxe', power: 2, dmg: 20, dur: 250 },
  trap: { n: 'Snare', place: 'trap' },
  // light
  hearth: { n: 'Stone hearth kit', place: 'hearth' }, sunlamp: { n: 'Sun lamp kit', place: 'sunlamp' },
  // survival
  poultice: { n: 'Honey poultice', stack: 10, heal: 70 }, bedroll: { n: 'Bedroll', stack: 5, sleep: true }, satchel: { n: 'Satchel', stack: 1, bag: 4 },
  // fight
  darts: { n: 'Kite darts', slot: 'hand', stack: 20, thrown: 'dart', dmg: 26, range: 8 },
  stingdarts: { n: 'Sting darts', slot: 'hand', stack: 20, thrown: 'dart', dmg: 14, poison: 32, range: 8 },
  flask: { n: 'Sunburst flask', slot: 'hand', stack: 10, thrown: 'flask', dmg: 55, aoe: 2.4, range: 7 },
  cleaver: { n: 'Fang cleaver', slot: 'hand', dmg: 30, spd: 0.32, dur: 180 },
  sunlance: { n: 'Sunlance', slot: 'hand', dmg: 44, dur: 300, vsNight: 1.5, glow: 2.4 },
  // armour
  coat: { n: 'Tuft coat', slot: 'body', armor: 0.5, dur: 380, warm: true },
  shellmail: { n: 'Shell mail', slot: 'body', armor: 0.65, dur: 520, slow: 0.05 },
  crown: { n: 'Petal crown', slot: 'head', armor: 0, dur: 300, calm: 0.7, perish: true },
  helm: { n: 'Shell helm', slot: 'head', armor: 0.4, dur: 300 },
  plumehat: { n: 'Plume hat', slot: 'head', armor: 0.1, dur: 240, fast: 0.15 },
  // build
  workbench: { n: 'Workbench kit', place: 'workbench' }, chest: { n: 'Crate kit', place: 'chest' }, forge: { n: 'Prism forge kit', place: 'forge' }, ward: { n: 'Ward stone kit', place: 'ward' },
  // dishes
  skewers: { n: 'Fish skewers', stack: 10, food: { h: 40, hp: 12, s: 6 } }, glaze: { n: 'Honey-glazed ham', stack: 10, food: { h: 70, hp: 22, s: 10 } },
  soup: { n: 'Cap soup', stack: 10, food: { h: 25, hp: 30, s: 30 } }, salad: { n: 'Sun salad', stack: 10, food: { h: 22, hp: 8, s: 50 } }
});
ITEMS.cloak.armor = 0.4; ITEMS.plate.armor = 0.8; ITEMS.plate.slow = 0.1; ITEMS.lantern.refuel = 'glimmer';
ITEMS.spear.dmg = 22; ITEMS.blade.dmg = 38;

TABS = [['tools', 'Tools', 'axe'], ['light', 'Light', 'campfire'], ['survival', 'Survival', 'tent'], ['fight', 'Weapons', 'spear'], ['armor', 'Armour', 'cloak'], ['build', 'Build', 'workbench'], ['refine', 'Refine', 'rope']];
var STATION = { bench: { obj: 'workbench', n: 'Workbench' }, forge: { obj: 'forge', n: 'Prism forge' } };
RECIPES = [
  { id: 'axe', tab: 'tools', cost: { twigs: 1, flint: 1 }, d: 'Chops cone pines, blossom orbs and brambles.' },
  { id: 'pickaxe', tab: 'tools', cost: { twigs: 2, flint: 2 }, d: 'Mines boulders, geodes and sunstone veins.' },
  { id: 'rod', tab: 'tools', cost: { twigs: 2, silk: 2 }, d: 'Click ripples on a pond with it in hand to catch fish.' },
  { id: 'trap', tab: 'tools', cost: { grass: 6, twigs: 2 }, d: 'Place it in the open. Hares wander in, kites land on it. Click to collect.' },
  { id: 'sunaxe', tab: 'tools', cost: { ingot: 1, boards: 1 }, st: 'forge', d: 'Chops twice as fast and lasts three times as long.' },
  { id: 'sunpick', tab: 'tools', cost: { ingot: 1, boards: 1 }, st: 'forge', d: 'Mines twice as fast and lasts three times as long.' },
  { id: 'torch', tab: 'light', cost: { twigs: 2, grass: 2 }, d: 'A small light in your hand. Burns out.' },
  { id: 'campfire', tab: 'light', cost: { log: 2, grass: 3 }, d: 'Light that holds the world together at night. Feed it fuel. Cook on it.' },
  { id: 'hearth', tab: 'light', cost: { bricks: 3, log: 2 }, st: 'bench', d: 'A stone fire pit: wider light, burns slower, holds more fuel.' },
  { id: 'lantern', tab: 'light', cost: { glimmer: 2, crystal: 1, rope: 1 }, st: 'bench', d: 'Bright, long-lasting hand light. Refuel it with glimmer or crystal.' },
  { id: 'sunlamp', tab: 'light', cost: { ingot: 2, crystal: 3, glimmer: 2 }, st: 'forge', d: 'Drinks sunlight by day and shines all night. Needs no fuel.' },
  { id: 'salve', tab: 'survival', cost: { petals: 3, grass: 1 }, d: 'Restores 35 health.' },
  { id: 'cookpot', tab: 'survival', cost: { stone: 3, log: 3, twigs: 4 }, d: 'Turns ingredients into dishes that restore far more.' },
  { id: 'bedroll', tab: 'survival', cost: { grass: 6, rope: 1 }, d: 'Sleep through one night where you stand, if nothing hunts nearby.' },
  { id: 'poultice', tab: 'survival', cost: { honey: 1, silk: 1, petals: 2 }, d: 'Restores 70 health.' },
  { id: 'satchel', tab: 'survival', cost: { wool: 4, silk: 2, rope: 2 }, st: 'bench', d: 'Use it for four more inventory slots, for good. Works once.' },
  { id: 'tent', tab: 'survival', cost: { silk: 4, boards: 2, rope: 2 }, st: 'bench', d: 'Sleep through the night as often as you like.' },
  { id: 'spear', tab: 'fight', cost: { twigs: 2, flint: 2, grass: 1 }, d: 'Your first real weapon.' },
  { id: 'darts', tab: 'fight', cost: { reeds: 2, feather: 1 }, n: 4, d: 'Thrown from range. Hold them and click a target.' },
  { id: 'stingdarts', tab: 'fight', cost: { reeds: 2, stinger: 2 }, n: 4, d: 'Thrown. Poison keeps hurting after the hit.' },
  { id: 'cleaver', tab: 'fight', cost: { fang: 3, log: 1, rope: 1 }, st: 'bench', d: 'Fast, heavy chops.' },
  { id: 'blade', tab: 'fight', cost: { crystal: 3, essence: 2, log: 1 }, st: 'bench', d: 'Cut from crystal and night.' },
  { id: 'flask', tab: 'fight', cost: { sunstone: 1, glimmer: 1, reeds: 1 }, n: 2, st: 'bench', d: 'Thrown: a burst of sunlight that hurts everything around where it lands.' },
  { id: 'sunlance', tab: 'fight', cost: { ingot: 2, heart: 1, boards: 1 }, st: 'forge', d: 'Glows in the dark. Hits night creatures 50% harder.' },
  { id: 'cloak', tab: 'armor', cost: { grass: 8, twigs: 2 }, d: 'Light body armour.' },
  { id: 'crown', tab: 'armor', cost: { petals: 6, grass: 2 }, d: 'Head: steadies your mind. Wilts after a few minutes.' },
  { id: 'coat', tab: 'armor', cost: { wool: 5, rope: 2 }, st: 'bench', d: 'Warm body armour. Halves sanity loss at night.' },
  { id: 'helm', tab: 'armor', cost: { shell: 3, rope: 1 }, st: 'bench', d: 'Head armour. Stacks with body armour.' },
  { id: 'plumehat', tab: 'armor', cost: { feather: 5, wool: 2 }, st: 'bench', d: 'Head: run 15% faster.' },
  { id: 'shellmail', tab: 'armor', cost: { shell: 5, rope: 2 }, st: 'bench', d: 'Heavy body armour. A little slower.' },
  { id: 'plate', tab: 'armor', cost: { crystal: 6, ingot: 1, bricks: 2 }, st: 'forge', d: 'The best body armour. 10% slower.' },
  { id: 'workbench', tab: 'build', cost: { log: 4, stone: 3, rope: 2 }, d: 'Stand near it to craft better things. Unlocks most recipes.' },
  { id: 'forge', tab: 'build', cost: { bricks: 4, crystal: 3, sunstone: 2 }, st: 'bench', d: 'Stand near it to work sunstone into the finest gear.' },
  { id: 'chest', tab: 'build', cost: { boards: 3, rope: 1 }, st: 'bench', d: 'Stores sixteen stacks. Click it to open it beside your bag.' },
  { id: 'ward', tab: 'build', cost: { bricks: 2, essence: 2, glimmer: 1 }, st: 'forge', d: 'Hollows, husks and wisps cannot enter its circle.' },
  { id: 'rope', tab: 'refine', cost: { grass: 3 }, d: 'Twisted grass. Holds most things together.' },
  { id: 'boards', tab: 'refine', cost: { log: 3 }, st: 'bench', d: 'Planed logs for sturdy builds.' },
  { id: 'bricks', tab: 'refine', cost: { stone: 3 }, st: 'bench', d: 'Squared stone for hearths and forges.' },
  { id: 'ingot', tab: 'refine', cost: { sunstone: 2, log: 1 }, st: 'forge', d: 'Sunstone, melted and set. Warm to the touch.' }
];
DISHES = [
  { id: 'stew', cost: { meat: 1, berries: 2 } }, { id: 'tart', cost: { berries: 3, petals: 1 } }, { id: 'roast', cost: { meat: 2, petals: 1 } },
  { id: 'skewers', cost: { fish: 1, twigs: 1 } }, { id: 'glaze', cost: { meat: 2, honey: 1 } }, { id: 'soup', cost: { redcap: 1, bluecap: 1, berries: 1 } },
  { id: 'salad', cost: { petals: 2, bluecap: 1, honey: 1 } }, { id: 'broth', cost: { crystal: 1, fish: 1, berries: 1 } }
];
// where each material comes from: shown in the craft panel and in tooltips
var SRC = {
  twigs: 'Pick from saplings', grass: 'Pick from grass tufts', log: 'Chop pines or blossom orbs (axe)', flint: 'Lies on the ground · mining boulders',
  stone: 'Loose stones · mine cube boulders', crystal: 'Mine geodes (pickaxe) · Geode Fields', petals: 'Pick from blossom orbs', berries: 'Berry bushes · tortoise gardens',
  meat: 'Hares, tuftbacks, snappers, hounds', essence: 'Unmake Hollows at night', reeds: "Pick at a pond's edge", silk: 'Weavers and their nests in the pine woods',
  wool: 'Tuftback herds in the meadows', shell: 'Snappers hiding by ponds', feather: 'Kites · molted feathers · snares', honey: 'Harvest hum hives near blossoms',
  stinger: 'Hums (bees) from the hives', fang: 'Gloam hounds, which hunt in packs at night', sunstone: 'Mine gold sunstone veins · cairn golems',
  glimmer: 'Wisps, the night casters (from day 2)', heart: 'Only from cairn golems', redcap: 'Mushrooms in groves and woods', bluecap: 'Mushrooms in groves and woods',
  fish: 'Fish at pond ripples with a rod', rope: 'Refine: 3 cut grass', boards: 'Refine at a workbench: 3 logs', bricks: 'Refine at a workbench: 3 stone',
  ingot: 'Refine at a prism forge: 2 sunstone + 1 log'
};
function nearStation(st) { if (!st) return true; var t = STATION[st].obj, ok = false; objsNear(G.p.x, G.p.y, 4.6, function (o) { if (o.t === t && !o.dead && dist(o.x, o.y, G.p.x, G.p.y) < 4.6) ok = true; }); return ok; }
function canCraft(r) { return hasCost(r.cost) && nearStation(r.st); }
function craft(r) {
  if (!nearStation(r.st)) { toast('Stand near a ' + STATION[r.st].n.toLowerCase() + ' to craft this'); sfx('deny'); return; }
  if (!hasCost(r.cost)) { toast('Missing ' + Object.keys(r.cost).filter(function (k) { return invCount(k) < r.cost[k]; }).map(function (k) { return (r.cost[k] - invCount(k)) + ' ' + ITEMS[k].n.toLowerCase(); }).join(', ')); sfx('deny'); return; }
  invTake(r.cost); invAdd(r.id, r.n || 1); G.stats.crafted++; G.flags[r.id] = true; sfx('craft'); burst(G.p.x, G.p.y, 1.4, '#FFE3A3', 10);
  toast('Crafted ' + ITEMS[r.id].n + (r.n > 1 ? ' ×' + r.n : '') + (ITEMS[r.id].place ? ' · use it to place' : ITEMS[r.id].slot ? ' · use it to equip' : ''));
}
// one line of numbers for an item: shown in the craft panel and tooltips
function itemStats(id) {
  var it = ITEMS[id], out = [];
  if (it.thrown) out.push(it.dmg + ' damage, thrown up to ' + it.range + ' tiles' + (it.poison ? ' + ' + it.poison + ' poison' : '') + (it.aoe ? ', hits all nearby' : ''));
  else if (it.slot === 'hand' && it.dmg) out.push(it.dmg + ' damage' + (it.spd ? ', fast' : '') + (it.vsNight ? ', ×1.5 vs night creatures' : ''));
  if (it.armor) out.push('blocks ' + Math.round(it.armor * 100) + '% of damage');
  if (it.fast) out.push('+' + Math.round(it.fast * 100) + '% speed'); if (it.slow) out.push('−' + Math.round(it.slow * 100) + '% speed');
  if (it.calm) out.push('+sanity over time'); if (it.warm) out.push('half sanity loss at night');
  if (it.light) out.push('light ' + it.light + ' tiles'); if (it.glow) out.push('soft light');
  if (it.dur && !it.thrown) out.push((it.burn || it.perish ? 'lasts ' + Math.round(it.dur / 60 * 10) / 10 + ' min' : 'durability ' + it.dur));
  if (it.heal) out.push('+' + it.heal + ' health'); if (it.food) out.push('+' + it.food.h + ' food ' + (it.food.hp >= 0 ? '+' : '') + it.food.hp + ' health ' + (it.food.s >= 0 ? '+' : '') + it.food.s + ' sanity');
  if (it.fuel && !it.food && !it.place) out.push('fuel');
  return out.join(' · ');
}

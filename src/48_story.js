// ============================================================
// STORY: "The Unmade Hour"
// The Meridian Isles kept time by the Great Gnomon. The clock struck thirteen,
// Umbra slipped in, and the Keepers hid the Gnomon's flame as four Hour Flames.
// The last Cartographer must find them, relight the Gnomon and end the hour.
// ============================================================
var INTRO = [
  'The Meridian Isles once kept perfect time. A great sundial held every isle to its hour, and every stone remembered its place.',
  'Then the clock struck thirteen. Since that night the world forgets itself in the dark, unbuilding stone by stone.',
  'You are the last Cartographer, and your map is empty. Light a fire. Keep the hours. Find what the Keepers hid.'
];
var ECHOES = [
  ['Home Isle', 'We built the Great Gnomon so the isles would keep their hours. While its shadow fell true, every stone remembered where it belonged.'],
  ['Blossom Reach', 'The blossoms were clocks within the clock. Petals for the morning, honey at noon. In those days nobody was ever late.'],
  ['Sunward Isle', 'On the longest day the shadow touched a thirteenth mark. None of us had carved it. It had always been there, waiting to be reached.'],
  ['Pine Spires', 'It named itself Umbra, the Unmade Hour. Where it passed, things forgot themselves: first their names, then their shapes, then that they had ever been.'],
  ['Cone Wood', 'The Hollows came after. Not monsters. Moments nobody remembered, walking home in the dark and finding no home to walk to.'],
  ['Geode Fields', "So we broke the Gnomon's flame into four hours and hid them where Umbra could not count them: in a sweet offering, in a stone giant's heart, in a queen's web, in a midnight vigil."],
  ['Petal Rest', 'Hiding the hours cost us our own. Keepers are made of time, and we are unbuilding as I carve this. Whoever reads it: you are remembered.'],
  ['Prism Shelf', 'A mapmaker will come. Maps are memory you can carry. Gather the hours, relight the Gnomon, and when the shadow strikes thirteen, strike back.']
];
var EPILOGUE = 'Twelve strokes ring out across the isles. Stone by stone, the world remembers itself: the bridges, the blossoms, the names of things. The Gnomon casts one true shadow again, and somewhere in it there is room for a mapmaker who kept the hours.';
var FLAMES = { morning: { n: 'Flame of Morning', c: ['#FF9C7A', '#FFC6A8', '#FFF1E2'] }, noon: { n: 'Flame of Noon', c: ['#F2B23E', '#FFE07A', '#FFFBE0'] }, dusk: { n: 'Flame of Dusk', c: ['#D9668E', '#F2A0C0', '#FFE6F0'] }, midnight: { n: 'Flame of Midnight', c: ['#7C72E6', '#B7B4FF', '#EEF0FF'] } };
var FLAME_ORDER = ['morning', 'noon', 'dusk', 'midnight'];
var SHRINE = { morning: { n: 'Shrine of Morning', isle: 'Sunward Isle', cost: { feather: 3, petals: 6, honey: 3 } }, noon: { n: 'Shrine of Noon', isle: 'Geode Fields' }, dusk: { n: 'Shrine of Dusk', isle: 'Pine Spires' }, midnight: { n: 'Shrine of Midnight', isle: 'Prism Shelf' } };
var ELITE = { colossus: { n: 'The Colossus of Noon', hp: 800, sc: 1.55, dmg: 36, slamR: 3.1 }, queen: { n: 'The Weaver Queen', hp: 340, sc: 1.9, dmg: 17 } };
function flameCount() { var n = 0; for (var k in G.story.flames) n++; return n; }
function setCount() { var n = 0; for (var k in G.story.flames) if (G.story.flames[k] === 'set') n++; return n; }
function echoCount() { var n = 0; for (var k in G.story.echo) n++; return n; }
function visitCount() { var n = 0; for (var k in G.story.visited) n++; return n; }
function holding(id) { return invCount(id) > 0 || (G.eq.hand && G.eq.hand.id === id); }
var CHAPTERS = [
  { n: 'I', title: 'The Last Mapmaker', sub: 'Wake, gather, and keep a fire through the night', obj: [
    ['Craft an axe (C · Tools)', function () { return G.flags.axe || holding('axe') || holding('sunaxe'); }],
    ['Build a campfire before dusk', function () { return G.flags.placed_campfire || G.flags.placed_hearth; }],
    ['Survive the first night', function () { return G.day >= 2; }]] },
  { n: 'II', title: 'Keeping Time', sub: 'A weapon, a workbench, and the first echo', obj: [
    ['Craft a weapon (C · Weapons)', function () { return G.flags.spear || G.flags.cleaver || G.flags.blade || G.flags.darts || G.flags.sunlance; }],
    ['Twist rope, build a workbench (C · Build)', function () { return G.flags.placed_workbench; }],
    ['Listen to the Echo Stone on Home Isle', function () { return !!G.story.echo['Home Isle']; }]] },
  { n: 'III', title: 'The Four Hour Flames', sub: 'Find what the Keepers hid across the isles', obj: [
    ['Flame of Morning · the offering on Sunward Isle', function () { return !!G.story.flames.morning; }],
    ['Flame of Noon · the Colossus of Geode Fields', function () { return !!G.story.flames.noon; }],
    ['Flame of Dusk · the Weaver Queen of Pine Spires', function () { return !!G.story.flames.dusk; }],
    ['Flame of Midnight · the vigil on Prism Shelf', function () { return !!G.story.flames.midnight; }]] },
  { n: 'IV', title: 'The Unmade Hour', sub: 'Relight the Great Gnomon and end the thirteenth hour', obj: [
    ['Set the four flames in the Sundial braziers', function () { return setCount() >= 4; }, function () { return setCount() + ' / 4'; }],
    ['Offer 3 Hollow essence at the eclipse altar', function () { return G.eclipse || G.won; }, function () { return Math.min(3, invCount('essence')) + ' / 3'; }],
    ['Unmake Umbra', function () { return G.won; }]] },
  { n: 'V', title: 'The Meridian Holds', sub: 'The hours are kept. The isles are yours.', obj: [
    ['Read all eight Echo Stones', function () { return echoCount() >= 8; }, function () { return echoCount() + ' / 8'; }],
    ['Visit every isle', function () { return visitCount() >= 9; }, function () { return visitCount() + ' / 9'; }],
    ['Survive fifteen days', function () { return G.day >= 15; }, function () { return 'day ' + G.day; }]] }
];
var MILESTONES = [
  ['light', 'First Light', 'Light your first fire', function () { return G.flags.placed_campfire || G.flags.placed_hearth; }],
  ['night', 'Night Owl', 'Survive a night', function () { return G.day >= 2; }],
  ['bench', 'Toolmaker', 'Build a workbench', function () { return G.flags.placed_workbench; }],
  ['forge', 'Forgewright', 'Build a prism forge', function () { return G.flags.placed_forge; }],
  ['hunter', 'Hunter', 'Defeat 15 foes', function () { return G.stats.kills >= 15; }],
  ['chef', 'Chef', 'Cook 5 dishes', function () { return (G.stats.dishes || 0) >= 5; }],
  ['angler', 'Angler', 'Catch 5 fish', function () { return (G.stats.fish || 0) >= 5; }],
  ['explorer', 'Cartographer', 'Visit all nine isles', function () { return visitCount() >= 9; }],
  ['archivist', 'Archivist', 'Read all eight Echo Stones', function () { return echoCount() >= 8; }],
  ['keeper', 'Keeper of Hours', 'Recover all four Hour Flames', function () { return flameCount() >= 4; }],
  ['dawn', 'Dawnbringer', 'Unmake Umbra', function () { return G.won; }],
  ['long', 'The Long Haul', 'Survive fifteen days', function () { return G.day >= 15; }]
];
var TICK_LINES = {
  meet: ['Oh! A fire. I thought nobody remembered how to make those.', "I'm Tick, the last spark of the Great Gnomon. Mind if I follow your light?"],
  dusk1: ["The light's going. Stay close to the fire. The dark here doesn't hide things. It takes them."],
  dark: ['Too dark! Back to the light, quick!'],
  dawn1: ["You kept the hour. That's how it starts.", 'Next: a weapon and a workbench. And there is an Echo Stone on this isle. Press J for the journal.'],
  echo: ['Another memory. The isles remember a little more.'],
  ch3: ['Four Hour Flames. Morning on Sunward Isle, Noon in the Geode Fields, Dusk in Pine Spires, Midnight on Prism Shelf.', 'Press M for the map. I can feel them out there.'],
  morning: ['The Flame of Morning! Warm as the first sun.'], noon: ['The Flame of Noon. It was the Colossus’s heart all along.'],
  dusk: ['The Flame of Dusk, out of the web at last.'], midnight: ['The Flame of Midnight. You kept the vigil. Not many could.'],
  allflames: ['All four hours! Take them to the Sundial and set them in its braziers.'],
  gnomon: ['The Gnomon remembers! Now the altar will listen. Bring it three pieces of the night: Hollow essence.'],
  eclipse: ['It’s here. Lure it into the Hour Flames. The hours burn it.'],
  win: ['Twelve strokes. Do you hear them? The Meridian holds.'],
  hounds: ['Gloam hounds! Get inside the firelight. They won’t cross it.'],
  haven: ['They won’t cross the firelight. Stay inside the ring and keep it fed.'],
  fading: ['The fire’s dying! Feed it, or they’ll come in.'],
  sanity: ['You’re fraying at the edges. Something sweet, a petal crown or a warm fire will help.'],
  hunger: ['When did you last eat? Your stomach is louder than the Hollows.'],
  shrine_morning: ['The Shrine of Morning. It wants what mornings are made of: birdsong, blossoms and something sweet.'],
  shrine_noon: ['That’s no hill. That’s the Colossus. The Flame of Noon is its heart.'],
  shrine_dusk: ['The Weaver Queen’s brood. Break her great nest and she’ll come out.'],
  shrine_midnight: ['The Shrine of Midnight. Come back at night and keep the vigil: stay in its circle until the flame comes.'],
  vigil: ['Hold on! Stay inside the circle!'], bench: ['A workbench. Now we’re making things that last.'], forge: ['A forge! Sunstone remembers the sun. You can work it here.'],
  sundial: ['The Sundial. Four braziers, four hours. This is where it all broke.']
};
function storyInit() { return { ch: 0, flames: {}, echo: {}, visited: {}, ms: {}, seen: {}, gnomon: false, t: 0 }; }
// ---------------- the companion ----------------
var TICK_KEY = { meet: 1, ch3: 1, morning: 1, noon: 1, dusk: 1, midnight: 1, allflames: 1, gnomon: 1, eclipse: 1, win: 1, vigil: 1, hounds: 1, dawn1: 1 };
function say(key) { var t = G.tick; if (!t) return; var big = !!TICK_KEY[key]; if (big) { t.q = t.q.filter(function (l) { return l.big; }); if (t.line && (!t.big || G.now - t.ls > 2.5)) t.lt = Math.min(t.lt, 0.35); }
  (TICK_LINES[key] || [key]).forEach(function (l) { t.q.push({ s: l, at: G.now, big: big }); }); }
function sayOnce(key) { if (G.story.seen[key]) return; G.story.seen[key] = 1; say(key); }
function meetTick() { var p = G.p; G.tick = { x: p.x + 0.6, y: p.y - 0.6, z: 2.4, q: [], line: null, lt: 0 }; burst(p.x, p.y, 1.8, '#FFE3A3', 16, 1.6); sfx('ding'); say('meet'); }
function updateTick(dt) {
  var t = G.tick; if (!t) return; var p = G.p, tx = p.x - p.fx * 0.55 - 0.35, ty = p.y - p.fy * 0.55 + 0.35;
  t.x += (tx - t.x) * Math.min(1, dt * 2.6); t.y += (ty - t.y) * Math.min(1, dt * 2.6); t.z = 2.05 + Math.sin(G.now * 2.2) * 0.12;
  while (!t.line && t.q.length) { var nx = t.q.shift(); if (!nx.big && G.now - nx.at > 10) continue; t.line = nx.s; t.big = nx.big; t.ls = G.now; t.lt = 2.2 + nx.s.length * 0.042; }
  if (t.line) { t.lt -= dt; if (t.lt <= 0) t.line = null; }
}
// ---------------- flames, shrines, vigil, gnomon ----------------
function gainFlame(k) {
  if (G.story.flames[k]) return; G.story.flames[k] = 'held'; var p = G.p;
  banner(FLAMES[k].n, 'An Hour Flame · ' + flameCount() + ' of 4'); sfx('victory'); burst(p.x, p.y, 1.8, FLAMES[k].c[1], 26, 2.6); say(k);
  if (flameCount() === 4) say('allflames');
}
function setFlame(b) {
  var k = FLAME_ORDER.filter(function (q) { return G.story.flames[q] === 'held'; })[0]; if (!k) return false;
  G.story.flames[k] = 'set'; b.flame = k; b.vis = k; b.fuel = 999; sfx('ignite'); burst(b.x, b.y, 2.2, FLAMES[k].c[1], 22, 2.2); cam.shake = 0.2;
  var n = setCount(); banner(FLAMES[k].n + ' set', n + ' of 4 hours rekindled');
  if (n >= 4 && !G.story.gnomon) { G.story.gnomon = true; setTimeout0(function () { banner('The Great Gnomon wakes', 'The altar will now call the eclipse'); sfx('boss'); cam.shake = 0.5; say('gnomon'); }); }
  return true;
}
function setTimeout0(fn) { (G.later || (G.later = [])).push({ t: 2.2, fn: fn }); }
function useShrine(o) {
  var k = o.kind, have = G.story.flames[k];
  if (have) { toast(SHRINE[k].n + ' · its flame is already yours'); return; }
  if (k === 'morning') { G.shrineUI = o; G.tab = null; G.cookUI = null; G.chestUI = null; return; }
  if (k === 'noon') { var col = G.ents.some(function (e) { return e.elite === 'colossus' && !e.dead; }); toast(col ? 'The Flame of Noon sleeps in the Colossus’s heart · wake it and break it' : 'The shrine is quiet'); return; }
  if (k === 'dusk') { toast(G.ents.some(function (e) { return e.elite === 'queen' && !e.dead; }) ? 'The Weaver Queen carries the Flame of Dusk · defeat her' : 'Break the Weaver Queen’s great nest to draw her out'); return; }
  if (k === 'midnight') { if (G.vigil) return; if (!G.night || G.eclipse) { toast('The shrine sleeps by day · return at night to keep the vigil'); return; } G.vigil = { o: o, t: 0, need: 45, spawnT: 2.5 }; banner('The Vigil', 'Stay in the circle until the flame comes'); sfx('dusk'); say('vigil'); }
}
function offerMorning() { var o = G.shrineUI, c = SHRINE.morning.cost; if (!o) return; if (!hasCost(c)) { toast('The shrine waits for feathers, petals and honey'); sfx('deny'); return; } invTake(c); G.shrineUI = null; gainFlame('morning'); }
function updateVigil(dt) {
  var v = G.vigil; if (!v) return; var p = G.p;
  if (!G.night || G.eclipse) { G.vigil = null; toast('Dawn broke the vigil · try again tomorrow night'); return; }
  if (dist(p.x, p.y, v.o.x, v.o.y) > 3.7) { G.vigil = null; toast('You left the circle · the vigil breaks'); sfx('deny'); return; }
  v.t += dt; v.spawnT -= dt;
  if (v.spawnT <= 0) { v.spawnT = Math.max(1.6, 3.2 - v.t / 25); var n = 0; G.ents.forEach(function (e) { if (NIGHTLY[e.type] && !e.dead) n++; });
    if (n < 7) { var a = Math.random() * TAU, r = 7 + Math.random() * 2, x = v.o.x + Math.cos(a) * r, y = v.o.y + Math.sin(a) * r, q = Math.random(), type = v.t > 20 && q < 0.25 ? 'husk' : q < 0.45 ? 'wisp' : 'hollow'; spawnEnt(type, x, y, type === 'hollow' ? { lesser: Math.random() < 0.4, vig: true } : { vig: true }); } }
  if (v.t >= v.need) { G.vigil = null; G.ents.forEach(function (e) { if (NIGHTLY[e.type]) { e.summoned = false; e.fade = 0.6; } }); gainFlame('midnight'); }
}
function hitBrood(o, dmg) {
  o.spawnAcc = (o.spawnAcc || 0) + dmg; var n = 0; G.ents.forEach(function (e) { if (e.type === 'weaver' && !e.dead && dist(e.x, e.y, o.x, o.y) < 6.5) { n++; e.angry = 14; } });
  while (o.spawnAcc >= 60) { o.spawnAcc -= 60; if (n++ < 5) spawnEnt('weaver', o.x + Math.random() - 0.5, o.y + Math.random() - 0.5, { angry: 14 }); }
}
function broodBroken(o) { var q = spawnEnt('weaver', o.x, o.y + 0.6, { elite: 'queen', angry: 999 }); banner('The Weaver Queen', 'She carries the Flame of Dusk'); sfx('rumble'); cam.shake = 0.5; }
function eliteInit(e) { var d = ELITE[e.elite]; e.hp = e.max = d.hp; e.sc = d.sc; e.dmg = d.dmg; e.r = CRE[e.type].r * d.sc * 0.8; e.slamR = d.slamR; e.spawnT = 6; }
function eliteDown(e) {
  if (e.elite === 'colossus') { spawnDrop('heart', 1, e.x, e.y); spawnDrop('sunstone', 3, e.x, e.y); gainFlame('noon'); }
  if (e.elite === 'queen') { spawnDrop('silk', 5, e.x, e.y); gainFlame('dusk'); }
}
// ---------------- the story clock: objectives, chapters, milestones, places ----------------
function chapterDone(i) { return CHAPTERS[i].obj.every(function (o) { return o[1](); }); }
function storyTick(dt) {
  var s = G.story, p = G.p; updateTick(dt); updateVigil(dt);
  if (G.later) { G.later.forEach(function (l) { l.t -= dt; if (l.t <= 0 && !l.done) { l.done = true; l.fn(); } }); G.later = G.later.filter(function (l) { return !l.done; }); }
  s.t -= dt; if (s.t > 0) return; s.t = 0.5;
  // chapters advance when every objective holds
  var moved = false; while (s.ch < CHAPTERS.length - 1 && chapterDone(s.ch)) { s.ch++; moved = true; }
  if (moved) { var c = CHAPTERS[s.ch]; setTimeout0(function () { banner('Chapter ' + c.n + ' · ' + c.title, c.sub); sfx('dawn'); if (s.ch === 2) say('ch3'); }); }
  MILESTONES.forEach(function (m) { if (!s.ms[m[0]] && m[3]()) { s.ms[m[0]] = true; (G.msPop || (G.msPop = [])).push({ n: m[1], d: m[2] }); sfx('ding'); } });
  // places
  var isl = islandAt(p.x, p.y), nm = isl && !isl.small ? isl.name : null;
  if (nm !== G.zoneName) { G.zoneName = nm; if (nm) { var first = !s.visited[nm]; s.visited[nm] = true; UI.zone = { name: nm, sub: first ? 'New isle · ' + visitCount() + ' of 9 visited' : '', start: performance.now() }; if (isl.boss) sayOnce('sundial'); } }
  // the companion notices things
  if (!G.tick && (G.flags.placed_campfire || G.flags.placed_hearth)) meetTick();
  if (!G.tick) return;
  if (G.day === 1 && G.t > PH_DUSK) sayOnce('dusk1');
  if (G.day === 2 && G.t < 0.3) sayOnce('dawn1');
  if (G.night && lightAt(p.x, p.y) < 0.12 && p.dark > 1 && !G.vigil) sayOnce('dark' + G.day);
  if (G.ents.some(function (e) { return e.type === 'hound' && !e.dead; })) sayOnce('hounds');
  if (p.san < 45) sayOnce('sanity' + G.day); if (p.hunger < 30) sayOnce('hunger' + G.day);
  if (G.flags.placed_workbench) sayOnce('bench'); if (G.flags.placed_forge) sayOnce('forge');
  if (G.eclipse) sayOnce('eclipse');
  objsNear(p.x, p.y, 8, function (o) { if (o.t === 'shrine' && !s.flames[o.kind]) sayOnce('shrine_' + o.kind); });
}
function genStory(R, isl, sp) {
  function isle(name) { return isl.filter(function (s) { return s.name === name; })[0]; }
  function clearAt(x, y, r) { objsNear(x, y, r + 1, function (o) { if (dist(x, y, o.x, o.y) < r) removeObj(o); }); G.ents = G.ents.filter(function (e) { return dist(x, y, e.x, e.y) > r || e.type === 'tortoise'; }); }
  function spotNear(s, frac, clear, avoid) { var best = null, bs = -1; for (var t = 0; t < 220; t++) { var a = R() * TAU, d = R() * s.r * frac, p = [Math.floor(s.cx + Math.cos(a) * d) + 0.5, Math.floor(s.cy + Math.sin(a) * d) + 0.5], g0 = groundAt(p[0], p[1]); if (g0 < 1 || g0 > 4 || dist(p[0], p[1], sp[0], sp[1]) < 6) continue;
    if (avoid) { var near = false; objsNear(p[0], p[1], 6, function (o) { if (o.t === 'shrine' || o.t === 'broodnest' || o.t === 'echo') near = true; }); if (near) continue; }
    var sc = 0, n = 0, rr = Math.ceil(clear); for (var j = -rr; j <= rr; j++) for (var i = -rr; i <= rr; i++) { if (i * i + j * j > clear * clear) continue; n++; var g = groundAt(p[0] + i, p[1] + j); if (g >= 1 && g <= 5) sc++; } sc = sc / n + R() * 0.02; if (sc > bs) { bs = sc; best = p; } } return best; }
  function plaza(x, y, r) { for (var j = -Math.ceil(r); j <= r; j++) for (var i = -Math.ceil(r); i <= r; i++) { if (i * i + j * j > r * r) continue; var tx = Math.floor(x) + i, ty = Math.floor(y) + j, k = ty * N + tx, g = G.ground[k]; if (g >= 1 && g <= 4 || g === 7) G.ground[k] = 5; } }
  FLAME_ORDER.forEach(function (k) { var s = isle(SHRINE[k].isle); if (!s) return; var R0 = k === 'midnight' ? 4.2 : 2.2, p = spotNear(s, 0.5, R0); if (!p) return; clearAt(p[0], p[1], R0 + 0.4); plaza(p[0], p[1], R0); mkObj('shrine', p[0], p[1], { kind: k, vis: k });
    if (k === 'noon') spawnEnt('cairn', p[0] + 2.2, p[1] + 1.2, { elite: 'colossus', hx: p[0] + 2.2, hy: p[1] + 1.2 });
    if (k === 'dusk') { var b = mkObj('broodnest', p[0] + 2.0, p[1] + 1.0, {}); for (var i = 0; i < 3; i++) spawnEnt('weaver', b.x + R() * 2 - 1, b.y + R() * 2 - 1, { home: b }); } });
  ECHOES.forEach(function (e) { var s = isle(e[0]); if (!s) return; var p = spotNear(s, 0.75, 1.2, true) || spotNear(s, 1.4, 0.5, true); if (!p) { p = [Math.floor(s.cx) + 0.5, Math.floor(s.cy) + 0.5]; plaza(p[0], p[1], 1.2); if (!groundAt(p[0], p[1])) { G.ground[Math.floor(p[1]) * N + Math.floor(p[0])] = 5; G.under[Math.floor(p[1]) * N + Math.floor(p[0])] = -0.9; } } clearAt(p[0], p[1], 1.0); mkObj('echo', p[0], p[1], { isle: e[0] }); });
}
Object.assign(OBJ_DEF, {
  shrine: { r: 0.55, name: 'Shrine', verb: 'Examine', h: 2.0, w: 1.4 },
  echo: { r: 0.3, name: 'Echo Stone', verb: 'Listen', h: 1.7, w: 0.8 },
  broodnest: { r: 0.75, hp: 220, name: 'The Great Nest', verb: 'Attack', h: 2.6, w: 1.9, hit: true }
});
function readEcho(o) { var e = ECHOES.filter(function (q) { return q[0] === o.isle; })[0]; if (!e) return; var first = !G.story.echo[o.isle]; G.story.echo[o.isle] = true; o.vis = 'read'; UI.echoCard = { isle: o.isle, text: e[1], first: first }; sfx('glass'); if (first) burst(o.x, o.y, 2.0, '#BDEFF5', 14, 1.4); }

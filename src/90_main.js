// ============================================================
// MAIN: boot, input, loop
// ============================================================
var MODE = 'title';
var DPR_CAP = 1.75, FT = { ema: 0.016, last: 0 };
function resize() { DPR = Math.min(window.devicePixelRatio || 1, DPR_CAP); VW = window.innerWidth || 1280; VH = window.innerHeight || 720; cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR); }
function startPlay(seed) { newGame(seed || ((Date.now() % 1000000007) | 0)); MODE = 'game'; UI.help = false; UI.mapBig = false; UI.inv = false; UI.journal = null; UI.echoCard = null; UI.guide = false; UI.intro = QS.test ? null : { i: 0, start: performance.now() }; audioInit(); try { cv.focus(); } catch (e) {} }
function placeStructure(x, y) {
  var s = G.inv[G.place.slot], id = G.place.id; if (!s || s.id !== id) { G.place = null; return; }
  takeSlot(G.place.slot, 1); var t = ITEMS[id].place, o = mkObj(t, x, y, t === 'campfire' ? { fuel: 45 } : t === 'hearth' ? { fuel: 70 } : t === 'sunlamp' ? { fuel: 50 } : t === 'trap' ? { uses: 4 } : t === 'chest' ? { store: new Array(CRATE_SLOTS).fill(null) } : {});
  G.flags['placed_' + t] = true; if (t === 'campfire' || t === 'hearth' || t === 'sunlamp') { G.fires.push(o); sfx(t === 'sunlamp' ? 'craft' : 'ignite'); } else sfx('craft');
  if (t === 'workbench' || t === 'forge') toast((t === 'forge' ? 'Prism forge' : 'Workbench') + ' built · stand near it to unlock its recipes');
  burst(x, y, 1.2, '#FFE3A3', 10); G.place = null;
}
function actNearest() {
  var p = G.p, best = null, bd = 2.6;
  G.ents.forEach(function (e) { if (e.dead || e.type === 'orb' || PROJ[e.type] || (CRE[e.type] && e.angry <= 0 && ({ hum: 1, tuft: 1, kite: 1 }[e.type] || (e.type === 'snapper' && e.st === 'buried') || (e.type === 'cairn' && e.st === 'dormant')))) return; var d = dist(p.x, p.y, e.x, e.y) - (e.type === 'drop' ? 0.6 : 0) - (isEnemy(e) ? 0.8 : 0); if (d < bd) { var a = actionFor(e); if (a && a.k) { bd = d; best = e; } } });
  objsNear(p.x, p.y, 2.6, function (o) { if (o.dead) return; var d = dist(p.x, p.y, o.x, o.y); if (d < bd) { var a = actionFor(o); if (a && a.k) { bd = d; best = o; } } });
  if (best) setTarget(best); else toast('Nothing to do here');
}
function pickHover() {
  UI.hoverObj = null; if (MODE !== 'game' || UI.overUI || !G.picks) return;
  for (var i = G.picks.length - 1; i >= 0; i--) { var q = G.picks[i]; if (UI.mx >= q.x0 && UI.mx <= q.x1 && UI.my >= q.y0 && UI.my <= q.y1 && !q.o.dead && q.o.t !== 'stump' && q.o.t !== 'burrow' && q.o.t !== 'pillar' && q.o.t !== 'gnomon') { UI.hoverObj = q.o; return; } }
}
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.textBaseline = 'alphabetic';
  render();
  if (MODE === 'title') { titleScreen(); finishRegions(); return; }
  drawUI(); finishRegions();
  if (G.mode === 'pause') pauseScreen(); else if (G.mode === 'dead') deadScreen(); else if (G.mode === 'win') winScreen();
  if (G.mode !== 'play') finishRegions(true);
}
function finishRegions(onlyOver) { var over = false; for (var i = UI.regions.length - 1; i >= 0; i--) { var r = UI.regions[i]; if (inR(r, UI.mx, UI.my)) { over = true; if (!onlyOver && r.tip && !UI.tip) { UI.tip = r.tip; drawTip(UIK()); } break; } } UI.overUI = over; cv.style.cursor = over ? 'pointer' : (UI.hoverObj ? 'pointer' : 'default'); }
var last = 0, acc = 0, STEP = 1 / 60;
function frame(ts) {
  var dt = Math.min(0.1, last ? (ts - last) / 1000 : 0.016); last = ts;
  // a slow machine on a sharp screen: step the pixel ratio down rather than stutter
  FT.ema = FT.ema * 0.96 + dt * 0.04; if (FT.ema > 0.03 && DPR > 1 && ts - FT.last > 4000) { FT.last = ts; DPR_CAP = Math.max(1, DPR - 0.25); resize(); FT.ema = 0.02; }
  if (MODE === 'game') { if (G.mode === 'play' && !UI.help && !UI.mapBig && !UI.guide && !UI.journal && !UI.echoCard && !UI.intro && !UI.inv) { acc += dt; var n = 0; while (acc >= STEP && n < 6) { step(STEP); acc -= STEP; n++; } if (n === 6) acc = 0; } else { updateLights(); } ambience(); }
  else { G.now += dt; G.t = 0.6 + Math.sin(G.now * 0.03) * 0.04; G.pt = ptOf(G.t); var a = G.now * 0.04; cam.x = G.spawn[0] + Math.cos(a) * 9; cam.y = G.spawn[1] + Math.sin(a) * 9; cam.u = cam.x - cam.y; cam.v = cam.x + cam.y; G.p.x = cam.x; G.p.y = cam.y; updateLights(); }
  pickHover(); draw();
  requestAnimationFrame(frame);
}
function boot() {
  cv = document.getElementById('game'); ctx = cv.getContext('2d'); resize(); window.addEventListener('resize', resize);
  UI.mute = !!store('mute'); initSky();
  try { if (document.fonts) ['300', '400', '500', '600', '700'].forEach(function (w) { document.fonts.load(w + ' 16px "Josefin Sans"'); }); } catch (e) {} // canvas text alone may not trigger the web font
  newGame(QS.seed ? +QS.seed : 4242); G.title = true;
  if (QS.cont && continueGame()) { /* picked up a saved run */ } else if (QS.play || TEST) startPlay(QS.seed ? +QS.seed : 1234);
  cv.addEventListener('pointermove', function (e) { UI.mx = e.clientX; UI.my = e.clientY; });
  cv.addEventListener('pointerdown', function (e) {
    audioInit(); try { cv.focus(); } catch (er) {} UI.mx = e.clientX; UI.my = e.clientY; var x = e.clientX, y = e.clientY, btn = e.button;
    for (var i = UI.regions.length - 1; i >= 0; i--) { var r = UI.regions[i]; if (inR(r, x, y)) { if (r.fn) r.fn(btn); e.preventDefault(); return; } }
    if (MODE !== 'game' || G.mode !== 'play') return;
    if (G.place) { if (btn === 2) { G.place = null; return; } var w = unproj(x, y); if (placeValid(w[0], w[1])) placeStructure(w[0], w[1]); else { toast("Can't place it there"); sfx('deny'); } return; }
    if (btn === 2) return;
    G.cookUI = null; pickHover();
    if (UI.hoverObj) setTarget(UI.hoverObj); else { var w2 = unproj(x, y); if (walkable(w2[0], w2[1])) { G.p.target = null; G.p.stuck = 0; G.p.path = null; if (routeTo(w2[0], w2[1])) G.p.moveTo = w2; } }
  });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); S = clamp(S * (e.deltaY > 0 ? 0.92 : 1.08), 22, 52); }, { passive: false });
  window.addEventListener('blur', function () { KEYS = {}; });
  window.addEventListener('keydown', function (e) {
    audioInit(); KEYS[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].indexOf(e.code) >= 0) e.preventDefault();
    if (MODE === 'title') { if (e.code === 'Enter' || e.code === 'Space') { if (UI.help || UI.guide) { UI.help = false; UI.guide = false; } else titleEnter(); } if (e.code === 'Escape') { UI.help = false; UI.guide = false; } return; }
    if (UI.intro) { if (e.code === 'Escape') endIntro(); else if (e.code === 'Enter' || e.code === 'Space') nextIntro(); return; }
    if (e.code === 'Escape') { if (UI.inv) closeInv(); else if (UI.echoCard) UI.echoCard = null; else if (UI.journal) UI.journal = null; else if (G.shrineUI) G.shrineUI = null; else if (UI.guide) UI.guide = false; else if (UI.help) UI.help = false; else if (UI.mapBig) UI.mapBig = false; else if (G.place) G.place = null; else if (G.tab || G.cookUI || G.chestUI) { G.tab = null; G.cookUI = null; G.chestUI = null; } else if (G.mode === 'play') G.mode = 'pause'; else if (G.mode === 'pause') G.mode = 'play'; return; }
    if (G.mode !== 'play') { if (e.code === 'Enter') { if (G.mode === 'dead') deadEnter(); else if (G.mode === 'win' || G.mode === 'pause') { G.mode = 'play'; UI.help = false; UI.guide = false; } } return; }
    if (e.repeat) return;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { tryRoll(); return; }
    if (e.code === 'KeyI' || e.code === 'Tab') { if (UI.inv) closeInv(); else openInv(null); return; }
    if (UI.inv && ['KeyC', 'KeyM', 'KeyJ', 'KeyG', 'KeyH', 'KeyP'].indexOf(e.code) >= 0) closeInv();
    if (UI.inv && ['Space', 'KeyE'].indexOf(e.code) >= 0) return;
    if (e.code === 'KeyH') UI.help = !UI.help;
    if (/^Digit[0-9]$/.test(e.code)) { var n = +e.code.slice(5), i = n === 0 ? 9 : n - 1; if (i >= G.invSize) return; if (G.sel === i && G.inv[i]) { if (UI.inv) invUseSlot(i); else useSlot(i); } else G.sel = i; if (UI.inv && !G.chestUI && G.inv[i]) UI.invSel = { kind: 'bag', i: i }; }
    if (e.code === 'KeyQ') useSlot(G.sel);
    if (e.code === 'Space' || e.code === 'KeyE') actNearest();
    if (e.code === 'KeyC') { G.tab = G.tab ? null : (G.lastTab || 'tools'); G.cookUI = null; }
    if (e.code === 'KeyG') UI.guide = !UI.guide;
    if (e.code === 'KeyJ') UI.journal = UI.journal ? null : 'story';
    if (e.code === 'Enter' && G.tab && UI.craftSel) { var rc = RECIPES.filter(function (q) { return q.id === UI.craftSel; })[0]; if (rc) craft(rc); }
    if (e.code === 'KeyM') UI.mapBig = !UI.mapBig;
    if (e.code === 'KeyX') dropSlot(G.sel);
    if (e.code === 'KeyP') G.mode = 'pause';
  });
  window.addEventListener('keyup', function (e) { KEYS[e.code] = false; });
  if (TEST) window.__M = { get G() { return G; }, step: step, startPlay: startPlay, newGame: newGame, useSlot: useSlot, craft: craft, RECIPES: RECIPES, DISHES: DISHES, invAdd: invAdd, invCount: invCount, setTarget: setTarget, actNearest: actNearest, KEYS: KEYS, draw: draw, render: render, placeStructure: placeStructure, mkObj: mkObj, spawnEnt: spawnEnt, startBoss: startBoss, objsNear: objsNear, unproj: unproj, P: P, cam: cam, ITEMS: ITEMS, lightAt: lightAt, setKeys: function (o) { for (var k in o) KEYS[k] = o[k]; }, UI: UI, PROF: PROF, findPath: findPath, SPR: SPR, placeValid: placeValid, useObj: useObj, hurtPlayer: hurtPlayer, get MODE() { return MODE; }, UIK: UIK, canCraft: canCraft, walkable: walkable, unequip: unequip, nearStation: nearStation, actionFor: actionFor, hitEnt: hitEnt, guideCard: guideCard, useShrine: useShrine, gainFlame: gainFlame, setFlame: setFlame, readEcho: readEcho, CHAPTERS: CHAPTERS, offerMorning: offerMorning, storyTick: storyTick, saveWrite: saveWrite, saveLoad: saveLoad, continueGame: continueGame, riseAtDawn: riseAtDawn, snapshot: snapshot, restoreSave: restoreSave, computeUnder: computeUnder, canSave: canSave, quitToTitle: quitToTitle, rleEnc: rleEnc, rleDec: rleDec, get SAVE_META() { return SAVE_META; }, SAVE: SAVE, die: function (s) { die(s); }, updateLights: function () { updateLights(); }, get HAVEN() { return HAVEN; }, openInv: openInv, closeInv: closeInv, invMove: invMove, quickStack: quickStack, takeAll: takeAll, storeAll: storeAll, sortStore: sortStore, splitSlot: splitSlot, deposit: deposit, nearCrate: nearCrate, catOf: catOf, itemDesc: itemDesc, usedIn: usedIn, cameFrom: cameFrom, actLabel: actLabel, dropSlot: dropSlot, spawnDrop: spawnDrop, tryRoll: tryRoll, gardenQ: gardenQ, useGarden: useGarden, GROW_T: GROW_T, bigMap: bigMap };
  requestAnimationFrame(frame);
}
boot();

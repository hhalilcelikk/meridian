// ============================================================
// SAVING: the run lives in this browser's storage.
//  · a snapshot every 20 s of play, when you pause, and when the tab closes → CONTINUE
//  · a checkpoint shortly after each dawn → RISE AT DAWN after a death
// The ground is stored as well, so a save survives later changes to world generation.
// Nothing is saved mid-eclipse, mid-vigil or while asleep; the last good save stands.
// ============================================================
var SAVE_V = 1, SAVE_ON = !TEST || !!QS.save, SAVE_META = SAVE_ON ? store('meta') : null;
var SAVE = { t: 0, dawnDay: 0, shown: 0, warned: false, pauseAt: -1 };
var KEEP_ENT = { tortoise: 1, kite: 1, tuft: 1, hum: 1, snapper: 1, weaver: 1, cairn: 1, drop: 1 };
var ENT_SKIP = { path: 1, pt: 1, rp: 1, prowl: 1, psn: 1, hurt: 1, wt: 1, pause: 1, fade: 1, shy: 1, mv: 1, hit: 1, done: 1, ldx: 1, ldy: 1, lost: 1, cast: 1, blink: 1, trap: 1, calm: 1, dead: 1, t: 1, cd: 1, vz: 1 };
var OBJ_SKIP = { t: 1, x: 1, y: 1, id: 1, hare: 1, shakeAt: 1, lowWarn: 1, dead: 1 };
var FIRE_T = { brazier: 1, campfire: 1, hearth: 1, sunlamp: 1 };
function rnd3(v) { return Math.round(v * 1000) / 1000; }
// run-length text: 'A'..'P' is the value, base-36 digits the run
function rleEnc(a) { var s = [], i = 0, n = a.length; while (i < n) { var v = a[i], j = i + 1; while (j < n && a[j] === v) j++; s.push(String.fromCharCode(65 + v) + (j - i).toString(36)); i = j; } return s.join(''); }
function rleDec(s, n) { var a = new Uint8Array(n), i = 0, re = /([A-P])([0-9a-z]+)/g, m; while ((m = re.exec(s)) && i < n) { var len = parseInt(m[2], 36); a.fill(m[1].charCodeAt(0) - 65, i, Math.min(n, i + len)); i += len; } return a; }
function isRef(v) { return v && typeof v === 'object' && !Array.isArray(v) && (v.type !== undefined || (v.t !== undefined && v.x !== undefined)); }
function encObj(o) {
  var d = OBJ_DEF[o.t] || {}, hp0 = d.hp || 1, ex = null;
  for (var k in o) { if (OBJ_SKIP[k]) continue; var v = o[k];
    if (v === undefined || typeof v === 'function' || isRef(v)) continue;
    if ((k === 'r' && v === d.r) || ((k === 'hp' || k === 'maxhp') && v === hp0) || (k === 'ripe' && v === true) || (k === 'petals' && v === true && o.t === 'bloom')) continue;
    (ex || (ex = {}))[k] = typeof v === 'number' ? rnd3(v) : v; }
  var a = [o.t, rnd3(o.x), rnd3(o.y), o.id]; if (ex) a.push(ex); return a;
}
function encEnt(e, oidx) {
  var c = {};
  for (var k in e) { if (ENT_SKIP[k]) continue; var v = e[k];
    if (k === 'home' || k === 'hive') { if (v && !v.dead && oidx.has(v)) c[k] = oidx.get(v); continue; }
    if (v === undefined || typeof v === 'function' || (v && typeof v === 'object')) continue;
    c[k] = typeof v === 'number' ? rnd3(v) : v; }
  return c;
}
function snapshot() {
  var oidx = new Map(), objs = [], ents = [], p = G.p;
  G.objects.forEach(function (o) { if (o.dead || !OBJ_DEF[o.t]) return; oidx.set(o, objs.length); objs.push(encObj(o)); });
  G.ents.forEach(function (e) { if (!e.dead && KEEP_ENT[e.type] && !e.vig) ents.push(encEnt(e, oidx)); });
  return { v: SAVE_V, run: G.run || 0, seed: G.seed, at: Date.now(),
    ground: rleEnc(G.ground), explored: rleEnc(G.explored), spawn: G.spawn, bi: G.islands.indexOf(G.boss_isle),
    islands: G.islands.map(function (s) { var c = {}; for (var k in s) c[k] = typeof s[k] === 'number' ? rnd3(s[k]) : s[k]; return c; }),
    objects: objs, ents: ents, uid: G.uid,
    now: rnd3(G.now), clock: rnd3(G.clock), t: G.t, day: G.day, won: G.won, hollowT: G.hollowT, censusT: G.censusT, base: G.base, wave: G.wave || null, nightEv: !!G._nightEv,
    inv: G.inv, invSize: G.invSize, eq: G.eq, sel: G.sel, flags: G.flags, stats: G.stats, lastTab: G.lastTab || null,
    pins: G.pins || [], story: G.story, tick: G.tick ? { x: rnd3(G.tick.x), y: rnd3(G.tick.y) } : null,
    p: { x: rnd3(p.x), y: rnd3(p.y), fx: rnd3(p.fx), fy: rnd3(p.fy), hp: rnd3(p.hp), hunger: rnd3(p.hunger), san: rnd3(p.san) } };
}
// the stepped undersides of the islands come from the ground alone (same rule as genWorld)
function computeUnder() {
  var g = G.ground, under = new Float32Array(N * N), ring = new Int16Array(N * N).fill(-1), q = [];
  for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) { var k = y * N + x; if (!g[k]) continue; if (!g[k - 1] || !g[k + 1] || !g[k - N] || !g[k + N]) { ring[k] = 0; q.push(k); } }
  for (var qi = 0; qi < q.length; qi++) { var k = q[qi]; for (var s = 0; s < 4; s++) { var n = k + [1, -1, N, -N][s]; if (g[n] && ring[n] < 0) { ring[n] = ring[k] + 1; q.push(n); } } }
  for (var k = 0; k < N * N; k++) if (g[k]) under[k] = g[k] === 6 ? 0.5 : -(0.9 + Math.min(ring[k], 7) * 0.85);
  return under;
}
function computeShores() { var out = [], sp = G.spawn; for (var y = 3; y < N - 3; y++) for (var x = 3; x < N - 3; x++) { var g = G.ground[y * N + x]; if (g >= 1 && g <= 4 && nearWater(x, y) && dist(x + 0.5, y + 0.5, sp[0], sp[1]) > 9) out.push([x + 0.5, y + 0.5]); } return out; }
function restoreSave(d) {
  if (!d || d.v !== SAVE_V) throw new Error('unknown save version');
  var g = freshState(d.seed), n = N * N; G = g;
  g.run = d.run; g.ground = rleDec(d.ground, n); g.explored = rleDec(d.explored, n); g.cell = new Array(n); g.under = computeUnder();
  g.islands = d.islands; g.boss_isle = g.islands[d.bi] || null; g.spawn = d.spawn;
  var top = 0, arr = d.objects.map(function (a) { var t = a[0], df = OBJ_DEF[t]; if (!df) return null;
    var o = { t: t, x: a[1], y: a[2], r: df.r, hp: df.hp || 1, maxhp: df.hp || 1, ripe: true, id: a[3] }; if (t === 'bloom') o.petals = true;
    if (a[4]) for (var k in a[4]) o[k] = a[4][k]; addObj(o); if (FIRE_T[t]) g.fires.push(o); top = Math.max(top, o.id || 0); return o; });
  d.ents.forEach(function (e) {
    if (typeof e.home === 'number') e.home = arr[e.home] || null; if (typeof e.hive === 'number') e.hive = arr[e.hive] || null;
    e.t = 0; e.cd = 0.5 + Math.random(); e.hurt = 0;
    if (e.type === 'drop') { e.z = 0; e.vz = 0; }
    else if (CRE[e.type]) { if (!e.elite) e.angry = 0; if (ATTACK_ST[e.st] || e.st === 'wake' || e.st === 'emerge') e.st = 'chase'; }
    top = Math.max(top, e.id || 0); g.ents.push(e); });
  g.uid = Math.max(d.uid || 0, top); g.shores = computeShores();
  ['now', 'clock', 't', 'day', 'won', 'hollowT', 'censusT', 'base', 'wave', 'invSize', 'sel', 'flags', 'stats', 'lastTab', 'pins'].forEach(function (k) { if (d[k] !== undefined && d[k] !== null) g[k] = d[k]; });
  g._nightEv = !!d.nightEv; g.eq = d.eq || g.eq; g.inv = (d.inv || []).slice(0, INV_MAX); while (g.inv.length < INV_MAX) g.inv.push(null);
  g.story = Object.assign(storyInit(), d.story || {}); g.tick = d.tick ? { x: d.tick.x, y: d.tick.y, z: 2.2, q: [], line: null, lt: 0 } : null;
  g.p = freshPlayer(d.p.x, d.p.y); ['fx', 'fy', 'hp', 'hunger', 'san'].forEach(function (k) { if (typeof d.p[k] === 'number') g.p[k] = d.p[k]; });
  if (!g.base) censusInit();
  g.night = g.t >= PH_NIGHT && g.t < PH_DAWN; g.pt = ptOf(g.t); g.mapDirty = true;
  cam.x = g.p.x; cam.y = g.p.y; cam.u = cam.x - cam.y; cam.v = cam.x + cam.y; cam.shake = 0;
  updateLights();
}
// ---------------- writing, reading, forgetting ----------------
function canSave() { return SAVE_ON && MODE === 'game' && !!G && !G.title && G.mode !== 'dead' && !!G.p && G.p.hp > 0 && !G.eclipse && !G.vigil && !G.sleep && !(G.later && G.later.length) && !UI.intro; }
function saveWrite(slot) {
  if (!SAVE_ON) return false;
  try { localStorage.setItem('meridian.' + slot, JSON.stringify(snapshot()));
    var m = SAVE_META || {}; m[slot] = { day: G.day, ch: G.story.ch, fl: flameCount(), run: G.run || 0, at: Date.now() }; SAVE_META = m; store('meta', m);
    if (slot === 'save') SAVE.shown = performance.now(); return true; }
  catch (e) { if (!SAVE.warned) { SAVE.warned = true; toast('Could not save · browser storage is full or blocked'); } return false; }
}
function saveDrop(slot) { try { localStorage.removeItem('meridian.' + slot); } catch (e) {} if (SAVE_META) { delete SAVE_META[slot]; store('meta', SAVE_META); } }
function saveClearAll() { saveDrop('save'); saveDrop('dawn'); SAVE_META = null; try { localStorage.removeItem('meridian.meta'); } catch (e) {} }
function saveNow() { if (canSave()) saveWrite('save'); }
function saveLoad(slot, mercy) {
  var raw = null; try { raw = localStorage.getItem('meridian.' + slot); } catch (e) {}
  if (!raw) return false;
  var old = G; try { restoreSave(JSON.parse(raw)); } catch (err) { G = old; try { console.warn('Meridian: save unreadable', err); } catch (e) {} return false; }
  MODE = 'game'; UI.help = false; UI.mapBig = false; UI.inv = false; UI.drag = null; UI.journal = null; UI.echoCard = null; UI.guide = false; UI.intro = null; UI.zone = null; UI.hoverObj = null; UI.confirmNew = 0; UI.saveErr = null;
  var m = SAVE_META || {}; SAVE.t = 0; SAVE.pauseAt = -1; SAVE.dawnDay = m.dawn && m.dawn.run === G.run ? m.dawn.day : 0;
  if (mercy) { var p = G.p; p.hp = Math.max(p.hp, 75); p.hunger = Math.max(p.hunger, 60); p.san = Math.max(p.san, 60); G.stats.rises = (G.stats.rises || 0) + 1; banner('Day ' + G.day, 'You wake at dawn. The map remembers.'); }
  else banner('Day ' + G.day, 'Welcome back, Cartographer');
  audioInit(); try { cv.focus(); } catch (e) {}
  return true;
}
function continueGame() {
  var m = SAVE_META || {};
  if (m.save && saveLoad('save')) return true;
  if (m.dawn && saveLoad('dawn')) return true;
  UI.saveErr = 'Your saved world could not be read'; return false;
}
function riseAtDawn() { if (saveLoad('dawn', true)) { saveWrite('save'); return true; } UI.saveErr = 'The dawn checkpoint could not be read'; return false; }
function quitToTitle() { saveNow(); MODE = 'title'; newGame(QS.seed ? +QS.seed : 4242); G.title = true; UI.help = false; UI.guide = false; UI.journal = null; UI.echoCard = null; UI.mapBig = false; UI.confirmNew = 0; }
function titleEnter() { var m = SAVE_META || {}; if (m.save || m.dawn) continueGame(); else startPlay(); }
function deadEnter() { var m = SAVE_META || {}; if (m.dawn && m.dawn.run === G.run) riseAtDawn(); else startPlay(); }
// a new world forgets the old one
var _startPlayS = startPlay; startPlay = function (seed) { if (SAVE_ON) saveClearAll(); _startPlayS(seed); G.run = Date.now(); SAVE.t = 0; SAVE.dawnDay = 0; SAVE.pauseAt = -1; UI.confirmNew = 0; UI.saveErr = null; };
// death keeps only the dawn checkpoint
var _dieS = die; die = function (src) { _dieS(src); if (SAVE_ON) saveDrop('save'); };
function saveTick(dt) {
  if (!SAVE_ON || G.mode !== 'play' || MODE !== 'game') return;
  SAVE.t += dt;
  if (G.day !== SAVE.dawnDay && G.t > 0.012 && G.t < 0.3 && canSave()) { if (saveWrite('dawn')) SAVE.dawnDay = G.day; }
  if (SAVE.t >= 20 && canSave()) { SAVE.t = 0; saveWrite('save'); }
}
var _stepS = step; step = function (dt) { _stepS(dt); saveTick(dt); };
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') saveNow(); });
window.addEventListener('pagehide', saveNow);
// ---------------- on screen ----------------
function saveStatus() {
  if (!SAVE_ON) return 'Saving is off in test mode';
  if (G.eclipse) return 'The eclipse can’t be saved · your last save is from before it';
  if (G.vigil) return 'The vigil can’t be saved · your last save is from before it';
  var m = SAVE_META && SAVE_META.save; if (!m || m.run !== G.run) return 'Progress saves automatically';
  var s = Math.max(0, Math.round((Date.now() - m.at) / 1000));
  return 'Saved ' + (s < 5 ? 'just now' : s < 60 ? s + ' seconds ago' : Math.round(s / 60) + ' min ago') + ' · it also saves when you close the tab';
}
function saveBadge() { if (!SAVE.shown || MODE !== 'game' || G.mode === 'dead') return; var a = 1 - (performance.now() - SAVE.shown) / 1800; if (a <= 0) return; var k = UIK(); ctx.globalAlpha = clamp(a * 2.5, 0, 1) * 0.85; txt('✓ Saved', 22 * k, VH - 20 * k, 11.5 * k, G.pt > 0.5 ? '#F0ECFF' : INK, 700, 'left', 1); ctx.globalAlpha = 1; }
var _drawUIS = drawUI; drawUI = function () { _drawUIS(); saveBadge(); };
function confirmButton(x, y, w, h, label, fn) { var on = UI.confirmNew && performance.now() - UI.confirmNew < 4000; button(x, y, w, h, on ? 'SURE? CLICK AGAIN' : label, function () { if (UI.confirmNew && performance.now() - UI.confirmNew < 4000) { UI.confirmNew = 0; fn(); } else UI.confirmNew = performance.now(); }); return on; }
function titleScreen() {
  var k = UIK(); shade(0.35); var g = ctx.createLinearGradient(0, VH * 0.4, 0, VH); g.addColorStop(0, 'rgba(12,10,36,0)'); g.addColorStop(1, 'rgba(12,10,36,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  logo(VH * 0.3, k, 72); txt('THE UNMADE HOUR', VW / 2, VH * 0.3 + 44 * k, 15 * k, '#F9CD80', 700, 'center', 7); txt('Find the four Hour Flames. Relight the Gnomon. End the thirteenth hour.', VW / 2, VH * 0.3 + 70 * k, 14 * k, '#F7D2C4', 400, 'center', 1);
  var m = SAVE_META || {}, sv = m.save || m.dawn, y = VH * 0.47, bw = 260 * k, bx = VW / 2 - bw / 2;
  if (UI.saveErr) txt(UI.saveErr, VW / 2, y - 16 * k, 12.5 * k, '#FFC2B8', 600, 'center', 1);
  if (sv) { var c = CHAPTERS[sv.ch] || CHAPTERS[0];
    button(bx, y, bw, 52 * k, 'CONTINUE', function () { continueGame(); }, true);
    txt('Day ' + sv.day + ' · Chapter ' + c.n + ' · ' + c.title + (sv.fl ? ' · ' + sv.fl + ' of 4 flames' : ''), VW / 2, y + 74 * k, 12.5 * k, 'rgba(255,244,230,0.85)', 600, 'center', 1);
    var on = confirmButton(bx, y + 92 * k, bw, 44 * k, 'NEW WORLD', function () { startPlay(); });
    button(bx, y + 146 * k, bw, 44 * k, 'HOW TO PLAY', function () { UI.help = true; });
    if (on) txt('This replaces your saved world', VW / 2, y + 212 * k, 12 * k, '#FFC2B8', 600, 'center', 1);
  } else {
    button(bx, y, bw, 52 * k, 'BEGIN', function () { startPlay(); }, true);
    button(bx, y + 66 * k, bw, 44 * k, 'HOW TO PLAY', function () { UI.help = true; });
  }
  var best = store('best'); if (best) txt('Longest survival: day ' + best, VW / 2, VH - 50 * k, 12 * k, 'rgba(255,244,230,0.7)', 600, 'center', 1);
  txt('Every shape and sound here is generated in code', VW / 2, VH - 26 * k, 11 * k, 'rgba(255,244,230,0.55)', 500, 'center', 1);
  if (UI.help) helpCard(k); if (UI.guide) guideCard(k);
}
function pauseScreen() {
  var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.55);
  if (SAVE.pauseAt !== G.now) { SAVE.pauseAt = G.now; saveNow(); }
  logo(VH * 0.22, k, 48); txt('Paused · day ' + G.day, VW / 2, VH * 0.22 + 34 * k, 16 * k, '#F7D2C4', 400, 'center', 1);
  txt(saveStatus(), VW / 2, VH * 0.22 + 58 * k, 12 * k, 'rgba(247,210,196,0.75)', 600, 'center', 1);
  var y = VH * 0.36, bw = 240 * k, bx = VW / 2 - bw / 2;
  button(bx, y, bw, 48 * k, 'RESUME', function () { G.mode = 'play'; }, true);
  button(bx, y + 60 * k, bw, 42 * k, 'HOW TO PLAY', function () { UI.help = true; });
  button(bx, y + 114 * k, bw, 42 * k, UI.mute ? 'SOUND: OFF' : 'SOUND: ON', function () { setMute(!UI.mute); });
  if (SAVE_ON) button(bx, y + 168 * k, bw, 42 * k, 'SAVE & QUIT', quitToTitle);
  confirmButton(bx, y + (SAVE_ON ? 222 : 168) * k, bw, 42 * k, 'NEW WORLD', function () { startPlay(); });
  if (UI.help) helpCard(k); if (UI.guide) guideCard(k);
}
function deadScreen() {
  var k = UIK(); region(0, 0, VW, VH, function () {}); shade(0.7); txt('THE WORLD FORGOT YOU', VW / 2, VH * 0.3, 34 * k, '#E8E4FF', 300, 'center', 8 * k);
  txt((G.cause || 'The night') + ' unmade you on day ' + G.day, VW / 2, VH * 0.3 + 40 * k, 17 * k, '#F7D2C4', 400, 'center', 1);
  var c = CHAPTERS[G.story.ch]; txt('Chapter ' + c.n + ' · ' + c.title + ' · ' + flameCount() + ' of 4 Hour Flames · ' + echoCount() + ' of 8 echoes', VW / 2, VH * 0.3 + 70 * k, 14 * k, 'rgba(232,228,255,0.75)', 500, 'center', 1);
  txt(G.stats.kills + (G.stats.kills === 1 ? ' foe' : ' foes') + ' defeated · ' + G.stats.crafted + ' things crafted', VW / 2, VH * 0.3 + 92 * k, 13 * k, 'rgba(232,228,255,0.6)', 500, 'center', 1);
  var m = SAVE_META || {}, dw = m.dawn && m.dawn.run === G.run ? m.dawn : null, y = VH * 0.52, bw = 260 * k, bx = VW / 2 - bw / 2;
  if (dw) {
    button(bx, y, bw, 50 * k, 'RISE AT DAWN', function () { riseAtDawn(); }, true);
    txt('Back to the morning of day ' + dw.day + ' · your story is kept, this day is lost', VW / 2, y + 72 * k, 12.5 * k, 'rgba(232,228,255,0.75)', 600, 'center', 1);
    var on = confirmButton(bx, y + 90 * k, bw, 42 * k, 'NEW WORLD', function () { startPlay(); });
    if (on) txt('Your saved world will be gone', VW / 2, y + 154 * k, 12 * k, '#FFC2B8', 600, 'center', 1);
  } else {
    button(bx, y, bw, 50 * k, 'TRY AGAIN', function () { startPlay(); }, true);
    button(bx, y + 62 * k, bw, 42 * k, 'SAME WORLD', function () { startPlay(G.seed); });
  }
  if (UI.saveErr) txt(UI.saveErr, VW / 2, y - 18 * k, 12.5 * k, '#FFC2B8', 600, 'center', 1);
}

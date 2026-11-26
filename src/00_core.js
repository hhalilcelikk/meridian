'use strict';
// ============================================================
// MERIDIAN — a survival game on floating islands that come apart at night.
// Everything (world, art, sound) is generated in code.
// ============================================================
var TAU = Math.PI * 2;
var DAY_LEN = 240;            // seconds per full day
var PH_DUSK = 0.55, PH_NIGHT = 0.72, PH_DAWN = 0.985;

function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function sst(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function dist(ax, ay, bx, by) { var dx = bx - ax, dy = by - ay; return Math.sqrt(dx * dx + dy * dy); }

// smooth value noise with octaves
function makeNoise(seed) {
  var R = rng(seed), P = new Float32Array(256 * 256);
  for (var i = 0; i < P.length; i++) P[i] = R() * 2 - 1;
  function v(x, y) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; var u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    var a = P[(xi & 255) + ((yi & 255) << 8)], b = P[((xi + 1) & 255) + ((yi & 255) << 8)], c = P[(xi & 255) + (((yi + 1) & 255) << 8)], d = P[((xi + 1) & 255) + (((yi + 1) & 255) << 8)];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w; }
  return function (x, y, oct) { var s = 0, amp = 1, f = 1, n = 0; oct = oct || 3; for (var o = 0; o < oct; o++) { s += v(x * f + o * 17.3, y * f - o * 9.1) * amp; n += amp; amp *= 0.5; f *= 2; } return s / n; };
}

// ---------- colour ----------
var HEX = new Map();
function hx(h) { var c = HEX.get(h); if (!c) { c = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; HEX.set(h, c); } return c; }
function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }

// Every colour has a day value; dusk and night are derived from it. L = firelight 0..1.
var NIGHT = hx('#221F50'), FIRE = hx('#FFB06C'), DUSK = hx('#C690BA');
function tone(c, pt, L) {
  var d = mix(c, DUSK, 0.30), n = mix(mul(c, 0.46), NIGHT, 0.75);
  var b = pt < 0.5 ? mix(c, d, pt / 0.5) : mix(d, n, (pt - 0.5) / 0.5);
  if (L > 0) b = mix(b, mul(mix(c, FIRE, 0.16), 0.95), L);
  return b;
}
var PT = 0, LUT = new Map(), LUT_PT = -1;
function setPalette(pt) { if (Math.abs(pt - LUT_PT) > 0.004) { LUT.clear(); LUT_PT = pt; } PT = pt; }
function col(h, L) { // toned colour for the current time of day, firelight quantised into 10 steps
  var q = L > 0.02 ? Math.min(10, Math.round(L * 10)) : 0, k = h + q, v = LUT.get(k);
  if (v === undefined) { v = rgb(tone(hx(h), LUT_PT < 0 ? 0 : LUT_PT, q / 10)); LUT.set(k, v); }
  return v;
}

// ---------- global state ----------
var G = null;                 // the running game (see newGame)
var cv, ctx, VW = 1280, VH = 720, DPR = 1;
var S = 34;                   // tile edge in CSS px (zoom)
var cam = { x: 0, y: 0, u: 0, v: 0, shake: 0 };
var QS = (function () { var o = {}; try { (location.search || '').replace(/^\?/, '').split('&').forEach(function (p) { if (!p) return; var kv = p.split('='); o[decodeURIComponent(kv[0])] = kv.length > 1 ? decodeURIComponent(kv[1]) : '1'; }); } catch (e) {} return o; })();
var TEST = !!QS.test;
function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('meridian.' + k)); localStorage.setItem('meridian.' + k, JSON.stringify(v)); } catch (e) { return null; } }

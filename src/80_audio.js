// ============================================================
// AUDIO: every sound is synthesised with Web Audio
// ============================================================
var AC = null, MASTER = null, NOISEBUF = null, AMB = null;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); MASTER = AC.createGain(); MASTER.gain.value = UI.mute ? 0 : 0.45; MASTER.connect(AC.destination);
    NOISEBUF = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var d = NOISEBUF.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // ambience: a soft pad that darkens at night, plus wind
    var g = AC.createGain(); g.gain.value = 0.0; var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.connect(g); g.connect(MASTER);
    [110, 164.8, 220.5].forEach(function (f, i) { var o = AC.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = (i - 1) * 6; o.connect(lp); o.start(); });
    var wn = AC.createBufferSource(); wn.buffer = NOISEBUF; wn.loop = true; var wf = AC.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.6; var wg = AC.createGain(); wg.gain.value = 0.0; wn.connect(wf); wf.connect(wg); wg.connect(MASTER); wn.start();
    AMB = { pad: g, lp: lp, wind: wg };
  } catch (e) { AC = null; }
}
function setMute(m) { UI.mute = m; store('mute', m); if (MASTER) MASTER.gain.setTargetAtTime(m ? 0 : 0.45, AC.currentTime, 0.05); }
function ambience() { if (!AC || !AMB || !G) return; var t = AC.currentTime, night = sst(0.55, 1, G.pt);
  AMB.pad.gain.setTargetAtTime(0.018 + night * 0.03 + (G.boss ? 0.04 : 0), t, 0.8); AMB.lp.frequency.setTargetAtTime(900 - night * 550, t, 0.8); AMB.wind.gain.setTargetAtTime(0.012 + night * 0.02, t, 1.2);
  var f = nearestFire(4); if (f && f.fuel > 0 && Math.random() < 0.06) noise(0.04 + Math.random() * 0.05, 0.05 + Math.random() * 0.06, 2500 + Math.random() * 2000, 2); }
function osc(type, f0, f1, dur, vol, delay) { var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(MASTER); o.start(t); o.stop(t + dur + 0.05); }
function noise(dur, vol, freq, q, delay, type) { var t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = NOISEBUF; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(MASTER); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05); }
var SFX = {
  chop: function () { noise(0.12, 0.5, 900, 1.2); osc('sine', 150, 60, 0.12, 0.4); },
  mine: function () { osc('square', 980, 720, 0.07, 0.1); noise(0.1, 0.35, 3200, 2); },
  pick: function () { osc('triangle', 660, 990, 0.09, 0.16); },
  hit: function () { noise(0.08, 0.4, 600, 1); osc('sine', 180, 80, 0.1, 0.3); },
  glass: function () { osc('triangle', 1400, 2400, 0.12, 0.1); osc('sine', 2900, 1800, 0.18, 0.05, 0.02); noise(0.06, 0.18, 5000, 3); },
  shatter: function () { for (var i = 0; i < 5; i++) osc('triangle', 1200 + Math.random() * 1800, 600, 0.25, 0.05, i * 0.03); noise(0.3, 0.22, 4000, 1.5); },
  hurt: function () { osc('sawtooth', 220, 90, 0.22, 0.16); noise(0.15, 0.2, 400, 1); },
  craft: function () { [523, 659, 784].forEach(function (f, i) { osc('triangle', f, 0, 0.18, 0.11, i * 0.06); }); },
  eat: function () { for (var i = 0; i < 3; i++) noise(0.05, 0.28, 1800, 1, i * 0.08); },
  equip: function () { osc('triangle', 440, 520, 0.07, 0.12); },
  deny: function () { osc('square', 180, 140, 0.12, 0.07); },
  ignite: function () { noise(0.5, 0.35, 700, 0.7, 0, 'lowpass'); osc('sine', 90, 140, 0.4, 0.14); },
  fuel: function () { noise(0.25, 0.25, 900, 0.8); },
  sizzle: function () { noise(0.6, 0.16, 4200, 0.8, 0, 'highpass'); },
  ding: function () { osc('sine', 1046, 0, 0.5, 0.14); osc('sine', 1568, 0, 0.4, 0.07, 0.05); },
  whisper: function () { noise(0.4, 0.11, 2200, 6); },
  charge: function () { osc('sawtooth', 70, 140, 0.8, 0.1); noise(0.8, 0.09, 300, 2); },
  whoosh: function () { noise(0.35, 0.3, 1200, 0.6); },
  spray: function () { for (var i = 0; i < 6; i++) osc('triangle', 900 - i * 80, 400, 0.15, 0.05, i * 0.03); },
  erase: function () { osc('sine', 60, 30, 0.6, 0.32); noise(0.5, 0.18, 200, 1, 0, 'lowpass'); },
  boss: function () { osc('sawtooth', 55, 40, 2.2, 0.22); osc('sawtooth', 82, 60, 2.2, 0.13); noise(2, 0.13, 300, 1, 0, 'lowpass'); },
  bossdie: function () { for (var i = 0; i < 10; i++) osc('triangle', 300 + i * 120, 2000, 0.6, 0.05, i * 0.08); },
  victory: function () { [523, 659, 784, 1046].forEach(function (f, i) { osc('triangle', f, 0, 0.8, 0.11, i * 0.12); }); },
  death: function () { osc('sine', 330, 80, 1.6, 0.18); osc('sine', 220, 55, 1.8, 0.13, 0.2); },
  dawn: function () { [392, 523, 659].forEach(function (f, i) { osc('sine', f, 0, 0.9, 0.06, i * 0.15); }); },
  dusk: function () { [440, 349, 262].forEach(function (f, i) { osc('sine', f, 0, 1.0, 0.06, i * 0.2); }); },
  sleep: function () { [330, 262, 196].forEach(function (f, i) { osc('sine', f, 0, 0.9, 0.06, i * 0.25); }); },
  tick: function () { osc('triangle', 880, 0, 0.04, 0.07); },
  'break': function () { noise(0.2, 0.3, 1500, 1); osc('square', 300, 100, 0.2, 0.07); }
};
function sfx(n) { if (!AC || UI.mute || !SFX[n]) return; try { SFX[n](); } catch (e) {} }

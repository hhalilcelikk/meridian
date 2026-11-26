// ============================================================
// AUDIO, PART 2: voices for the new creatures and gear
// ============================================================
Object.assign(SFX, {
  snort: function () { noise(0.25, 0.3, 500, 1.2); osc('sawtooth', 120, 80, 0.2, 0.08); },
  skitter: function () { for (var i = 0; i < 4; i++) noise(0.03, 0.18, 3500, 4, i * 0.04); },
  snap: function () { osc('square', 900, 400, 0.05, 0.1); noise(0.05, 0.3, 2500, 2); },
  rumble: function () { osc('sawtooth', 50, 35, 1.0, 0.16); noise(1.0, 0.2, 150, 1, 0, 'lowpass'); },
  slam: function () { osc('sine', 90, 30, 0.5, 0.4); noise(0.4, 0.35, 300, 1, 0, 'lowpass'); },
  crumble: function () { for (var i = 0; i < 6; i++) noise(0.08, 0.2, 800 + i * 200, 1.5, i * 0.05); osc('sine', 120, 50, 0.4, 0.15); },
  flap: function () { noise(0.1, 0.18, 1500, 1.2); noise(0.1, 0.14, 1500, 1.2, 0.1); },
  cast: function () { osc('triangle', 600, 1400, 0.3, 0.08); osc('sine', 1800, 900, 0.3, 0.04, 0.05); },
  blink: function () { osc('sine', 2000, 400, 0.18, 0.08); },
  bark: function () { osc('sawtooth', 260, 140, 0.12, 0.12); noise(0.1, 0.2, 900, 2); },
  howl: function () { osc('triangle', 280, 560, 0.9, 0.09); osc('triangle', 560, 330, 1.1, 0.08, 0.9); },
  'throw': function () { noise(0.12, 0.2, 2000, 1.5); osc('triangle', 700, 400, 0.08, 0.05); },
  burst: function () { noise(0.5, 0.4, 1200, 0.7); osc('triangle', 600, 1600, 0.4, 0.08); osc('sine', 1200, 2400, 0.5, 0.05, 0.05); },
  splash: function () { noise(0.3, 0.25, 1800, 0.8); noise(0.2, 0.15, 3000, 1, 0.1); },
  snare: function () { osc('square', 500, 300, 0.06, 0.08); noise(0.08, 0.2, 1200, 2); }
});

kit.score(function (S, T) {
S.tempo(120);
const PARTS = [];   // film.py fills these two from plan.py
const SOUNDS = [];
// f writes bar b of the whole film; i is the bar inside the scene and z the scene's length in bars
const play = (id, f) => S.scene(T[id], n => {
  const V = Object.values(T), x = Object.keys(T).indexOf(id), a = Math.round(S.toBeat(V[x])), e = Math.round(S.toBeat(V[x + 1]));
  for (let b = a >> 2; b * 4 < e; b++) {
    const put = (tr, s, ...r) => b * 4 + s / 4 >= a && b * 4 + s / 4 < e && n(tr, b * 4 + s / 4 - a, ...r);
    f(b, (tr, ins, list, v) => list.forEach(([s, m, d = 1, k = 1]) => put(tr, s, d / 4, m, v * k, ins)),
      (ins, pat, v) => [...pat].forEach((c, s) => c !== '.' && put('drums', s, .25, null, v * (c === 'X' ? 1 : c === 'x' ? .7 : .25), ins)), b - (a >> 2), (e - a) >> 2);
  }
});
const C = {
  I: { k: [58, 63, 65, 67], p: [58, 63, 67], r: 39 }, vi: { k: [58, 60, 63, 67], p: [60, 63, 67], r: 36 }, IV: { k: [56, 60, 63, 67], p: [56, 60, 63], r: 44 },
  V: { k: [58, 62, 65, 68], p: [58, 62, 65], r: 34 }, ii: { k: [60, 63, 65, 68], p: [56, 60, 65], r: 41 }, iii: { k: [55, 58, 62, 65], p: [55, 58, 62], r: 43 } };
// each chapter has its own chords, two bars a chord, and its own way of playing them
const CH = { ask: ['I', 'vi', 'IV', 'V'], file: ['vi', 'IV', 'I', 'V'], pack: ['IV', 'I', 'ii', 'V'], sum: ['I', 'iii', 'IV', 'V'], write: ['vi', 'iii', 'IV', 'V'], end: ['IV', 'V', 'I', 'vi'] };
const chord = (ch, b) => C[CH[ch][(b >> 1) % 4]];
const KEYS = {
  ask: (p, c, o, v) => p('keys', 'felt', o ? [[0, c.k, 6, .8], [8, c.k, 6, .7]] : [[0, c.k, 7], [10, c.k, 5, .7]], v),
  file: (p, c, o, v) => p('keys', 'felt', [[0, c.k.slice(0, 2), 4], [4, c.k.slice(2), 4, .75], [8, c.k.slice(0, 2), 4, .85], [12, c.k.slice(2), 4, .7]], v),
  pack: (p, c, o, v) => p('keys', 'felt', [[0, c.k, 3], [6, c.k, 3, .7], [12, c.k, 3, .75]], v),
  sum: (p, c, o, v) => p('keys', 'felt', [[0, c.k, 2], [3, c.k, 2, .7], [6, c.k, 2, .8], [8, c.k, 2, .9], [11, c.k, 2, .7], [14, c.k, 2, .75]], v),
  write: (p, c, o, v) => p('keys', 'felt', o ? [[8, c.k, 7, .7]] : [[0, c.k, 14]], v),
  end: (p, c, o, v) => p('keys', 'felt', [[0, c.k, 3], [3, c.k, 3, .75], [8, c.k, 3, .9], [11, c.k, 4, .75]], v) };
const BEAT = {
  ask: [['punch', 'X.......X.......', .4], ['hat', '..x...x...x...x.', .16]],
  file: [['punch', 'X.........X.....', .42], ['rim', '....x.......x...', .22], ['shaker', 'x.x.x.x.x.x.x.x.', .12]],
  pack: [['punch', 'X.....X.X.......', .44], ['snap', '....X.......X...', .3], ['hat', '..x...x...x...x.', .16]],
  sum: [['punch', 'X...X...X...X...', .46], ['snap', '....X.......X...', .32], ['hat', '..x...x...x...x.', .2], ['shaker', 'x.xxx.xxx.xxx.xx', .1]],
  write: [['punch', 'X.........x.....', .36], ['rim', '........X.......', .22]],
  end: [['punch', 'X...X...X...X...', .5], ['smack', '....X.......X...', .3], ['hat', '..X...X...X...X.', .22]] };
const LOWS = { ask: c => [[0, c.r, 12]], file: c => [[0, c.r, 7], [10, c.r, 4, .8]], pack: c => [[0, c.r, 5], [6, c.r, 2, .8], [8, c.r, 6, .9]], sum: c => [[0, c.r, 2], [3, c.r, 2, .8], [6, c.r, 2, .9], [8, c.r, 2], [11, c.r, 2, .8], [14, c.r, 2, .85]], write: c => [[0, c.r, 14]], end: c => [[0, c.r, 2], [3, c.r, 2, .8], [6, c.r, 2, .9], [8, c.r, 2], [11, c.r, 2, .8], [14, c.r, 2, .85]] };
const part = (ch, ids, opens) => ids.forEach((id, x) => play(id, (b, p, hit, i, z) => {
  const c = chord(ch, b), first = x === 0 && i < 2 && opens, last = x === ids.length - 1 && i === z - 1;
  p('pad', 'pad', [[0, c.p, 16]], .34); KEYS[ch](p, c, b % 2, .46);
  p('bass', 'synbass', first ? [[0, c.r, 14]] : LOWS[ch](c), first ? .32 : .42);
  if (!first && !last) BEAT[ch].forEach(([ins, pat, v]) => hit(ins, pat, v)); else if (last) hit('hat', 'x.x.x.x.x.x.x.x.', .14);
}));
PARTS.forEach(([style, ids]) => part(style, ids, style !== 'end'));
play('end', (b, p, hit, i) => { if (i) return; p('keys', 'felt', [[0, C.I.k, 36]], .6); p('pad', 'pad', [[0, C.I.p, 32]], .4); p('bass', 'synbass', [[0, C.I.r, 24]], .44); hit('punch', 'X...............', .5); });
SOUNDS.forEach(([id, t, name]) => S.scene(T[id], (n, at) => n('fx', at(t), 1, name === 'ping' ? 75 : null, .65, name)));
S.master({ fadeOut: 1.5, loudness: -16 });
});

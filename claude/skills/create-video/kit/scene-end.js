// the last card: the title over a lit row of tiles. film.py puts the film's title in
const { seg } = kit;
const X = i => 540 + i * 168, TONE = ['blue', 'main', 'cream', 'red', 'main', 'blue'];
kit.scene('end', {
  init(kit) {
    W.open(this, kit, 'end', { tone: 'ground',
      back: (c, f) => { W.rail(c, f, 540, 'ground'); W.shelf(c, f, 870, 80, 'ground'); },
      draws: {
        row: (c, t, f) => { const x = W.now('end', 'lamp', 'to', t, 440); TONE.forEach((n, i) => { const q = seg(x, X(i) - 60, X(i)); W.tile(c, f, X(i), 770, 150, 200, W.col(n), { seed: i + 1, dim: .4 * (1 - q), into: W.col('ground'), lit: q, lift: 14 * q }); }); },
        lamp: (c, t, f) => W.lampAt(c, f, W.now('end', 'lamp', 'to', t, 440), 540, 780),
      } });
    this.title = kit.h('<div class="words" style="left:80px;right:80px;top:250px;align-items:center;text-align:center"><h1 class="line" style="font-size:132px">{{TITLE}}</h1></div>');
    this.ground.append(this.title);
  },
  render(t) { W.frame(this, t); this.title.style.opacity = seg(t, .3, .8); },
});

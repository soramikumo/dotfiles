// 見本。5分版の「ランレングス」の場面（続く番号が、個数にまとまる）。作業フォルダには写されない
// plan.pyの側： ('rle','packing','ランレングス','0が3個、1が3個と、続く番号がまとまる。',[th('tiles','Number tiles',go=k(2.65,3.6),go2=k(3.98,4.95))])
const PLACE = i => 960 + (i - 2.5) * 216, HOME = i => i < 3 ? 620 : 1300;
kit.scene('rle', {
  init(kit) {
    W.open(this, kit, 'rle', { tone: 'bottle', heads: [[0, '続く番号は、個数でまとめる'], [6.2, 'ランレングス']],
      back: (c, f) => W.shelf(c, f, 560, 70, 'bottle'),
      draws: { tiles: (c, t, f, k) => {
        const col = W.col('main'), p = [k('go'), k('go2')];
        for (let i = 0; i < 6; i++) W.slot(c, PLACE(i), 450, 200, 210, .85 * p[i / 3 | 0]);
        for (const i of [0, 2, 3, 5, 1, 4]) { const q = p[i / 3 | 0], mid = i % 3 === 1; W.tile(c, f, W.mix(PLACE(i), HOME(i), q), 450, mid ? W.mix(200, 520, q) : 200, 210, col, { seed: i + 3, lift: 20 * Math.sin(Math.PI * q), ring: Math.sin(Math.PI * q), lit: mid ? W.s(t, 6.4, 6.9) * .9 : 0 }); }
        W.board(c, f, 960, 780, 760, 150, W.col('pale'), { r: 16 });
        W.tile(c, f, 800, 780, 170, 96, col, { seed: 4 }); W.tile(c, f, 1160, 780, 170, 96, col, { seed: 6 });
      } } });
    this.n = [0, 0, 0, 1, 1, 1].map(n => this.say('' + n, 120, 'font-weight:800', 'inked'));
    this.packs = ['0が3個', '1が3個'].map(n => this.say(n, 112, 'font-weight:800', 'inked'));
    [['0', 680], ['1', 1040]].forEach(([n, x]) => W.put(this.say(n, 72, 'font-weight:800', 'inked'), x, 780));
    [['東京', 800], ['大阪', 1160]].forEach(([n, x]) => W.put(this.say(n, 52, '', 'inked'), x, 780));
    W.put(this.say('辞書', 44), 552, 780, 1, -100);
  },
  render(t) {
    W.frame(this, t);
    const p = [W.now('rle', 'tiles', 'go', t, 0), W.now('rle', 'tiles', 'go2', t, 0)];
    this.n.forEach((el, i) => { const q = p[i / 3 | 0]; W.put(el, W.mix(PLACE(i), HOME(i), q), 450 - 20 * Math.sin(Math.PI * q), 1 - W.s(q, .02, i % 3 === 1 ? .5 : .2)); });
    this.packs.forEach((el, i) => W.put(el, i ? 1300 : 620, 450 - 20 * Math.sin(Math.PI * p[i]), W.s(p[i], .7, 1)));
  },
});

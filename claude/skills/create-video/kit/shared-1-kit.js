window.W ||= {};
// brush, tile, slot, wall, shelf, rail, lamp and words: gouache on board, lit from the upper left
W.rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
W.span = (p, i, n, s) => Math.min(1, Math.max(0, (p * (n - 1 + s) - i) / s));   // the i-th of n steps of a linear run, each s steps long
W.brush = f => W.layer('brush', f, 700, 420, g => {
  const r = FX.rng(11), white = W.col('second'), ink = W.col('ink');
  g.lineCap = 'round';
  for (let i = 0; i < 460; i++) {
    const x = r() * 780 - 60, y = r() * 420, len = 60 + r() * 280, up = r() > .46;
    g.strokeStyle = FX.rgba(up ? white : ink, up ? .04 + r() * .13 : .03 + r() * .07);
    g.lineWidth = 1 + r() * 6;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y + (r() - .5) * 16, x + len, y + (r() - .5) * 10); g.stroke();
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = FX.rgba(r() > .5 ? white : ink, .05 + r() * .1); g.fillRect(r() * 700, r() * 420, 1 + r() * 3, 1 + r() * 2); }
});
W.tile = (c, f, x, y, w, h, col, o = {}) => {
  const lift = o.lift || 0, lit = o.lit || 0, a = o.alpha ?? 1;
  if (!(w > 1 && h > 1) || a <= .003) return;
  const ink = W.col('ink'), white = W.col('second'), gold = W.col('accent'), body = o.dim ? FX.mixHex(col, o.into, o.dim) : col;
  const X = x - w / 2, Y = y - h / 2 - lift, R = Math.min(12, w * .16, h * .16), s = o.seed || 0;
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 3; i++) { c.fillStyle = FX.rgba(ink, .13); W.rr(c, X + 2 + i * 2 + lift * .2, Y + 4 + i * 4 + lift * .8, w + i, h + i, R + i); c.fill(); }
  if (lit > .01 && !o.flat) FX.glow(c, x, y - lift, Math.max(w, h) * .95, gold, .3 * lit);
  c.save(); W.rr(c, X, Y, w, h, R); c.clip();
  c.fillStyle = FX.lin(c, X, Y, X + w * .35, Y + h, FX.shade(body, .2 + lit * .12), FX.shade(body, .04 + lit * .1), FX.shade(body, -.16));
  c.fillRect(X, Y, w, h);
  const ox = ((s * 137) % 100) / 100 * Math.max(0, 700 - w), oy = ((s * 61 + 23) % 100) / 100 * Math.max(0, 420 - h);
  c.drawImage(W.brush(f), X - ox, Y - oy, 700, 420);
  const e = Math.max(3, Math.min(8, h * .04));
  c.fillStyle = FX.rgba(white, .34); c.fillRect(X, Y, w, e); c.fillRect(X, Y, e * .7, h);
  c.fillStyle = FX.rgba(ink, .24); c.fillRect(X, Y + h - e * 1.2, w, e * 1.2); c.fillRect(X + w - e * .8, Y, e * .8, h);
  c.restore();
  if (lit > .01) { c.globalAlpha *= lit; c.strokeStyle = gold; c.lineWidth = Math.max(5, Math.min(8, w * .07)); W.rr(c, X, Y, w, h, R); c.stroke(); }
  else if (o.ring > .01) { c.globalAlpha *= o.ring; c.strokeStyle = white; c.lineWidth = 6; W.rr(c, X, Y, w, h, R); c.stroke(); }
  c.restore();
};
W.slot = (c, x, y, w, h, a) => {   // an empty place
  if (a <= .003) return;
  c.save(); c.globalAlpha *= a;
  c.fillStyle = FX.rgba(W.col('ink'), .34); W.rr(c, x - w / 2, y - h / 2, w, h, Math.min(12, w * .16)); c.fill();
  c.strokeStyle = FX.rgba(W.col('second'), .5); c.lineWidth = 3; c.setLineDash([12, 9]); W.rr(c, x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, Math.min(10, w * .14)); c.stroke();
  c.restore();
};
W.wall = (c, f, tone) => {   // a huge wall of records, far behind and out of focus
  const T = W.col(tone), ink = W.col('ink'), pale = tone === 'pale', w = 2080, h = 1240;
  c.fillStyle = T; c.fillRect(0, 0, f.W, f.H);
  c.drawImage(FX.lens('wall' + T, f, w, h, 12, g => {
    g.fillStyle = FX.lin(g, 0, 0, w * .7, h, FX.shade(T, pale ? .4 : .12), T, FX.shade(T, pale ? -.12 : -.36)); g.fillRect(0, 0, w, h);
    const r = FX.rng(7);
    for (let y = 0, j = 0; y < h; y += 62, j++) for (let x = -(j % 2) * 74; x < w; x += 148) {
      const up = r() > .5, calm = y < 300 ? .45 : 1;
      g.fillStyle = FX.rgba(up ? FX.shade(T, pale ? .6 : .34) : ink, (up ? .08 + r() * .2 : (pale ? .02 : .06) + r() * (pale ? .05 : .17)) * calm);
      W.rr(g, x + 5, y + 5, 138, 52, 8); g.fill();
      if (r() > .93 && y > 300) { g.fillStyle = FX.rgba(W.col(['main', 'blue', 'cream', 'red'][r() * 4 | 0]), pale ? .3 : .26); W.rr(g, x + 5, y + 5, 138, 52, 8); g.fill(); }
    }
  }), -80, -80, w, h);
  FX.glow(c, 420, 60, 1300, FX.shade(W.col('accent'), .65), pale ? .28 : .13);
};
W.shelf = (c, f, y, h, tone) => {   // a long painted shelf; its front face can carry names
  const pale = tone === 'pale', T = pale ? W.col('lagoon') : FX.shade(W.col(tone), -.38), ink = W.col('ink');
  c.drawImage(W.layer('shelf' + T + h, f, 1920, h + 100, g => {
    for (let i = 0; i < 9; i++) { g.fillStyle = FX.rgba(ink, .05); g.fillRect(0, 10 + h, 1920, 10 * (i + 1)); }
    g.save(); g.beginPath(); g.rect(0, 0, 1920, h + 10); g.clip();
    g.fillStyle = FX.lin(g, 0, 10, 0, h + 10, FX.shade(T, .06), FX.shade(T, -.25)); g.fillRect(0, 10, 1920, h);
    for (let i = 0; i < 4; i++) { g.globalAlpha = .45; g.drawImage(W.brush(f), i * 560 - 60, 10 - i * 40, 700, 420); }
    g.globalAlpha = 1;
    g.fillStyle = FX.lin(g, 0, 0, 1920, 0, FX.shade(T, .62), FX.shade(T, .42), FX.shade(T, .26)); g.fillRect(0, 0, 1920, 13);
    g.fillStyle = FX.rgba(ink, .5); g.fillRect(0, h + 5, 1920, 5);
    g.restore();
  }), 0, y, 1920, h + 100);
};
W.rail = (c, f, y, tone) => {   // the lamp runs along this bar
  const T = FX.shade(W.col(tone), .3), ink = W.col('ink');
  c.fillStyle = FX.rgba(ink, .28); c.fillRect(0, y + 8, f.W, 10);
  c.fillStyle = FX.lin(c, 0, y - 8, 0, y + 8, FX.shade(T, .4), T, FX.shade(T, -.4)); c.fillRect(0, y - 8, f.W, 16);
};
W.reader = (c, f, w, h) => {   // the reading lamp around 0,0: a clamp on the rail, a neck, a shade and its light
  const A = W.col('accent'), ink = W.col('ink'), top = -h / 2, warm = FX.shade(A, .5);
  for (let i = 0; i < 3; i++) { c.fillStyle = FX.rgba(warm, .14); c.beginPath(); c.moveTo(-w * .3 + i * 7, top + 74); c.lineTo(w * .3 - i * 7, top + 74); c.lineTo(w * .5 - i * 9, h / 2); c.lineTo(-w * .5 + i * 9, h / 2); c.closePath(); c.fill(); }
  c.fillStyle = FX.shade(ink, .12); W.rr(c, -26, top - 14, 52, 30, 7); c.fill();
  c.fillStyle = FX.shade(ink, .3); c.fillRect(-26, top - 12, 52, 4);
  c.fillStyle = FX.lin(c, -9, 0, 9, 0, FX.shade(ink, .42), FX.shade(ink, .1)); c.fillRect(-9, top + 14, 18, 20);
  c.fillStyle = FX.lin(c, -w * .4, 0, w * .4, 0, FX.shade(A, .35), A, FX.shade(A, -.3));
  c.beginPath(); c.moveTo(-w * .16, top + 32); c.lineTo(w * .16, top + 32); c.lineTo(w * .38, top + 76); c.lineTo(-w * .38, top + 76); c.closePath(); c.fill();
  c.fillStyle = FX.shade(A, -.42); c.fillRect(-w * .38, top + 72, w * .76, 7);
  c.fillStyle = FX.shade(A, .82); W.rr(c, -w * .24, top + 78, w * .48, 9, 4); c.fill();
  FX.glow(c, 0, top + 88, w * .62, warm, .5);
};
// words: a headline centred at the top, and marks that follow a place in the picture
W.title = (kit, into, text, cls = '') => { const box = kit.el('div', { class: 'words head ' + cls }, [kit.el('h1', { class: 'line', text })]); into.append(box); return box; };
W.mark = (kit, into, text, cls = '', style = '') => { const el = kit.el('p', { class: 'mark ' + cls, text, style }); into.append(el); return el; };
W.put = (el, x, y, a = 1, ax = -50) => { el.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) translate(' + ax + '%,-50%)'; el.style.opacity = a.toFixed(3); };
W.now = (scene, thing, prop, t, or) => { const th = W.plan.scenes.find(s => s.id === scene).things.find(s => s.id === thing); return W.key(th[prop] ?? or, t); };

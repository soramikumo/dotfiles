window.W ||= {};
// what every shot of this film shares: the stage set-up, cheap chips, boards, arrows and labels
W.s = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
W.mix = (a, b, k) => a + (b - a) * k;
W.io = x => W.ease('inOutCubic', x);
W.oc = x => W.ease('outCubic', x);
W.open = (me, kit, id, o) => {   // wall, set, the plan's things, finish and headlines
  const ground = kit.h('<div class="ground"></div>');
  kit.stage.append(ground);
  me.ground = ground;
  me.bg = FX.backdrop(kit, { into: ground, flat: 'var(--' + o.tone + ')', label: 'Wall and shelf' });
  me.back = me.bg.paint((c, d, f) => { W.wall(c, f, o.tone); if (o.back) o.back(c, f); }, { still: true });
  const draws = {};
  for (const k in o.draws) draws[k] = (c, p, f) => { c.translate(-960, -540); o.draws[k](c, p.t, f, (prop, or) => W.now(id, k, prop, p.t, or ?? 0)); };
  me.things = W.run(kit, id, me.bg, draws);
  me.front = me.bg.paint((c, d, f) => FX.vignette(c, f, .2, W.col('ink')));
  me.heads = (o.heads || []).map(([t, text]) => [t, W.title(kit, ground, text)]);
  me.say = (text, size, style = '', cls = '') => W.mark(kit, ground, text, cls, 'font-size:' + size + 'px;' + style);
  me.note = text => { const el = me.say(text, 28, 'font-weight:600;opacity:.9'); W.put(el, 960, 944, .92); return el; };
};
W.frame = (me, t) => {
  me.back({}); me.things(t); me.front({});
  me.heads.forEach(([a, el], i) => { const b = me.heads[i + 1]?.[0] ?? 1e9; el.style.opacity = Math.min(a <= 0 ? 1 : W.s(t, a, a + .35), 1 - W.s(t, b - .3, b)).toFixed(3); });
};
W.chip = (c, x, y, w, h, col, o = {}) => {   // a small, cheap tile
  const a = o.alpha ?? 1; if (a <= .003 || w < .5 || h < .5) return;
  const X = x - w / 2, Y = y - h / 2, R = Math.min(o.r ?? 6, w / 3, h / 3);
  c.save(); c.globalAlpha *= a;
  c.fillStyle = FX.rgba(W.col('ink'), .3); W.rr(c, X + 2, Y + 3, w, h, R); c.fill();
  c.fillStyle = col; W.rr(c, X, Y, w, h, R); c.fill();
  c.fillStyle = FX.rgba(W.col('second'), .3); c.fillRect(X + R, Y, Math.max(0, w - 2 * R), Math.max(1, Math.min(4, h * .1)));
  if (o.lit > .01) { c.globalAlpha *= o.lit; c.strokeStyle = W.col('accent'); c.lineWidth = o.lw ?? 5; W.rr(c, X, Y, w, h, R); c.stroke(); }
  c.restore();
};
W.board = (c, f, x, y, w, h, col, o = {}) => {   // a large painted panel
  const a = o.alpha ?? 1; if (a <= .003 || w < 2 || h < 2) return;
  const ink = W.col('ink'), white = W.col('second'), X = x - w / 2, Y = y - h / 2, R = Math.min(o.r ?? 16, w / 3, h / 3);
  c.save(); c.globalAlpha *= a;
  for (let i = 0; i < 4; i++) { c.fillStyle = FX.rgba(ink, .11); W.rr(c, X + 2 + i * 3, Y + 5 + i * 6, w, h, R); c.fill(); }
  c.save(); W.rr(c, X, Y, w, h, R); c.clip();
  c.fillStyle = FX.lin(c, X, Y, X + w * .3, Y + h, FX.shade(col, .14), FX.shade(col, .02), FX.shade(col, -.14)); c.fillRect(X, Y, w, h);
  c.globalAlpha *= .6;
  for (let v = 0; v < h; v += 400) for (let u = 0; u < w; u += 660) c.drawImage(W.brush(f), X + u - 20, Y + v - 10, 700, 420);
  c.restore();
  c.strokeStyle = FX.rgba(white, .3); c.lineWidth = 3; W.rr(c, X + 1.5, Y + 1.5, w - 3, h - 3, R); c.stroke();
  if (o.lit > .01) { c.globalAlpha *= o.lit; c.strokeStyle = W.col('accent'); c.lineWidth = 7; W.rr(c, X, Y, w, h, R); c.stroke(); }
  c.restore();
};
W.arrow = (c, x0, y0, x1, y1, col, w, p = 1) => {   // grows with p from its tail to its head
  if (p <= .02) return;
  const X = W.mix(x0, x1, p), Y = W.mix(y0, y1, p), a = Math.atan2(y1 - y0, x1 - x0), n = w * 2.6;
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(X - Math.cos(a) * n * .8, Y - Math.sin(a) * n * .8); c.stroke();
  c.translate(X, Y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.lineTo(-n, -n * .62); c.lineTo(-n, n * .62); c.closePath(); c.fill(); c.restore();
};
W.lampAt = (c, f, x, rail, bottom, w = 140) => { c.save(); c.translate(x, (rail + bottom) / 2); W.reader(c, f, w, bottom - rail); c.restore(); };
W.cross = (c, x, y, r, col, w, p = 1) => { if (p <= .01) return; c.save(); c.globalAlpha *= p; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); c.restore(); };

// Hero artwork: scattered records settle into a reconciled table.
// Flagged records arrive highlighted, then turn green once fixed.
(function () {
  var canvas = document.getElementById('art');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var animate = document.documentElement.classList.contains('js-anim');

  var C = {
    ink: '#17202f', mid: '#8b94a3', light: '#cdd3dc',
    highlight: '#ffe27a', match: '#1d7a52', pending: '#dde1e7'
  };

  var ROWS = 13;
  var COLS = [0.16, 0.36, 0.22];          // bar column widths as share of usable width
  var FLAGGED = [1, 4, 7, 11];             // rows that start out of balance
  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  var items = [];
  for (var r = 0; r < ROWS; r++) {
    var flagged = FLAGGED.indexOf(r) !== -1;
    for (var c = 0; c < 4; c++) {
      items.push({
        row: r, col: c, flagged: flagged,
        lenJitter: 0.55 + rnd() * 0.45,
        sx: rnd(), sy: rnd(), rot: (rnd() - 0.5) * 1.4,
        delay: rnd() * 0.7
      });
    }
  }

  var W, H, layout;
  function measure() {
    var rect = canvas.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var pad = W * 0.06, gap = W * 0.04;
    var usable = W - pad * 2 - gap * 3 - 14;
    var rowH = (H - pad * 2) / ROWS;
    var x = pad, colX = [], colW = [];
    COLS.forEach(function (f) { colX.push(x); colW.push(usable * f / 0.74); x += usable * f / 0.74 + gap; });
    colX.push(W - pad - 10);
    layout = { pad: pad, rowH: rowH, colX: colX, colW: colW, barH: Math.max(5, rowH * 0.28) };
  }

  function target(it) {
    var y = layout.pad + layout.rowH * (it.row + 0.5);
    if (it.col === 3) return { x: layout.colX[3], y: y, w: 10, h: 10 };
    var w = layout.colW[it.col] * (it.col === 1 ? it.lenJitter : Math.min(1, it.lenJitter + 0.25));
    return { x: layout.colX[it.col], y: y, w: w, h: layout.barH };
  }

  // fixedAt: time (s) a flagged row turns green; matches the ledger's own timing
  function fixedAt(row) { return 1.9 + FLAGGED.indexOf(row) * 0.45; }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function draw(time) {
    ctx.clearRect(0, 0, W, H);
    // faint row rules, like ledger lines
    ctx.strokeStyle = C.pending; ctx.lineWidth = 1;
    var settle = Math.min(1, Math.max(0, (time - 0.9) / 0.8));
    ctx.globalAlpha = settle;
    for (var r = 1; r < ROWS; r++) {
      var y = Math.round(layout.pad + layout.rowH * r) + 0.5;
      ctx.beginPath(); ctx.moveTo(layout.pad, y); ctx.lineTo(W - layout.pad, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // repaired rows keep a soft green band, fading in as each one is fixed
    FLAGGED.forEach(function (row) {
      var a = Math.min(1, Math.max(0, (time - fixedAt(row)) / 0.4));
      if (a <= 0) return;
      ctx.globalAlpha = a;
      ctx.fillStyle = '#e3f2ea';
      roundRect(layout.pad * 0.5, layout.pad + layout.rowH * row + 2, W - layout.pad, layout.rowH - 4, 4);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    items.forEach(function (it) {
      var t = ease(Math.min(1, Math.max(0, (time - it.delay) / 1.1)));
      var tg = target(it);
      var x = it.sx * (W - tg.w) + (tg.x - it.sx * (W - tg.w)) * t;
      var y = it.sy * H + (tg.y - it.sy * H) * t;
      var rot = it.rot * (1 - t);
      var fixed = !it.flagged || time >= fixedAt(it.row);

      ctx.save();
      ctx.translate(x + tg.w / 2, y);
      ctx.rotate(rot);
      if (it.col === 3) {
        ctx.beginPath(); ctx.arc(0, 0, tg.w / 2, 0, Math.PI * 2);
        ctx.fillStyle = (t >= 1 && fixed) ? C.match : C.pending;
        ctx.fill();
      } else {
        var color = it.col === 1 ? C.ink : it.col === 0 ? C.mid : C.light;
        if (it.flagged && !fixed && it.col === 1) {
          ctx.fillStyle = C.highlight;
          roundRect(-tg.w / 2 - 4, -tg.h / 2 - 4, tg.w + 8, tg.h + 8, 3); ctx.fill();
        }
        ctx.fillStyle = color;
        roundRect(-tg.w / 2, -tg.h / 2, tg.w, tg.h, tg.h / 2); ctx.fill();
      }
      ctx.restore();
    });
  }

  var END = fixedAt(FLAGGED[FLAGGED.length - 1]) + 0.1;
  var start = null, done = !animate;

  function frame(now) {
    if (start === null) start = now;
    var time = (now - start) / 1000;
    draw(Math.min(time, END));
    if (time < END) requestAnimationFrame(frame); else done = true;
  }

  measure();
  if (animate) requestAnimationFrame(frame); else draw(END);

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { measure(); if (done) draw(END); }, 100);
  });
})();

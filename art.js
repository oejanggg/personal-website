// Hero artwork: a stream of AI output meets a business-goal filter.
// Most pieces drop away; the ones that fit pass, turn green and stack up as finished work.
(function () {
  var canvas = document.getElementById('art');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var still = !document.documentElement.classList.contains('js-anim');

  // colours come from the page's theme tokens so the artwork follows light and dark mode
  var C = {};
  function readColors() {
    var s = getComputedStyle(document.documentElement);
    function v(name) { return s.getPropertyValue(name).trim(); }
    C = {
      ink: v('--ink'), mid: v('--art-mid'), light: v('--art-light'), rule: v('--rule'),
      match: v('--match'), wash: v('--match-wash'), muted: v('--muted')
    };
  }
  readColors();
  var FONT = '500 12px "Schibsted Grotesk", system-ui, sans-serif';
  var ROWS = 10;

  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  var W, H, filterX, stackX, stackW, top, rowH, barH;
  var items, stack, pulses, clock, spawnIn;

  function measure() {
    var rect = canvas.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    filterX = W * 0.46;
    stackX = filterX + W * 0.08;
    stackW = W - stackX - W * 0.1;
    top = H * 0.16;
    rowH = (H * 0.76) / ROWS;
    barH = Math.max(5, Math.round(H * 0.017));
  }

  function reset() {
    items = []; stack = []; pulses = []; clock = 0; spawnIn = 0;
    for (var i = 0; i < 900; i++) update(1 / 30);   // start mid-flow, not empty
  }

  function spawn() {
    var y = top + rnd() * rowH * ROWS;
    items.push({
      x: -60, y: y, baseY: y, w: 14 + rnd() * 36,
      vx: W * (0.1 + rnd() * 0.05), phase: rnd() * 6.3,
      fit: rnd() < 0.22, state: 'flow', a: 1, vy: 0,
      tone: rnd() < 0.55 ? C.light : C.mid
    });
  }

  function addToStack(it) {
    stack.push({ x: it.x, y: it.y, w: it.w, tw: stackW * (0.4 + rnd() * 0.55), g: 0, a: 1, leaving: false });
    var live = stack.filter(function (s) { return !s.leaving; });
    if (live.length > ROWS) live[0].leaving = true;
  }

  function update(dt) {
    clock += dt;
    spawnIn -= dt;
    while (spawnIn <= 0) { spawn(); spawnIn += 0.16 + rnd() * 0.2; }

    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      if (it.state === 'flow') {
        it.x += it.vx * dt;
        it.y = it.baseY + Math.sin(clock * 1.4 + it.phase) * H * 0.01;
        if (it.x + it.w >= filterX) {
          if (it.fit) {
            pulses.push({ y: it.y, age: 0 });
            addToStack(it);
            items.splice(i, 1);
          } else {
            it.state = 'drop';
            it.vy = -H * 0.04;
          }
        }
      } else {
        it.vy += H * 0.8 * dt;
        it.y += it.vy * dt;
        it.x -= it.vx * dt * 0.15;
        it.a -= dt * 1.3;
        if (it.a <= 0 || it.y > H + 20) items.splice(i, 1);
      }
    }

    var k = Math.min(1, dt * 5);
    for (var j = 0; j < stack.length; j++) {
      var s = stack[j];
      var ty = top + rowH * (j + 0.5);
      s.x += (stackX - s.x) * k;
      s.y += (ty - s.y) * k;
      s.w += (s.tw - s.w) * k;
      s.g = Math.min(1, s.g + dt * 1.6);
      if (s.leaving) s.a -= dt * 2.5;
    }
    stack = stack.filter(function (s) { return s.a > 0; });

    pulses.forEach(function (p) { p.age += dt; });
    pulses = pulses.filter(function (p) { return p.age < 0.6; });
  }

  function bar(x, y, w, h, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    var r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y - r); ctx.lineTo(x + w - r, y - r);
    ctx.arc(x + w - r, y, r, -Math.PI / 2, Math.PI / 2);
    ctx.lineTo(x + r, y + r);
    ctx.arc(x + r, y, r, Math.PI / 2, Math.PI * 1.5);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // labels
    ctx.font = FONT; ctx.fillStyle = C.muted; ctx.textBaseline = 'alphabetic';
    ctx.fillText('Possible answers', 0, H * 0.08);
    ctx.fillText('Business goal', filterX - 4, H * 0.08);

    // ledger rules on the finished side
    ctx.strokeStyle = C.rule; ctx.lineWidth = 1;
    for (var r = 1; r < ROWS; r++) {
      var ly = Math.round(top + rowH * r) + 0.5;
      ctx.beginPath(); ctx.moveTo(stackX - 6, ly); ctx.lineTo(W, ly); ctx.stroke();
    }

    // the filter
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
    ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.moveTo(filterX, H * 0.12); ctx.lineTo(filterX, H * 0.95); ctx.stroke();
    ctx.setLineDash([]);
    pulses.forEach(function (p) {
      var t = p.age / 0.6;
      ctx.globalAlpha = 1 - t;
      ctx.strokeStyle = C.match; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(filterX, p.y - 10 - t * 6); ctx.lineTo(filterX, p.y + 10 + t * 6); ctx.stroke();
      ctx.globalAlpha = 1;
    });

    // incoming and rejected output
    items.forEach(function (it) {
      bar(it.x, it.y, it.w, barH, it.state === 'drop' ? C.light : it.tone, Math.max(0, it.a));
    });

    // finished work
    stack.forEach(function (s) {
      if (s.g < 1) {
        ctx.globalAlpha = (1 - s.g) * s.a;
        ctx.fillStyle = C.wash;
        ctx.fillRect(stackX - 6, s.y - rowH / 2 + 2, W - stackX + 6, rowH - 4);
        ctx.globalAlpha = 1;
      }
      bar(s.x, s.y, s.w, barH, C.ink, s.a);
      ctx.globalAlpha = s.a * s.g;
      ctx.fillStyle = C.match;
      ctx.beginPath(); ctx.arc(W - 6, s.y, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    });
  }

  var running = false, visible = true, last = 0;
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    update(dt); draw();
    requestAnimationFrame(frame);
  }
  function play() {
    if (still || running || !visible || document.hidden) return;
    running = true; last = performance.now(); requestAnimationFrame(frame);
  }
  function pause() { running = false; }

  measure(); reset(); draw();
  play();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      visible ? play() : pause();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', function () { document.hidden ? pause() : play(); });
  window.addEventListener('themechange', function () { readColors(); if (!running) draw(); });

  var t;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(function () { seed = 7; measure(); reset(); draw(); }, 120);
  });
})();

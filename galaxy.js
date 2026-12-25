// Draw before the Flutter engine starts. No fonts, textures or network requests.
(() => {
  const canvas = document.getElementById('galaxy');
  const c = canvas.getContext('2d', { alpha: false });
  if (!c) return;
  const tau = Math.PI * 2,
    { sin, cos, sqrt, abs } = Math;
  let seed = 85206;
  function rnd() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const stars = Array.from({ length: 520 }, () => [
    rnd() - 0.5,
    rnd(),
    0.18 + 0.7 * rnd() ** 4,
    rnd() * tau,
    rnd(),
  ]);
  const dust = Array.from({ length: 4300 }, (_, i) => [
    rnd() ** 0.74,
    rnd(),
    rnd() + rnd() + rnd() - 1.5,
    rnd() + rnd() + rnd() - 1.5,
    i % 3,
    rnd(),
  ]);
  function clamp(x) {
    return Math.max(0, Math.min(1, x));
  }
  function ease(x) {
    x = clamp(x);
    return x * x * (3 - 2 * x);
  }
  function dot(x, y, r, col) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = col;
    c.fill();
  }
  function glow(x, y, r, color, a = 1) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    for (let [t, k] of [
      [0, 1],
      [0.19, 0.58],
      [0.48, 0.2],
      [1, 0],
    ])
      g.addColorStop(t, 'rgba(' + color + ',' + a * k + ')');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function spark(x, y, r, color = '112,210,255') {
    glow(x, y, r * 6, color, 0.6);
    glow(x, y, r * 2.4, color, 1);
    c.save();
    c.translate(x, y);
    for (let j = 0; j < 4; j++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = '#e7f9ffb5';
      c.beginPath();
      c.moveTo(-0.33 * r, 0);
      c.lineTo(0, r * (j % 2 ? 2.6 : 4.5));
      c.lineTo(0.33 * r, 0);
      c.fill();
    }
    c.restore();
    dot(x, y, r * 0.76, '#fff');
  }

  // Keep all particle positions and timing when the device rotates.
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const density = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2100000 / Math.max(1, w * h)));
    canvas.width = Math.max(1, Math.round(w * density));
    canvas.height = Math.max(1, Math.round(h * density));
    const scale = (Math.min(w, h, 560) * density) / 360;
    if (scale > 0) c.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  }
  function background(t) {
    const { width, height } = canvas,
      scale = c.getTransform().a;
    const w = width / scale,
      h = height / scale;
    c.fillStyle = '#030611';
    c.fillRect(-w / 2, -h / 2, w, h);
    glow(0, 0, 290, '54,39,153', 0.36);
    for (let [u, v, r, a, k] of stars) {
      const x = u * w,
        y = (((v + 1 - (((6 * k * t) / h) % 1)) % 1) - 0.5) * h;
      c.globalAlpha = (0.32 + 0.26 * sin(a + t * 2.1)) * (1 - 0.55 * ease((abs(y) - 175) / 190));
      if (r > 0.8 && k > 0.7) spark(x, y, r * 1.1);
      else dot(x, y, r, '#bcdbff');
    }
    c.globalAlpha = 1;
  }
  function galaxy(t, p) {
    c.save();
    c.rotate(-0.46);
    let tilt = 0.5 + 0.08 * sin(t * 0.78),
      reveal = 0.09 + 1.04 * p;
    c.globalCompositeOperation = 'lighter';
    c.save();
    let d = 0.35 + 0.65 * p;
    c.scale(d, d * tilt);
    glow(0, 0, 155, '38,84,210', 0.52);
    glow(0, 0, 78, '125,44,168', 0.52);
    c.restore();
    const palette = ['#6d8afa', '#8bd5ff', '#6262fa', '#ba6ced', '#ffb7a2', '#ffe0ac'];
    for (let j = 0; j < dust.length; j++) {
      let [r, b, q, z, k, h] = dust[j],
        f = clamp((reveal - r) * 4 + 0.48);
      if (f <= 0) continue;
      let rad = 147 * r * (1 + 0.06 * (1 - f)),
        a = r * 6.2 + (k * tau) / 3 + q * (0.23 + 0.22 * r) + t * (0.72 - 0.25 * r);
      let depth = sin(a) * rad,
        scale = 550 / (550 - depth * 0.68),
        x = rad * cos(a) * scale,
        y = (depth * tilt + z * 6) * scale;
      let size = (0.32 + h * h * 1.24) * scale;
      c.globalAlpha = f * (0.36 + 0.58 * b) * (0.81 + 0.19 * sin(j + t * 2));
      c.fillStyle = palette[r < 0.26 ? 4 + (j % 2) : r < 0.46 ? (j % 2) + 2 : k];
      c.fillRect(x, y, size, size);
      if (j % 79 == 0) spark(x, y, 1.2 * scale);
    }
    c.globalAlpha = 1;
    let pulse = 0.55 + 0.45 * ease(p * 2.4);
    c.scale(pulse, 0.6 * pulse);
    glow(0, 0, 63, '255,102,40', 0.72);
    glow(0, 0, 33, '255,189,96', 0.95);
    glow(0, 0, 14, '255,239,200', 1);
    c.restore();
  }

  // These are milestones, not download percentages. Approach each one without
  // filling the outer arms until Flutter actually presents its first frame.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const start = performance.now();
  let previous = start,
    progress = 0,
    target = 0.52,
    finishAt = null,
    finishFrom = 0,
    request;
  function draw(now) {
    const dt = Math.max(0, now - previous);
    previous = now;
    if (finishAt !== null) {
      progress = finishFrom + (1 - finishFrom) * ease((now - finishAt) / 360);
    } else {
      progress += (target - progress) * (1 - Math.exp(-dt / (target < 0.6 ? 1800 : 510)));
    }
    const t = reduced ? 0 : (now - start) / 1000;
    background(t);
    galaxy(t, reduced ? 1 : progress);
  }
  function remove() {
    cancelAnimationFrame(request);
    clearTimeout(timeout);
    observer.disconnect();
    window.removeEventListener('flutter-first-frame', finish);
    delete window.galaxyStage;
    canvas.remove();
  }
  function tick(now) {
    if (now - previous >= 30) draw(now);
    if (progress >= 1) {
      canvas.style.opacity = '0';
      setTimeout(remove, 340);
    } else request = requestAnimationFrame(tick);
  }
  function finish() {
    if (finishAt !== null) return;
    if (reduced) return remove();
    finishAt = performance.now();
    finishFrom = progress;
  }
  const observer = new ResizeObserver(() => {
    resize();
    draw(performance.now());
  });
  const timeout = setTimeout(remove, 90000);
  window.galaxyStage = (value) => {
    target = Math.max(target, value);
  };
  window.addEventListener('flutter-first-frame', finish, { once: true });
  canvas.hidden = false;
  resize();
  draw(start);
  observer.observe(canvas);
  if (!reduced) request = requestAnimationFrame(tick);
})();

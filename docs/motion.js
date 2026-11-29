// Section motion for hamyad (#problem, the hero already has its own canvas): a dozen AI tools drift as islands with private memories; pointer links nearby ones, a click links all to one shared memory.
(() => {
  const hero = document.querySelector('#problem');
  if (!hero) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'site-motion';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;border-radius:inherit';
  hero.style.position = 'relative';
  hero.style.isolation = 'isolate';
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0.5, y: 0.5, inside: false };
  let w = 0, h = 0, raf = 0, visible = true, t = 0;
  const color = (name, fb) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fb;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = hero.clientWidth; h = hero.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  // --- subject-specific state and drawing ---
  const names = ['ChatGPT', 'Claude', 'Cursor', 'Codex', 'Gemini', 'Copilot', 'aider', 'Windsurf', 'Grok', 'Perplexity', 'Cline', 'Zed'];
  // x/y are fractions of the section; nodes stay out of the central column where the text sits
  const tools = names.map((n, i) => ({ n, x: i % 2 ? 0.03 + Math.random() * 0.12 : 0.85 + Math.random() * 0.12, y: 0.08 + (i / names.length) * 0.84, ph: Math.random() * 6, link: 0 }));
  let shared = 0;

  function draw() {
    const brass = color('--brass-2', '#e8b04b'), acc = color('--mx-acc', '#b8360f'), fg = color('--desk-fg', '#f6eedc');
    ctx.clearRect(0, 0, w, h);
    const rtl = document.documentElement.dir === 'rtl';
    const M = { x: rtl ? Math.min(90, w * 0.12) : w - Math.min(90, w * 0.12), y: Math.min(80, h * 0.12) }; // shared memory, inline-end of the heading
    if (shared > 0) shared -= 1;
    const all = Math.min(1, shared / 40);
    ctx.font = '10px ui-monospace, Menlo, Consolas, monospace'; ctx.textAlign = 'center';
    for (const tl of tools) {
      const x = tl.x * w + Math.sin(t / 90 + tl.ph) * 8, y = tl.y * h + Math.cos(t / 110 + tl.ph) * 6;
      const near = pointer.inside && Math.hypot(pointer.x * w - x, pointer.y * h - y) < 160;
      tl.link += ((near ? 1 : all) - tl.link) * 0.08;
      if (tl.link > 0.05) {
        // thread to the shared memory with a write pulse travelling along it
        ctx.globalAlpha = 0.25 * tl.link; ctx.strokeStyle = brass; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(M.x, M.y); ctx.stroke();
        const u = (t / 70 + tl.ph) % 1;
        ctx.globalAlpha = 0.6 * tl.link; ctx.fillStyle = acc;
        ctx.beginPath(); ctx.arc(x + (M.x - x) * u, y + (M.y - y) * u, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      // the tool's private memory ring fades as it joins the shared one
      ctx.globalAlpha = 0.22 * (1 - tl.link); ctx.strokeStyle = fg; ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(x, y, 11, t / 60 + tl.ph, t / 60 + tl.ph + Math.PI * 1.5); ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = 0.3 + 0.25 * tl.link; ctx.fillStyle = tl.link > 0.5 ? brass : fg;
      ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.28; ctx.fillText(tl.n, x, y + 22);
    }
    // the one shared notebook (a .brain drawer)
    const glow = Math.max(all, ...tools.map(tl => tl.link));
    ctx.globalAlpha = 0.2 + glow * 0.3; ctx.strokeStyle = brass; ctx.lineWidth = 2;
    ctx.strokeRect(M.x - 18, M.y - 14, 36, 28);
    ctx.beginPath(); ctx.moveTo(M.x - 18, M.y); ctx.lineTo(M.x + 18, M.y); ctx.stroke();
    ctx.fillStyle = brass; ctx.fillRect(M.x - 4, M.y - 8, 8, 2); ctx.fillRect(M.x - 4, M.y + 6, 8, 2);
    ctx.globalAlpha = 0.3; ctx.fillStyle = fg; ctx.fillText('.brain', M.x, M.y + 30);
    ctx.globalAlpha = 1;
  }

  function loop() {
    raf = 0;
    if (!visible || document.hidden || reduced.matches) return;
    t++; draw();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };

  hero.addEventListener('pointermove', e => {
    const b = hero.getBoundingClientRect();
    pointer.x = (e.clientX - b.left) / b.width; pointer.y = (e.clientY - b.top) / b.height; pointer.inside = true;
  });
  hero.addEventListener('pointerleave', () => { pointer.inside = false; });
  hero.addEventListener('pointerdown', () => { shared = 260; if (reduced.matches) { tools.forEach(tl => { tl.link = 1; }); draw(); } });
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
  document.addEventListener('visibilitychange', start);
  reduced.addEventListener('change', () => { draw(); start(); });
  resize(); start();
})();

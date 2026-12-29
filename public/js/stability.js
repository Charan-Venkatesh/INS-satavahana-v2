// Loaded before each circuit's bundle: keeps a long session from freezing.
(() => {
  // 1. a drawing loop that throws is scheduled again, where it would otherwise stop for good
  const raf = window.requestAnimationFrame.bind(window);
  let failures = 0, asked = 0;
  const guarded = cb => raf(t => {
    const before = asked;
    try { cb(t); } catch (err) {
      if (++failures <= 5) console.error(err);
      if (asked === before && failures <= 600) guarded(cb);   // the loop had not asked for its next frame yet
    }
  });
  window.requestAnimationFrame = cb => { asked++; return guarded(cb); };

  // 2. very large or dense screens: limit the drawing to about 4K worth of pixels, which the graphics chip can hold
  const own = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
  if (own && own.get) Object.defineProperty(window, 'devicePixelRatio', { configurable: true,
    get: () => Math.min(own.get.call(window), Math.max(1, Math.sqrt(8.3e6 / Math.max(1, innerWidth * innerHeight)))) });

  // 3. if the graphics context is lost and does not come back, offer a reload instead of a frozen picture
  let timer = 0, bar = null;
  document.addEventListener('webglcontextlost', () => { clearTimeout(timer); timer = setTimeout(() => {
    if (bar) return;
    bar = document.createElement('button'); bar.type = 'button'; bar.textContent = 'The picture stopped. Tap to reload.';
    bar.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:999;padding:18px 26px;border:0;border-radius:14px;background:#0d2a52;color:#fff;font:700 18px Arial,sans-serif;cursor:pointer';
    bar.onclick = () => location.reload(); document.body.append(bar);
  }, 5000); }, true);
  document.addEventListener('webglcontextrestored', () => { clearTimeout(timer); bar?.remove(); bar = null; }, true);
})();

// Phones held upright: the drawings are wide, so suggest turning the phone. A tap puts the tip away.
addEventListener('load', () => {
  if (!document.querySelector('#circuit')) return;
  const tip = document.createElement('button'); tip.type = 'button'; tip.className = 'turn-tip';
  tip.textContent = 'Turn your phone sideways for a bigger view ✕'; tip.onclick = () => tip.remove(); document.body.append(tip);
});

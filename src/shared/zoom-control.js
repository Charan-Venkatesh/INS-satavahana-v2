// Zoom and pan for the touchscreen circuits (client: "add features of zooming").
// + / − / reset buttons, two-finger pinch, trackpad pinch or Ctrl + wheel, and one-finger drag to move once zoomed in.
// The circuit owns its camera: it reads Z.z (zoom) and Z.px / Z.py (pan, world units) in its layout() and clamps them.
//   surface   element that receives the gestures (the WebGL canvas, so taps on valve buttons are untouched)
//   worldPerPx() world units per screen pixel at the current zoom
//   apply()   re-run the circuit's layout after a change
//   baseDrag(dx) optional: what a one-finger drag does at zoom 1 (Circuit 3 scrolls sideways)
// Screen scale for big screens (a 120-inch TV at 1920×1080 or 4K): buttons, header and pop-ups grow with the screen.
const setUi = () => document.documentElement.style.setProperty('--ui', Math.max(1, Math.min(innerWidth / 1920, innerHeight / 1080)).toFixed(3));
setUi(); addEventListener('resize', setUi);

export function attachZoom(surface, { worldPerPx, apply, baseDrag = null, min = 1, max = 4, area = surface }) {
  const Z = { z: 1, px: 0, py: 0 };
  const centre = () => { const r = surface.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  // one redraw per screen frame, however many touch or wheel events arrive
  let drawn = 1, queued = 0, goal = 1, anim = 0, at = [0, 0];
  const draw = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; apply(); drawn = Z.z; sync(); }); };
  const unit = () => worldPerPx() * drawn / Z.z;      // world units per pixel at the zoom now asked for
  const clamp = z => Math.min(max, Math.max(min, z));
  function jump(nz, sx, sy) {                         // keep the point under (sx, sy) where it is
    nz = clamp(nz); if (Math.abs(nz - Z.z) < 1e-4) return;
    const [cx, cy] = centre(), k = unit();
    Z.px += (sx - cx) * k * (1 - Z.z / nz); Z.py += (sy - cy) * k * (1 - Z.z / nz);
    Z.z = nz; if (Z.z === 1) { Z.px = 0; Z.py = 0; } draw();
  }
  const stop = () => { cancelAnimationFrame(anim); anim = 0; };
  function zoomAt(nz, sx, sy) {                       // glide to the new zoom (buttons, wheel)
    goal = clamp(nz); at = [sx, sy]; if (anim) return;
    let last = performance.now();
    const step = now => {
      const k = 1 - Math.exp(-Math.max(1, now - last) / 70); last = now;
      const next = Math.abs(goal - Z.z) < .004 ? goal : Z.z + (goal - Z.z) * k;
      jump(next, ...at); anim = next === goal ? 0 : requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  const target = () => anim ? goal : Z.z;
  const reset = () => zoomAt(1, ...centre());

  // buttons
  const st = document.createElement('style');
  st.textContent = `.zoom-ctl{position:fixed;right:18px;bottom:18px;z-index:40;display:flex;flex-direction:column;gap:8px}
.zoom-ctl button{width:clamp(48px,3.2vw,72px);height:clamp(48px,3.2vw,72px);border-radius:14px;border:0;background:linear-gradient(180deg,#1b5574,#0d2536);color:#fff;font:800 clamp(22px,1.5vw,34px)/1 Arial,sans-serif;box-shadow:0 6px 18px #0b2a3d55;cursor:pointer;touch-action:manipulation}
.zoom-ctl button:active{transform:scale(.94)}.zoom-ctl button:disabled{opacity:.4}
.zoom-ctl .zl{font:800 clamp(11px,.7vw,15px)/1 Arial,sans-serif;color:#0d2536;background:#ffffffe6;border:1px solid #cfdde7;border-radius:10px;padding:6px 0;text-align:center}`;
  document.head.append(st);
  const ui = document.createElement('div'); ui.className = 'zoom-ctl'; ui.setAttribute('role', 'group'); ui.setAttribute('aria-label', 'Zoom');
  ui.innerHTML = '<button type="button" data-z="in" aria-label="Zoom in">+</button><div class="zl">100%</div><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="reset" aria-label="Reset zoom">⟲</button>';
  document.body.append(ui);
  const label = ui.querySelector('.zl'), bIn = ui.querySelector('[data-z=in]'), bOut = ui.querySelector('[data-z=out]'), bReset = ui.querySelector('[data-z=reset]');
  function sync() { label.textContent = Math.round(Z.z * 100) + '%'; bIn.disabled = Z.z >= max; bOut.disabled = bReset.disabled = Z.z <= min; surface.style.cursor = Z.z > 1 ? 'grab' : ''; }
  ui.addEventListener('click', e => { const k = e.target.dataset?.z; if (!k) return; const [cx, cy] = centre(); if (k === 'in') zoomAt(target() * 1.4, cx, cy); else if (k === 'out') zoomAt(target() / 1.4, cx, cy); else reset(); });
  sync();

  // mouse wheel, or trackpad pinch (wheel + ctrlKey); panels that scroll keep the wheel
  area.addEventListener('wheel', e => { for (let n = e.target; n && n !== area; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return; e.preventDefault(); e.stopPropagation(); zoomAt(target() * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), e.clientX, e.clientY); }, { passive: false });

  // touch / pen / mouse: pinch with two pointers, drag with one. Gestures work over the whole area, including
  // the valves and labels; a drag does not also press the button it started on.
  area.style.touchAction = 'none'; area.style.userSelect = 'none';
  const noDrag = 'input,.pit-meter,.hr-read,[data-part$="-hand"]';   // controls that use the drag or act on press
  const pts = new Map(); let pinch = null, drag = null, moved = false;
  area.addEventListener('pointerdown', e => { if (!pts.size) moved = false; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: Z.z }; drag = null; moved = true; }
    else if (pts.size === 1 && !e.target.closest?.(noDrag)) drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; });
  addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch.d > 0) stop(); jump(pinch.z * d / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); return; }
    if (drag) { if (!moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return; moved = true;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (Z.z > 1) { stop(); const k = unit(); Z.px -= dx * k; Z.py -= dy * k; draw(); surface.style.cursor = 'grabbing'; }
      else if (baseDrag) baseDrag(dx); }
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; if (pts.size < 2) pinch = null; if (!pts.size) { drag = null; sync(); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  area.addEventListener('click', e => { if (moved && e.detail) { e.preventDefault(); e.stopPropagation(); } moved = false; }, true);
  return Z;
}

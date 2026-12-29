// Full screen button, shared by every screen. A browser leaves full screen when a new page loads, so while in full screen
// the first page stays put and the other screens open in a frame that covers it.
(() => {
  let host = window, frame = null;                          // host: the window that owns full screen
  try { if (window.parent !== window && window.parent.document.getElementById('ins-frame')) host = window.parent; } catch {}
  const doc = host.document, root = doc.documentElement, framed = host !== window;
  if (!root.requestFullscreen) return;

  function openInFrame(url) {
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'ins-frame';
      frame.allow = 'fullscreen; autoplay';
      frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff';
      // the covered page goes away: stop its drawing and sound so it does not slow the panel
      window.requestAnimationFrame = () => 0;
      HTMLMediaElement.prototype.play = () => Promise.resolve();
      document.querySelectorAll('audio,video').forEach(m => m.pause());
      window.speechSynthesis?.cancel();
      frame.src = url;
      document.body.replaceChildren(frame);
    } else frame.src = url;
  }

  addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (framed) {
      // Back: going back through history could leave the frame, and full screen with it
      if (!link.matches('a.back')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      location.href = /ventilation\.html$/.test(location.pathname) && !document.querySelector('.vm') ? 'ventilation.html' : './';
      return;
    }
    if (!document.fullscreenElement || link.origin !== location.origin || link.target || link.hasAttribute('download') || link.getAttribute('href').startsWith('#')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    openInFrame(link.href);
  }, true);

  const button = document.createElement('button');
  button.id = 'ins-fullscreen';
  button.type = 'button';
  button.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;width:44px;height:44px;padding:0;font:700 22px/1 Arial,sans-serif;color:#fff;background:#1d4f6e;border:2px solid #fff;border-radius:10px;box-shadow:0 2px 8px #0005;cursor:pointer;touch-action:manipulation';
  const show = () => {
    const on = !!doc.fullscreenElement;
    button.textContent = on ? '✕' : '⛶';
    button.title = on ? 'Exit full screen' : 'Full screen';
    button.setAttribute('aria-label', button.title);
  };
  button.addEventListener('click', () => {
    (doc.fullscreenElement ? doc.exitFullscreen() : root.requestFullscreen()).catch(() => {});
  });
  doc.addEventListener('fullscreenchange', show);
  addEventListener('pagehide', () => doc.removeEventListener('fullscreenchange', show));
  show();
  document.body.append(button);
})();

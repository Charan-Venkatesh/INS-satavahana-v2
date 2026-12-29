// Circuit 2: the framed card hugs the drawing, so spare room is page background rather than empty card.
// ventilation.js publishes the drawing's shape in #circuit data-ratio / data-strips. To go back, remove this
// script's tag from ventilation.html.
(() => {
  const card = document.querySelector('#circuit');
  if (!card) return;
  function fit() {
    const main = card.parentElement, ratio = +card.dataset.ratio, zoom = document.querySelector('.zoom-ctl');
    if (!ratio) return;
    const cs = getComputedStyle(main);
    const maxW = main.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const maxH = main.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const docked = document.body.classList.contains('cherry-open') && innerWidth > 900;   // SagaraAI beside: use all the height
    const h = docked ? maxH : Math.min(maxH, Math.round(maxW / ratio) + 106);   // otherwise the frame hugs the drawing
    const w = maxW;                                   // the drawing is spread sideways to fill a wide screen
    if (Math.abs(card.offsetWidth - w) > 8 || Math.abs(card.offsetHeight - h) > 8) {
      card.style.width = w + 'px'; card.style.height = h + 'px';
      dispatchEvent(new Event('resize'));
    }
    if (zoom && innerWidth <= 600 && innerHeight > innerWidth) {   // upright phone: switches get the whole bar, zoom sits under the card
      const r = card.getBoundingClientRect(), dock = document.querySelector('.vent-controls');
      if (dock) dock.style.width = '';
      zoom.style.setProperty('right', Math.round(innerWidth - r.right) + 'px', 'important');
      zoom.style.setProperty('bottom', Math.round(innerHeight - r.bottom - zoom.offsetHeight - 8) + 'px', 'important');
    } else if (zoom) {                                    // the zoom buttons sit at the right end of the switch bar
      const r = card.getBoundingClientRect(), dock = document.querySelector('.vent-controls');
      const d = dock && !dock.hidden ? dock.getBoundingClientRect() : null, zw = zoom.offsetWidth, zh = zoom.offsetHeight;
      if (dock) { const want = Math.round(r.width - 50 - zw - 18) + 'px'; if (dock.style.width !== want) dock.style.width = want; }
      zoom.style.setProperty('right', Math.round(innerWidth - r.right + 8) + 'px', 'important');
      zoom.style.setProperty('bottom', Math.round(d ? innerHeight - d.bottom + Math.max(0, (d.height - zh) / 2) : innerHeight - r.bottom + 8) + 'px', 'important');
    }
  }
  setInterval(fit, 300);
  // the entry screen's footer on "Choose a mode" too
  setInterval(() => {
    const page = document.querySelector('.vm');
    if (page && !page.querySelector('.vm-foot')) page.insertAdjacentHTML('beforeend', '<div class="vm-sea" aria-hidden="true"><svg class="sea" viewBox="0 0 1600 160" preserveAspectRatio="none"> <defs><linearGradient id="vmSeaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c63ad" stop-opacity=".09"/><stop offset="1" stop-color="#0a2550" stop-opacity=".13"/></linearGradient></defs> <g class="w w1"><path d="M0 70Q100.0 36 200 70T400 70T600 70T800 70T1000 70T1200 70T1400 70T1600 70T1800 70T2000 70T2200 70T2400 70T2600 70T2800 70T3000 70T3200 70V160H0Z"/></g> </svg> <div class="sub-run"><svg class="subm" viewBox="0 0 320 70"> <path d="M150 34V18q1-6 9-6h26q6 0 8 6l5 16Z"/><path d="M168 12V0h5v6h6v-6"/> <path d="M16 46q14-12 60-12h170q60 2 70 12-10 10-70 12H76q-46 0-60-12Z"/><path d="M18 46L2 34v24Z"/><path d="M193 22h22v4h-22Z"/> </svg></div> <div class="sub-run back"><svg class="subm" viewBox="0 0 320 70"> <path d="M150 34V18q1-6 9-6h26q6 0 8 6l5 16Z"/><path d="M168 12V0h5v6h6v-6"/> <path d="M16 46q14-12 60-12h170q60 2 70 12-10 10-70 12H76q-46 0-60-12Z"/><path d="M18 46L2 34v24Z"/><path d="M193 22h22v4h-22Z"/> </svg></div> <svg class="sea front" viewBox="0 0 1600 160" preserveAspectRatio="none"> <g class="w w2"><path d="M0 92Q80.0 64 160 92T320 92T480 92T640 92T800 92T960 92T1120 92T1280 92T1440 92T1600 92T1760 92T1920 92T2080 92T2240 92T2400 92T2560 92T2720 92T2880 92T3040 92T3200 92V160H0Z"/></g> </svg> </div><footer class="vm-foot" lang="sa">आभ्यासात् सिद्धिः<span lang="en">Perfection through practice</span></footer>');
  }, 200);
})();

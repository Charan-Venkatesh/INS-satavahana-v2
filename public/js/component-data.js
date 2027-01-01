// Component data shown by the (i) views, copied from the handwritten notes (client, 2 Jan 2027).
// To correct a value, edit it here and refresh its hash in sw.js. Nothing else needs to change.
(() => {
  const SUPPLY = ['Electrical supply', '175–320 V DC'];
  const pump = (name, type, delivery, power) => [['Name', name], ['Model', type], ['Type', 'Centrifugal'], ['Delivery', delivery], ['Speed', '3000 RPM'], ['Power rating', power], SUPPLY];
  const blower = (name, type) => [['Name', name], ['Type', type], SUPPLY];
  const BATTERY = [['Type', '37 PS 11A EK-204'], ['Weight', '800 kg (+8 / −20 kg)'], ['Capacity', '20400 AH'], ['Density of electrolyte', '1.300 ± 0.005 kg/L at 30 °C']];
  const BURNER = [['Type', 'ПД-3А1ТМ4'], ['Capacity of air', '150 ± 15 m³/h'], ['Capacity of hydrogen', '4.5 m³/h'], ['Power', '1.3 kW'], ['Electrical heater', 'ТЭН-5665'],
    ['Heaters used', '3 (in series)'], ['Supply voltage', '175–320 V DC'], ['Max hydrogen at inlet', '3 %'], ['Max hydrogen at outlet', '0.2 %'], ['Burner inlet temperature', '5–50 °C']];
  // keyed by the heading of the view or card
  const DATA = {
    'Pump 40/15': pump('40/15 DW pump', 'НЦВ-40', '40 m³/h', '3.5 kW'),
    'Pump 5/17': pump('5/17 DW pump', 'НЦ-5/17', '5 m³/h', '0.8 kW'),
    'Battery cell': BATTERY, 'III battery pit': BATTERY, 'F/E battery pit': BATTERY,
    'CM · salinometer': [['Sensor type', 'ДСВ-21'], ['Normal range', '0.5 to 3 mg/L'], ['Max salinity permitted', '3.7 mg/L']],
    'Expansion tank · 40 L': [['Capacity', '40 L'], ['Warning indication at', '7 L']],
    'Battery breaker': [['Type', 'АБ-11'], ['Fitted', 'Battery breakers 1 and 2']],
    'Grouper switch': [['Type', 'ППС-11Л']],
    'DG panel · Port': [['Type', 'ЩД-11']], 'DG panel · Stbd': [['Type', 'ЩД-11']],
    'Main motor panel': [['Type', 'ЩГЛ-11']],
    'Distilled water cooler': [['Type', 'ОПВ14-3']],
    'Ion-exchange filter': [['Type', 'СФИ1-1']],
    'Hydrogen burner 1': BURNER, 'Hydrogen burner 2': BURNER,
    'Filter': [['Name', 'Marine combine filter 112'], ['Type', 'ФМС-4-УФ'], ['Cartridge type', 'ФК-УФ'], ['Normal air flow rate', '400 m³/h']],
    'Cooler': [['Name', 'Special air cooler 107'], ['Type', 'ВОГ-4С-1'], ['Normal air flow rate', '400 m³/h']],
    'Blower 1': blower('Battery blower 1', 'П11М'), 'Blower 2': blower('Battery blower 2', 'П11М'),
    'Galley blower': blower('Galley blower / WC blower', 'П31М'),
    'Supply blower': blower('Supply blower', 'П61М'), 'Air Induction Unit blower': blower('Supply blower', 'П61М'),
    'Exhaust Blower': blower('Exhaust blower', 'П61М'), 'Standard Blower 127': blower('Standard blower', 'П11М')
  };
  const keyOf = heading => { const t = heading.replace(/ — 3D view$/, ''); return t.startsWith('Battery cell') ? 'Battery cell' : t; };

  const style = document.createElement('style');
  style.textContent = `.cd-data{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px 16px;margin:4px 0 12px;font:400 14px/1.35 Arial,sans-serif;color:#173f57;text-align:left}
.cd-data small{display:block;font-size:12px;color:#5a7586}.cd-data b{font-size:15px}
.vinfo-card>div{max-height:92vh;overflow:auto}.vinfo-card.has-data p,.vinfo-card.has-data dl{display:none}
.cd-info{position:static!important;transform:none!important;display:inline-grid!important;vertical-align:middle;pointer-events:auto!important;margin-left:2px}`;
  document.head.append(style);

  function box(key) {
    const el = document.createElement('div'); el.className = 'cd-data'; el.dataset.key = key;
    for (const [label, value] of DATA[key]) { const item = document.createElement('div'), s = document.createElement('small'), b = document.createElement('b'); s.textContent = label; b.textContent = value; item.append(s, b); el.append(item); }
    return el;
  }
  function fill(root, heading, card) {
    if (!heading) return;
    const key = keyOf(heading.textContent.trim()), old = root.querySelector('.cd-data');
    if (old?.dataset.key === key) return;
    old?.remove(); if (card) root.classList.toggle('has-data', !!DATA[key]);
    if (!DATA[key]) return;
    const after = heading.parentElement === root || card ? heading : heading.parentElement;
    after.after(box(key));
  }

  // a card for the parts that had no (i) of their own
  function card(title) {
    const w = document.createElement('div'); w.className = 'vinfo-card'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', title);
    w.innerHTML = '<div><h2></h2><button type="button">Close</button></div>'; w.querySelector('h2').textContent = title;
    w.addEventListener('click', e => { if (e.target === w || e.target.tagName === 'BUTTON') w.remove(); }); document.body.append(w);
  }
  // [label on the drawing, card title per occurrence]; no title: the label already opens its own card
  const SPOTS = [['Battery Breaker', ['Battery breaker', 'Battery breaker']], ['Grouper switch', ['Grouper switch']], ['Port', ['DG panel · Port']], ['Stbd', ['DG panel · Stbd']],
    ['Main motor panel', ['Main motor panel']], ['CM', [null]], ['Expansion tank', [null]]];
  function addButtons() {
    if (!/cooling\.html/.test(location.pathname)) return;
    const labels = [...document.querySelectorAll('#labels > *')];
    for (const [text, titles] of SPOTS) labels.filter(e => e.firstChild?.textContent.trim() === text || e.textContent.trim() === text).slice(0, titles.length).forEach((label, n) => {
      if (label.querySelector('.cd-info')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'vinfo cd-info'; b.innerHTML = '<span>i</span>'; b.setAttribute('aria-label', (titles[n] || text) + ' details');
      if (titles[n]) b.addEventListener('click', e => { e.stopPropagation(); card(titles[n]); });
      label.style.pointerEvents = 'auto'; label.append(b);
    });
  }

  function apply() {
    for (const d of document.querySelectorAll('dialog[open]')) fill(d, d.querySelector('h2'), false);
    for (const c of document.querySelectorAll('.vinfo-card')) fill(c, c.querySelector('h2'), true);
    addButtons();
    // "Galley blower / WC blower": the name on the drawing
    for (const e of document.querySelectorAll('#labels .nametag')) if (e.childNodes.length === 1 && e.textContent === 'Galley blower') e.textContent = 'Galley / WC blower';
  }
  new MutationObserver(apply).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
  apply();
})();

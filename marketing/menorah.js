// draws a lit menorah (8 candles + raised shamash) into svg#men
(function () {
  const svg = document.getElementById('men'), ns = 'http://www.w3.org/2000/svg';
  const el = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  svg.innerHTML = '<defs><radialGradient id="fl" cx="50%" cy="65%" r="60%"><stop offset="0" stop-color="#fff7d6"/>' +
    '<stop offset=".45" stop-color="#ffc85a"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient></defs>';
  const c = svg.dataset.color || '#ffffff';
  function candle(x, top) {
    svg.append(el('circle', { cx: x, cy: top - 9, r: 14, fill: 'url(#fl)' }),
      el('rect', { x: x - 4, y: top, width: 8, height: 62 - top, rx: 2, fill: c }),
      el('path', { d: `M${x} ${top - 20} C ${x + 7} ${top - 11}, ${x + 5} ${top - 3}, ${x} ${top - 2} C ${x - 5} ${top - 3}, ${x - 7} ${top - 11}, ${x} ${top - 20} Z`, fill: '#ffd36b' }));
  }
  [30, 62, 94, 126, 174, 206, 238, 270].forEach(x => candle(x, 36));
  candle(150, 22);
  svg.append(el('rect', { x: 18, y: 62, width: 264, height: 5, rx: 2.5, fill: c }),
    el('rect', { x: 146, y: 62, width: 8, height: 24, fill: c }),
    el('rect', { x: 118, y: 84, width: 64, height: 6, rx: 3, fill: c }));
})();

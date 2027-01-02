(() => {
  const cents = text => Math.round(Number(text.trim()) * 100);
  const format = value => (value > 0 ? '+' : '') + (value / 100).toFixed(2);

  function addResult(days, date, amount) {
    days.set(date, (days.get(date) || 0) + amount);
  }

  function plot(host, start, opening, days) {
    // Keep the opening point even when there is a result on the buy-in date.
    let profit = opening;
    const data = [{ date: start, profit }];
    for (const date of [...days.keys()].sort()) {
      const daily = days.get(date);
      profit += daily;
      data.push({ date, daily, profit });
    }

    const heading = document.createElement('header');
    const title = 'Total Net Profit';
    heading.textContent = title;
    const total = document.createElement('span');
    total.textContent = format(profit);
    total.style.color = profit < 0 ? '#be123c' : '#047857';
    heading.append(total);
    host.append(heading);

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', title + ' by recorded day, ' + format(profit));
    host.append(svg);

    function draw(tag, attrs, text, parent = svg) {
      const node = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      if (text !== undefined) node.textContent = text;
      parent.append(node);
      return node;
    }

    const values = data.map(d => d.profit / 100);
    const min = Math.min(0, ...values);
    const max = Math.max(0, ...values);
    const step = Math.max(1, 10 ** Math.floor(Math.log10((max - min) / 5)));
    const tick = min === max ? 50 : [1, 2, 5, 10].map(n => n * step).find(n => n * 5 >= max - min);
    const low = min === max ? -50 : Math.floor(min / tick) * tick;
    const high = min === max ? 50 : Math.ceil(max / tick) * tick;
    const intervals = data.length - 1;
    const tip = document.createElement('div');
    tip.setAttribute('aria-hidden', 'true');
    tip.style.cssText = 'position:absolute;pointer-events:none;white-space:pre;padding:8px 12px;' +
      'background:#0f172a;color:white;border-radius:6px;font-size:13px;line-height:1.5';
    tip.hidden = true;
    host.style.position = 'relative';
    host.append(tip);

    function render(width) {
      tip.hidden = true;
      const left = 52, right = width - 28;
      const bottom = intervals ? 254 : 142;
      svg.replaceChildren();
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + (bottom + 38));
      // Each recorded day takes one step, regardless of days off.
      const x = i => intervals ? left + i * (right - left) / intervals : (left + right) / 2;
      const y = value => bottom - (value - low) / (high - low) * (bottom - 24);
      const label = { 'font-size': 12, fill: '#64748b' };
      for (let v = low; v <= high; v += tick) {
        draw('line', { x1: left, x2: right, y1: y(v), y2: y(v),
          stroke: v === 0 ? '#94a3b8' : '#e2e8f0', 'stroke-dasharray': v === 0 ? '5 4' : 'none' });
        draw('text', { ...label, x: left - 10, y: y(v) + 4, 'text-anchor': 'end' }, v);
      }
      if (intervals) {
        const points = data.map((d, i) => x(i) + ',' + y(d.profit / 100)).join(' ');
        draw('polygon', { points: left + ',' + y(0) + ' ' + points + ' ' + right + ',' + y(0),
          fill: '#10b981', 'fill-opacity': 0.1 });
        draw('polyline', { points, fill: 'none', stroke: '#059669', 'stroke-width': 3,
          'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      }

      const stride = Math.max(1, Math.ceil(intervals * 52 / (right - left)));
      for (const [i, d] of data.entries()) {
        const cx = x(i), cy = y(d.profit / 100);
        const details = [d.date, i === 0 ? 'Opening net profit' : 'Daily P/L: ' + format(d.daily),
          'Cumulative P/L: ' + format(d.profit)].join('\n');
        const point = draw('g', { tabindex: 0, role: 'img', 'aria-label': details, cursor: 'pointer' });
        const dot = draw('circle', { cx, cy, r: 5, fill: '#059669', stroke: '#fff',
          'stroke-width': 2, 'pointer-events': 'none' }, undefined, point);
        draw('title', {}, details, dot);
        draw('rect', { x: cx - 15, y: cy - 15, width: 30, height: 30, fill: 'transparent' }, undefined, point);

        function show() {
          tip.textContent = details;
          tip.hidden = false;
          tip.style.left = Math.max(6, Math.min(cx - tip.offsetWidth / 2, width - tip.offsetWidth - 6)) + 'px';
          const top = svg.getBoundingClientRect().top - host.getBoundingClientRect().top + cy;
          tip.style.top = (cy > tip.offsetHeight + 12 ? top - tip.offsetHeight - 12 : top + 12) + 'px';
        }
        point.onpointerenter = show;
        point.onpointerleave = e => { if (e.pointerType !== 'touch') tip.hidden = true; };
        point.onfocus = show;
        point.onclick = () => { point.focus(); show(); };
        point.onblur = () => { tip.hidden = true; };
        point.onkeydown = e => { if (e.key === 'Escape') tip.hidden = true; };

        if (i === intervals || (i % stride === 0 && intervals - i >= stride)) {
          draw('text', { ...label, x: cx, y: bottom + 24, 'text-anchor': 'middle' }, i ? '#' + i : 'Start');
        }
      }
    }
    new ResizeObserver(() => render(host.clientWidth)).observe(host);
    render(host.clientWidth);
  }

  const table = document.getElementById('wpt-table');
  const [opening, ...rows] = table.tBodies[0].rows;
  const start = opening.cells[0].textContent.trim();
  const days = new Map();
  for (const row of rows) {
    const date = row.cells[0].textContent.trim();
    const raw = row.cells[3].textContent.trim();
    const amount = cents(raw);
    if (!date || !Number.isFinite(Date.parse(date)) || !raw || !Number.isFinite(amount)) continue;
    addResult(days, date, amount);
  }
  const prior = cents(document.getElementById('prior-profit').textContent);
  plot(document.getElementById('total-profit'), start, prior, days);
})();

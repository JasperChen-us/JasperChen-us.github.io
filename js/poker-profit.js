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
    const title = host.dataset.name + ' cumulative profit';
    heading.textContent = title;
    const total = document.createElement('span');
    total.textContent = format(profit);
    total.style.color = profit < 0 ? '#be123c' : '#047857';
    heading.append(total);
    host.append(heading);

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', title + ' by date, ' + format(profit));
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
    const last = data[data.length - 1];
    const day = date => Date.parse(date) / 86400000;
    const firstDay = day(start) - (data[1]?.date === start ? 1 : 0);
    const span = day(last.date) - firstDay;

    function render(width) {
      const left = 58, right = width - 46;
      const bottom = span ? 254 : 142;
      svg.replaceChildren();
      svg.setAttribute('viewBox', '0 0 ' + width + ' ' + (bottom + 42));
      function x(d) {
        if (!span) return width / 2;
        if (d === data[0]) return left;
        return left + (day(d.date) - firstDay) / span * (right - left);
      }
      const y = value => bottom - (value - low) / (high - low) * (bottom - 24);
      const label = { 'font-size': 12, fill: '#64748b' };
      for (let v = low; v <= high; v += tick) {
        draw('line', { x1: left, x2: right, y1: y(v), y2: y(v),
          stroke: v === 0 ? '#94a3b8' : '#e2e8f0', 'stroke-dasharray': v === 0 ? '5 4' : 'none' });
        draw('text', { ...label, x: left - 10, y: y(v) + 4, 'text-anchor': 'end' }, v);
      }
      if (span) {
        const points = data.map(d => x(d) + ',' + y(d.profit / 100)).join(' ');
        draw('polygon', { points: left + ',' + y(0) + ' ' + points + ' ' + right + ',' + y(0),
          fill: '#10b981', 'fill-opacity': 0.1 });
        draw('polyline', { points, fill: 'none', stroke: '#059669', 'stroke-width': 3,
          'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      }

      let previousLabel = -Infinity;
      for (const d of data) {
        const details = [d.date, d.daily === undefined ? 'Opening net profit' : 'Daily P/L: ' + format(d.daily),
          'Cumulative P/L: ' + format(d.profit)].join('\n');
        const dot = draw('circle', { cx: x(d), cy: y(d.profit / 100), r: 5, fill: '#059669',
          stroke: '#fff', 'stroke-width': 2, tabindex: 0, 'aria-label': details });
        draw('title', {}, details, dot);
        if (d === last || (x(d) - previousLabel >= 90 && right - x(d) >= 90)) {
          const date = d === data[0] && data[1]?.date === start ? 'Start' : d.date;
          draw('text', { ...label, x: x(d), y: bottom + 26, 'text-anchor': 'middle' }, date);
          previousLabel = x(d);
        }
      }
    }
    new ResizeObserver(() => render(host.clientWidth)).observe(host);
    render(host.clientWidth);
  }

  const combined = new Map();
  const starts = [];
  for (const host of document.querySelectorAll('.profit-chart[data-table]')) {
    const table = document.getElementById(host.dataset.table);
    const [opening, ...rows] = table.tBodies[0].rows;
    const start = opening.cells[0].textContent.trim();
    starts.push(start);
    const days = new Map();
    for (const row of rows) {
      const date = row.cells[0].textContent.trim();
      const raw = row.cells[3].textContent.trim();
      const amount = cents(raw);
      if (!date || !Number.isFinite(Date.parse(date)) || !raw || !Number.isFinite(amount)) continue;
      addResult(days, date, amount);
      addResult(combined, date, amount);
    }
    plot(host, start, 0, days);
  }
  const prior = cents(document.getElementById('prior-profit').textContent);
  plot(document.getElementById('total-profit'), starts.sort()[0], prior, combined);
})();

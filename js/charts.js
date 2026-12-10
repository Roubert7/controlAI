/* Gráficos em SVG puro (zero dependências, funciona offline e carrega rápido). */
const PALETA = ['#4d8dff', '#ff4d4d', '#ffb23d', '#22e05a', '#a46bff', '#2dd4bf', '#ff7a2d', '#f472b6', '#9aa5b1', '#7ac74f'];
const brl = v => (v < 0 ? '-' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brl0 = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');

const Charts = {
  donut(items) { // items: [{label,value}]
    const tot = items.reduce((a, i) => a + i.value, 0); if (!tot) return '<div class="empty">Sem dados</div>';
    const R = 80, r = 50, c = 100; let a0 = -Math.PI / 2, paths = '';
    items.forEach((it, k) => {
      const a1 = a0 + (it.value / tot) * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, f = a1 - a0 > 6.28 ? 6.2799 : a1 - a0;
      const e = a0 + f, P = (rad, ang) => [c + rad * Math.cos(ang), c + rad * Math.sin(ang)];
      const [x1, y1] = P(R, a0), [x2, y2] = P(R, e), [x3, y3] = P(r, e), [x4, y4] = P(r, a0);
      paths += `<path d="M${x1} ${y1}A${R} ${R} 0 ${big} 1 ${x2} ${y2}L${x3} ${y3}A${r} ${r} 0 ${big} 0 ${x4} ${y4}Z" fill="${PALETA[k % PALETA.length]}"><title>${it.label}: ${brl(it.value)} (${(it.value / tot * 100).toFixed(1)}%)</title></path>`;
      a0 = a1;
    });
    const leg = items.map((it, k) => `<span><i style="background:${PALETA[k % PALETA.length]}"></i>${it.label} ${(it.value / tot * 100).toFixed(0)}%</span>`).join('');
    return `<svg viewBox="0 0 200 200" style="width:100%;max-width:260px;display:block;margin:auto">${paths}<text x="100" y="97" text-anchor="middle" class="ax" font-size="9">Total</text><text x="100" y="112" text-anchor="middle" class="tx" font-size="12" font-weight="800">${brl0(tot)}</text></svg><div class="legend">${leg}</div>`;
  },
  bars(labels, series) { // series: [{name,color,data[]}]
    const W = 640, H = 220, pl = 44, pb = 28, pt = 10, n = labels.length;
    const max = Math.max(1, ...series.flatMap(s => s.data)), step = niceStep(max), top = Math.ceil(max / step) * step;
    const gw = (W - pl) / n, bw = Math.min(16, gw / (series.length + 1));
    let g = '';
    for (let v = 0; v <= top; v += step) { const y = pt + (H - pt - pb) * (1 - v / top); g += `<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" class="gl"/><text x="${pl - 6}" y="${y + 3}" text-anchor="end" class="ax" font-size="10">${v}</text>`; }
    labels.forEach((l, i) => {
      const x0 = pl + gw * i + (gw - bw * series.length) / 2;
      series.forEach((s, k) => { const h = (H - pt - pb) * (s.data[i] / top); g += `<rect x="${x0 + k * bw}" y="${H - pb - h}" width="${bw - 2}" height="${h}" rx="2" fill="${s.color}"><title>${s.name} · ${l}: ${brl(s.data[i])}</title></rect>`; });
      g += `<text x="${pl + gw * i + gw / 2}" y="${H - 10}" text-anchor="middle" class="ax" font-size="10">${l.slice(0, 3)}</text>`;
    });
    const leg = series.map(s => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%">${g}</svg><div class="legend">${leg}</div>`;
  },
  line(labels, data, color = '#22e05a') {
    const W = 640, H = 200, pl = 56, pb = 26, pt = 12, n = labels.length; if (!n) return '<div class="empty">Sem dados</div>';
    const mx = Math.max(1, ...data.map(Math.abs)), step = niceStep(mx), top = Math.ceil(mx / step) * step, mid = pt + (H - pt - pb) / 2;
    const X = i => pl + (W - pl - 10) * (n === 1 ? .5 : i / (n - 1)), Y = v => mid - (v / top) * ((H - pt - pb) / 2);
    let g = '';
    for (let v = -top; v <= top; v += step) { const y = Y(v); g += `<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" class="${v === 0 ? 'gl0' : 'gl'}"/><text x="${pl - 6}" y="${y + 3}" text-anchor="end" class="ax" font-size="10">${brl0(v)}</text>`; }
    const pts = data.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
    g += `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    data.forEach((v, i) => { g += `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${v < 0 ? '#ff4d4d' : color}"><title>${labels[i]}: ${brl(v)}</title></circle><text x="${X(i)}" y="${H - 8}" text-anchor="middle" class="ax" font-size="10">${labels[i].slice(0, 3)}</text>`; });
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%">${g}</svg>`;
  },
  gauge(pct, mini) { // 0..100 (clamp); mini = versão pequena, sem texto dentro
    if (mini) { const p = Math.max(0, Math.min(100, pct)), a = Math.PI * (1 - p / 100), A = (x, R) => [100 + R * Math.cos(x), 100 - R * Math.sin(x)];
      const arc = (s, e, c) => { const [x1, y1] = A(s, 82), [x2, y2] = A(e, 82); return `<path d="M${x1} ${y1}A82 82 0 0 1 ${x2} ${y2}" stroke="${c}" stroke-width="22" fill="none"/>`; };
      const [nx, ny] = A(a, 66);
      return `<svg viewBox="0 5 200 100" style="width:84px;flex:none">${arc(Math.PI, Math.PI * .67, '#ff4d4d')}${arc(Math.PI * .67, Math.PI * .33, '#ffb23d')}${arc(Math.PI * .33, 0, '#22e05a')}<line x1="100" y1="100" x2="${nx}" y2="${ny}" class="nd" stroke-width="8" stroke-linecap="round"/><circle cx="100" cy="100" r="11" class="nd"/></svg>`; }
    const p = Math.max(0, Math.min(100, pct)), ang = Math.PI * (1 - p / 100), cx = 100, cy = 100;
    const nx = cx + 70 * Math.cos(ang), ny = cy - 70 * Math.sin(ang);
    const arc = (a, b, col) => { const A = x => [cx + 82 * Math.cos(x), cy - 82 * Math.sin(x)]; const [x1, y1] = A(a), [x2, y2] = A(b); return `<path d="M${x1} ${y1}A82 82 0 0 1 ${x2} ${y2}" stroke="${col}" stroke-width="16" fill="none"/>`; };
    return `<svg viewBox="0 0 200 120" style="width:100%;max-width:220px">${arc(Math.PI, Math.PI * .67, '#ff4d4d')}${arc(Math.PI * .67, Math.PI * .33, '#ffb23d')}${arc(Math.PI * .33, 0, '#22e05a')}<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" class="nd" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" class="nd"/><text x="100" y="118" text-anchor="middle" class="tx" font-size="14" font-weight="800">${pct.toFixed(1).replace('.', ',')}%</text></svg>`;
  },
};
function niceStep(max) { const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }

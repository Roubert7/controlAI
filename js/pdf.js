/* ===== PDF (via impressão do navegador) com cabeçalho fixo: logo + sobre o app ===== */
/* ===== PDF: cabeçalho em faixa verde (como nos roteiros), título centralizado, tabelas listradas e gráficos SVG ===== */
const PDF_BASE = `*{box-sizing:border-box}html,body{background:#fff!important;color:#17201a;margin:0}body{font-family:Segoe UI,Roboto,Arial,sans-serif;font-size:12.5px;line-height:1.4}@page{size:A4;margin:12mm 10mm}
html.cv body{padding:0 38px}table.pg{width:100%;border-collapse:collapse}table.pg>thead{display:table-header-group}table.pg td{padding:0}
.hd{display:flex;align-items:center;justify-content:space-between;gap:14px;background:linear-gradient(100deg,#0f3d22,#15803d 70%,#22c55e);color:#fff;border-radius:14px;padding:13px 18px;margin:0 0 4px}
.hd .hl{display:flex;align-items:center;gap:12px}.hd .lg{width:46px;height:46px;flex:none;background:#fff;border-radius:11px;display:flex;align-items:center;justify-content:center;overflow:hidden}.hd .lg img{width:34px;height:34px;object-fit:contain;display:block}
.hd b{font-size:17px;display:block;letter-spacing:.2px}.hd small{display:block;color:#d6f5e1;font-size:11.5px;margin-top:1px}.hd .hr{text-align:right;flex:none}.hd .hr b{font-size:13px;background:rgba(255,255,255,.18);border-radius:999px;padding:3px 11px;display:inline-block}.hd .hr small{margin-top:4px}
h1{display:block;text-align:center;text-transform:uppercase;letter-spacing:.8px;font-size:15px;font-weight:800;background:#e9f6ee;border:1px solid #bfdcc9;border-radius:10px 10px 0 0;padding:10px 12px 2px;margin:12px 0 0}
h1+.sub{text-align:center;background:#e9f6ee;border:1px solid #bfdcc9;border-top:0;border-radius:0 0 10px 10px;padding:0 12px 10px;margin:0 0 14px;color:#3b5a47;font-size:12px;font-weight:600}
h2{font-size:13.5px;margin:18px 0 8px;padding:6px 10px;background:#f0fbf3;border-left:5px solid #16a34a;border-radius:6px;break-after:avoid}h3{font-size:13px;margin:12px 0 6px}
.resumo{background:#f0fbf3;border:1px solid #bfdcc9;border-left:5px solid #16a34a;border-radius:8px;padding:9px 12px;margin:0 0 12px}.resumo p{margin:3px 0 0;line-height:1.55}
.kpis,.grid.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.kpi{border:1px solid #cfe3d5;border-top:4px solid #16a34a;border-radius:10px;padding:8px 11px;background:#fff}.kpi:has(.t-red){border-top-color:#dc2626}.kpi .l{color:#5b6b60;font-size:11px}.kpi .v{font-size:16px;font-weight:800;margin-top:2px}.kpi small{display:block;color:#5b6b60;font-size:10.5px}
.t-green{color:#15803d}.t-red{color:#b91c1c}.t-mut{color:#5b6b60}
table.tbl{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #bfdcc9;border-radius:8px;overflow:hidden;margin:0 0 6px}.tbl th{background:#14532d;color:#fff;padding:7px 9px;text-align:left;font-size:11.5px;font-weight:700}.tbl th.r,.tbl td.r{text-align:right}
.tbl td{padding:6px 9px;border-bottom:1px solid #e3efe7;font-size:12px}.tbl tbody tr:nth-child(even) td{background:#f5fbf7}.tbl tr:last-child td{border-bottom:0}.tbl tfoot td,.tbl tr.tot td{font-weight:800;background:#e3f3e9!important;border-top:2px solid #86c79d}
.mb{height:7px;background:#e6ece8;border-radius:9px;overflow:hidden;margin-top:3px}.mb i{display:block;height:100%;border-radius:9px}
.chart{border:1px solid #cfe3d5;border-radius:10px;padding:10px 12px;margin:0 0 10px;background:#fff}.chart .ct{font-size:12px;font-weight:700;margin:0 0 6px;color:#14532d}.crow2{display:flex;gap:16px;align-items:center}.crow2 svg{flex:none}.leg{flex:1;font-size:11.5px}.leg div{display:flex;align-items:center;gap:7px;padding:2.5px 0;border-bottom:1px dashed #e3efe7}.leg i{width:10px;height:10px;border-radius:3px;flex:none}.leg span{flex:1}.leg b{font-variant-numeric:tabular-nums}
svg{max-width:100%;height:auto}.foot{margin-top:16px;color:#7a8a7f;font-size:10.5px;border-top:1px solid #d7e0d9;padding-top:6px}`;
const PDF_CSS = PDF_BASE;
const PDF_APP_CSS = PDF_BASE + `.card{box-shadow:none!important;margin-bottom:10px;background:#fff!important;border:1px solid #cfe3d5;border-radius:10px;padding:10px 12px}.crow,.ln{display:flex;justify-content:space-between;gap:12px;padding:6px 2px;border-bottom:1px solid #e3efe7}.crow:last-child,.ln:last-child{border-bottom:0}
.grid.row2,.grid.cols2,.row2,.row3,.grid.cols3{display:grid;grid-template-columns:1fr!important;gap:8px}.grid.kpis,.kpis{grid-template-columns:repeat(2,1fr)!important}.card.kpi{margin:0}
button,.noprint,summary,.acts{display:none!important}.dd{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #bfdcc9;border-radius:8px;overflow:hidden}.dd td{padding:6px 10px;border-bottom:1px solid #e3efe7}.dd tr:nth-child(even) td{background:#f5fbf7}.dd td:last-child{text-align:right}.dd tr:last-child td{border-bottom:0}`;
/* gráficos em SVG (sem biblioteca): rosca com legenda e barras agrupadas */
const PDF_COR = ['#16a34a', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#ec4899', '#64748b', '#84cc16'];
const pdfAbrev = v => { const a = Math.abs(v), s = v < 0 ? '-' : ''; return a >= 1e6 ? s + (a / 1e6).toFixed(1).replace('.', ',') + ' mi' : a >= 1e3 ? s + (a / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace('.', ',') + ' mil' : s + Math.round(a); };
function pdfDonut(titulo, itens, fmt) {
  const T = sum(itens, i => i.v); if (!T) return ''; fmt = fmt || brl; let ac = 0; const r = 52, C = 2 * Math.PI * r;
  const arcs = itens.map((it, k) => { const len = it.v / T * C, o = `<circle r="${r}" cx="70" cy="70" fill="none" stroke="${PDF_COR[k % PDF_COR.length]}" stroke-width="26" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-ac}" transform="rotate(-90 70 70)"/>`; ac += len; return o; }).join('');
  return `<div class="chart"><div class="ct">${titulo}</div><div class="crow2"><svg width="150" height="150" viewBox="0 0 140 140">${arcs}<text x="70" y="66" text-anchor="middle" font-size="9" fill="#5b6b60">Total</text><text x="70" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#17201a">${pdfAbrev(T)}</text></svg>
  <div class="leg">${itens.map((it, k) => `<div><i style="background:${PDF_COR[k % PDF_COR.length]}"></i><span>${esc(it.l)}</span><b>${(it.v / T * 100).toFixed(1).replace('.', ',')}% · ${fmt(it.v)}</b></div>`).join('')}</div></div></div>`;
}
function pdfBarras(titulo, rotulos, series) {
  const W = 680, H = 190, pl = 44, pb = 24, pt = 10, n = rotulos.length; if (!n) return '';
  const vals = series.flatMap(s => s.data), mx = Math.max(1, ...vals.map(Math.abs)) * 1.1, mn = Math.min(0, ...vals) * 1.1, rng = mx - mn, y = v => pt + (mx - v) / rng * (H - pt - pb), gw = (W - pl - 8) / n, bw = Math.min(26, gw / (series.length + 1));
  const ticks = [0, .25, .5, .75, 1].map(t => mn + rng * t), grid = ticks.map(v => `<line x1="${pl}" x2="${W - 4}" y1="${y(v)}" y2="${y(v)}" stroke="#e3efe7"/><text x="${pl - 5}" y="${y(v) + 3}" text-anchor="end" font-size="8.5" fill="#5b6b60">${pdfAbrev(v)}</text>`).join('');
  const bars = rotulos.map((l, i) => { const x0 = pl + i * gw + (gw - bw * series.length) / 2; return series.map((s, k) => { const v = s.data[i] || 0, yy = Math.min(y(v), y(0)), h = Math.abs(y(v) - y(0)); return `<rect x="${x0 + k * bw}" y="${yy}" width="${bw - 2}" height="${Math.max(1, h)}" rx="2" fill="${s.color}"/>`; }).join('') + `<text x="${pl + i * gw + gw / 2}" y="${H - 8}" text-anchor="middle" font-size="9" fill="#3b5a47">${esc(l)}</text>`; }).join('');
  return `<div class="chart"><div class="ct">${titulo}</div><svg viewBox="0 0 ${W} ${H}" width="100%">${grid}${bars}</svg><div class="leg" style="display:flex;gap:16px;margin-top:4px">${series.map(s => `<div style="border:0"><i style="background:${s.color}"></i><span>${s.name}</span></div>`).join('')}</div></div>`;
}
function pdfOpen(title, body, app) {
  const logo = new URL('assets/icon.png', location.href).href, hoje = new Date().toLocaleDateString('pt-BR');
  const names = new Set((body.match(/var\((--[\w-]+)/g) || []).map(s => s.slice(4))), cs = getComputedStyle(document.documentElement);
  const fix = { '--txt': '#17201a', '--mut': '#5b6b60', '--line': '#d7e0d9', '--panel': '#ffffff', '--panel2': '#f3f6f4', '--bg': '#ffffff' };
  const vars = [...names].map(n => `${n}:${fix[n] || cs.getPropertyValue(n).trim() || '#22c55e'}`).join(';');
  const head = `<div class="hd"><div class="hl"><span class="lg"><img src="${logo}" alt=""></span><div><b>Controlei7 · Gestão Inteligente</b><small>Relatório financeiro · ${esc(title)}</small></div></div><div class="hr"><b>${hoje}</b><small>Gerado pelo app</small></div></div>`;
  const html = `<!DOCTYPE html><html lang="pt-BR" ${app ? 'data-theme="light"' : ''}><head><meta charset="utf-8"><title>${esc(title)} — Controlei7</title>${app ? `<link rel="stylesheet" href="${new URL('css/style.css', location.href).href}"><style>${PDF_APP_CSS}</style>` : `<style>:root{${vars}}${PDF_CSS}</style>`}</head><body><table class="pg"><thead><tr><td>${head}</td></tr></thead><tbody><tr><td><div class="bd">${body}</div><div class="foot">Documento gerado pelo Controlei7 em ${hoje}. Valores estimados a partir dos lançamentos registrados; não substitui extratos oficiais nem recomendação financeira.</div></td></tr></tbody></table></body></html>`;
  const slug = String(title).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').toLowerCase() + '-' + new Date().toISOString().slice(0, 10);
  modal(`<h3 style="margin:0 0 4px">📥 PDF · ${esc(title)}</h3><p class="t-mut" style="margin:0 0 12px">O que deseja fazer com este relatório?</p>
    <div class="pdfopt"><button data-po="share"><span>📤</span><b>Compartilhar<small>WhatsApp, e-mail e outros apps</small></b></button>
    <button data-po="save"><span>💾</span><b>Baixar arquivo<small>Salva o PDF no aparelho</small></b></button>
    <button data-po="print"><span>🖨️</span><b>Imprimir<small>Abre a impressão do aparelho</small></b></button></div>
    <button class="btn" data-close style="width:100%;margin-top:10px">Cancelar</button>`);
  document.querySelectorAll('[data-po]').forEach(b => b.onclick = async () => {
    const a = b.dataset.po; if (a === 'print') { closeModal(); return pdfPrint(html); }
    b.disabled = true; b.querySelector('small').textContent = 'Gerando PDF…';
    try {
      const blob = await pdfBlob(html), file = new File([blob], slug + '.pdf', { type: 'application/pdf' });
      closeModal();
      if (a === 'share') {
        if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: title + ' — Controlei7' }); } catch (e) { if (e.name !== 'AbortError') pdfSave(blob, slug); } }
        else { pdfSave(blob, slug); toast('Este aparelho não compartilha arquivos: o PDF foi baixado'); }
      } else pdfSave(blob, slug);
    } catch (e) { console.error(e); closeModal(); toast('Não consegui gerar o arquivo. Use "Imprimir" e escolha Salvar como PDF.'); }
  });
}
function pdfSave(blob, name) { const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = name + '.pdf'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); toast('PDF baixado ✔'); }
const pdfScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('sem biblioteca de PDF')); document.head.appendChild(s); });
async function pdfLib() {
  if (!window.html2canvas) await pdfScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  if (!(window.jspdf && window.jspdf.jsPDF)) await pdfScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
}
/* A4 página a página: cada página é uma "foto" do trecho do relatório, cortada entre blocos (linhas, cartões) para nada ficar partido */
async function pdfBlob(html) {
  await pdfLib();
  const W = 794, f = document.createElement('iframe'); f.style.cssText = `position:fixed;left:-9999px;top:0;width:${W}px;height:1200px;border:0`; document.body.appendChild(f);
  try {
    const d = f.contentDocument; d.open(); d.write(html); d.close(); d.documentElement.classList.add('cv');
    const im = d.querySelector('img'); if (im && !im.complete) await new Promise(r => { im.onload = im.onerror = r; });
    await Promise.all([...d.querySelectorAll('link[rel=stylesheet]')].map(l => l.sheet ? 0 : new Promise(r => { l.onload = l.onerror = r; }))); await new Promise(r => setTimeout(r, 400));
    const root = d.body, total = Math.ceil(d.documentElement.scrollHeight), mmPx = W / 210, top = 12, pageH = Math.floor((297 - 24) * mmPx), base = root.getBoundingClientRect().top;
    const cut = [...d.querySelectorAll('.bd tbody tr, .kpi, .resumo, .chart, .leg div, li, .ln, .crow, .card, p, .foot')].filter(e => !e.closest('thead')).map(e => Math.ceil(e.getBoundingClientRect().bottom - base)).filter(v => v > 0).sort((a, b) => a - b);
    const pages = []; let pos = 0; while (pos < total - 2) { const lim = pos + pageH; let end = lim; if (total > lim) { const c = cut.filter(v => v > pos + pageH * .45 && v <= lim); end = c.length ? c[c.length - 1] : lim; } else end = total; pages.push([pos, end]); pos = end; }
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    for (let i = 0; i < pages.length; i++) {
      const [y0, y1] = pages[i], cv = await html2canvas(d.documentElement, { scale: 2, useCORS: true, backgroundColor: '#ffffff', windowWidth: W, x: 0, y: y0, width: W, height: y1 - y0, scrollX: 0, scrollY: 0 });
      if (i) pdf.addPage(); pdf.addImage(cv.toDataURL('image/jpeg', .88), 'JPEG', 0, top, 210, (y1 - y0) / mmPx, undefined, 'FAST');
      pdf.setFontSize(8); pdf.setTextColor(120); pdf.text(`Controlei7 · página ${i + 1} de ${pages.length}`, 105, 292, { align: 'center' });
    }
    return pdf.output('blob');
  } finally { f.remove(); }
}
function pdfPrint(html) {
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
  const go = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 400); } } setTimeout(() => f.remove(), 60000); };
  const im = f.contentDocument.querySelector('img'); im && !im.complete ? (im.onload = im.onerror = go) : setTimeout(go, 200);
}
function pdfFiltro() {
  const f = S.f, p = []; if (f.ano) p.push(f.ano); if (f.mes !== '') p.push(MESES[f.mes][0].toUpperCase() + MESES[f.mes].slice(1)); if (f.tipo) p.push(f.tipo); if (f.cat) p.push(f.cat);
  if (f.de) p.push('de ' + fmtD(f.de)); if (f.ate) p.push('até ' + fmtD(f.ate)); if (f.q) p.push('busca "' + f.q + '"'); return p.join(' · ') || 'Todos os lançamentos';
}
function pagePdf() {
  const r = S.route, nome = ROUTES[r][1], v = $('#view'); let sub = '', body;
  if (r === 'lanc') {
    const L = applyFilters(S.tx).sort((a, b) => b.data.localeCompare(a.data)), rec = sum(L.filter(t => t.tipo === 'Receita')), des = sum(L.filter(isDesp)); sub = pdfFiltro();
    body = pdfSum(`Lista com <b>${L.length} lançamentos</b> (${pdfFiltro()}): receitas de <b>${brl(rec)}</b>, despesas de <b>${brl(des)}</b> e resultado de <b>${brl(rec - des)}</b>.`) + `<div class="kpis"><div class="kpi"><div class="l">Lançamentos</div><div class="v">${L.length}</div></div><div class="kpi"><div class="l">Receitas</div><div class="v t-green">${brl(rec)}</div></div><div class="kpi"><div class="l">Despesas</div><div class="v t-red">${brl(des)}</div></div><div class="kpi"><div class="l">Resultado</div><div class="v">${brl(rec - des)}</div></div></div>
    <table class="tbl"><thead><tr><th>Data</th><th>Tipo</th><th>Favorecido</th><th>Categoria</th><th>Forma</th><th class="r">Valor</th></tr></thead><tbody>${L.map(t => `<tr><td>${fmtD(t.data)}</td><td>${t.tipo}</td><td>${esc(t.favorecido)}</td><td>${esc(t.categoria)}</td><td>${esc(t.forma)}</td><td class="r ${t.tipo === 'Receita' ? 't-green' : ''}">${brl(t.valor)}</td></tr>`).join('')}</tbody></table>`;
  } else if (r === 'geral') {
    sub = pdfFiltro(); body = pdfGeral();
  } else if (r === 'plan') {
    sub = `${MESES[S.plMes][0].toUpperCase() + MESES[S.plMes].slice(1)} de ${S.plAno}`; body = pdfPlan();
  } else if (r === 'balanco') {
    const ys = anos().filter(y => S.tx.some(t => t.data.startsWith(y))); const y = ys.includes(S.balAno) ? S.balAno : ys[ys.length - 1]; sub = 'Ano ' + y; body = pdfBalanco(y);
  } else { body = ''; }
  pdfOpen(nome, `<h1>${ROUTES[r][0]} ${esc(nome)}</h1><p class="sub">${esc(sub)}</p>${body}`);
}
/* ---- blocos reutilizáveis do PDF ---- */
const pdfK = (l, v, c = '') => `<div class="kpi"><div class="l">${l}</div><div class="v ${c}">${v}</div></div>`;
const pdfSum = txt => `<div class="resumo"><b>Resumo</b><p>${txt}</p></div>`;
const pdfPct = (v, t) => t ? (v / t * 100).toFixed(1).replace('.', ',') + '%' : '—';
const pdfBar = (p, cor = '#22c55e') => `<div class="mb"><i style="width:${Math.max(0, Math.min(100, p))}%;background:${cor}"></i></div>`;
const pdfTbl = (head, rows, foot) => `<table class="tbl"><thead><tr>${head.map((h, i) => `<th class="${i ? 'r' : ''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ''}</table>`;
const pdfTr = cells => `<tr>${cells.map((c, i) => `<td class="${i ? 'r' : ''}">${c}</td>`).join('')}</tr>`;
const mnome = m => MESES[m][0].toUpperCase() + MESES[m].slice(1);

function pdfGeral() {
  const L = applyFilters(S.tx), desp = L.filter(isDesp), rec = L.filter(t => t.tipo === 'Receita'), inv = L.filter(t => t.tipo === 'Poupança');
  const D = sum(desp), R = sum(rec), I = sum(inv), saldo = R - D, taxa = R ? I / R * 100 : 0;
  if (!L.length) return '<p>Nenhum lançamento neste filtro.</p>';
  const byCat = {}; desp.forEach(t => byCat[t.categoria] = (byCat[t.categoria] || 0) + t.valor);
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]), top = cats.slice(0, 12), rest = cats.slice(12).reduce((x, c) => x + c[1], 0);
  const yr = S.f.ano || String(new Date().getFullYear()), Y = S.tx.filter(t => t.data.startsWith(yr));
  const perM = MESES.map((_, m) => { const T = Y.filter(t => +t.data.slice(5, 7) - 1 === m); return { n: T.length, r: sum(T.filter(t => t.tipo === 'Receita')), d: sum(T.filter(isDesp)), p: sum(T.filter(t => t.tipo === 'Poupança')) }; });
  const top10 = [...desp].sort((a, b) => b.valor - a.valor).slice(0, 10);
  const byF = {}; desp.forEach(t => byF[t.forma] = (byF[t.forma] || 0) + t.valor); const formas = Object.entries(byF).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maior = cats[0];
  const resumo = `No período filtrado foram <b>${L.length} lançamentos</b>: receitas de <b>${brl(R)}</b> e despesas de <b>${brl(D)}</b>, com saldo ${saldo >= 0 ? 'positivo' : 'negativo'} de <b>${brl(saldo)}</b>. ` +
    (maior ? `A maior despesa é <b>${esc(catName(maior[0]))}</b> (${brl(maior[1])}, ${pdfPct(maior[1], D)} do total). ` : '') + (R ? `Você investiu ${brl(I)}, uma taxa de economia de <b>${taxa.toFixed(1).replace('.', ',')}%</b> da receita.` : '');
  return `${pdfSum(resumo)}<div class="kpis">${pdfK('Receitas', brl(R), 't-green')}${pdfK('Despesas', brl(D), 't-red')}${pdfK('Investimentos', brl(I))}${pdfK('Saldo líquido', brl(saldo), saldo < 0 ? 't-red' : 't-green')}</div>
  <h2>Despesas por categoria</h2>${pdfDonut('Distribuição das despesas', top.map(([c, v]) => ({ l: catName(c), v })).concat(rest ? [{ l: 'Demais categorias', v: rest }] : []))}${pdfTbl(['Categoria', 'Valor', '% do total', ''], top.map(([c, v]) => `<tr><td>${esc(catName(c))}</td><td class="r">${brl(v)}</td><td class="r">${pdfPct(v, D)}</td><td style="width:26%">${pdfBar(v / D * 100)}</td></tr>`).concat(rest ? [pdfTr(['Demais categorias', brl(rest), pdfPct(rest, D), ''])] : []))}
  <h2>Evolução mensal · ${yr}</h2>${pdfBarras('Receitas, despesas e investimentos por mês', perM.map((m, i) => m.n ? MESES[i].slice(0, 3) : null).filter(Boolean), [{ name: 'Receitas', color: '#16a34a', data: perM.filter(m => m.n).map(m => m.r) }, { name: 'Despesas', color: '#ef4444', data: perM.filter(m => m.n).map(m => m.d) }, { name: 'Investimentos', color: '#3b82f6', data: perM.filter(m => m.n).map(m => m.p) }])}${pdfTbl(['Mês', 'Receitas', 'Despesas', 'Investimentos', 'Saldo'], perM.map((m, i) => m.n ? pdfTr([mnome(i), brl(m.r), brl(m.d), brl(m.p), `<b class="${m.r - m.d < 0 ? 't-red' : 't-green'}">${brl(m.r - m.d)}</b>`]) : '').filter(Boolean))}
  <h2>10 maiores gastos</h2>${pdfTbl(['Favorecido', 'Data', 'Categoria', 'Valor'], top10.map(t => pdfTr([esc(t.favorecido), fmtD(t.data), esc(catName(t.categoria)), brl(t.valor)])))}
  <h2>Formas de pagamento</h2>${pdfTbl(['Forma', 'Valor', '% das despesas', ''], formas.map(([n, v]) => `<tr><td>${esc(n)}</td><td class="r">${brl(v)}</td><td class="r">${pdfPct(v, D)}</td><td style="width:26%">${pdfBar(v / D * 100, '#3b82f6')}</td></tr>`))}`;
}
function pdfPlan() {
  const y = S.plAno, m = S.plMes, T = S.tx.filter(t => t.data.startsWith(y) && +t.data.slice(5, 7) - 1 === m), receita = sum(T.filter(t => t.tipo === 'Receita'));
  let totP = 0, totR = 0, estouros = [], tabs = '', gnames = [], gplan = [], greal = [];
  ['Essencial', 'Estilo de Vida', 'Investimentos & Dívidas', 'Outros'].forEach(g => {
    const cs = CATEGORIAS.filter(c => c.g === g).map(c => ({ n: c.n, p: budget(c.n, y, m), r: sum(T.filter(t => t.categoria === c.n && t.tipo !== 'Receita')) })).filter(c => c.p > 0 || c.r > 0);
    if (!cs.length) return; const gp = sum(cs, c => c.p), gr = sum(cs, c => c.r); totP += gp; totR += gr; gnames.push(g.replace('Investimentos & Dívidas', 'Invest. e dívidas')); gplan.push(gp); greal.push(gr);
    const dif = (a, b) => { const d = b - a; return `<b class="${d > 0 ? 't-red' : 't-green'}">${d > 0 ? '+' : ''}${brl(d)}</b>`; };
    cs.forEach(c => { if (c.p && c.r > c.p) estouros.push(c); });
    tabs += `<h2>${g}</h2>` + pdfTbl(['Categoria', 'Planejado', 'Realizado', 'Diferença', '% usado'], cs.map(c => { const pc = c.p ? c.r / c.p * 100 : null; return `<tr><td>${esc(catName(c.n))}</td><td class="r">${brl(c.p)}</td><td class="r">${brl(c.r)}</td><td class="r">${dif(c.p, c.r)}</td><td class="r" style="width:22%">${pc == null ? 'sem plano' : Math.round(pc) + '%' + pdfBar(pc, pc > 100 ? '#ef4444' : pc > 80 ? '#f59e0b' : '#22c55e')}</td></tr>`; }), `<tr class="tot"><td>Total do grupo</td><td class="r">${brl(gp)}</td><td class="r">${brl(gr)}</td><td class="r">${dif(gp, gr)}</td><td></td></tr>`);
  });
  if (!tabs) return '<p>Nada planejado nem gasto neste mês.</p>';
  const resumo = `Em <b>${mnome(m)} de ${y}</b> você planejou <b>${brl(totP)}</b> e realizou <b>${brl(totR)}</b> (${pdfPct(totR, totP)} do plano). A receita do mês foi ${brl(receita)}, o que deixa uma sobra planejada de <b>${brl(receita - totP)}</b>. ` +
    (estouros.length ? `${estouros.length} categoria(s) passaram do planejado: ${estouros.slice(0, 5).map(c => esc(catName(c.n))).join(', ')}.` : 'Nenhuma categoria ultrapassou o planejado.');
  return `${pdfSum(resumo)}<div class="kpis">${pdfK('Receita do mês', brl(receita), 't-green')}${pdfK('Planejado', brl(totP))}${pdfK('Realizado', brl(totR), 't-red')}${pdfK('Sobra planejada', brl(receita - totP), receita - totP < 0 ? 't-red' : 't-green')}</div>${pdfBarras('Planejado × realizado por grupo', gnames, [{ name: 'Planejado', color: '#3b82f6', data: gplan }, { name: 'Realizado', color: '#16a34a', data: greal }])}${tabs}`;
}
function pdfBalanco(y) {
  const c = balCalc(y), at = MESES.map((_, i) => i).filter(i => c.has[i]); if (!at.length) return '<p>Sem dados neste ano.</p>';
  const best = at.reduce((a, i) => c.bal[i] > c.bal[a] ? i : a, at[0]), worst = at.reduce((a, i) => c.bal[i] < c.bal[a] ? i : a, at[0]);
  const resumo = `Em <b>${y}</b> entraram <b>${brl(c.R)}</b> e saíram <b>${brl(c.D)}</b>, resultando em saldo ${c.B >= 0 ? 'positivo' : 'negativo'} de <b>${brl(c.B)}</b>. O melhor mês foi <b>${mnome(best)}</b> (${brl(c.bal[best])}) e o pior foi <b>${mnome(worst)}</b> (${brl(c.bal[worst])}). Investimentos no ano: ${brl(c.I)}.`;
  return `${pdfSum(resumo)}<div class="kpis">${pdfK('Receitas ' + y, brl(c.R), 't-green')}${pdfK('Despesas ' + y, brl(c.D), 't-red')}${pdfK('Investimentos', brl(c.I))}${pdfK('Saldo do ano', brl(c.B), c.B < 0 ? 't-red' : 't-green')}</div>
  <h2>Mês a mês</h2>${pdfBarras('Receitas × despesas por mês', at.map(i => MESES[i].slice(0, 3)), [{ name: 'Receitas', color: '#16a34a', data: at.map(i => c.rec[i]) }, { name: 'Despesas', color: '#ef4444', data: at.map(i => c.des[i]) }, { name: 'Saldo', color: '#3b82f6', data: at.map(i => c.bal[i]) }])}${pdfTbl(['Mês', 'Receitas', 'Despesas', 'Saldo do mês'], at.map(i => pdfTr([mnome(i), brl(c.rec[i]), brl(c.des[i]), `<b class="${c.bal[i] < 0 ? 't-red' : 't-green'}">${brl(c.bal[i])}</b>`])), `<tr class="tot"><td>Total</td><td class="r">${brl(c.R)}</td><td class="r">${brl(c.D)}</td><td class="r">${brl(c.B)}</td></tr>`)}`;
}
const PDF_ROUTES = ['geral', 'lanc', 'plan', 'balanco'];
function updatePdfBtn() { const b = $('#btnPdf'); if (b) b.hidden = true; }
/* barra de navegação no topo de cada tela: Voltar · Início · Ajuda  |  Baixar PDF */
function injectPdfBar() {
  const v = $('#view'); if (!v || v.querySelector('.navbar')) return; const home = S.route === 'home', pdf = PDF_ROUTES.includes(S.route), help = typeof HELP !== 'undefined' && HELP[S.route];
  if (home && !pdf && !help) return;
  v.insertAdjacentHTML('afterbegin', `<div class="navbar noprint"><div class="nbl">${home ? '' : '<button class="nb pill" data-nb="back" aria-label="Voltar">‹ Voltar</button><button class="nb" data-nb="home" aria-label="Ir para o início" title="Início">🏠</button>'}${help ? '<button class="nb" data-nb="help" aria-label="Passo a passo desta tela" title="Passo a passo">❓</button>' : ''}</div>${pdf ? '<button class="btn sm" id="btnPdf2">📥 Baixar PDF</button>' : ''}</div>`);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-nb]'); if (!b) return; const k = b.dataset.nb;
  if (k === 'back') { NAVH.pop(); location.hash = NAVH.pop() || 'home'; } else if (k === 'home') location.hash = 'home';
  else { const t = HELP[S.route]; if (t === 'menu') tourMenu(); else if (t) tourStart(t); }
});
document.addEventListener('click', e => { if (e.target.closest('#btnPdf2')) pagePdf(); });

/* ===== PDF (via impressão do navegador) com cabeçalho fixo: logo + sobre o app ===== */
const PDF_CSS = `*{box-sizing:border-box}body{font-family:Segoe UI,Arial,sans-serif;color:#17201a;margin:0;font-size:12.5px}@page{size:A4;margin:14mm 12mm}table.pg{width:100%;border-collapse:collapse}thead{display:table-header-group}
.hd{display:flex;align-items:center;gap:12px;border-bottom:3px solid #22c55e;padding-bottom:8px;margin-bottom:12px}.hd img{width:48px;height:48px;border-radius:12px}.hd b{font-size:18px;display:block}.hd small{color:#5b6b60;display:block;line-height:1.35}.hd .dt{margin-left:auto;text-align:right;color:#5b6b60;font-size:11px}
h1{font-size:17px;margin:0 0 4px}h2{font-size:15px;margin:12px 0 6px}h3{font-size:14px;margin:12px 0 6px}.sub{color:#5b6b60;margin:0 0 10px}.kpis,.grid.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.kpi,.card{border:1px solid #d7e0d9;border-radius:10px;padding:8px 10px;margin-bottom:8px;break-inside:avoid;background:#fff}.kpi .l{color:#5b6b60;font-size:11px}.kpi .v{font-size:15px;font-weight:700}
.ln,.crow{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid #eef2ee}.t-mut,small{color:#5b6b60}small{display:block}.insight{background:#f0fbf3}.insight .e,.ico{display:none}.grid.cols2,.row2,.row3{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bar{height:6px;background:#e6ece8;border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;background:#22c55e}.bar.bad i{background:#dc2626}.bar.warn i{background:#d97706}
.irc{padding:6px 0;border-bottom:1px solid #eef2ee}.irv{text-align:right}table{width:100%;border-collapse:collapse}.tbl th,.tbl td,.dd td{padding:4px 6px;border-bottom:1px solid #eef2ee;text-align:left;font-size:11.5px}.tbl th{background:#f3f6f4}.tbl .r,.r{text-align:right}.tbl tr{break-inside:avoid}.t-green{color:#15803d}.t-red{color:#b91c1c}
.pgrp{background:#f0fbf3;border-left:5px solid #22c55e;border-radius:8px;padding:8px 10px;margin:12px 0 6px;break-after:avoid}.pgrp .gh{display:flex;justify-content:space-between}.pgrp .gh b{font-size:15px}.pgrp .gs{display:flex;gap:18px;margin-top:4px}
.prow{padding:6px 0;border-bottom:1px solid #eef2ee;break-inside:avoid}.pt{display:flex;gap:8px;align-items:center}.pb{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:4px}.pf{font-size:11px;color:#5b6b60}.pf b{color:#17201a;font-size:12.5px}
svg{max-width:100%;height:auto}.resumo{background:#f0fbf3;border-left:5px solid #22c55e;border-radius:8px;padding:9px 12px;margin:0 0 12px;break-inside:avoid}.resumo p{margin:3px 0 0;line-height:1.5}.mb{height:6px;background:#e6ece8;border-radius:9px;overflow:hidden;margin-top:3px}.mb i{display:block;height:100%}.tbl tfoot td,.tbl tr.tot td{font-weight:700;background:#f3f6f4;border-top:2px solid #d7e0d9}.tbl thead th.r{text-align:right}h2{border-bottom:1px solid #d7e0d9;padding-bottom:3px}.foot{margin-top:14px;color:#7a8a7f;font-size:10.5px;border-top:1px solid #d7e0d9;padding-top:6px}`;
const PDF_APP_CSS = `html,body{background:#fff!important;color:#17201a;margin:0}body{padding:0;font-size:13px;font-family:Segoe UI,Arial,sans-serif;min-height:0}@page{size:A4;margin:12mm 10mm}table.pg{width:100%;border-collapse:collapse}thead{display:table-header-group}
.hd{display:flex;align-items:center;gap:12px;border-bottom:3px solid #22c55e;padding-bottom:8px;margin-bottom:12px}.hd img{width:48px;height:48px;border-radius:12px}.hd b{font-size:18px;display:block}.hd small{color:#5b6b60;display:block;line-height:1.35}.hd .dt{margin-left:auto;text-align:right;color:#5b6b60;font-size:11px}
h1{font-size:18px;margin:0 0 4px}.sub{color:#5b6b60;margin:0 0 10px}.resumo{background:#f0fbf3;border-left:5px solid #22c55e;border-radius:8px;padding:9px 12px;margin:0 0 12px}
.card{box-shadow:none!important;break-inside:avoid;margin-bottom:10px;background:#fff!important;border:1px solid #d7e0d9}.grid.kpis,.kpis{display:grid!important;grid-template-columns:repeat(2,1fr)!important;gap:8px}.grid.row2,.grid.cols2,.row2,.row3,.grid.cols3{grid-template-columns:1fr!important}
button,.noprint,summary,.acts{display:none!important}.t-mut{color:#5b6b60}.dd td{padding:4px 8px;border-bottom:1px solid #eef2ee}.dd td:last-child{text-align:right}svg{max-width:100%;height:auto}h3{margin:12px 0 6px;font-size:14px}
.foot{margin-top:14px;color:#7a8a7f;font-size:10.5px;border-top:1px solid #d7e0d9;padding-top:6px}`;
function pdfOpen(title, body, app) {
  const logo = new URL('assets/icon.png', location.href).href, hoje = new Date().toLocaleDateString('pt-BR');
  const names = new Set((body.match(/var\((--[\w-]+)/g) || []).map(s => s.slice(4))), cs = getComputedStyle(document.documentElement);
  const fix = { '--txt': '#17201a', '--mut': '#5b6b60', '--line': '#d7e0d9', '--panel': '#ffffff', '--panel2': '#f3f6f4', '--bg': '#ffffff' };
  const vars = [...names].map(n => `${n}:${fix[n] || cs.getPropertyValue(n).trim() || '#22c55e'}`).join(';');
  const head = `<div class="hd"><img src="${logo}" alt=""><div><b>Controlei7 · Gestão Inteligente</b><small>Seu controle financeiro pessoal: lançamentos, planejamento, metas e calculadoras,<br>com ajuda de IA, na palma da mão.</small></div><div class="dt">Gerado em<br><b>${hoje}</b></div></div>`;
  const html = `<!DOCTYPE html><html lang="pt-BR" ${app ? 'data-theme="light"' : ''}><head><meta charset="utf-8"><title>${esc(title)} — Controlei7</title>${app ? `<link rel="stylesheet" href="${new URL('css/style.css', location.href).href}"><style>${PDF_APP_CSS}</style>` : `<style>:root{${vars}}${PDF_CSS}</style>`}</head><body><table class="pg"><thead><tr><td>${head}</td></tr></thead><tbody><tr><td>${body}<div class="foot">Documento gerado pelo Controlei7 em ${hoje}. Valores estimados a partir dos lançamentos registrados; não substitui extratos oficiais nem recomendação financeira.</div></td></tr></tbody></table></body></html>`;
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
function pdfLib() {
  if (window.html2pdf) return Promise.resolve();
  return new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'; s.onload = ok; s.onerror = () => no(new Error('sem biblioteca de PDF')); document.head.appendChild(s); });
}
async function pdfBlob(html) {
  await pdfLib();
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0'; document.body.appendChild(f);
  try {
    f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    const im = f.contentDocument.querySelector('img'); if (im && !im.complete) await new Promise(r => { im.onload = im.onerror = r; }); await Promise.all([...f.contentDocument.querySelectorAll('link[rel=stylesheet]')].map(l => l.sheet ? 0 : new Promise(r => { l.onload = l.onerror = r; }))); await new Promise(r => setTimeout(r, 350));
    return await html2pdf().set({ margin: [10, 8, 10, 8], image: { type: 'jpeg', quality: .95 }, html2canvas: { scale: 2, useCORS: true, windowWidth: 794 }, jsPDF: { unit: 'mm', format: 'a4' }, pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', '.kpi', '.card', '.prow'] } }).from(f.contentDocument.body).outputPdf('blob');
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
  <h2>Despesas por categoria</h2>${pdfTbl(['Categoria', 'Valor', '% do total', ''], top.map(([c, v]) => `<tr><td>${esc(catName(c))}</td><td class="r">${brl(v)}</td><td class="r">${pdfPct(v, D)}</td><td style="width:26%">${pdfBar(v / D * 100)}</td></tr>`).concat(rest ? [pdfTr(['Demais categorias', brl(rest), pdfPct(rest, D), ''])] : []))}
  <h2>Evolução mensal · ${yr}</h2>${pdfTbl(['Mês', 'Receitas', 'Despesas', 'Investimentos', 'Saldo'], perM.map((m, i) => m.n ? pdfTr([mnome(i), brl(m.r), brl(m.d), brl(m.p), `<b class="${m.r - m.d < 0 ? 't-red' : 't-green'}">${brl(m.r - m.d)}</b>`]) : '').filter(Boolean))}
  <h2>10 maiores gastos</h2>${pdfTbl(['Favorecido', 'Data', 'Categoria', 'Valor'], top10.map(t => pdfTr([esc(t.favorecido), fmtD(t.data), esc(catName(t.categoria)), brl(t.valor)])))}
  <h2>Formas de pagamento</h2>${pdfTbl(['Forma', 'Valor', '% das despesas', ''], formas.map(([n, v]) => `<tr><td>${esc(n)}</td><td class="r">${brl(v)}</td><td class="r">${pdfPct(v, D)}</td><td style="width:26%">${pdfBar(v / D * 100, '#3b82f6')}</td></tr>`))}`;
}
function pdfPlan() {
  const y = S.plAno, m = S.plMes, T = S.tx.filter(t => t.data.startsWith(y) && +t.data.slice(5, 7) - 1 === m), receita = sum(T.filter(t => t.tipo === 'Receita'));
  let totP = 0, totR = 0, estouros = [], tabs = '';
  ['Essencial', 'Estilo de Vida', 'Investimentos & Dívidas', 'Outros'].forEach(g => {
    const cs = CATEGORIAS.filter(c => c.g === g).map(c => ({ n: c.n, p: budget(c.n, y, m), r: sum(T.filter(t => t.categoria === c.n && t.tipo !== 'Receita')) })).filter(c => c.p > 0 || c.r > 0);
    if (!cs.length) return; const gp = sum(cs, c => c.p), gr = sum(cs, c => c.r); totP += gp; totR += gr;
    const dif = (a, b) => { const d = b - a; return `<b class="${d > 0 ? 't-red' : 't-green'}">${d > 0 ? '+' : ''}${brl(d)}</b>`; };
    cs.forEach(c => { if (c.p && c.r > c.p) estouros.push(c); });
    tabs += `<h2>${g}</h2>` + pdfTbl(['Categoria', 'Planejado', 'Realizado', 'Diferença', '% usado'], cs.map(c => { const pc = c.p ? c.r / c.p * 100 : null; return `<tr><td>${esc(catName(c.n))}</td><td class="r">${brl(c.p)}</td><td class="r">${brl(c.r)}</td><td class="r">${dif(c.p, c.r)}</td><td class="r" style="width:22%">${pc == null ? 'sem plano' : Math.round(pc) + '%' + pdfBar(pc, pc > 100 ? '#ef4444' : pc > 80 ? '#f59e0b' : '#22c55e')}</td></tr>`; }), `<tr class="tot"><td>Total do grupo</td><td class="r">${brl(gp)}</td><td class="r">${brl(gr)}</td><td class="r">${dif(gp, gr)}</td><td></td></tr>`);
  });
  if (!tabs) return '<p>Nada planejado nem gasto neste mês.</p>';
  const resumo = `Em <b>${mnome(m)} de ${y}</b> você planejou <b>${brl(totP)}</b> e realizou <b>${brl(totR)}</b> (${pdfPct(totR, totP)} do plano). A receita do mês foi ${brl(receita)}, o que deixa uma sobra planejada de <b>${brl(receita - totP)}</b>. ` +
    (estouros.length ? `${estouros.length} categoria(s) passaram do planejado: ${estouros.slice(0, 5).map(c => esc(catName(c.n))).join(', ')}.` : 'Nenhuma categoria ultrapassou o planejado.');
  return `${pdfSum(resumo)}<div class="kpis">${pdfK('Receita do mês', brl(receita), 't-green')}${pdfK('Planejado', brl(totP))}${pdfK('Realizado', brl(totR), 't-red')}${pdfK('Sobra planejada', brl(receita - totP), receita - totP < 0 ? 't-red' : 't-green')}</div>${tabs}`;
}
function pdfBalanco(y) {
  const c = balCalc(y), at = MESES.map((_, i) => i).filter(i => c.has[i]); if (!at.length) return '<p>Sem dados neste ano.</p>';
  const best = at.reduce((a, i) => c.bal[i] > c.bal[a] ? i : a, at[0]), worst = at.reduce((a, i) => c.bal[i] < c.bal[a] ? i : a, at[0]);
  const resumo = `Em <b>${y}</b> entraram <b>${brl(c.R)}</b> e saíram <b>${brl(c.D)}</b>, resultando em saldo ${c.B >= 0 ? 'positivo' : 'negativo'} de <b>${brl(c.B)}</b>. O melhor mês foi <b>${mnome(best)}</b> (${brl(c.bal[best])}) e o pior foi <b>${mnome(worst)}</b> (${brl(c.bal[worst])}). Investimentos no ano: ${brl(c.I)}.`;
  return `${pdfSum(resumo)}<div class="kpis">${pdfK('Receitas ' + y, brl(c.R), 't-green')}${pdfK('Despesas ' + y, brl(c.D), 't-red')}${pdfK('Investimentos', brl(c.I))}${pdfK('Saldo do ano', brl(c.B), c.B < 0 ? 't-red' : 't-green')}</div>
  <h2>Mês a mês</h2>${pdfTbl(['Mês', 'Receitas', 'Despesas', 'Saldo do mês'], at.map(i => pdfTr([mnome(i), brl(c.rec[i]), brl(c.des[i]), `<b class="${c.bal[i] < 0 ? 't-red' : 't-green'}">${brl(c.bal[i])}</b>`])), `<tr class="tot"><td>Total</td><td class="r">${brl(c.R)}</td><td class="r">${brl(c.D)}</td><td class="r">${brl(c.B)}</td></tr>`)}`;
}
const PDF_ROUTES = ['geral', 'lanc', 'plan', 'balanco'];
function updatePdfBtn() { const b = $('#btnPdf'); if (b) b.hidden = true; }
function injectPdfBar() {
  const v = $('#view'); if (!v || !PDF_ROUTES.includes(S.route) || v.querySelector('.pdfbar')) return;
  v.insertAdjacentHTML('afterbegin', '<div class="pdfbar noprint"><button class="btn sm" id="btnPdf2">📥 Baixar PDF</button></div>');
}
document.addEventListener('click', e => { if (e.target.closest('#btnPdf2')) pagePdf(); });

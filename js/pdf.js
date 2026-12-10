/* ===== PDF (via impressão do navegador) com cabeçalho fixo: logo + sobre o app ===== */
const PDF_CSS = `*{box-sizing:border-box}body{font-family:Segoe UI,Arial,sans-serif;color:#17201a;margin:0;font-size:12.5px}@page{size:A4;margin:14mm 12mm}table.pg{width:100%;border-collapse:collapse}thead{display:table-header-group}
.hd{display:flex;align-items:center;gap:12px;border-bottom:3px solid #22c55e;padding-bottom:8px;margin-bottom:12px}.hd img{width:48px;height:48px;border-radius:12px}.hd b{font-size:18px;display:block}.hd small{color:#5b6b60;display:block;line-height:1.35}.hd .dt{margin-left:auto;text-align:right;color:#5b6b60;font-size:11px}
h1{font-size:17px;margin:0 0 4px}h2{font-size:15px;margin:12px 0 6px}h3{font-size:14px;margin:12px 0 6px}.sub{color:#5b6b60;margin:0 0 10px}.kpis,.grid.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.kpi,.card{border:1px solid #d7e0d9;border-radius:10px;padding:8px 10px;margin-bottom:8px;break-inside:avoid;background:#fff}.kpi .l{color:#5b6b60;font-size:11px}.kpi .v{font-size:15px;font-weight:700}
.ln,.crow{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-bottom:1px solid #eef2ee}.t-mut,small{color:#5b6b60}small{display:block}.insight{background:#f0fbf3}.insight .e,.ico{display:none}.grid.cols2,.row2,.row3{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bar{height:6px;background:#e6ece8;border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;background:#22c55e}.bar.bad i{background:#dc2626}.bar.warn i{background:#d97706}
.irc{padding:6px 0;border-bottom:1px solid #eef2ee}.irv{text-align:right}table{width:100%;border-collapse:collapse}.tbl th,.tbl td,.dd td{padding:4px 6px;border-bottom:1px solid #eef2ee;text-align:left;font-size:11.5px}.tbl th{background:#f3f6f4}.tbl .r,.r{text-align:right}.tbl tr{break-inside:avoid}.t-green{color:#15803d}.t-red{color:#b91c1c}
.pgrp{background:#f0fbf3;border-left:5px solid #22c55e;border-radius:8px;padding:8px 10px;margin:12px 0 6px;break-after:avoid}.pgrp .gh{display:flex;justify-content:space-between}.pgrp .gh b{font-size:15px}.pgrp .gs{display:flex;gap:18px;margin-top:4px}
.prow{padding:6px 0;border-bottom:1px solid #eef2ee;break-inside:avoid}.pt{display:flex;gap:8px;align-items:center}.pb{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:4px}.pf{font-size:11px;color:#5b6b60}.pf b{color:#17201a;font-size:12.5px}
svg{max-width:100%;height:auto}.foot{margin-top:14px;color:#7a8a7f;font-size:10.5px;border-top:1px solid #d7e0d9;padding-top:6px}`;
function pdfOpen(title, body) {
  const logo = new URL('assets/icon.png', location.href).href, hoje = new Date().toLocaleDateString('pt-BR');
  const names = new Set((body.match(/var\((--[\w-]+)/g) || []).map(s => s.slice(4))), cs = getComputedStyle(document.documentElement);
  const fix = { '--txt': '#17201a', '--mut': '#5b6b60', '--line': '#d7e0d9', '--panel': '#ffffff', '--panel2': '#f3f6f4', '--bg': '#ffffff' };
  const vars = [...names].map(n => `${n}:${fix[n] || cs.getPropertyValue(n).trim() || '#22c55e'}`).join(';');
  const head = `<div class="hd"><img src="${logo}" alt=""><div><b>Controlei7 · Gestão Inteligente</b><small>Seu controle financeiro pessoal: lançamentos, planejamento, metas e calculadoras,<br>sincronizado com a sua planilha do Google.</small></div><div class="dt">Gerado em<br><b>${hoje}</b></div></div>`;
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(title)} — Controlei7</title><style>:root{${vars}}${PDF_CSS}</style></head><body><table class="pg"><thead><tr><td>${head}</td></tr></thead><tbody><tr><td>${body}<div class="foot">Documento gerado pelo Controlei7 em ${hoje}. Valores estimados a partir dos lançamentos registrados; não substitui extratos oficiais nem recomendação financeira.</div></td></tr></tbody></table></body></html>`;
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
  const go = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); setTimeout(() => w.print(), 400); } } setTimeout(() => f.remove(), 60000); };
  const im = f.contentDocument.querySelector('img'); im && !im.complete ? (im.onload = im.onerror = go) : setTimeout(go, 200);
  toast('Na janela de impressão, escolha "Salvar como PDF"');
}
function pdfFiltro() {
  const f = S.f, p = []; if (f.ano) p.push(f.ano); if (f.mes !== '') p.push(MESES[f.mes][0].toUpperCase() + MESES[f.mes].slice(1)); if (f.tipo) p.push(f.tipo); if (f.cat) p.push(f.cat);
  if (f.de) p.push('de ' + fmtD(f.de)); if (f.ate) p.push('até ' + fmtD(f.ate)); if (f.q) p.push('busca "' + f.q + '"'); return p.join(' · ') || 'Todos os lançamentos';
}
function pagePdf() {
  const r = S.route, nome = ROUTES[r][1], v = $('#view'); let sub = '', body;
  if (r === 'lanc') {
    const L = applyFilters(S.tx).sort((a, b) => b.data.localeCompare(a.data)), rec = sum(L.filter(t => t.tipo === 'Receita')), des = sum(L.filter(isDesp)); sub = pdfFiltro();
    body = `<div class="kpis"><div class="kpi"><div class="l">Lançamentos</div><div class="v">${L.length}</div></div><div class="kpi"><div class="l">Receitas</div><div class="v t-green">${brl(rec)}</div></div><div class="kpi"><div class="l">Despesas</div><div class="v t-red">${brl(des)}</div></div><div class="kpi"><div class="l">Resultado</div><div class="v">${brl(rec - des)}</div></div></div>
    <table class="tbl"><thead><tr><th>Data</th><th>Tipo</th><th>Favorecido</th><th>Categoria</th><th>Forma</th><th class="r">Valor</th></tr></thead><tbody>${L.map(t => `<tr><td>${fmtD(t.data)}</td><td>${t.tipo}</td><td>${esc(t.favorecido)}</td><td>${esc(t.categoria)}</td><td>${esc(t.forma)}</td><td class="r ${t.tipo === 'Receita' ? 't-green' : ''}">${brl(t.valor)}</td></tr>`).join('')}</tbody></table>`;
  } else {
    sub = r === 'plan' ? `${MESES[S.plMes][0].toUpperCase() + MESES[S.plMes].slice(1)} de ${S.plAno}` : r === 'geral' ? pdfFiltro() : (S.balAno || 'Todos os anos');
    const c = v.cloneNode(true);
    c.querySelectorAll('button,.filters,.mnav,.gcard,.acts,.noprint,script').forEach(x => x.remove());
    c.querySelectorAll('input,select').forEach(x => { const t = x.tagName === 'SELECT' ? (x.options[x.selectedIndex] || {}).text : x.value; x.replaceWith(Object.assign(document.createElement('b'), { textContent: t || '—' })); });
    body = c.innerHTML;
  }
  pdfOpen(nome, `<h1>${ROUTES[r][0]} ${esc(nome)}</h1><p class="sub">${esc(sub)}</p>${body}`);
}
function updatePdfBtn() { const b = $('#btnPdf'); if (b) b.hidden = !['geral', 'lanc', 'plan', 'balanco'].includes(S.route); }
document.addEventListener('click', e => { if (e.target.closest('#btnPdf')) pagePdf(); });

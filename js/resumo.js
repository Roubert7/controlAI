/* ===== Resumo mensal: no 1º acesso de cada mês mostra como foi o mês anterior (receitas, despesas, melhorias e economias) ===== */
const ymAdd = (ym, n) => { const d = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const ymNow = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
const ymNome = ym => { const m = MESES[+ym.slice(5, 7) - 1]; return m[0].toUpperCase() + m.slice(1) + ' de ' + ym.slice(0, 4); };
const RS = { sel: '' };
function resumoCalc(ym) {
  const mt = k => S.tx.filter(t => t.data.startsWith(k)), T = mt(ym), y = ym.slice(0, 4), m = +ym.slice(5, 7) - 1;
  const R = sum(T.filter(t => t.tipo === 'Receita')), D = sum(T.filter(isDesp)), I = sum(T.filter(t => t.tipo === 'Poupança')), saldo = R - D;
  const prev = mt(ymAdd(ym, -1)), Rp = sum(prev.filter(t => t.tipo === 'Receita')), Dp = sum(prev.filter(isDesp));
  const cat = (L) => { const o = {}; L.filter(isDesp).forEach(t => o[t.categoria] = (o[t.categoria] || 0) + t.valor); return o; };
  const byCat = cat(T), hist = [1, 2, 3].map(i => mt(ymAdd(ym, -i))).filter(l => l.length).map(cat), nh = hist.length;
  const avg = c => nh ? hist.reduce((s, h) => s + (h[c] || 0), 0) / nh : 0;
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const estouros = CATEGORIAS.filter(c => c.g !== 'Receitas').map(c => ({ c: c.n, real: byCat[c.n] || 0, b: budget(c.n, y, m) })).filter(x => x.b > 0 && x.real > x.b).map(x => ({ ...x, ex: x.real - x.b })).sort((a, b) => b.ex - a.ex);
  const planejado = sum(CATEGORIAS.filter(c => c.g !== 'Receitas'), c => budget(c.n, y, m));
  const subiu = cats.map(([c, v]) => ({ c, v, a: avg(c) })).filter(x => nh && x.a > 0 && x.v > x.a * 1.25 && x.v - x.a > 50).sort((a, b) => (b.v - b.a) - (a.v - a.b));
  const outros = T.filter(t => t.categoria === '🤷 Outros').length, taxa = R ? saldo / R * 100 : 0;
  // pontos a melhorar
  const pontos = [];
  if (saldo < 0) pontos.push(['🔴', `Você gastou ${brl(-saldo)} a mais do que recebeu. Fechar o mês no vermelho exige atenção.`]);
  estouros.slice(0, 3).forEach(x => pontos.push(['🟠', `${esc(catName(x.c))} passou ${brl(x.ex)} do planejado (${brl(x.real)} de ${brl(x.b)}).`]));
  subiu.slice(0, 2).forEach(x => pontos.push(['📈', `${esc(catName(x.c))} subiu ${Math.round((x.v / x.a - 1) * 100)}% em relação à média dos meses anteriores (${brl(x.a)} → ${brl(x.v)}).`]));
  if (R > 0 && saldo >= 0 && taxa < 10) pontos.push(['🐖', `Você guardou só ${taxa.toFixed(0)}% da receita. O ideal é chegar a pelo menos 10% a 20%.`]);
  if (outros) pontos.push(['🏷️', `${outros} lançamento${outros > 1 ? 's' : ''} sem categoria. Categorizar deixa os gráficos e o planejamento mais fiéis.`]);
  if (!planejado && D > 0) pontos.push(['🗓️', 'Você ainda não definiu o planejamento deste mês. Sem ele, o app não consegue avisar quando você passa do limite.']);
  // economias a fazer
  const econ = [], disc = cats.filter(([c]) => { const g = (CATEGORIAS.find(x => x.n === c) || {}).g; return g === 'Estilo de Vida'; }).slice(0, 2);
  disc.forEach(([c, v]) => econ.push(['✂️', `Reduzir 15% em ${esc(catName(c))} economiza ${brl(v * .15)} por mês (${brl(v * .15 * 12)} por ano).`]));
  const ass = cats.find(([c]) => /assinatura/i.test(c)); if (ass) econ.push(['📺', `Revise as assinaturas (${brl(ass[1])} no mês): cancele o que não usou.`]);
  if (saldo < 0) econ.push(['🎯', `Meta do próximo mês: cortar ${brl(-saldo)} para fechar no zero.`]);
  else if (saldo > 0) econ.push(['💰', `Sobraram ${brl(saldo)}. Separe pelo menos ${brl(Math.min(saldo, R * .1))} para suas metas.`]);
  try { const p = S.planos.map(pl => ({ pl, c: planCalc(pl) })).filter(x => x.c.falta > 0 && x.pl.aporte < x.c.need).sort((a, b) => (b.c.need - b.pl.aporte) - (a.c.need - a.pl.aporte))[0]; if (p) econ.push(['🎯', `A meta “${esc(p.pl.nome)}” precisa de ${brl(p.c.need)} por mês e o aporte atual é ${brl(p.pl.aporte)}.`]); } catch (e) { }
  return { ym, R, D, I, saldo, Rp, Dp, cats, estouros, planejado, pontos, econ: econ.slice(0, 4), n: T.length, taxa, dD: Dp ? (D / Dp - 1) * 100 : null, dR: Rp ? (R / Rp - 1) * 100 : null };
}
const rsVar = (v, upGood) => v == null ? '' : `<small class="${(v > 0) === !!upGood ? 't-green' : 't-red'}">${v > 0 ? '▲' : '▼'} ${Math.abs(v).toFixed(0)}% vs mês anterior</small>`;
function resumoHtml(ym, compact) {
  const c = resumoCalc(ym); if (!c.n) return '<div class="empty">Sem lançamentos neste mês.</div>';
  const top = c.cats.slice(0, 5), mx = top[0] ? top[0][1] : 1, lst = a => a.length ? a.map(([i, t]) => `<div class="rsi"><span>${i}</span><p>${t}</p></div>`).join('') : '<p class="t-mut">Nada a destacar. Bom trabalho! 🎉</p>';
  return `<div class="rsk"><div class="card kpi"><div class="l t-green">Receitas</div><div class="v">${brl(c.R)}</div>${rsVar(c.dR, true)}</div><div class="card kpi"><div class="l t-red">Despesas</div><div class="v">${brl(c.D)}</div>${rsVar(c.dD, false)}</div><div class="card kpi"><div class="l">Saldo do mês</div><div class="v ${c.saldo < 0 ? 't-red' : 't-green'}">${brl(c.saldo)}</div></div><div class="card kpi"><div class="l">Guardado</div><div class="v">${brl(c.I)}</div><small class="t-mut">${c.taxa.toFixed(0)}% da receita sobrou</small></div></div>
  ${top.length ? `<h4 class="rsh">Onde o dinheiro foi</h4>${top.map(([n, v]) => `<div class="rank-i"><span class="nm">${esc(catName(n))}</span><div class="bar"><i style="width:${v / mx * 100}%"></i></div><span class="v">${brl(v)}</span></div>`).join('')}` : ''}
  <h4 class="rsh">⚠️ Pontos que precisam melhorar</h4>${lst(c.pontos)}
  <h4 class="rsh">💡 Economias a fazer</h4>${lst(c.econ)}`;
}
function openResumo(ym) {
  ym = ym || ymAdd(ymNow(), -1); Store.set('resumo', { ult: ymNow() });
  modal(`<h2>📬 Resumo de ${ymNome(ym).split(' de ')[0].toLowerCase()}<button class="x" data-close>×</button></h2><p class="t-mut" style="margin:-8px 0 10px">${ymNome(ym)}</p><div class="rsbody">${resumoHtml(ym)}</div>
    <div class="mact"><button class="btn" data-r="resumo" data-close>Ver completo</button><button class="btn primary" data-close>Entendi</button></div>`, true);
}
function viewResumo() {
  const ms = [...new Set(S.tx.map(t => t.data.slice(0, 7)))].sort().reverse(); if (!ms.length) return '<div class="empty">Sem lançamentos ainda.</div>';
  const ym = ms.includes(RS.sel) ? RS.sel : (ms.includes(ymAdd(ymNow(), -1)) ? ymAdd(ymNow(), -1) : ms[0]);
  return `<div class="filters"><select class="sel" id="rsSel">${ms.map(m => `<option value="${m}" ${m === ym ? 'selected' : ''}>${ymNome(m)}</option>`).join('')}</select><span style="flex:1"></span><button class="btn" id="rsPdf">📥 Baixar PDF</button></div><div class="card rsbody">${resumoHtml(ym)}</div><small class="t-mut">Todo início de mês o app mostra o resumo do mês anterior automaticamente.</small>`;
}
document.addEventListener('change', e => { if (e.target.id === 'rsSel') { RS.sel = e.target.value; render(); } });
document.addEventListener('click', e => {
  if (!e.target.closest('#rsPdf')) return; const ym = $('#rsSel').value, c = resumoCalc(ym);
  const L = a => a.length ? `<ul>${a.map(([i, t]) => `<li>${i} ${t}</li>`).join('')}</ul>` : '<p>Nada a destacar.</p>';
  pdfOpen('Resumo ' + ymNome(ym), `<h1>📬 Resumo mensal</h1><p class="sub">${ymNome(ym)}</p>` + pdfSum(`Em <b>${ymNome(ym)}</b> você recebeu <b>${brl(c.R)}</b> e gastou <b>${brl(c.D)}</b>, com saldo ${c.saldo >= 0 ? 'positivo' : 'negativo'} de <b>${brl(c.saldo)}</b>.`) + `<div class="kpis">${pdfK('Receitas', brl(c.R), 't-green')}${pdfK('Despesas', brl(c.D), 't-red')}${pdfK('Saldo', brl(c.saldo), c.saldo < 0 ? 't-red' : 't-green')}${pdfK('Guardado', brl(c.I))}</div><h2>Maiores despesas</h2>` + pdfDonut('Para onde foi o dinheiro', c.cats.slice(0, 7).map(([n, v]) => ({ l: catName(n), v }))) + pdfTbl(['Categoria', 'Valor', '% das despesas'], c.cats.slice(0, 8).map(([n, v]) => pdfTr([esc(catName(n)), brl(v), pdfPct(v, c.D)]))) + `<h2>Pontos que precisam melhorar</h2>${L(c.pontos)}<h2>Economias a fazer</h2>${L(c.econ)}`);
});
/* abre sozinho no 1º acesso do mês (quando há dados do mês anterior) */
let _rsTry = false;
function resumoAuto() {
  if (_rsTry || !S.tx || !S.tx.length) return; _rsTry = true;
  const st = Store.get('resumo', {}), now = ymNow(); if (st.ult === now) return;
  const prev = ymAdd(now, -1); if (!S.tx.some(t => t.data.startsWith(prev))) { Store.set('resumo', { ult: now }); return; }
  let n = 0; const t = setInterval(() => { if (++n > 30) return clearInterval(t); if (!$('#modalRoot').innerHTML.trim() && !$('#authRoot') && !(typeof TOUR !== 'undefined' && TOUR)) { clearInterval(t); openResumo(prev); } }, 1200);
}

/* ===== Calculadoras inteligentes: comum, churrasco/festa, rendimento real (CDB×Tesouro×Poupança, CLT×PJ), viagem/combustível ===== */
const CALC_TABS = [['comum', '🧮', 'Comum'], ['chu', '🍖', 'Churrasco / Festa'], ['inv', '📈', 'Rendimento real'], ['fin', '🏦', 'Financiamento'], ['clt', '💼', 'CLT × PJ'], ['via', '⛽', 'Viagem / Combustível']];
const CALC = { tab: 'comum', expr: '', res: '', hist: [], chu: { modo: 'churrasco', h: 8, m: 6, c: 4, beb: 60, hrs: 5, price: {} } };
const cv = id => { let s = String((document.getElementById(id) || {}).value || 0).trim().replace(/[R$\s]/g, ''); if (!/,/.test(s) && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); return parseBR(s); };
const fld = (id, label, val, ex = '') => `<div class="fld"><label>${label}</label><input class="inp" id="${id}" inputmode="decimal" value="${val}" ${ex}></div>`;
const num1 = (n, d = 1) => n.toLocaleString('pt-BR', { maximumFractionDigits: d, minimumFractionDigits: 0 });

function viewCalc() {
  const V = { comum: calcComum, chu: calcChu, inv: calcInv, fin: calcFin, clt: calcClt, via: calcVia };
  setTimeout(calcRun, 0);
  return `<div class="mnav cfgtabs">${CALC_TABS.map(([k, i, l]) => `<button data-cx="${k}" class="${k === CALC.tab ? 'on' : ''}">${i} ${l}</button>`).join('')}</div><div class="cfgbox" id="calcbox">${V[CALC.tab]()}</div>`;
}
function calcRun() {
  const r = document.getElementById('cres'); if (!r) return;
  const R = { chu: runChu, inv: runInv, fin: runFin, clt: runClt, via: runVia }[CALC.tab]; if (R) { try { r.innerHTML = R() + '<div style="margin-top:12px"><button class="btn sm primary" data-cpdf>📥 Baixar PDF</button></div>'; } catch (e) { r.innerHTML = '<div class="empty">Preencha os campos.</div>'; } }
}

/* ---------- 1) calculadora comum ---------- */
function calcComum() {
  const keys = ['C', '⌫', '(', ')', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', ',', '%', '+'];
  return `<div class="card calc"><div class="cdisp"><small id="cexp">${esc(CALC.expr || '')}</small><b id="cout">${esc(CALC.res || '0')}</b></div>
  <div class="ckeys">${keys.map(k => `<button class="ck ${/[÷×−+]/.test(k) ? 'op' : ''} ${k === 'C' ? 'clr' : ''}" data-ck="${k}">${k}</button>`).join('')}<button class="ck eq" data-ck="=">=</button></div>
  <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm" data-ck="use">➕ Usar como novo lançamento</button><button class="btn sm" data-ck="copy">📋 Copiar resultado</button></div>
  ${CALC.hist.length ? `<div class="chist">${CALC.hist.slice(-5).reverse().map(h => `<div><span class="t-mut">${esc(h[0])}</span> = <b>${esc(h[1])}</b></div>`).join('')}</div>` : ''}</div>`;
}
function calcEval(expr) {
  let e = expr.replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/(\d+(\.\d+)?)%/g, '($1/100)');
  if (!/^[0-9+\-*/().\s]+$/.test(e)) throw new Error('inválido'); const v = Function('"use strict";return (' + e + ')')(); if (!isFinite(v)) throw new Error('inválido'); return v;
}
function calcKey(k) {
  if (k === 'C') { CALC.expr = ''; CALC.res = ''; } else if (k === '⌫') CALC.expr = CALC.expr.slice(0, -1);
  else if (k === '=') { try { const v = calcEval(CALC.expr), t = num1(+v.toFixed(8), 8); CALC.hist.push([CALC.expr, t]); CALC.res = t; CALC.expr = String(+v.toFixed(8)).replace('.', ','); } catch (e) { CALC.res = 'Erro'; } }
  else if (k === 'copy') { navigator.clipboard && navigator.clipboard.writeText(CALC.res || ''); return toast('Resultado copiado'); }
  else if (k === 'use') { let v; try { v = calcEval(CALC.expr || CALC.res || '0'); } catch (e) { v = 0; } return openForm({ tipo: 'Despesa', data: isoLocal(new Date()), forma: FORMAS[0], valor: +v.toFixed(2) || '', categoria: '', favorecido: '', transacao: 'Outros' }); }
  else CALC.expr += k;
  if (k !== '=') { try { CALC.res = CALC.expr ? num1(+calcEval(CALC.expr).toFixed(8), 8) : ''; } catch (e) { /* ainda incompleto */ } }
  render();
}

/* ---------- 2) churrasco / festa + lista de compras ---------- */
const CHU_ITEMS = {
  churrasco: (a, c, p, h, L) => { const carne = a * .4 + c * .2; return [['bov', 'Carne bovina (picanha, contrafilé…)', carne * .5, 'kg', 45], ['fra', 'Frango (coxa/asa)', carne * .25, 'kg', 18], ['lin', 'Linguiça', carne * .25, 'kg', 22], ['pao', 'Pão de alho', a * 1.5 + c, 'un', 2.5], ['far', 'Farofa pronta / farinha', p * .05, 'kg', 15], ['vin', 'Vinagrete (tomate, cebola, pimentão)', p * .06, 'kg', 10], ['car', 'Carvão', Math.max(2, carne), 'kg', 8], ['sal', 'Sal grosso', Math.max(1, p / 10 * .5), 'kg', 5], ['cer', 'Cerveja', p === 0 ? 0 : L.beb * h * .3, 'L', 9], ['ref', 'Refrigerante / suco', a * 1 + c * .7, 'L', 6], ['agu', 'Água', p * .5, 'L', 2.5], ['gel', 'Gelo', p * .5, 'kg', 2]]; },
  festa: (a, c, p, h, L) => [['sal', 'Salgadinhos', p * Math.min(18, 6 + L.hrs * 2), 'un', .45], ['doc', 'Docinhos', p * 5, 'un', 1.2], ['bol', 'Bolo', p * .1, 'kg', 70], ['cer', 'Cerveja', L.beb * h * .3, 'L', 9], ['ref', 'Refrigerante / suco', a * 1 + c * 1.2, 'L', 6], ['agu', 'Água', p * .4, 'L', 2.5], ['gel', 'Gelo', p * .7, 'kg', 2], ['cop', 'Copos descartáveis', p * 3, 'un', .12], ['pra', 'Pratos e talheres', p * 2, 'un', .35], ['gua', 'Guardanapos', p * 5, 'un', .05]],
};
function calcChu() {
  const c = CALC.chu, items = CHU_ITEMS[c.modo](1, 1, 2, 1, c);
  return `<div class="card"><div class="seg" style="max-width:300px;margin-bottom:12px"><button class="${c.modo === 'churrasco' ? 'on' : ''}" data-cm="churrasco">🍖 Churrasco</button><button class="${c.modo === 'festa' ? 'on' : ''}" data-cm="festa">🎉 Festa</button></div>
  <div class="fr">${fld('ch_h', 'Homens', c.h)}${fld('ch_m', 'Mulheres', c.m)}</div><div class="fr">${fld('ch_c', 'Crianças', c.c)}${fld('ch_b', '% de adultos que bebem álcool', c.beb)}</div>${fld('ch_t', 'Duração (horas)', c.hrs)}
  <details style="margin-top:6px"><summary class="t-mut" style="cursor:pointer">💲 Ajustar preços (opcional)</summary><div class="fr" style="margin-top:8px">${items.map(([id, n, , u, pr]) => fld('chp_' + id, `${n} (R$/${u})`, String(c.price[id] ?? pr).replace('.', ','))).join('')}</div></details></div>
  <div id="cres"></div>`;
}
function chuCalc() {
  const c = CALC.chu; c.h = cv('ch_h'); c.m = cv('ch_m'); c.c = cv('ch_c'); c.beb = Math.min(100, cv('ch_b')); c.hrs = cv('ch_t') || 1;
  const ad = c.h + c.m, p = ad + c.c, drinkers = ad * c.beb / 100;
  const lista = CHU_ITEMS[c.modo](ad, c.c, p, c.hrs, { ...c, beb: drinkers });
  return { p, lista: lista.map(([id, n, q, u, pr]) => { const price = cv('chp_' + id) || pr; c.price[id] = price; const qq = u === 'un' ? Math.ceil(q) : Math.ceil(q * 10) / 10; return { id, n, q: qq, u, price, tot: qq * price }; }).filter(i => i.q > 0) };
}
function runChu() {
  const { p, lista } = chuCalc(), tot = sum(lista, i => i.tot); if (!p) return '<div class="empty">Informe quantas pessoas vão.</div>';
  return `<div class="kpis" style="margin:14px 0"><div class="card kpi"><div class="l">Pessoas</div><div class="v">${p}</div></div><div class="card kpi"><div class="l">Custo estimado</div><div class="v">${brl(tot)}</div></div><div class="card kpi"><div class="l">Por pessoa</div><div class="v">${brl(tot / p)}</div></div></div>
  <div class="card"><h3>🛒 Lista de compras</h3>${lista.map(i => `<div class="crow"><div class="cmid"><b>${esc(i.n)}</b><small class="t-mut">${num1(i.q)} ${i.u} × ${brl(i.price)}</small></div><b>${brl(i.tot)}</b></div>`).join('')}
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn sm primary" data-cexp="share">📤 Compartilhar</button><button class="btn sm" data-cexp="copy">📋 Copiar</button><button class="btn sm" data-cexp="txt">📥 Baixar .txt</button><button class="btn sm" data-cexp="csv">📊 Baixar .csv</button><button class="btn sm" data-cexp="wa">💬 WhatsApp</button><button class="btn sm" data-cexp="use">➕ Lançar custo</button></div></div>`;
}
function chuText() {
  const { p, lista } = chuCalc(), tot = sum(lista, i => i.tot);
  return `🛒 Lista de compras — ${CALC.chu.modo === 'festa' ? 'Festa' : 'Churrasco'} (${p} pessoas)\n\n` + lista.map(i => `• ${i.n}: ${num1(i.q)} ${i.u}  (${brl(i.tot)})`).join('\n') + `\n\nTotal estimado: ${brl(tot)} (${brl(tot / p)} por pessoa)`;
}
function chuExport(k) {
  const t = chuText(), dl = (name, data, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click(); };
  if (k === 'copy') { navigator.clipboard && navigator.clipboard.writeText(t); toast('Lista copiada ✔'); }
  else if (k === 'txt') dl('lista-de-compras.txt', t, 'text/plain');
  else if (k === 'csv') { const { lista } = chuCalc(); dl('lista-de-compras.csv', '﻿Item;Quantidade;Unidade;Preço unitário;Total\n' + lista.map(i => [i.n, String(i.q).replace('.', ','), i.u, String(i.price).replace('.', ','), i.tot.toFixed(2).replace('.', ',')].join(';')).join('\n'), 'text/csv'); }
  else if (k === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  else if (k === 'share') { navigator.share ? navigator.share({ title: 'Lista de compras', text: t }).catch(() => { }) : (navigator.clipboard && navigator.clipboard.writeText(t), toast('Lista copiada — cole onde quiser')); }
  else if (k === 'use') { const { lista } = chuCalc(); openForm({ tipo: 'Despesa', data: isoLocal(new Date()), forma: FORMAS[0], valor: +sum(lista, i => i.tot).toFixed(2), categoria: '', favorecido: CALC.chu.modo === 'festa' ? 'Festa' : 'Churrasco', transacao: 'Outros' }); }
}

/* ---------- 3) rendimento real: CDB × Tesouro × Poupança × LCI ---------- */
function calcInv() {
  return `<div class="card"><div class="fr">${fld('iv_v', 'Valor inicial (R$)', '5.000')}${fld('iv_a', 'Aporte mensal (R$)', '500')}</div><div class="fr">${fld('iv_n', 'Prazo (meses)', '24')}${fld('iv_s', 'Selic (% ao ano)', '14,5')}</div>
  <div class="fr">${fld('iv_c', 'CDB: % do CDI', '100')}${fld('iv_l', 'LCI/LCA: % do CDI', '90')}</div>${fld('iv_i', 'Inflação esperada (IPCA % ao ano)', '4,5')}
  <small class="t-mut">Atualize a Selic para a taxa vigente. IR regressivo (22,5% até 180 dias → 15% acima de 2 anos) calculado por aporte; Tesouro Selic com 0,20% a.a. de custódia da B3. É uma estimativa — não é recomendação de investimento.</small></div><div id="cres"></div>`;
}
function runInv() {
  const V = cv('iv_v'), A = cv('iv_a'), n = Math.max(1, Math.round(cv('iv_n'))), selic = cv('iv_s'), cdi = selic - 0.1, ipca = cv('iv_i');
  const rm = aa => Math.pow(1 + aa / 100, 1 / 12) - 1, irTax = age => age * 30 <= 180 ? .225 : age * 30 <= 360 ? .2 : age * 30 <= 720 ? .175 : .15;
  const sim = (r, ir) => { const dep = [[V, n]]; for (let t = 1; t <= n; t++) dep.push([A, n - t]); let inv = 0, bruto = 0, imp = 0; dep.forEach(([d, age]) => { const g = d * (Math.pow(1 + r, age) - 1); inv += d; bruto += d + g; if (ir) imp += g * irTax(age); }); return { inv, bruto, imp, liq: bruto - imp }; };
  const pouRate = selic > 8.5 ? rm(selic * .7) : Math.pow(1.005, 1) - 1;
  const opts_ = [['🐖 Poupança', sim(pouRate, false), 'Isenta de IR'], ['🏦 CDB ' + cv('iv_c') + '% CDI', sim(rm(cdi * cv('iv_c') / 100), true), 'IR regressivo'], ['🇧🇷 Tesouro Selic', sim(rm(selic - .2), true), 'IR + custódia B3'], ['🌾 LCI/LCA ' + cv('iv_l') + '% CDI', sim(rm(cdi * cv('iv_l') / 100), false), 'Isenta de IR']]
    .map(([n_, s, d]) => ({ n: n_, d, ...s, real: s.liq / Math.pow(1 + ipca / 100, n / 12) })).sort((a, b) => b.liq - a.liq), top = opts_[0].liq;
  return `<div class="card insight" style="margin:14px 0"><div class="e">🏆</div><div><b>${esc(opts_[0].n)} rende mais no prazo</b><span class="t-mut">Você investe ${brl(opts_[0].inv)} e termina com ${brl(opts_[0].liq)} líquidos — ${brl(opts_[0].liq - opts_[opts_.length - 1].liq)} a mais que a pior opção.</span></div></div>
  <div class="card">${opts_.map(o => `<div class="irc"><div class="irt"><b>${esc(o.n)}</b><small class="t-mut">${o.d}</small></div><div class="bar"><i style="width:${o.liq / top * 100}%"></i></div><div class="irv"><b>${brl(o.liq)}</b><small class="t-mut">lucro ${brl(o.liq - o.inv)} · IR ${brl(o.imp)}</small><small class="${o.real >= o.inv ? 't-green' : 't-red'}">real (sem inflação): ${brl(o.real)}</small></div></div>`).join('')}</div>`;
}

/* ---------- 4) CLT × PJ ---------- */
function inss(b) { const F = [[1621, .075], [2902.84, .09], [4354.27, .12], [8475.55, .14]]; let t = 0, ant = 0; F.forEach(([lim, a]) => { if (b > ant) t += (Math.min(b, lim) - ant) * a; ant = lim; }); return t; }
function irrf(base, bruto) {
  const T = [[2428.8, 0, 0], [2826.65, .075, 182.16], [3751.05, .15, 394.16], [4664.68, .225, 675.49], [Infinity, .275, 908.73]], f = T.find(x => base <= x[0]);
  let imp = Math.max(0, base * f[1] - f[2]); if (bruto <= 5000) imp = 0; else if (bruto <= 7350) imp = Math.max(0, imp - Math.max(0, 978.62 - .133145 * bruto)); return imp;
}
function calcClt() {
  return `<div class="card"><h3>💼 CLT</h3><div class="fr">${fld('cl_b', 'Salário bruto (R$)', '8.000')}${fld('cl_x', 'Benefícios/mês (VR, plano…)', '1.200')}</div>${fld('cl_d', 'Dependentes (IR)', '0')}
  <h3 style="margin-top:14px">🧾 PJ</h3><div class="fr">${fld('cl_f', 'Faturamento mensal (R$)', '12.000')}${fld('cl_a', 'Imposto do Simples (%)', '6')}</div><div class="fr">${fld('cl_c', 'Contador e taxas (R$/mês)', '350')}${fld('cl_p', 'Pró-labore (R$)', '1.621')}</div>
  <label class="nrow" style="margin-top:6px"><span class="tgl"><input type="checkbox" id="cl_k" checked><i></i></span><div><b>Tiro 30 dias de férias sem faturar</b></div></label>
  <small class="t-mut">Tabelas de INSS/IR de 2026 (estimativa; IR com isenção até R$ 5 mil). CLT inclui 13º, férias + 1/3 e FGTS. Confirme com seu contador.</small></div><div id="cres"></div>`;
}
function runClt() {
  const B = cv('cl_b'), X = cv('cl_x'), dep = cv('cl_d'), F = cv('cl_f'), al = cv('cl_a') / 100, ct = cv('cl_c'), pl = cv('cl_p'), fer = document.getElementById('cl_k').checked;
  const i = inss(B), ir = irrf(B - i - dep * 189.59 > B - 564.8 ? Math.max(0, B - 564.8) : Math.max(0, B - i - dep * 189.59), B), liq = B - i - ir;
  const anual = liq * 12 + liq + (B / 3) * (liq / B) + B * .08 * 13 + X * 12, cltEq = anual / 12;
  const pjLiq = F - F * al - ct - Math.min(pl, 8475.55) * .11, pjEq = fer ? pjLiq * 11 / 12 : pjLiq, need = ((cltEq * (fer ? 12 / 11 : 1)) + ct + Math.min(pl, 8475.55) * .11) / (1 - al);
  const win = pjEq > cltEq;
  return `<div class="card insight" style="margin:14px 0"><div class="e">${win ? '💼' : '🧑‍💼'}</div><div><b>${win ? 'PJ compensa' : 'CLT compensa'} neste cenário</b><span class="t-mut">Diferença de ${brl(Math.abs(pjEq - cltEq))}/mês em valor equivalente. Para o PJ empatar com o CLT, o faturamento precisa ser de cerca de <b>${brl(need)}</b>/mês.</span></div></div>
  <div class="grid cols2"><div class="card"><h3>CLT</h3>${[['Salário bruto', brl(B)], ['INSS', '− ' + brl(i)], ['IRRF', '− ' + brl(ir)], ['Líquido do mês', brl(liq)], ['Benefícios', brl(X)], ['FGTS (8%, mensal)', brl(B * .08)], ['13º + férias (mensal)', brl((liq + B / 3 * liq / B) / 12)]].map(([a, b]) => `<div class="ln"><span>${a}</span><b>${b}</b></div>`).join('')}<div class="ln"><span><b>Equivalente mensal</b></span><b class="${win ? '' : 't-green'}">${brl(cltEq)}</b></div></div>
  <div class="card"><h3>PJ</h3>${[['Faturamento', brl(F)], ['Simples', '− ' + brl(F * al)], ['Contador e taxas', '− ' + brl(ct)], ['INSS do pró-labore', '− ' + brl(Math.min(pl, 8475.55) * .11)], ['Líquido do mês', brl(pjLiq)], ['Sem férias pagas', fer ? '× 11/12' : 'não considerado']].map(([a, b]) => `<div class="ln"><span>${a}</span><b>${b}</b></div>`).join('')}<div class="ln"><span><b>Equivalente mensal</b></span><b class="${win ? 't-green' : ''}">${brl(pjEq)}</b></div></div></div>`;
}

/* ---------- 5) viagem e combustível ---------- */
function calcVia() {
  return `<div class="card"><div class="fr">${fld('vi_e', 'Preço do etanol (R$/L)', '4,20')}${fld('vi_g', 'Preço da gasolina (R$/L)', '6,10')}</div><div class="fr">${fld('vi_k', 'Consumo com gasolina (km/L)', '12')}${fld('vi_ke', 'Consumo com etanol (km/L)', '8,4')}</div>
  <div class="fr">${fld('vi_d', 'Distância só de ida (km)', '300')}${fld('vi_p', 'Pedágios no total (R$)', '45')}</div><div class="fr">${fld('vi_n', 'Pessoas no carro', '2')}${fld('vi_o', 'Outros gastos (alimentação, estacionamento) R$', '80')}</div>
  <label class="nrow"><span class="tgl"><input type="checkbox" id="vi_v" checked><i></i></span><div><b>Ida e volta</b></div></label></div><div id="cres"></div>`;
}
function runVia() {
  const pe = cv('vi_e'), pg = cv('vi_g'), kg = cv('vi_k'), ke = cv('vi_ke') || kg * .7, d = cv('vi_d') * (document.getElementById('vi_v').checked ? 2 : 1), ped = cv('vi_p'), n = Math.max(1, cv('vi_n')), ou = cv('vi_o');
  const rel = pe / pg * 100, ce = pe / ke, cg = pg / kg, best = ce < cg ? 'etanol' : 'gasolina', lb = d / (best === 'etanol' ? ke : kg), cb = lb * (best === 'etanol' ? pe : pg), co = d / (best === 'etanol' ? kg : ke) * (best === 'etanol' ? pg : pe), tot = cb + ped + ou;
  return `<div class="card insight" style="margin:14px 0"><div class="e">${best === 'etanol' ? '🌽' : '⛽'}</div><div><b>Abasteça com ${best}</b><span class="t-mut">O etanol custa ${num1(rel)}% do preço da gasolina (regra dos 70%) e, com o consumo informado, o km sai a ${brl(ce)} no etanol contra ${brl(cg)} na gasolina. Economia de ${brl(Math.abs(co - cb))} na viagem.</span></div></div>
  <div class="kpis"><div class="card kpi"><div class="l">Distância</div><div class="v">${num1(d, 0)} km</div></div><div class="card kpi"><div class="l">Combustível</div><div class="v">${brl(cb)}</div><small>${num1(lb)} litros</small></div><div class="card kpi"><div class="l">Total da viagem</div><div class="v">${brl(tot)}</div></div><div class="card kpi"><div class="l">Por pessoa</div><div class="v">${brl(tot / n)}</div></div></div>
  <div style="margin-top:12px"><button class="btn primary" data-cvia="1">➕ Lançar ${brl(tot)} como gasto de viagem</button></div>`;
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-cx]'); if (t) { CALC.tab = t.dataset.cx; render(); return; }
  const k = e.target.closest('[data-ck]'); if (k) return calcKey(k.dataset.ck);
  const m = e.target.closest('[data-cm]'); if (m) { chuCalc(); CALC.chu.modo = m.dataset.cm; CALC.chu.price = {}; render(); return; }
  const x = e.target.closest('[data-cexp]'); if (x) return chuExport(x.dataset.cexp);
  if (e.target.closest('[data-cvia]')) { const tot = parseBR((document.querySelector('#cres .kpis .kpi:nth-child(3) .v') || {}).textContent || 0); openForm({ tipo: 'Despesa', data: isoLocal(new Date()), forma: FORMAS[0], valor: tot, categoria: (CATEGORIAS.find(c => /viagem|combust/i.test(c.n)) || {}).n || '', favorecido: 'Viagem', transacao: 'Outros' }); }
});
document.addEventListener('input', e => { if (e.target.closest('#calcbox') && S.route === 'calc') calcRun(); });
document.addEventListener('change', e => { if (e.target.closest('#calcbox') && e.target.type === 'checkbox') calcRun(); });
document.addEventListener('keydown', e => {
  if (S.route !== 'calc' || CALC.tab !== 'comum' || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || document.querySelector('.ov')) return;
  const m = { '*': '×', '/': '÷', '-': '−', Enter: '=', Backspace: '⌫', Escape: 'C', '.': ',' }[e.key] || e.key; if (/^[0-9+,%()=×÷−⌫C]$/.test(m)) { e.preventDefault(); calcKey(m); }
});

/* ---------- 6) simulador de financiamento: veículo, imóvel, aluguel × compra, empréstimo ---------- */
const FIN_DEF = {
  veic: { v: '80.000', e: '20.000', n: '48', i: '1,8', u: 'm', t: '2,5', c: '1', s: '0', x: '0', sys: 'price' },
  imo: { v: '400.000', e: '80.000', n: '360', i: '11,5', u: 'a', t: '0', c: '4', s: '100', x: '0', sys: 'sac' },
  emp: { v: '20.000', e: '0', n: '36', i: '3', u: 'm', t: '3', c: '0', s: '0', x: '0', sys: 'price' },
  rent: { v: '400.000', e: '80.000', n: '240', i: '11,5', u: 'a', t: '0', c: '4', s: '100', x: '0', sys: 'sac', al: '2.200', rj: '5', vl: '5', rd: '9' },
};
const FIN_TIPOS = [['veic', '🚗 Veículo'], ['imo', '🏠 Imóvel'], ['rent', '🔑 Alugar × Comprar'], ['emp', '💳 Empréstimo']];
CALC.fin = { tipo: 'veic' };
function calcFin() {
  setTimeout(finLoadBanks, 0);
  const t = CALC.fin.tipo, d = FIN_DEF[t], nm = { veic: 'do veículo', imo: 'do imóvel', rent: 'do imóvel', emp: 'desejado' }[t];
  return `<div class="card"><div class="seg fin" style="margin-bottom:12px">${FIN_TIPOS.map(([k, l]) => `<button class="${k === t ? 'on' : ''}" data-ft="${k}">${l}</button>`).join('')}</div>
  ${t === 'rent' || t === 'imo' || t === 'veic' || t === 'emp' ? '<div class="fld"><label>🏦 Banco (busca a taxa no Banco Central)</label><select class="sel" id="fn_b"><option>Carregando bancos…</option></select><small class="t-mut" id="fn_bsrc"></small></div>' : ''}
  <div class="fr">${fld('fn_v', t === 'emp' ? 'Valor do empréstimo (R$)' : 'Valor ' + nm + ' (R$)', d.v)}${fld('fn_e', t === 'emp' ? 'Já tenho (R$)' : 'Entrada (R$)', d.e)}</div>
  <div class="fr">${fld('fn_n', 'Prazo (meses)', d.n)}${fld('fn_i', 'Taxa de juros (%)', d.i)}</div>
  <div class="fr"><div class="fld"><label>Taxa é</label><select class="sel" id="fn_u"><option value="m" ${d.u === 'm' ? 'selected' : ''}>% ao mês</option><option value="a" ${d.u === 'a' ? 'selected' : ''}>% ao ano</option></select></div>
  <div class="fld"><label>Sistema</label><select class="sel" id="fn_s"><option value="price" ${d.sys === 'price' ? 'selected' : ''}>Price (parcela fixa)</option><option value="sac" ${d.sys === 'sac' ? 'selected' : ''}>SAC (parcela cai)</option></select></div></div>
  <div class="fr">${fld('fn_t', 'Tarifas/IOF (% do financiado)', d.t)}${fld('fn_c', 'Custos à vista: ITBI, cartório, registro (% do bem)', d.c)}</div>
  <div class="fr">${fld('fn_m', 'Seguros e tarifas mensais (R$)', d.s)}${fld('fn_x', 'Amortização extra por mês (R$)', d.x)}</div>
  ${t === 'rent' ? `<h3 style="margin:12px 0 6px">🔑 Alugar</h3><div class="fr">${fld('fn_al', 'Aluguel mensal (R$)', d.al)}${fld('fn_rj', 'Reajuste do aluguel (% ao ano)', d.rj)}</div><div class="fr">${fld('fn_vl', 'Valorização do imóvel (% ao ano)', d.vl)}${fld('fn_rd', 'Rendimento do dinheiro investido (% ao ano, líquido)', d.rd)}</div>` : ''}
  <small class="t-mut">Estimativa para comparar cenários — não considera TR, variação de taxa nem regras específicas do banco. Confirme o CET na proposta.</small></div><div id="cres"></div>`;
}
const finRate = (i, u) => u === 'a' ? Math.pow(1 + i / 100, 1 / 12) - 1 : i / 100;
function finSim(P, i, n, sys, seg, extra) {
  const rows = []; let bal = P, tj = 0, tp = 0, k = 0; const am = P / n, pmt0 = i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n;
  while (bal > 0.005 && k < n) {
    k++; const j = bal * i; let a = sys === 'sac' ? am : pmt0 - j, par = a + j; a = Math.min(bal, a + extra); par = a + j; bal -= a; tj += j; tp += par + seg; rows.push({ k, par: par + seg, j, a, bal: Math.max(0, bal) });
  }
  return { rows, meses: k, juros: tj, total: tp, p1: rows[0].par, pU: rows[rows.length - 1].par };
}
function finCET(P, rows, tarifa) { // TIR mensal dos fluxos
  const f = r => -(P - tarifa) + rows.reduce((s, x) => s + x.par / Math.pow(1 + r, x.k), 0); let lo = 0, hi = 1;
  for (let q = 0; q < 80; q++) { const m = (lo + hi) / 2; f(m) > 0 ? lo = m : hi = m; } return Math.pow(1 + lo, 12) - 1;
}
function runFin() {
  const t = CALC.fin.tipo, V = cv('fn_v'), E = cv('fn_e'), n = Math.max(1, Math.round(cv('fn_n'))), i = finRate(cv('fn_i'), document.getElementById('fn_u').value), sys = document.getElementById('fn_s').value,
    tf = cv('fn_t') / 100, cc = cv('fn_c') / 100, seg = cv('fn_m'), ex = cv('fn_x'), P = Math.max(0, V - E);
  if (!P) return '<div class="empty">Informe um valor maior que a entrada.</div>';
  const tarifa = P * tf, custos = V * cc, A = finSim(P, i, n, sys, seg, ex), B = finSim(P, i, n, 'price', seg, 0), C = finSim(P, i, n, 'sac', seg, 0), sem = finSim(P, i, n, sys, seg, 0);
  const cet = finCET(P, sem.rows, tarifa), inicial = E + custos + tarifa, totalAq = inicial + A.total, renda = A.p1 / .3;
  const sel = k => (k === sys ? ' sel' : '');
  const anos = []; for (let y = 0; y * 12 < A.rows.length; y++) { const r = A.rows.slice(y * 12, y * 12 + 12); anos.push(`<tr><td>${y + 1}º</td><td>${brl(sum(r, x => x.par) / r.length)}</td><td>${brl(sum(r, x => x.j))}</td><td>${brl(sum(r, x => x.a))}</td><td>${brl(r[r.length - 1].bal)}</td></tr>`); }
  let html = `<div class="kpis" style="margin:14px 0"><div class="card kpi"><div class="l">Valor financiado</div><div class="v">${brl(P)}</div></div><div class="card kpi"><div class="l">${sys === 'sac' ? '1ª parcela' : 'Parcela'}</div><div class="v">${brl(A.p1)}</div>${sys === 'sac' ? `<small class="t-mut">última ${brl(A.pU)}</small>` : ''}</div><div class="card kpi"><div class="l">Juros totais</div><div class="v">${brl(A.juros)}</div></div><div class="card kpi"><div class="l">CET aprox.</div><div class="v">${num1(cet * 100, 2)}% a.a.</div></div></div>
  <div class="card"><div class="ln"><span>Pagamento inicial (entrada + custos + tarifas)</span><b>${brl(inicial)}</b></div><div class="ln"><span>Soma das parcelas${seg ? ' (com seguros/tarifas)' : ''}</span><b>${brl(A.total)}</b></div><div class="ln"><span><b>Custo total da aquisição</b></span><b>${brl(totalAq)}</b></div><div class="ln"><span>Quanto paga a mais que o valor ${t === 'emp' ? 'emprestado' : 'do bem'}</span><b>${num1((totalAq / (t === 'emp' ? P : V) - 1) * 100, 1)}%</b></div><div class="ln"><span>Renda mínima sugerida (parcela ≤ 30%)</span><b>${brl(renda)}</b></div></div>
  <div class="grid cols2" style="margin-top:12px"><div class="card${sel('price')}"><h3>Price</h3><div class="ln"><span>Parcela fixa</span><b>${brl(B.p1)}</b></div><div class="ln"><span>Juros</span><b>${brl(B.juros)}</b></div></div><div class="card${sel('sac')}"><h3>SAC</h3><div class="ln"><span>1ª → última parcela</span><b>${brl(C.p1)} → ${brl(C.pU)}</b></div><div class="ln"><span>Juros</span><b>${brl(C.juros)}</b></div></div></div>
  <div class="card insight" style="margin-top:12px"><div class="e">💡</div><div><b>SAC economiza ${brl(B.juros - C.juros)} em juros</b><span class="t-mut">mas a primeira parcela é ${brl(C.p1 - B.p1)} maior que a do Price.Escolha pelo que cabe no seu orçamento hoje.</span></div></div>`;
  if (ex > 0) html += `<div class="card insight" style="margin-top:12px"><div class="e">⚡</div><div><b>Com ${brl(ex)} extras por mês você quita em ${A.meses} meses</b><span class="t-mut">${n - A.meses} meses a menos e ${brl(sem.juros - A.juros)} de juros economizados (${num1((n - A.meses) / 12)} anos antes).</span></div></div>`;
  if (t === 'rent') html += finRent(V, E, A, inicial, n);
  html += `<details class="card" style="margin-top:12px"><summary style="cursor:pointer"><b>📅 Evolução ano a ano</b></summary><div style="overflow:auto"><table class="tbl"><thead><tr><th>Ano</th><th>Parcela média</th><th>Juros</th><th>Amortizado</th><th>Saldo</th></tr></thead><tbody>${anos.join('')}</tbody></table></div></details>`;
  return html;
}
function finRent(V, E, A, inicial, n) {
  const al = cv('fn_al'), rj = cv('fn_rj') / 100, vl = cv('fn_vl') / 100, rd = cv('fn_rd') / 100, rm = Math.pow(1 + rd, 1 / 12) - 1;
  let invAlugar = inicial, invCompra = 0, rentM = al, gastoAluguel = 0;
  for (let k = 1; k <= Math.max(n, A.rows.length); k++) {
    if (k > 1 && (k - 1) % 12 === 0) rentM *= 1 + rj;
    const parc = k <= A.rows.length ? A.rows[k - 1].par : 0; invAlugar *= 1 + rm; invCompra *= 1 + rm;
    if (parc >= rentM) invAlugar += parc - rentM; else invCompra += rentM - parc; // quem paga menos investe a diferença
    gastoAluguel += rentM;
  }
  const bem = V * Math.pow(1 + vl, n / 12) + invCompra, dif = bem - invAlugar, comprar = dif > 0;
  return `<div class="card insight" style="margin-top:12px"><div class="e">${comprar ? '🏠' : '🔑'}</div><div><b>${comprar ? 'Comprar' : 'Alugar e investir'} deixa você com mais patrimônio em ${num1(n / 12)} anos</b><span class="t-mut">Diferença de ${brl(Math.abs(dif))}. Comprando: imóvel valorizado em ${brl(V * Math.pow(1 + vl, n / 12))}. Alugando: ${brl(invAlugar)} investidos (entrada + diferença das parcelas), pagando ${brl(gastoAluguel)} de aluguel no período.</span></div></div>`;
}

/* ---------- PDF (impressão com cabeçalho fixo: logo + sobre o app) ---------- */
function calcPdf() {
  const tab = CALC_TABS.find(t => t[0] === CALC.tab), res = document.getElementById('cres'); if (!res) return;
  const dados = [...document.querySelectorAll('#calcbox .fld')].filter(f => !f.closest('details') && f.querySelector('label')).map(f => { const i = f.querySelector('input,select'); const v = i.tagName === 'SELECT' ? i.options[i.selectedIndex].text : i.value; return `<tr><td>${esc(f.querySelector('label').textContent)}</td><td><b>${esc(v)}</b></td></tr>`; }).join('');
  const body = res.cloneNode(true); body.querySelectorAll('button,.noprint,summary').forEach(x => x.remove()); body.querySelectorAll('details').forEach(d => d.setAttribute('open', ''));
  pdfOpen(tab[2], `<h1>${tab[1]} ${esc(tab[2])}</h1><p class="sub">Simulação feita no Controlei7</p>${dados ? `<h3>Dados informados</h3><table class="dd">${dados}</table>` : ''}<h3>Resultado</h3>${body.innerHTML}`, true);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-ft]'); if (t) { CALC.fin.tipo = t.dataset.ft; render(); return; }
  if (e.target.closest('[data-cpdf]')) calcPdf();
});
document.addEventListener('change', e => { if (e.target.closest('#calcbox') && e.target.tagName === 'SELECT') calcRun(); });

/* ---------- bancos: taxas médias reais do Banco Central (API aberta Olinda / Taxas de Juros) ---------- */
const BCB = 'https://olinda.bcb.gov.br/olinda/servico/taxaJuros/versao/v2/odata/';
CALC.banks = {};
const bancoNome = n => n.replace(/^BCO\.? /i, 'Banco ').replace(/\bS\.?A\.?$/i, '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/(^|[\s(\/-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/\b(Bv|Xp|Bnb|Bmg|Itau|Cef|Brb|Bradesco|Bndes)\b/g, x => x.toUpperCase());
async function finBanks(t) {
  const k = t === 'rent' ? 'imo' : t; if (CALC.banks[k]) return CALC.banks[k];
  const hoje = new Date(), d = new Date(hoje); let url, camp;
  if (k === 'imo') { d.setMonth(d.getMonth() - 4); url = BCB + 'TaxasJurosMensalPorMes?$format=json&$top=500&$filter=' + encodeURIComponent(`Modalidade eq 'Financiamento imobiliário com taxas de mercado - Prefixado' and anoMes ge '${d.toISOString().slice(0, 7)}'`); camp = 'anoMes'; }
  else { d.setDate(d.getDate() - 25); const mod = k === 'veic' ? 'Aquisição de veículos - Prefixado' : 'Crédito pessoal não consignado - Prefixado'; url = BCB + 'TaxasJurosDiariaPorInicioPeriodo?$format=json&$top=1500&$filter=' + encodeURIComponent(`Segmento eq 'PESSOA FÍSICA' and Modalidade eq '${mod}' and InicioPeriodo ge '${d.toISOString().slice(0, 10)}'`); camp = 'InicioPeriodo'; }
  const j = (await (await fetch(url)).json()).value || [], by = {};
  j.forEach(x => { const c = by[x.InstituicaoFinanceira]; if (!c || x[camp] > c[camp]) by[x.InstituicaoFinanceira] = x; });
  const list = Object.values(by).map(x => ({ nome: bancoNome(x.InstituicaoFinanceira), am: x.TaxaJurosAoMes, aa: x.TaxaJurosAoAno, ref: x[camp] })).sort((a, b) => a.am - b.am);
  if (!list.length) throw new Error('sem dados');
  return (CALC.banks[k] = list);
}
async function finLoadBanks() {
  const sel = document.getElementById('fn_b'), src = document.getElementById('fn_bsrc'); if (!sel) return; const t = CALC.fin.tipo;
  try {
    const L = await finBanks(t); if (document.getElementById('fn_b') !== sel) return; const media = L.reduce((s, x) => s + x.am, 0) / L.length;
    sel.innerHTML = `<option value="">Digitar a taxa manualmente</option><option value="avg">📊 Média do mercado · ${num1(media, 2)}% a.m.</option>` + L.map((x, i) => `<option value="${i}">${esc(x.nome)} · ${num1(x.am, 2)}% a.m. (${num1(x.aa, 2)}% a.a.)</option>`).join('');
    const r = L[0].ref; src.textContent = `Fonte: Banco Central do Brasil (taxas médias praticadas por instituição, ref. ${String(r).length === 7 ? String(r).slice(5) + '/' + String(r).slice(0, 4) : fmtD(String(r).slice(0, 10))}). A taxa real da sua proposta depende do seu perfil.`;
    sel.onchange = () => { const v = sel.value; if (v === '') return; const x = v === 'avg' ? { am: media, nome: 'Média do mercado' } : L[+v]; document.getElementById('fn_i').value = String(x.am).replace('.', ','); document.getElementById('fn_u').value = 'm'; CALC.fin.banco = x.nome; calcRun(); };
  } catch (e) { sel.innerHTML = '<option value="">Sem conexão — digite a taxa</option>'; src.textContent = 'Não consegui consultar o Banco Central agora.'; }
}

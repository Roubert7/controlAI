/* Controlei7 — protótipo. Telas: Visão Geral, Lançamentos, Planos, Balanço, Planejamento, Config + Importação IA */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtD = iso => iso ? iso.split('-').reverse().join('/') : '';
const emo = c => { const m = String(c).match(/^([^\p{L}\p{N}\s]+)/u); return m ? m[1] : '🏷️'; };
const catName = c => String(c).replace(/^[^\p{L}\p{N}]+/u, '');
const sum = (a, f = x => x.valor) => a.reduce((s, x) => s + f(x), 0);
const isDesp = t => t.tipo === 'Despesa' || t.tipo === 'Desejos' || t.tipo === 'Outros';
const opts = (list, sel, all) => (all ? `<option value="">${all}</option>` : '') + list.map(v => `<option ${v === sel ? 'selected' : ''}>${esc(v)}</option>`).join('');
const parseBR = s => { s = String(s).trim().replace(/[R$\s]/g, ''); if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return parseFloat(s) || 0; };

const S = { notif: mergeNotif(Store.get('notif', {})), perfil: Store.get('perfil', { nome: 'Sérgio' }), tx: [], planos: [], orc: {}, route: 'home', f: { ano: '2026', mes: '', tipo: '', cat: '', q: '' }, limit: 60, plMes: 9, plAno: '2026', balAno: '' };

function mergeNotif(n) { const d = JSON.parse(JSON.stringify(NOTIF_DEF)); for (const k in n) d[k] = typeof n[k] === 'object' && !Array.isArray(n[k]) ? { ...d[k], ...n[k] } : n[k]; for (const k in d.alerts) d.alerts[k] = { ...NOTIF_DEF.alerts[k], ...(n.alerts && n.alerts[k]) }; return d; }
const ROUTES = {
  home: ['🏠', 'Início', viewHome], lanc: ['🧾', 'Lançamentos', viewLanc], plan: ['🗓️', 'Planejamento', viewPlan], geral: ['📊', 'Análise', viewGeral],
  jogos: ['🕹️', 'Arcade', viewJogos], notas: ['📝', 'Notas', viewNotas], patrimonio: ['🏠', 'Patrimônio', viewPatrimonio], resumo: ['📬', 'Resumo do mês', viewResumo], ir: ['📑', 'Imposto de Renda', viewIR], planos: ['🎯', 'Planos', viewPlanos], balanco: ['⚖️', 'Balanço', viewBalanco], calc: ['🧮', 'Calculadoras', viewCalc], conquistas: ['🏆', 'Conquistas', viewConq], extras: ['✨', 'Extras', viewExtras], perfil: ['⚙️', 'Configurações', viewPerfil],
  mais: ['☰', 'Mais', viewMais], admin: ['🛡️', 'Painel Admin', viewAdmin], conta: ['👤', 'Minha conta', viewConta], suporte: ['💬', 'Suporte', viewSuporte],
};

/* ---------- boot ---------- */
async function boot() {
  [S.planos, S.orc] = await Promise.all([Api.planos(), Api.orcamento()]);
  loadCatalog();
  S.tx = (Api.live && Api.cached()) || [];          // abre na hora com o último cache…
  $('#conn').textContent = Api.name;
  if (!Api.live) S.tx = await Api.list();
  else { $('#conn').classList.add('syncing'); $('#conn').textContent = 'Sincronizando…'; }
  // Menu lateral (no celular vira gaveta e só mostra o que NÃO está na barra de baixo)
  const MAIN = ['home', 'lanc', 'plan'];
  $('#side').innerHTML = `<div class="brand"><div class="logo"></div>Controlei7</div>` +
    Object.entries(ROUTES).filter(([k]) => !HIDE_SIDE.includes(k)).map(([k, r]) => `<button class="nav-i ${MAIN.includes(k) ? 'm-main' : ''}" data-r="${k}"><span class="ic">${r[0]}</span>${r[1]}</button>`).join('') +
    `<button class="nav-i" id="sideImp"><span class="ic">✨</span>Importar com IA</button>
     <button class="nav-i soon" disabled><span class="ic">💳</span>Cartão de Crédito <small>em breve</small></button><div class="sp"></div>`;
  // Barra de baixo: 4 telas principais + botão redondo central de importação
  const nav = k => `<button data-r="${k}"><span class="ic">${ROUTES[k][0]}</span>${ROUTES[k][1]}</button>`;
  $('#bottom').innerHTML = nav('home') + nav('lanc') + `<button class="fab" id="fabImp" aria-label="Importar com IA">✨</button>` + nav('plan') + nav('mais');
  $('#fabImp').onclick = toggleQuick;
  $('#burger').onclick = () => document.body.classList.toggle('drawer');
  document.body.insertAdjacentHTML('beforeend', '<div class="scrim" id="scrim"></div>');
  $('#scrim').onclick = () => document.body.classList.remove('drawer');
  document.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) location.hash = b.dataset.r; });
  $('#avatar').onclick = e => { e.stopPropagation(); openUserMenu(); };
  $('#bell').onclick = openNotifs;
  renderAvatar();
  $('#sideImp').onclick = () => { document.body.classList.remove('drawer'); openImport(); };
  addEventListener('hashchange', route); route();
  /* voltar/início: pilha própria + trava para o botão voltar do celular não fechar o app */
  history.replaceState({ app: 'base' }, ''); history.pushState({ app: 'top' }, '');
  addEventListener('popstate', e => { if (!(e.state && e.state.app === 'base')) return; history.replaceState({ app: 'top' }, '', '#' + S.route); history.pushState({ app: 'top' }, '', '#' + S.route); if (document.querySelector('#modalRoot .ov')) return closeModal(); if (S.route !== 'home') { NAVH.length = 0; location.hash = 'home'; } else toast('Para sair do app, use o botão Início do celular'); });
  setupOffline();
  if (Api.live) syncLive(); else { runFixos(); checkSubAlerts(); }
}
/* …e atualiza em segundo plano com os dados reais da planilha */
async function syncLive() {
  try {
    const [tx, cfg] = await Promise.all([Api.list(), Api.config()]);
    applyConfig(cfg); S.tx = tx; $('#conn').textContent = 'Planilha · sincronizada'; render(); runFixos(); checkSubAlerts();
  } catch (e) { $('#conn').textContent = 'Offline (cache)'; $('#conn').classList.add('warn'); toast('Não consegui falar com a planilha: ' + e.message); }
}
/* Categorias/formas/tipos passam a vir da aba Configurações; mantém o grupo (Essencial…) quando reconhece o nome */
function applyConfig(c) {
  if (c.perfil) { for (const k in c.perfil) if (c.perfil[k] && !S.perfil[k] && !(k === 'foto' && S.perfil.emoji)) S.perfil[k] = c.perfil[k]; renderAvatar(); }
  mergeLiveCatalog(c);
}
/* ---------- linhas do planejamento: criar / editar / remover ---------- */
function planLine(cat, grupo) {
  const e = !!cat, y = S.plAno, m = S.plMes, v0 = e ? budget(cat, y, m) : '', mn = MESES[m];
  modal(`<h2>${e ? 'Editar linha' : 'Nova linha'} do planejamento<button class="x" data-close>×</button></h2>
  <div class="fld"><label>Categoria</label><select class="sel" id="plc">${CATEGORIAS.map(c => `<option value="${esc(c.n)}" ${c.n === cat ? 'selected' : ''}>${esc(c.n)} — ${esc(c.g)}</option>`).join('')}</select><small class="t-mut">Só aparecem as categorias cadastradas no app (Configurações ▸ Categorias).</small></div>
  <div class="fr"><div class="fld"><label>Valor planejado (R$)</label><input class="inp" id="plv" inputmode="decimal" placeholder="0,00" value="${v0 ? String(v0).replace('.', ',') : ''}"></div><div class="fld"><label>Grupo</label><select class="sel" id="plg">${opts(GRUPOS, grupo)}</select></div></div>
  <label class="nrow"><span class="tgl"><input type="checkbox" id="plf"><i></i></span><div><b>Aplicar de ${mn} até dezembro</b><small class="t-mut">Desligado: só vale para ${mn} de ${y}.</small></div></label>
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="pls">Salvar</button></div>`);
  $('#pls').onclick = async () => {
    const nc = $('#plc').value, v = parseBR($('#plv').value), g = $('#plg').value, fw = $('#plf').checked; if (!v) return toast('Informe o valor planejado');
    closeModal(); const ms = fw ? Array.from({ length: 12 - m }, (_, k) => m + k) : [m];
    if (e && nc !== cat) ms.forEach(k => S.orc[`${y}-${k}|${cat}`] = 0); ms.forEach(k => S.orc[`${y}-${k}|${nc}`] = v);
    const c = S.cat.categorias.find(x => x.n === nc); await Api.saveOrcamento(S.orc);
    if (c && c.g !== g) { c.g = g; persistCatalog(); } else render();
    pushNotif(true); toast(e ? 'Linha atualizada ✔' : 'Linha criada ✔');
  };
}
function planDel(cat) {
  const y = S.plAno, m = S.plMes, mn = MESES[m];
  modal(`<h2>Remover linha<button class="x" data-close>×</button></h2><p>Remover <b>${esc(cat)}</b> do planejamento de ${mn} de ${y}? Os lançamentos continuam; se houver gasto no mês, a linha segue aparecendo sem valor planejado.</p>
  <label class="nrow"><span class="tgl"><input type="checkbox" id="pdf"><i></i></span><div><b>Remover de ${mn} até dezembro</b></div></label>
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn danger" id="pdo">Remover</button></div>`);
  $('#pdo').onclick = async () => { const fw = $('#pdf').checked; closeModal(); for (let k = m; k < (fw ? 12 : m + 1); k++) S.orc[`${y}-${k}|${cat}`] = 0; await Api.saveOrcamento(S.orc); render(); pushNotif(true); toast('Linha removida'); };
}
document.addEventListener('click', e => { const b = e.target.closest('[data-pl]'); if (!b) return; const a = b.dataset.pl; a === 'del' ? planDel(b.dataset.c) : planLine(a === 'edit' ? b.dataset.c : null, b.dataset.g); });
const NAVH = [], HELP = { lanc: 'menu', plan: 'planejamento', planos: 'metas', notas: 'notas', perfil: 'categorias', ir: 'ir', patrimonio: 'patrimonio' };
function route() {
  const prev = S.route; S.route = ROUTES[location.hash.slice(1)] ? location.hash.slice(1) : 'home';
  const back = window.NAV_BACK || (NAVH.length > 1 && NAVH[NAVH.length - 2] === S.route), vw = $('#view'); window.NAV_BACK = false;
  if (vw && prev !== S.route) { vw.classList.remove('pg-f', 'pg-b'); void vw.offsetWidth; vw.classList.add(back ? 'pg-b' : 'pg-f'); clearTimeout(vw._t); vw._t = setTimeout(() => vw.classList.remove('pg-f', 'pg-b'), 700); }
  if (NAVH[NAVH.length - 1] !== S.route) NAVH.push(S.route); if (NAVH.length > 30) NAVH.shift();

  document.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', b.dataset.r === S.route || (b.closest('#bottom') && b.dataset.r === 'mais' && !['home','lanc','plan'].includes(S.route))));
  document.body.classList.remove('drawer'); toggleQuick(false);
  $('#title').textContent = ROUTES[S.route][1]; typeof updatePdfBtn === 'function' && updatePdfBtn(); render(); scrollTo(0, 0);
}
function render() { if (S.route === 'jogos' && $('#arc')) return; $('#view').innerHTML = ROUTES[S.route][2](); bind(); typeof injectPdfBar === 'function' && injectPdfBar(); typeof tourRoute === 'function' && tourRoute(); typeof resumoAuto === 'function' && resumoAuto(); updateBell(); typeof checkAch === 'function' && checkAch(); }
async function reload() { S.tx = await Api.list(); render(); }

/* ---------- filtros ---------- */
function applyFilters(list, f = S.f) {
  return list.filter(t => (!f.ano || t.data.startsWith(f.ano)) && (f.mes === '' || +t.data.slice(5, 7) - 1 === +f.mes) &&
    (!f.tipo || t.tipo === f.tipo) && (!f.cat || t.categoria === f.cat) && (!f.de || t.data >= f.de) && (!f.ate || t.data <= f.ate) &&
    (!f.q || (t.favorecido + t.categoria + t.transacao).toLowerCase().includes(f.q.toLowerCase())));
}
const anos = () => [...new Set(S.tx.map(t => t.data.slice(0, 4)).concat(['2026']))].sort();
function filterBar(withQ) {
  const f = S.f, n = [f.mes !== '', f.tipo, f.cat, f.de, f.ate].filter(Boolean).length + (f.ano && f.ano !== '2026' ? 1 : 0);
  return `<div class="filters fhead">
    ${withQ ? `<input class="inp search" id="fq" placeholder="🔍 Buscar favorecido, categoria…" value="${esc(f.q)}">` : '<span class="t-mut" style="flex:1">Período e filtros</span>'}
    <button class="btn fbtn ${S.fopen || n ? 'on' : ''}" data-ftog aria-label="Filtros">⛃ Filtros${n ? `<b class="fn">${n}</b>` : ''}</button></div>
  <div class="filters fbody" ${S.fopen ? '' : 'hidden'}>
    <select class="sel" data-f="ano">${opts(anos(), f.ano, 'Todos os anos')}</select>
    <select class="sel" data-f="mes"><option value="">Todos os meses</option>${MESES.map((m, i) => `<option value="${i}" ${String(i) === String(f.mes) ? 'selected' : ''}>${m[0].toUpperCase() + m.slice(1)}</option>`).join('')}</select>
    <select class="sel" data-f="tipo">${opts(TIPOS, f.tipo, 'Todos os tipos')}</select>
    <select class="sel" data-f="cat">${opts(CATEGORIAS.map(c => c.n), f.cat, 'Todas as categorias')}</select>
    ${withQ ? `<label class="dl">De<input class="inp" type="date" data-f="de" value="${f.de || ''}"></label><label class="dl">Até<input class="inp" type="date" data-f="ate" value="${f.ate || ''}"></label>` : ''}
    ${(f.mes !== '' || f.tipo || f.cat || f.q || f.de || f.ate) ? '<button class="btn sm ghost" id="fclr">Limpar</button>' : ''}</div>`;
}

/* ---------- Visão Geral ---------- */
function viewGeral() {
  const L = applyFilters(S.tx), desp = L.filter(isDesp), rec = L.filter(t => t.tipo === 'Receita'), inv = L.filter(t => t.tipo === 'Poupança');
  const D = sum(desp), R = sum(rec), I = sum(inv), saldo = R - D, taxa = R ? I / R * 100 : 0;
  const byCat = {}; desp.forEach(t => byCat[t.categoria] = (byCat[t.categoria] || 0) + t.valor);
  let cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]); const rest = cats.slice(7).reduce((s, c) => s + c[1], 0);
  cats = cats.slice(0, 7).map(([label, value]) => ({ label, value })); if (rest) cats.push({ label: 'Demais', value: rest });
  const yr = S.f.ano || '2026', Y = S.tx.filter(t => t.data.startsWith(yr));
  const perM = MESES.map((_, m) => { const T = Y.filter(t => +t.data.slice(5, 7) - 1 === m); return { d: sum(T.filter(isDesp)), r: sum(T.filter(t => t.tipo === 'Receita')), p: sum(T.filter(t => t.tipo === 'Poupança')), n: T.length }; });
  const ativos = perM.map((m, i) => m.n ? i : -1).filter(i => i >= 0), lb = ativos.map(i => MESES[i]);
  const top10 = [...desp].sort((a, b) => b.valor - a.valor).slice(0, 10), mx = top10[0]?.valor || 1;
  const byForma = {}; desp.forEach(t => byForma[t.forma] = (byForma[t.forma] || 0) + t.valor);
  const formas = Object.entries(byForma).sort((a, b) => b[1] - a[1]).slice(0, 5), fm = formas[0]?.[1] || 1;
  return `${typeof gameCard === 'function' ? gameCard() : ''}${insights()}${filterBar()}
  <div class="grid kpis" style="margin-bottom:14px">
    <div class="card kpi"><div class="l t-red">Despesa</div><div class="v">${brl(D)}</div></div>
    <div class="card kpi"><div class="l t-green">Receita</div><div class="v">${brl(R)}</div></div>
    <div class="card kpi"><div class="l t-blue">Investimentos</div><div class="v">${brl(I)}</div></div>
    <div class="card kpi"><div class="l">Saldo Líquido</div><div class="v ${saldo < 0 ? 't-red' : 't-green'}">${brl(saldo)}</div></div>
  </div>
  <div class="grid row2" style="margin-bottom:14px">
    <div class="card"><h3>Despesas por Categoria</h3>${Charts.donut(cats)}</div>
    <div class="card"><div class="chd"><h3>Evolução do Saldo · ${yr}</h3>
      <div class="gmini" title="Taxa de economia = investimentos ÷ receita">${Charts.gauge(taxa, true)}<div><b>${taxa.toFixed(1).replace('.', ',')}%</b><small>Taxa de economia</small></div></div></div>${Charts.bars(lb, [{ name: 'Despesa', color: '#e11', data: ativos.map(i => perM[i].d) }, { name: 'Receita', color: '#16a34a', data: ativos.map(i => perM[i].r) }, { name: 'Poupança', color: '#2b6be0', data: ativos.map(i => perM[i].p) }])}
      <h3 style="margin-top:14px">Saldo Líquido no Período</h3>${Charts.line(lb, ativos.map(i => perM[i].r - perM[i].d))}</div>
  </div>
  <div class="grid cols2">
    <div class="card"><h3>Top 10 Maiores Gastos</h3>${top10.map(t => `<div class="rank-i"><span class="nm" title="${esc(t.favorecido)}">${esc(t.favorecido)}</span><div class="bar"><i style="width:${t.valor / mx * 100}%"></i></div><span class="v">${brl(t.valor)}</span></div>`).join('') || '<div class="empty">Sem dados</div>'}</div>
    <div class="card"><h3>Rank Formas de Pagamento</h3>${formas.map(([n, v]) => `<div class="rank-i"><span class="nm">${esc(n)}</span><div class="bar"><i style="width:${v / fm * 100}%"></i></div><span class="v">${brl(v)}</span></div>`).join('') || '<div class="empty">Sem dados</div>'}</div>
  </div>`;
}

/* Mentor embutido: alertas acionáveis a partir dos dados */
function insights() {
  const out = [], yr = S.f.ano || '2026', ys = S.tx.filter(t => t.data.startsWith(yr));
  const lastM = Math.max(-1, ...ys.map(t => +t.data.slice(5, 7) - 1)); if (lastM < 0) return '';
  const mt = ys.filter(t => +t.data.slice(5, 7) - 1 === lastM);
  const over = CATEGORIAS.filter(c => c.g === 'Essencial' || c.g === 'Estilo de Vida').map(c => { const real = sum(mt.filter(t => t.categoria === c.n && t.tipo !== 'Receita')), b = budget(c.n, yr, lastM); return { c: c.n, real, b, ex: real - b }; })
    .filter(x => x.b > 0 && x.real > x.b).sort((a, b) => b.ex - a.ex)[0];
  if (over) out.push(`<div class="card insight"><div class="e">⚠️</div><div><b>${esc(over.c)} estourou em ${MESES[lastM]}</b><span class="t-mut">Gastou ${brl(over.real)} para um planejado de ${brl(over.b)} (+${brl(over.ex)}). Quer ajustar o orçamento ou segurar o gasto?</span><div class="acts"><button class="btn sm" data-r="plan">Ver planejamento</button></div></div></div>`);
  const outros = S.tx.filter(t => t.categoria === '🤷 Outros').length;
  if (outros) out.push(`<div class="card insight"><div class="e">🏷️</div><div><b>${outros} lançamentos sem categoria</b><span class="t-mut">Categorizar melhora todos os gráficos.</span></div></div>`);
  return out.join('');
}
const budget = (cat, y, m) => S.orc[`${y}-${m}|${cat}`] ?? S.orc[cat] ?? 0;

/* ---------- Lançamentos ---------- */
function viewLanc() {
  const L = applyFilters(S.tx).sort((a, b) => b.data.localeCompare(a.data)), shown = L.slice(0, S.limit), tot = sum(L.filter(t => t.tipo === 'Receita')) - sum(L.filter(isDesp));
  return `${filterBar(true)}
  <div class="filters"><span class="t-mut">${L.length} lançamentos · resultado ${brl(tot)}</span><span style="flex:1"></span><button class="btn" id="btnImp">✨ Importar</button><button class="btn primary" id="btnNew">＋ Novo lançamento</button></div>
  ${lancGroups(shown)}
  ${L.length > S.limit ? `<div style="text-align:center;margin-top:14px"><button class="btn" id="more">Mostrar mais (${L.length - S.limit})</button></div>` : ''}
  ${!L.length ? '<div class="empty">Nenhum lançamento com esses filtros.</div>' : ''}`;
}

function dayLabel(iso) {
  const d = new Date(iso + 'T12:00:00'), hoje = isoLocal(new Date()), ont = isoLocal(new Date(Date.now() - 864e5));
  const wd = d.toLocaleDateString('pt-BR', { weekday: 'long' }), rest = d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  return { tag: iso === hoje ? 'Hoje' : iso === ont ? 'Ontem' : wd[0].toUpperCase() + wd.slice(1), rest };
}
function lancGroups(list) {
  if (!list.length) return '';
  const g = []; list.forEach(t => { const l = g[g.length - 1]; l && l.d === t.data ? l.t.push(t) : g.push({ d: t.data, t: [t] }); });
  return g.map(x => { const net = sum(x.t.filter(t => t.tipo === 'Receita')) - sum(x.t.filter(isDesp)), dl = dayLabel(x.d);
    return `<section class="dgrp"><header class="dgh"><div class="dgd"><b>${dl.tag}</b><small>${dl.rest}</small></div><div class="dgs"><small>${x.t.length} ${x.t.length > 1 ? 'lançamentos' : 'lançamento'}</small><b class="${net < 0 ? 't-red' : 't-green'}">${net < 0 ? '−' : '+'}${brl(Math.abs(net))}</b></div></header>
    ${x.t.map(t => `<div class="lc" data-id="${t.id}"><div class="ico">${emo(t.categoria)}</div><div class="mid"><b>${esc(t.favorecido)}${(t.anx || []).length ? ' <span class="clip" title="Tem comprovante">📎</span>' : ''}</b><small>${esc(catName(t.categoria))} · ${esc(t.forma)}${t.origem ? ' · <span class="t-mut">' + esc(t.origem) + '</span>' : ''}</small></div><div class="rt"><div class="val ${t.tipo === 'Receita' ? 't-green' : ''}">${t.tipo === 'Receita' ? '+' : '−'}${brl(t.valor)}</div><span class="tp tp-${t.tipo}">${{ Receita: '▲', Poupança: '▶' }[t.tipo] || '▼'} ${t.tipo}</span></div><button class="lcx" data-del="${t.id}" title="Excluir" aria-label="Excluir">🗑</button></div>`).join('')}</section>`; }).join('');
}

/* ---------- Formulário de lançamento ---------- */
function openForm(tx) {
  const e = !!tx; tx = tx || { tipo: 'Despesa', data: new Date().toISOString().slice(0, 10), forma: 'Nubank', valor: '', categoria: '', favorecido: '', transacao: 'Outros' };
  modal(`<h2>${e ? 'Editar lançamento' : 'Novo lançamento'}<span class="hx">${e ? '' : tourHelp('manual')}<button class="x" data-close>×</button></span></h2>
  <div class="fld"><div class="seg" id="segTipo">${TIPOS.map(t => `<button type="button" class="${t === tx.tipo ? 'on ' + t : ''}" data-t="${t}">${t}</button>`).join('')}</div></div>
  <div class="fld"><label>Valor (R$)</label><input class="inp valbig" id="fv" inputmode="decimal" placeholder="0,00" value="${tx.valor ? String(tx.valor).replace('.', ',') : ''}" autofocus></div>
  <div class="fr"><div class="fld"><label>Data do pagamento</label><input class="inp" type="date" id="fd" value="${tx.data}"></div>
  <div class="fld"><label>Forma de pagamento</label><select class="sel" id="ff">${opts(FORMAS, tx.forma)}</select></div></div>
  <div class="fld"><label>Favorecido</label><input class="inp" id="fn" placeholder="Ex.: Shibata" value="${esc(tx.favorecido)}"></div>
  <div class="fr"><div class="fld"><label>Categoria</label><select class="sel" id="fc">${opts(CATEGORIAS.map(c => c.n), tx.categoria, 'Selecione…')}</select><small class="t-mut" id="fcHint"></small></div>
  <div class="fld"><label>Transação</label><select class="sel" id="ft">${opts(TRANSACOES, tx.transacao)}</select></div></div>
  <div class="fld"><label>📎 Comprovantes</label><div class="kanx" id="fAnx"></div><button type="button" class="btn sm" id="fAnxAdd">＋ Anexar foto ou arquivo</button><input type="file" id="fAnxF" hidden accept="image/*,application/pdf"><small class="t-mut" style="display:block;margin-top:4px">Sincroniza entre seus aparelhos (até 700 KB por arquivo).</small></div>
  <div class="mact"><div>${e ? '<button class="btn danger" id="fdel">Excluir</button>' : ''}</div><div style="display:flex;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="fsave">${e ? 'Salvar' : 'Lançar'}</button></div></div>`);
  if (!e && typeof tourModal === 'function') tourModal('manual');
  let tipo = tx.tipo; const txid = tx.id || uid(); let cur = (tx.anx || []).slice(), pend = [], rem = [];
  const drawAnx = () => { $('#fAnx').innerHTML = [...cur.map(x => ({ ...x, p: 0 })), ...pend.map(x => ({ ...x, p: 1 }))].map(x => `<div data-a="${x.id}" data-p="${x.p}"><span class="ai">${x.img ? '🖼️' : '📄'}</span><a href="#" data-xo>${esc(String(x.nome).slice(0, 30))}</a><button type="button" class="nbt" data-xr aria-label="Remover">✕</button></div>`).join(''); };
  drawAnx();
  $('#fAnxAdd').onclick = () => { $('#fAnxF').value = ''; $('#fAnxF').click(); };
  $('#fAnxF').onchange = async ev => { const f = ev.target.files[0]; if (!f) return; const p = await txPrep(f); if (p) { pend.push(p); drawAnx(); } };
  $('#fAnx').onclick = async ev => { const row = ev.target.closest('[data-a]'); if (!row) return; const id = row.dataset.a, isP = row.dataset.p === '1';
    if (ev.target.closest('[data-xo]')) { ev.preventDefault(); const u = isP ? URL.createObjectURL(pend.find(x => x.id === id).blob) : await kbBlobUrl(id); return u ? window.open(u, '_blank') : toast('Arquivo não está neste aparelho'); }
    if (ev.target.closest('[data-xr]')) { if (isP) pend = pend.filter(x => x.id !== id); else { cur = cur.filter(x => x.id !== id); rem.push(id); } drawAnx(); } };
  $('#segTipo').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; tipo = b.dataset.t; document.querySelectorAll('#segTipo button').forEach(x => x.className = x === b ? 'on ' + tipo : ''); };
  // sugestão a partir do histórico: favorecido já visto → sugere categoria
  $('#fn').oninput = ev => { const v = ev.target.value.toLowerCase(); if (v.length < 3 || $('#fc').value) return; const m = S.tx.find(t => t.favorecido.toLowerCase().includes(v)); if (m) $('#fcHint').innerHTML = `💡 Costuma ser <a href="#" id="useSug" style="color:var(--green)">${esc(m.categoria)}</a>`; $('#useSug') && ($('#useSug').onclick = x => { x.preventDefault(); $('#fc').value = m.categoria; $('#ft').value = m.transacao; $('#fcHint').textContent = ''; }); };
  $('#fsave').onclick = async () => {
    const v = parseBR($('#fv').value); if (!v) return toast('Informe um valor');
    if (!$('#fc').value) return toast('Escolha a categoria');
    const o = { ...tx, tipo, valor: Math.abs(v), data: $('#fd').value, forma: $('#ff').value, favorecido: $('#fn').value.trim() || '—', categoria: $('#fc').value, transacao: $('#ft').value, origem: tx.origem || 'Manual' };
    o.id = txid; o.anx = [...cur, ...pend.map(x => ({ id: x.id, nome: x.nome, img: x.img }))]; if (!o.anx.length) delete o.anx; txSaveAnx(o.id, pend); rem.forEach(id => fileDel(id).catch(() => 0)); closeModal(); toast(e ? 'Lançamento atualizado' : 'Lançamento criado ✔');
    commit(() => e ? S.tx = S.tx.map(t => t.id === o.id ? o : t) : S.tx.unshift(o), () => e ? Api.update(o) : Api.create(o));
  };
  if (e) $('#fdel').onclick = () => { closeModal(); delTx(tx.id); };
}
/* Atualização otimista: a tela muda na hora; a planilha é atualizada em segundo plano.
   Se a gravação falhar, avisa e re-sincroniza para não mostrar dado que não existe. */
async function commit(local, remote) {
  local(); render();
  try { await remote(); } catch (e) { toast('⚠ Não salvou na planilha: ' + e.message); Api.live ? syncLive() : reload(); }
}
function delTx(id) {
  const t = S.tx.find(x => x.id === id);
  commit(() => S.tx = S.tx.filter(x => x.id !== id), () => Api.remove(id));
  toast('Lançamento excluído', 'Desfazer', () => commit(() => S.tx.unshift(t), () => Api.restore(t)));
}

/* ---------- Importação inteligente ---------- */
const IMP = { modo: 'extrato', rows: [], busy: false, cfg: {}, fl: {} };
function openImport() { IMP.rows = []; IMP.cfg = {}; IMP.fl = {}; modal(importHtml(), true); bindImport(); typeof tourModal === 'function' && tourModal('importar'); }
function importHtml() {
  const c = IMP.cfg, fat = IMP.modo === 'fatura', ready = (fat ? c.cartao && c.banco : c.banco) && c.fmt && c.ia, rows = IMP.rows;
  const sel = rows.filter(r => r.sel), tot = sum(sel, r => r.valor), pend = rows.filter(r => r.categoria === '🤷 Outros').length;
  return `<h2>✨ Importação Inteligente<span class="hx">${tourHelp('importar')}<button class="x" data-close>×</button></span></h2>
  <div class="seg" style="max-width:260px;margin-bottom:14px"><button class="${!fat ? 'on' : ''}" data-m="extrato">🏦 Extrato</button><button class="${fat ? 'on' : ''}" data-m="fatura">💳 Fatura</button></div>
  <div class="card" style="margin-bottom:12px"><h3>Configurações obrigatórias</h3><div class="fr">
    ${fat ? `<div class="fld"><label>Cartão de crédito *</label><select class="sel" data-c="cartao">${opts(cartoes().map(x => x.n), c.cartao, cartoes().length ? 'Selecione o cartão…' : 'Nenhum cartão — cadastre em Configurações › Pagamentos')}</select></div>` : ''}
    <div class="fld"><label>${fat ? 'Conta que paga a fatura' : 'Banco'} *</label><select class="sel" data-c="banco">${opts(S.cat.formas.filter(x => x.t !== 'Cartão').map(x => x.n), c.banco, 'Selecione…')}</select></div>
    <div class="fld"><label>Formato *</label><select class="sel" data-c="fmt">${opts(fat ? ['PDF', 'CSV'] : ['OFX', 'CSV'], c.fmt, 'Selecione…')}</select></div>
    <div class="fld"><label>Usar IA? *</label><select class="sel" data-c="ia">${opts(['Sim (automático)', 'Não (extração bruta)'], c.ia, 'Selecione…')}</select></div></div>
    <small class="t-mut">💡 Os dados do seu arquivo são enviados ao Gemini só para categorizar. Se a IA estiver sobrecarregada, escolha "Não" e categorize manualmente.</small></div>
  <label class="drop ${ready ? '' : 'off'}" id="drop">${IMP.busy ? '<span class="spin"></span><b>Lendo e categorizando…</b>' : ready ? '<span class="di">📎</span><b>Escolher arquivo</b><small class="t-mut">Toque aqui ou arraste o arquivo da fatura/extrato</small>' : '<span class="di">🔒</span><b>Preencha as configurações acima</b><small class="t-mut">Assim o envio do arquivo é liberado</small>'}<input type="file" id="file" hidden ${ready ? '' : 'disabled'}></label>
  ${rows.length ? impList(sel, tot, pend) : ''}`;
}

const IMP_OUT = '🤷 Outros';
function impVisible() {
  const f = IMP.fl || {};
  return IMP.rows.map((r, i) => ({ r, i })).filter(({ r }) => (!f.q || r.desc.toLowerCase().includes(f.q.toLowerCase())) && (!f.cat || r.categoria === f.cat) && (f.st !== 'pend' || r.categoria === IMP_OUT) && (f.st !== 'sel' || r.sel) &&
    (!f.vmin || Math.abs(r.valor) >= parseBR(f.vmin)) && (!f.vmax || Math.abs(r.valor) <= parseBR(f.vmax)) && (!f.de || r.data >= f.de) && (!f.ate || r.data <= f.ate));
}
function impList(sel, tot, pend) {
  const f = IMP.fl || {}, vis = impVisible(), dups = IMP.rows.filter(r => r.dup).length, fi = (k, ph, ex = '') => `<input class="inp" data-if="${k}" id="if_${k}" placeholder="${ph}" value="${esc(f[k] || '')}" ${ex}>`;
  return `<div class="grid kpis ikp"><div class="card kpi"><div class="l t-green">A lançar</div><div class="v">${sel.length}</div><small>${brl(tot)}</small></div><div class="card kpi"><div class="l t-amber">Pendentes</div><div class="v">${pend}</div><small>categoria "Outros"</small></div><div class="card kpi"><div class="l">No arquivo</div><div class="v">${IMP.rows.length}</div><small>${dups} duplicado${dups === 1 ? '' : 's'}</small></div></div>
  <div class="ifl"><select class="sel" data-if="st"><option value="">Todas as linhas</option><option value="pend" ${f.st === 'pend' ? 'selected' : ''}>Só pendentes (Outros)</option><option value="sel" ${f.st === 'sel' ? 'selected' : ''}>Só marcadas</option></select>
  ${fi('q', '🔍 Buscar nome…')}<select class="sel" data-if="cat">${opts(CATEGORIAS.map(c => c.n), f.cat, 'Todas as categorias')}</select></div>
  <details class="ifl2" ${f.vmin || f.vmax || f.de || f.ate ? 'open' : ''}><summary>Filtrar por valor e data</summary><div class="ifl">${fi('vmin', 'Valor mínimo', 'inputmode="decimal"')}${fi('vmax', 'Valor máximo', 'inputmode="decimal"')}<label class="dl">De<input class="inp" type="date" data-if="de" value="${f.de || ''}"></label><label class="dl">Até<input class="inp" type="date" data-if="ate" value="${f.ate || ''}"></label></div></details>
  <div class="ibulk"><span class="t-mut">${vis.length} linha${vis.length === 1 ? '' : 's'} na lista</span><select class="sel" id="ibCat">${opts(CATEGORIAS.map(c => c.n), '', 'Categoria…')}</select><button class="btn sm" data-ib="apply">Aplicar às visíveis</button><button class="btn sm" data-ib="all">Marcar</button><button class="btn sm" data-ib="none">Desmarcar</button></div>
  <div class="ilist">${vis.map(({ r, i }) => `<div class="irow ${r.categoria === IMP_OUT ? 'pend' : ''}"><label class="ick"><input type="checkbox" data-s="${i}" ${r.sel ? 'checked' : ''}></label><div class="imid"><b>${esc(r.desc)}</b><small class="t-mut">${fmtD(r.data)}${r.dup ? ' · <span class="dup">⚠ já existe</span>' : ''}</small><select class="sel" data-k="${i}">${opts(CATEGORIAS.map(c => c.n), r.categoria)}</select></div><div class="iv ${r.valor < 0 ? '' : 't-green'}">${brl(r.valor)}<span class="conf ${r.conf >= .85 ? 'hi' : r.conf >= .7 ? 'md' : 'lo'}">${Math.round(r.conf * 100)}%</span></div></div>`).join('') || '<div class="empty">Nenhuma linha com esses filtros.</div>'}</div>
  <div class="mact"><span class="t-mut">Pendentes = categoria "Outros". Revise antes de importar.</span><button class="btn primary" id="doImp" ${sel.length ? '' : 'disabled'}>Importar ${sel.length} lançamentos</button></div>`;
}
function bindImport() {
  const root = $('.modal');
  root.onclick = e => { const m = e.target.closest('[data-m]'); if (m) { IMP.modo = m.dataset.m; IMP.cfg = {}; IMP.rows = []; redrawImport(); } };
  root.onchange = async e => {
    const t = e.target;
    if (t.dataset.c) { IMP.cfg[t.dataset.c] = t.value; redrawImport(); }
    else if (t.dataset.if && (t.tagName === 'SELECT' || t.type === 'date')) { IMP.fl[t.dataset.if] = t.value; redrawImport(); }
    else if (t.dataset.s) IMP.rows[+t.dataset.s].sel = t.checked, redrawImport();
    else if (t.dataset.k) { const r = IMP.rows[+t.dataset.k]; r.categoria = t.value; r.conf = 1; redrawImport(); }
    else if (t.id === 'file' && t.files[0]) { IMP.busy = true; redrawImport(); const txt = /csv|text/.test(t.files[0].type) || /\.csv$/i.test(t.files[0].name) ? await t.files[0].text() : null; IMP.rows = await readFile(t.files[0], txt); IMP.busy = false; redrawImport(); }
  };
  root.oninput = e => { const t = e.target; if (!t.dataset.if || t.tagName === 'SELECT' || t.type === 'date') return; IMP.fl[t.dataset.if] = t.value; const p = t.selectionStart; redrawImport(); const n = $('#if_' + t.dataset.if); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (x) { } } };
  root.addEventListener('click', e => { const b = e.target.closest('[data-ib]'); if (!b) return; const vis = impVisible(), k = b.dataset.ib;
    if (k === 'apply') { const c = $('#ibCat').value; if (!c) return toast('Escolha a categoria para aplicar'); vis.forEach(({ r }) => { r.categoria = c; r.conf = 1; }); toast(`Categoria aplicada em ${vis.length} linhas`); }
    else vis.forEach(({ r }) => r.sel = k === 'all'); redrawImport(); });
  root.addEventListener('click', async e => {
    if (e.target.id !== 'doImp') return; e.target.disabled = true; e.target.innerHTML = '<span class="spin"></span> Enviando…';
    const fat = IMP.modo === 'fatura', list = IMP.rows.filter(r => r.sel).map(r => ({ tipo: r.valor > 0 && !fat ? 'Receita' : 'Despesa', transacao: iaCategorizar(r.desc).transacao, favorecido: r.desc, valor: Math.abs(r.valor), categoria: r.categoria, forma: fat ? IMP.cfg.cartao : IMP.cfg.banco, data: r.data, origem: 'Importado e Revisado' }));
    list.forEach(x => x.id = 'IA-' + uid().slice(2)); closeModal(); toast(Api.live ? `Enviando ${list.length} lançamentos para a planilha…` : `${list.length} lançamentos importados ✔`);
    await commit(() => S.tx.unshift(...list), () => Api.createMany(list));
    if (Api.live) { if (Store.get('outbox', []).length) return toast(`⏳ ${list.length} lançamentos ficaram na fila — toque no ⏳ no topo para ver o motivo`); try { const ids = new Set((await Api.list()).map(x => x.id)), ok = list.filter(x => ids.has(x.id)).length; toast(ok === list.length ? `✔ ${ok} lançamentos gravados na planilha` : `⚠ Só ${ok} de ${list.length} apareceram na planilha — confira o Apps Script`); } catch (er) { toast('Não consegui confirmar na planilha: ' + er.message); } }
  });
}
function redrawImport() { const m = $('.modal'); if (!m) return; const sc = m.scrollTop; m.innerHTML = importHtml(); m.scrollTop = sc; document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal); }
/* Modo real + "Sim (IA)": o servidor (Apps Script) chama o Gemini. Se falhar, cai na extração bruta. */
async function readFile(file, txt) {
  const useAI = Api.live && /^Sim/.test(IMP.cfg.ia || '');
  if (!useAI) { await delay(900); return parseExtrato(txt); }
  try {
    const p = { modo: IMP.modo, categorias: CATEGORIAS.map(c => c.n) };
    if (txt != null || /\.(ofx|csv|txt)$/i.test(file.name)) p.text = txt ?? await file.text();
    else { p.mime = file.type || 'application/pdf'; p.b64 = await new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(file); }); }
    const arr = await Api.aiParse(p);
    return arr.map(a => ({ data: a.data, desc: a.descricao, valor: a.valor, categoria: CATEGORIAS.some(c => c.n === a.categoria) ? a.categoria : '🤷 Outros', conf: a.confianca ?? .5, dup: S.tx.some(t => t.data === a.data && Math.abs(t.valor - Math.abs(a.valor)) < .01), sel: true }))
      .map(r => ({ ...r, sel: !r.dup && !(IMP.modo === 'fatura' && r.valor < 0) }));  // fatura: estornos/pagamentos vêm desmarcados
  } catch (e) { toast('IA indisponível — usei extração bruta. ' + e.message); return parseExtrato(txt); }
}
function parseExtrato(txt) {
  let rows = SAMPLE_EXTRATO;
  if (txt) {
    const p = txt.split(/\r?\n/).map(l => l.split(/[;,](?=(?:[^"]*"[^"]*")*[^"]*$)/).map(c => c.replace(/"/g, '').trim())).filter(r => r.length >= 3).map(r => {
      const d = r.find(c => /^\d{2}\/\d{2}\/\d{4}$|^\d{4}-\d{2}-\d{2}$/.test(c)); if (!d) return null;
      const iso = d.includes('/') ? d.split('/').reverse().join('-') : d, vals = r.filter(c => c !== d && /^-?[\d.]+(,\d+)?$|^-?\d+\.\d+$/.test(c));
      const desc = r.filter(c => c !== d && !vals.includes(c)).sort((a, b) => b.length - a.length)[0] || '—'; const v = vals.length ? parseBR(vals[vals.length - 1]) : 0;
      return v ? [iso, desc, v] : null;
    }).filter(Boolean); if (p.length) rows = p;
  }
  return rows.map(([data, desc, valor]) => {
    const ia = iaCategorizar(desc), dup = S.tx.some(t => t.data === data && Math.abs(t.valor - Math.abs(valor)) < .01);
    return { data, desc, valor, categoria: ia.categoria, conf: ia.conf, dup, sel: !dup };
  });
}

/* ---------- Planos ---------- */
function planCalc(p) {
  const guardado = p.inicial + sum(S.tx.filter(t => t.categoria === p.categoria && t.tipo === 'Poupança')), falta = Math.max(0, p.meta - guardado);
  const now = new Date(), pr = new Date(p.prazo + 'T00:00'), ate = Math.max(0, (pr.getFullYear() - now.getFullYear()) * 12 + pr.getMonth() - now.getMonth());
  const ritmo = p.aporte ? Math.ceil(falta / p.aporte) : null, need = ate ? falta / ate : falta;
  const pct = Math.min(100, p.meta ? guardado / p.meta * 100 : 0);
  const status = falta === 0 ? '🟢 Concluído' : pr < now ? '🔴 Prazo vencido' : guardado > 0 ? '🟠 Iniciando' : '⚪ Planejando…';
  return { guardado, falta, ate, ritmo, need, pct, status };
}
function viewPlanos() {
  return `<div class="filters"><span class="t-mut">Suas caixinhas — o "guardado" soma automaticamente os lançamentos de Poupança da categoria vinculada.</span><span style="flex:1"></span><button class="btn" id="newPlan">＋ Nova meta</button></div>
  <div class="grid plans">${S.planos.map(p => { const c = planCalc(p), short = p.aporte < c.need && c.falta > 0;
    return `<div class="card plan" data-plan="${p.id}"><div class="hd">${esc(p.nome)}</div><div class="ph" style="background-image:url('${esc(p.img)}')"></div><div class="bd">
    <div class="bar ${c.pct < 5 ? '' : ''}" style="margin-bottom:6px"><i style="width:${c.pct}%"></i></div><div class="t-mut" style="font-size:12px;margin-bottom:8px">${c.pct.toFixed(1).replace('.', ',')}% da meta</div>
    <div class="ln"><span>🎯 Meta</span><b>${brl(p.meta)}</b></div><div class="ln"><span>💰 Aporte mensal</span><b>${brl(p.aporte)}</b></div><div class="ln"><span>💲 Total guardado</span><b>${brl(c.guardado)}</b></div>
    <div class="ln"><span>📆 Prazo</span><b>${fmtD(p.prazo)}</b></div><div class="ln"><span>Falta</span><b>${brl(c.falta)}</b></div><div class="ln"><span>Status</span><b>${c.status}</b></div>
    ${c.falta ? `<div class="tip">${short ? `💡 Para bater o prazo (${c.ate} meses) o aporte ideal é <b>${brl(c.need)}/mês</b>.${p.aporte ? ` No ritmo atual leva ${c.ritmo} meses.` : ''}` : `✅ No ritmo atual você chega em ${c.ritmo} meses — dentro do prazo.`}</div>` : ''}</div></div>`; }).join('')}</div>`;
}
function openPlan(id) {
  const p = id ? S.planos.find(x => x.id === id) : { id: 'p' + Date.now(), nome: '', categoria: '', meta: '', aporte: '', inicial: 0, prazo: '', img: '' };
  modal(`<h2>${id ? 'Editar meta' : 'Nova meta'}<button class="x" data-close>×</button></h2>
  <div class="fld"><label>Nome</label><input class="inp" id="pn" value="${esc(p.nome)}"></div>
  <div class="fr"><div class="fld"><label>Meta (R$)</label><input class="inp" id="pm" inputmode="decimal" value="${p.meta}"></div><div class="fld"><label>Aporte mensal (R$)</label><input class="inp" id="pa" inputmode="decimal" value="${p.aporte}"></div></div>
  <div class="fr"><div class="fld"><label>Já guardado antes do app (R$)</label><input class="inp" id="pi" inputmode="decimal" value="${p.inicial}"></div><div class="fld"><label>Prazo</label><input class="inp" type="date" id="pp" value="${p.prazo}"></div></div>
  <div class="fld"><label>Categoria vinculada</label><select class="sel" id="pc">${opts(CATEGORIAS.filter(c => c.g === 'Metas').map(c => c.n), p.categoria, 'Selecione…')}</select></div>
  <div class="fld"><label>Imagem da meta</label><div class="pimg" id="pprev" style="background-image:url('${esc(p.img)}')"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn" style="cursor:pointer">📁 Enviar imagem<input type="file" accept="image/*" id="pfile" hidden></label><button type="button" class="btn" id="plib">🔎 Biblioteca grátis</button></div>
    <input type="hidden" id="pimg" value="${esc(p.img)}">
    <div id="plibBox" hidden><div style="display:flex;gap:6px;margin:10px 0"><input class="inp" id="plq" placeholder="Buscar: praia, carro, casa, viagem…" style="flex:1"><button type="button" class="btn primary" id="plgo">Buscar</button></div>
      <div class="chips">${['viagem', 'praia', 'carro', 'moto', 'casa', 'celular', 'estudo', 'natureza', 'cidade', 'dinheiro'].map(k => `<button type="button" data-lq="${k}">${k}</button>`).join('')}</div><div id="plres" class="plgrid"></div>
      <small class="t-mut">Fotos livres do Wikimedia Commons (gratuito, sem cadastro). Unsplash e Pixabay exigem chave de API — dá para ligar depois.</small></div></div>
  <div class="mact"><div>${id ? '<button class="btn danger" id="pdel">Excluir</button>' : ''}</div><div style="display:flex;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="psave">Salvar</button></div></div>`);
  const setImg = u => { $('#pimg').value = u; $('#pprev').style.backgroundImage = `url('${u}')`; };
  $('#pfile').onchange = async e => { if (e.target.files[0]) setImg(await fileToImg(e.target.files[0], 900)); };
  $('#plib').onclick = () => { $('#plibBox').hidden = !$('#plibBox').hidden; if (!$('#plres').innerHTML) libSearch(($('#pn').value || 'viagem')); };
  $('#plgo').onclick = () => libSearch($('#plq').value);
  $('#plq').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); libSearch($('#plq').value); } };
  document.querySelectorAll('[data-lq]').forEach(b => b.onclick = () => { $('#plq').value = b.dataset.lq; libSearch(b.dataset.lq); });
  $('#plres').onclick = e => { const i = e.target.closest('[data-u]'); if (i) { setImg(i.dataset.u); toast('Imagem escolhida ✔'); } };
  $('#psave').onclick = async () => { Object.assign(p, { nome: $('#pn').value || 'Meta', meta: parseBR($('#pm').value), aporte: parseBR($('#pa').value), inicial: parseBR($('#pi').value), prazo: $('#pp').value || '2030-01-01', categoria: $('#pc').value, img: $('#pimg').value }); if (!id) S.planos.push(p); await Api.savePlanos(S.planos); closeModal(); render(); toast('Meta salva ✔'); };
  if (id) $('#pdel').onclick = async () => { S.planos = S.planos.filter(x => x.id !== id); await Api.savePlanos(S.planos); closeModal(); render(); };
}

function fileToImg(f, max) {
  return new Promise(res => { const im = new Image(); im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .75)); }; im.src = URL.createObjectURL(f); });
}
async function libSearch(q) {
  q = String(q || '').trim(); if (!q) return; const box = $('#plres'); box.innerHTML = '<div class="empty"><span class="spin"></span> Buscando…</div>';
  try {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrlimit=24&prop=imageinfo&iiprop=url|mime&iiurlwidth=640&format=json&origin=*&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap');
    const j = await (await fetch(u)).json(), pgs = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).map(p => p.imageinfo?.[0]).filter(i => i && /jpeg|png/.test(i.mime) && i.thumburl);
    box.innerHTML = pgs.length ? pgs.map(i => `<button type="button" class="plimg" data-u="${esc(i.thumburl)}" style="background-image:url('${esc(i.thumburl)}')"></button>`).join('') : '<div class="empty">Nada encontrado. Tente outra palavra.</div>';
  } catch (e) { box.innerHTML = '<div class="empty">Sem conexão com a biblioteca. Use "Enviar imagem".</div>'; }
}

/* ---------- Balanço ---------- */
function balCalc(y) {
  const T = S.tx.filter(t => t.data.startsWith(y)), mi = t => +t.data.slice(5, 7) - 1;
  const rec = MESES.map((_, m) => sum(T.filter(t => mi(t) === m && t.tipo === 'Receita'))), des = MESES.map((_, m) => sum(T.filter(t => mi(t) === m && isDesp(t))));
  const has = MESES.map((_, m) => T.some(t => mi(t) === m)), R = sum(rec, x => x), D = sum(des, x => x), I = sum(T.filter(t => t.tipo === 'Poupança'));
  return { rec, des, bal: rec.map((r, i) => r - des[i]), has, R, D, I, B: R - D };
}
const brlT = v => brl(v).replace('R$ ', '<span class="cur">R$ </span>');
function viewBalanco() {
  const ys = anos().filter(y => S.tx.some(t => t.data.startsWith(y)));
  const y = ys.includes(S.balAno) ? S.balAno : ys[ys.length - 1], c = balCalc(y), ativos = MESES.map((_, i) => i).filter(i => c.has[i]);
  const best = ativos.reduce((a, i) => c.bal[i] > (c.bal[a] ?? -Infinity) ? i : a, ativos[0]), worst = ativos.reduce((a, i) => c.bal[i] < (c.bal[a] ?? Infinity) ? i : a, ativos[0]);
  const cell = (v, on) => `<td class="r ${on ? (v < 0 ? 'cell-r' : 'cell-g') : 't-mut'}">${on ? brlT(v) : '–'}</td>`;
  const months = MESES.map((n, i) => `<tr><td><b>${n[0].toUpperCase() + n.slice(1)}</b></td><td class="r ${c.has[i] ? '' : 't-mut'}">${c.has[i] ? brlT(c.rec[i]) : '–'}</td><td class="r ${c.has[i] ? '' : 't-mut'}">${c.has[i] ? brlT(c.des[i]) : '–'}</td>${cell(c.bal[i], c.has[i])}</tr>`).join('');
  const resumo = ys.slice().reverse().map(a => { const k = balCalc(a); return `<tr data-by="${a}" style="cursor:pointer"><td><b>${a}</b></td><td class="r">${brlT(k.R)}</td><td class="r">${brlT(k.D)}</td>${cell(k.B, true)}<td class="r">${k.R ? (k.I / k.R * 100).toFixed(1).replace('.', ',') : 0}%</td></tr>`; }).join('');
  return `<div class="mnav">${ys.map(a => `<button class="${a === y ? 'on' : ''}" data-by="${a}">${a}</button>`).join('')}</div>
  <div class="grid kpis" style="margin-bottom:14px">
    <div class="card kpi"><div class="l t-green">Receita ${y}</div><div class="v">${brl(c.R)}</div></div>
    <div class="card kpi"><div class="l t-red">Despesas ${y}</div><div class="v">${brl(c.D)}</div></div>
    <div class="card kpi"><div class="l">Balanço ${y}</div><div class="v ${c.B < 0 ? 't-red' : 't-green'}">${brl(c.B)}</div></div>
    <div class="card kpi"><div class="l t-amber">Média mensal</div><div class="v">${brl(ativos.length ? c.B / ativos.length : 0)}</div><small>${ativos.length ? `Melhor: ${MESES[best]} · Pior: ${MESES[worst]}` : ''}</small></div>
  </div>
  <div class="grid cols2">
    <div class="card" style="padding:0"><h3 style="padding:16px 16px 0">Mês a mês · ${y}</h3><table class="tbl tfix"><thead><tr><th>Mês</th><th class="r">Receita</th><th class="r">Despesas</th><th class="r">Balanço</th></tr></thead><tbody>${months}
      <tr class="grp"><td>Total</td><td class="r">${brl(c.R)}</td><td class="r">${brl(c.D)}</td><td class="r ${c.B < 0 ? 't-red' : ''}">${brl(c.B)}</td></tr></tbody></table></div>
    <div class="grid" style="align-content:start">
      <div class="card"><h3>Receita × Despesas · ${y}</h3>${Charts.bars(ativos.map(i => MESES[i]), [{ name: 'Receita', color: '#16a34a', data: ativos.map(i => c.rec[i]) }, { name: 'Despesas', color: '#e11', data: ativos.map(i => c.des[i]) }])}</div>
      <div class="card" style="padding:0"><h3 style="padding:16px 16px 0">Resumo por ano</h3><table class="tbl tfix tfix5"><thead><tr><th>Ano</th><th class="r">Receita</th><th class="r">Despesas</th><th class="r">Balanço</th><th class="r">Poupou</th></tr></thead><tbody>${resumo}</tbody></table></div>
      <div class="card insight"><div class="e">💡</div><div><b>Dica</b><span class="t-mut">Verde = sobrou dinheiro no mês; vermelho = gastou mais do que recebeu. Cruze com o Planejamento para achar a categoria que causou o desvio.</span></div></div>
    </div>
  </div>`;
}

/* ---------- Planejamento ---------- */
const gShut = g => !(S.shut && S.shut[g] === false);
function viewPlan() {
  const y = S.plAno, m = S.plMes, T = S.tx.filter(t => t.data.startsWith(y) && +t.data.slice(5, 7) - 1 === m), receita = sum(T.filter(t => t.tipo === 'Receita'));
  const groups = ['Essencial', 'Estilo de Vida', 'Investimentos & Dívidas', 'Outros']; let totP = 0, totR = 0;
  const rows = groups.map((g, gi) => {
    const cs = CATEGORIAS.filter(c => c.g === g).map(c => ({ n: c.n, p: budget(c.n, y, m), r: sum(T.filter(t => t.categoria === c.n && t.tipo !== 'Receita')) })).filter(c => c.p > 0 || c.r > 0), gp = sum(cs, c => c.p), gr = sum(cs, c => c.r); totP += gp; totR += gr;
    const dif = gr - gp, dpc = gp ? dif / gp * 100 : (gr ? 100 : 0), sg = dif > 0 ? '+' : '';
    return `<div class="pgrp g${gi} ${gShut(g) ? 'shut' : ''}"><div class="gh"><b data-shut="${esc(g)}" role="button" tabindex="0">${gShut(g) ? '▸' : '▾'} ${g}${cs.length ? ` <small class="gn">${cs.length}</small>` : ''}</b><button class="btn sm primary" data-pl="new" data-g="${esc(g)}" title="Nova linha de planejamento em ${esc(g)}">＋ Linha</button></div>
      <div class="gs"><div><small>Planejado</small><b>${brl(gp)}</b></div><div><small>Realizado</small><b>${brl(gr)}</b></div><div><small>Diferença</small><b class="${dif > 0 ? 't-red' : 't-green'}">${sg}${brl(dif)} (${sg}${Math.round(dpc)}%)</b></div></div></div>` + '<div class="prows">' +
      (cs.length ? cs.map(c => { const pc = c.p ? c.r / c.p * 100 : (c.r ? 999 : 0);
        return `<div class="prow"><div class="pt"><span class="pe">${esc(emo(c.n))}</span><b>${esc(catName(c.n))}</b><span class="pa"><button class="btn sm" data-pl="edit" data-c="${esc(c.n)}" data-g="${esc(g)}" title="Editar linha">✏️</button><button class="btn sm danger" data-pl="del" data-c="${esc(c.n)}" title="Remover linha">🗑</button></span></div>
        <div class="pb"><label class="pf">Planejado<input class="inp pl-in" data-orc="${esc(c.n)}" inputmode="decimal" value="${c.p ? String(c.p).replace('.', ',') : ''}" placeholder="0"></label><div class="pf">Realizado<b>${brl(c.r)}</b></div>
        <div class="pf pg">${pc > 900 ? 'Sem plano' : Math.round(pc) + '%'}<div class="bar ${pc > 100 ? 'bad' : pc > 80 ? 'warn' : ''}"><i style="width:${Math.min(100, pc)}%"></i></div></div></div></div>`; }).join('') : '<div class="empty" style="padding:10px">Nenhuma linha neste grupo. Toque em ＋ Linha.</div>') + '</div>';
  }).join('');
  const sobra = receita - totP;
  return `<div class="filters"><select class="sel" id="plAno">${opts(anos(), y)}</select><select class="sel" id="plMes">${MESES.map((n, i) => `<option value="${i}" ${i === m ? 'selected' : ''}>${n[0].toUpperCase() + n.slice(1)}</option>`).join('')}</select><button class="btn sm" id="plRep">Replicar este mês no ano todo</button></div>
  <div class="grid kpis" style="margin-bottom:14px"><div class="card kpi"><div class="l t-green">Receita do mês</div><div class="v">${brl(receita)}</div></div><div class="card kpi"><div class="l">Planejado</div><div class="v">${brl(totP)}</div></div><div class="card kpi"><div class="l t-red">Realizado</div><div class="v">${brl(totR)}</div></div><div class="card kpi"><div class="l">Sobra planejada</div><div class="v ${sobra < 0 ? 't-red' : 't-green'}">${brl(sobra)}</div><small>${receita ? 'Receita − planejado' : 'Sem receita neste mês'}</small></div></div>
  <div class="card plist">${rows}</div>`;
}

/* ---------- Central de notificações (sino) ---------- */
function computeAlerts() {
  const A = S.notif.alerts, out = [], today = new Date(); today.setHours(0, 0, 0, 0);
  const yms = S.tx.map(t => t.data.slice(0, 7)).sort(), ym = yms[yms.length - 1];
  if (ym) {
    const y = ym.slice(0, 4), m = +ym.slice(5, 7) - 1;
    if (A.orcamento.on) CATEGORIAS.filter(c => c.g === 'Essencial' || c.g === 'Estilo de Vida').forEach(c => {
      const b = budget(c.n, y, m); if (!b) return;
      const real = sum(S.tx.filter(t => t.data.startsWith(ym) && t.categoria === c.n && t.tipo !== 'Receita')), p = real / b * 100;
      if (p >= A.orcamento.pct) out.push({ k: p, ico: p > 100 ? '🔴' : '🟠', tit: `${c.n} ${p > 100 ? 'estourou' : 'chegou a ' + Math.round(p) + '%'} em ${MESES[m]}`, txt: `${brl(real)} de ${brl(b)} planejados`, go: 'plan' });
    });
    if (A.semcat.on) { const n = S.tx.filter(t => t.categoria === '🤷 Outros').length; if (n) out.push({ k: 1, ico: '🏷️', tit: `${n} lançamentos sem categoria`, txt: 'Categorizar melhora os gráficos', go: 'lanc' }); }
  }
  if (A.vencimentos.on) FIXOS.filter(f => f.tipo !== 'Receita').forEach(f => {
    const d = new Date(today.getFullYear(), today.getMonth(), f.dia); if (d < today) d.setMonth(d.getMonth() + 1);
    const dias = Math.round((d - today) / 864e5);
    if (dias <= A.vencimentos.dias) out.push({ k: 500 - dias, ico: '📅', tit: `${f.n} vence ${dias === 0 ? 'hoje' : dias === 1 ? 'amanhã' : 'em ' + dias + ' dias'}`, txt: `${brl(f.v)} · todo dia ${f.dia}`, go: 'lanc' });
  });
  if (A.metas.on) {                                   // um único aviso agrupado para não poluir
    const baixo = S.planos.filter(p => { const c = planCalc(p); return c.falta && c.ate && p.aporte < c.need; });
    if (baixo.length) out.push({ k: 0, ico: '🎯', tit: `${baixo.length} ${baixo.length > 1 ? 'metas com aporte' : 'meta com aporte'} abaixo do necessário`, txt: baixo.map(p => p.nome).join(', '), go: 'planos' });
  }
  try { const rs = Store.get('resumo', {}), now = ymNow(), pv = ymAdd(now, -1); if ((new Date().getDate() <= 10 || rs.ult !== now) && S.tx.some(t => t.data.startsWith(pv))) out.push({ k: 70, ico: '📬', tit: `Seu resumo de ${MESES[+pv.slice(5, 7) - 1]} está pronto`, txt: 'Receitas, despesas, pontos a melhorar e economias', go: 'resumo' }); } catch (e) { }
  try { if (typeof irAlert === 'function') { const a = irAlert(); a && out.push(a); } } catch (e) { }
  try { if (typeof patVenc === 'function') patVenc().filter(v => v.dias <= 30).slice(0, 3).forEach(v => out.push({ k: 50 - v.dias, ico: v.ico, tit: `${v.nome} de ${v.p.nome} vence ${v.dias === 0 ? 'hoje' : 'em ' + v.dias + ' dia' + (v.dias === 1 ? '' : 's')}`, txt: v.dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' }), go: 'patrimonio' })); } catch (e) { }
  return out.sort((a, b) => b.k - a.k);
}
function updateBell() { const n = computeAlerts().length, b = $('#bellN'); b.hidden = !n; b.textContent = n > 9 ? '9+' : n; }
function openNotifs() {
  const L = computeAlerts();
  modal(`<h2>🔔 Notificações<button class="x" data-close>×</button></h2>
  ${L.length ? L.map((a, i) => `<div class="nt" data-go="${a.go}"><span class="nti">${a.ico}</span><div><b>${esc(a.tit)}</b><small>${esc(a.txt)}</small></div></div>`).join('') : '<div class="empty">🎉 Tudo em dia! Nenhum alerta agora.</div>'}
  <div class="mact"><button class="btn ghost" id="ntCfg">⚙ Configurar alertas</button><button class="btn" data-close>Fechar</button></div>`);
  document.querySelectorAll('.nt').forEach(n => n.onclick = () => { closeModal(); location.hash = n.dataset.go; });
  $('#ntCfg').onclick = () => { closeModal(); location.hash = 'perfil'; };
}
/* envia ao Apps Script a configuração + orçamento (o servidor precisa deles para alertar com o app fechado) */
async function pushNotif(silent) {
  if (!Api.notifSave) { silent || toast('Modo demonstração: o envio real começa quando o app estiver conectado à planilha'); return; }
  try { await Api.notifSave({ cfg: S.notif, orc: S.orc, fixos: FIXOS }); silent || toast('Notificações salvas ✔'); } catch (e) { silent || toast('Não consegui salvar: ' + e.message); }
}

/* ---------- Tema (escuro / claro / automático) ---------- */
function applyTheme(mode) {
  const light = mode === 'light' || (mode === 'auto' && matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  document.querySelector('meta[name=theme-color]').content = light ? '#f2f6f2' : '#0b0f0c';
}
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => Store.get('theme', 'dark') === 'auto' && applyTheme('auto'));
applyTheme(Store.get('theme', 'dark'));

/* ---------- Meu perfil (dados do usuário + ajustes do app) ---------- */
const perfil = () => S.perfil;
const iniciais = n => (String(n || '?').trim().split(/\s+/).map(x => x[0]).slice(0, 2).join('') || '?').toUpperCase();
function avatarHtml(p = perfil()) {
  if (p.foto) return `<img src="${esc(p.foto)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.textContent='${esc(iniciais(p.nome))}'">`;
  return p.emoji ? `<span class="emo">${p.emoji}</span>` : esc(iniciais(p.nome));
}
function avatarStyle(p = perfil()) {
  if (!p.cor || p.foto) return '';
  const n = parseInt(p.cor.slice(1), 16), lum = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
  return `background:${p.cor};color:${lum > 150 ? '#0b0f0c' : '#fff'}`;
}
function renderAvatar() { const a = $('#avatar'); a.innerHTML = avatarHtml(); a.style.cssText = avatarStyle(); }

/* Escolher foto: enviar imagem, avatar (emoji) ou cor */
const EMOJIS = ['😀', '😎', '🤓', '🦊', '🐼', '🦁', '🐯', '🐸', '🐙', '🦉', '🐺', '🦄', '🚀', '⭐', '🔥', '💎', '🌿', '🍀', '⚡', '🎯', '🧠', '👑', '🏆', '💚'];
const CORES = ['#22e05a', '#4d8dff', '#ff4d4d', '#ffb23d', '#a46bff', '#2dd4bf', '#ff7a2d', '#f472b6', '#9aa5b1', '#1f2a22'];
function fileToAvatar(f) {
  return new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), z = 256, k = Math.max(z / im.width, z / im.height); c.width = c.height = z; c.getContext('2d').drawImage(im, (z - im.width * k) / 2, (z - im.height * k) / 2, im.width * k, im.height * k); res(c.toDataURL('image/jpeg', .85)); }; im.src = URL.createObjectURL(f); });
}
function openAvatar() {
  const d = { foto: S.perfil.foto || '', emoji: S.perfil.emoji || '', cor: S.perfil.cor || '', nome: S.perfil.nome };
  const prev = () => { $('#avPrev').innerHTML = avatarHtml(d); $('#avPrev').style.cssText = avatarStyle(d); document.querySelectorAll('[data-em]').forEach(b => b.classList.toggle('on', !d.foto && b.dataset.em === d.emoji)); document.querySelectorAll('[data-cor]').forEach(b => b.classList.toggle('on', !d.foto && b.dataset.cor === d.cor)); };
  modal(`<h2>Foto do perfil<button class="x" data-close>×</button></h2>
  <div style="display:flex;justify-content:center;margin-bottom:14px"><div class="avatar big" id="avPrev"></div></div>
  <div class="fld"><label>Enviar imagem</label><div style="display:flex;gap:8px"><label class="btn" style="cursor:pointer">📷 Escolher arquivo<input type="file" accept="image/*" id="avFile" hidden></label><input class="inp" id="avUrl" style="flex:1" placeholder="ou cole a URL de uma imagem" value="${d.foto && !d.foto.startsWith('data:') ? esc(d.foto) : ''}"></div></div>
  <div class="fld"><label>Avatar</label><div class="emo-grid">${EMOJIS.map(e => `<button type="button" data-em="${e}">${e}</button>`).join('')}</div><button type="button" class="btn sm ghost" id="avIni" style="align-self:flex-start">Usar minhas iniciais</button></div>
  <div class="fld"><label>Cor de fundo</label><div style="display:flex;gap:8px;flex-wrap:wrap">${CORES.map(c => `<button type="button" class="sw" data-cor="${c}" style="background:${c}"></button>`).join('')}</div></div>
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="avSave">Salvar</button></div>`);
  prev();
  $('#avFile').onchange = async e => { if (e.target.files[0]) { d.foto = await fileToAvatar(e.target.files[0]); $('#avUrl').value = ''; prev(); } };
  $('#avUrl').oninput = e => { d.foto = e.target.value.trim(); prev(); };
  $('#avIni').onclick = () => { d.foto = ''; d.emoji = ''; $('#avUrl').value = ''; prev(); };
  document.querySelectorAll('[data-em]').forEach(b => b.onclick = () => { d.emoji = b.dataset.em; d.foto = ''; $('#avUrl').value = ''; if (!d.cor) d.cor = CORES[0]; prev(); });
  document.querySelectorAll('[data-cor]').forEach(b => b.onclick = () => { d.cor = b.dataset.cor; d.foto = ''; $('#avUrl').value = ''; prev(); });
  $('#avSave').onclick = () => { Object.assign(S.perfil, { foto: d.foto, emoji: d.emoji, cor: d.cor }); Store.set('perfil', S.perfil); closeModal(); renderAvatar(); render(); toast('Foto atualizada ✔'); };
}

/* ---------- bindings por tela ---------- */
function bind() {
  document.querySelectorAll('[data-f]').forEach(s => s.onchange = () => { S.f[s.dataset.f] = s.value; S.limit = 60; render(); });
  const q = $('#fq'); if (q) q.oninput = () => { S.f.q = q.value; S.limit = 60; const p = q.selectionStart; render(); const n = $('#fq'); n.focus(); n.setSelectionRange(p, p); };
  $('#fclr') && ($('#fclr').onclick = () => { S.f = { ...S.f, mes: '', tipo: '', cat: '', q: '', de: '', ate: '' }; render(); });
  $('#more') && ($('#more').onclick = () => { S.limit += 60; render(); });
  $('#btnNew') && ($('#btnNew').onclick = () => openForm());
  $('#btnImp') && ($('#btnImp').onclick = openImport);
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = e => { e.stopPropagation(); delTx(b.dataset.del); });
  document.querySelectorAll('tr[data-id],.lc[data-id]').forEach(r => r.onclick = () => openForm(S.tx.find(t => t.id === r.dataset.id)));
  document.querySelectorAll('[data-plan]').forEach(c => c.onclick = () => openPlan(c.dataset.plan));
  $('#newPlan') && ($('#newPlan').onclick = () => openPlan());
  document.querySelectorAll('[data-by]').forEach(b => b.onclick = () => { S.balAno = b.dataset.by; render(); });
  document.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { S.plMes = +b.dataset.pm; render(); });
  $('#plAno') && ($('#plAno').onchange = e => { S.plAno = e.target.value; render(); });
  $('#plMes') && ($('#plMes').onchange = e => { S.plMes = +e.target.value; render(); });
  document.querySelectorAll('[data-orc]').forEach(i => i.onchange = async () => { S.orc[`${S.plAno}-${S.plMes}|${i.dataset.orc}`] = parseBR(i.value); await Api.saveOrcamento(S.orc); render(); pushNotif(true); });
  $('#plRep') && ($('#plRep').onclick = async () => { CATEGORIAS.forEach(c => { const v = budget(c.n, S.plAno, S.plMes); for (let m = 0; m < 12; m++) S.orc[`${S.plAno}-${m}|${c.n}`] = v; }); await Api.saveOrcamento(S.orc); render(); toast('Planejamento replicado para o ano ✔'); });
  $('#csave') && ($('#csave').onclick = async () => {
    const url = $('#cu').value.trim(), token = $('#ct').value.trim();
    if (!url) { Store.set('cfg', {}); return location.reload(); }
    $('#csave').innerHTML = '<span class="spin"></span> Testando…';
    try { const r = await SheetsAdapter(url, token).ping(); Store.set('cfg', { url, token }); toast('Conectado a "' + r.title + '" ✔'); setTimeout(() => location.reload(), 900); }
    catch (e) { $('#csave').textContent = 'Testar e salvar'; toast('Falhou: ' + e.message); }
  });
  $('#segTheme') && ($('#segTheme').onclick = e => { const b = e.target.closest('[data-th]'); if (!b) return; Store.set('theme', b.dataset.th); applyTheme(b.dataset.th); render(); });
  $('#pfSave') && ($('#pfSave').onclick = () => { document.querySelectorAll('[data-pf]').forEach(i => S.perfil[i.dataset.pf] = i.value.trim()); Store.set('perfil', S.perfil); renderAvatar(); render(); toast('Perfil salvo ✔'); });
  document.querySelectorAll('[data-n]').forEach(i => i.onchange = () => {
    const path = i.dataset.n.split('.'), last = path.pop(); let o = S.notif; path.forEach(k => o = o[k]);
    o[last] = i.type === 'checkbox' ? i.checked : i.type === 'number' ? (parseInt(i.value) || 0) : i.value.trim(); Store.set('notif', S.notif); updateBell();
  });
  $('#nSave') && ($('#nSave').onclick = () => pushNotif());
  $('#nTest') && ($('#nTest').onclick = async () => {
    if (!Api.notifTest) return toast('Modo demonstração: conecte a planilha em "Conexão" para enviar de verdade');
    $('#nTest').innerHTML = '<span class="spin"></span>'; try { const r = await Api.notifTest({ cfg: S.notif }); toast('Teste enviado por ' + r.enviado.join(' e ') + ' ✔'); } catch (e) { toast('Falhou: ' + e.message); } $('#nTest').textContent = 'Enviar teste';
  });
  $('#bigAv') && ($('#bigAv').onclick = openAvatar);
  $('#pfPhoto') && ($('#pfPhoto').onclick = openAvatar);
  $('#creset') && ($('#creset').onclick = () => { Api.reset(); location.reload(); });
}

/* ---------- mini-menu do botão central ---------- */
function toggleQuick(force) {
  const open = typeof force === 'boolean' ? force : !document.body.classList.contains('qopen');
  document.body.classList.toggle('qopen', open);
  const fab = $('#fabImp'); if (fab) fab.textContent = open ? '✕' : '✨';
  if (open && !$('#quick')) {
    document.body.insertAdjacentHTML('beforeend', '<div class="qscrim" id="qscrim"></div><div class="quick" id="quick"><button data-q="novo"><span>＋</span>Novo lançamento<small>Digitar um gasto ou receita</small></button><button data-q="imp"><span>✨</span>Importar com IA<small>Fatura ou extrato</small></button><button data-q="foto"><span>📷</span>Foto do comprovante<small>A IA lê e lança</small></button></div>');
    $('#qscrim').onclick = () => toggleQuick(false);
    $('#quick').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; toggleQuick(false); b.dataset.q === 'novo' ? openForm() : b.dataset.q === 'foto' ? openReceipt() : openImport(); };
  }
}
/* ---------- modal / toast ---------- */
function modal(html, wide) {
  $('#modalRoot').innerHTML = `<div class="ov"><div class="modal ${wide ? 'wide' : ''}">${html}</div></div>`;
  $('.ov').onmousedown = e => { if (e.target.classList.contains('ov')) closeModal(); };
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
}
const closeModal = () => { const o = $('#modalRoot .ov'); if (!o || o.classList.contains('out')) return; o.classList.add('out'); setTimeout(() => { if (o.isConnected && o.classList.contains('out')) o.remove(); }, 200); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); toggleQuick(false); } });
function toast(msg, act, fn) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = `<span>${esc(msg)}</span>${act ? `<button>${esc(act)}</button>` : ''}`;
  if (act) t.querySelector('button').onclick = () => { fn(); t.remove(); };
  $('#toastRoot').appendChild(t); setTimeout(() => t.remove(), act ? 6000 : 2800);
}

startApp();

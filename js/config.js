/* ===== Configurações: abas, catálogo editável (categorias, transações, pagamentos, fixos) e Agenda ===== */
const GRUPOS = ['Essencial', 'Estilo de Vida', 'Investimentos & Dívidas', 'Metas', 'Receitas', 'Outros'];
const DESCS = { '🛒 Mercado': 'Alimentos, bebidas, itens de limpeza da casa etc. comprados no mercado.', '💊 Farmácia': 'Itens de farmácia, de higiene pessoal ou da casa.', '📺 Assinaturas': 'Assinaturas como Prime, Netflix, Google + etc.', '🥘 Restaurantes': 'Gastos em restaurantes, lanchonetes e refeições fora de casa.', '🚙 Uber/99': 'Transporte por aplicativo e mobilidade urbana.', '🧧 Alimentação por Delivery': 'Pedidos de refeições, lanches e entregas diversas.', '📈 Investimento': 'Aportes em poupança, ações, fundos e outros ativos financeiros.', '🏢 Condomínio': 'Custo mensal de manutenção do edifício e fundo de reserva.', '🛣️ Pedágio': 'Tarifas de rodovias, incluindo recargas de tags.', '🅿️ Estacionamento': 'Shoppings, aeroportos e estacionamentos rotativos ou mensalistas.', '🛡️ Seguro de Veículo': 'Parcelas da apólice de seguro contra roubo, furto e colisões.' };
const CFG_TABS = [['dados', '👤', 'Meus dados'], ['aparencia', '🎨', 'Aparência'], ['notif', '🔔', 'Notificações'], ['cats', '🏷️', 'Categorias'], ['trans', '🧾', 'Transações'], ['pag', '💳', 'Pagamentos'], ['fixos', '🔁', 'Lançamentos fixos'], ['agenda', '📅', 'Agenda'], ['conexao', '🔌', 'Conexão']];

/* ---------- catálogo: carregar / aplicar / salvar ---------- */
function catalogDefault() {
  return {
    categorias: CATEGORIAS.map(c => ({ n: c.n, d: DESCS[c.n] || '', g: c.g })), transacoes: [...TRANSACOES],
    formas: FORMAS.map(n => ({ n, t: 'Conta' })).concat([{ n: 'Nubank Mastercard', t: 'Cartão', limite: 0, fecha: 0, venc: 0, conta: '', agenda: false }]),
    fixos: FIXOS.map((f, i) => ({ id: 'fx' + i, n: f.n, v: f.v, tipo: f.tipo, dia: f.dia, cat: '', forma: '', auto: false, agenda: false })),
  };
}
function loadCatalog() { S.cat = Store.get('catalogo') || catalogDefault(); S.agenda = Store.get('agenda', { lembrete: 1440, itens: [] }); applyCatalog(); }
function applyCatalog() {
  const old = Object.fromEntries(CATEGORIAS.map(c => [c.n, c.b]));
  CATEGORIAS.splice(0, CATEGORIAS.length, ...S.cat.categorias.map(c => ({ n: c.n, g: c.g || 'Outros', b: old[c.n] || 0 })));
  TRANSACOES.splice(0, TRANSACOES.length, ...S.cat.transacoes);
  FORMAS.splice(0, FORMAS.length, ...S.cat.formas.map(f => f.n));
  FIXOS.splice(0, FIXOS.length, ...S.cat.fixos);
}
const cartoes = () => S.cat.formas.filter(f => f.t === 'Cartão');
async function persistCatalog(renames = []) {
  Store.set('catalogo', S.cat); applyCatalog(); render();
  if (!Api.catalogSave) return;
  const meta = { cartoes: cartoes(), fixos: Object.fromEntries(S.cat.fixos.map(f => [f.n, { cat: f.cat, forma: f.forma, agenda: f.agenda }])), grupos: Object.fromEntries(S.cat.categorias.map(c => [c.n, c.g])) };
  const cat = { categorias: S.cat.categorias.map(c => ({ n: c.n, d: c.d })), transacoes: S.cat.transacoes, formas: S.cat.formas.map(f => f.n), fixos: S.cat.fixos.map(f => ({ n: f.n, v: f.v, tipo: f.tipo, dia: f.dia, auto: f.auto })) };
  try { await Api.catalogSave({ cat, meta, renames }); toast('Salvo na planilha ✔'); } catch (e) { toast('⚠ Não salvou na planilha: ' + e.message); }
}
/* Ao sincronizar com a planilha real, ela manda nas listas; o que só existe no app (grupo, cartões, vínculos) vem do "meta" */
function mergeLiveCatalog(c) {
  const cat = S.cat, m = c.meta || {}, key = s => String(s).normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase(), old = Object.fromEntries(cat.categorias.map(x => [key(x.n), x]));
  if (c.cats?.length) cat.categorias = c.cats.map(x => ({ n: x.n, d: x.d || old[key(x.n)]?.d || DESCS[x.n] || '', g: m.grupos?.[x.n] || old[key(x.n)]?.g || 'Outros' }));
  if (c.transacoes?.length) cat.transacoes = c.transacoes;
  if (c.formas?.length) { const o = Object.fromEntries(cat.formas.map(x => [x.n, x])); cat.formas = c.formas.map(n => { const cm = m.cartoes?.find(x => x.n === n); return cm ? { ...cm, t: 'Cartão' } : (o[n]?.t === 'Cartão' ? o[n] : { n, t: 'Conta' }); }); }
  if (c.fixos?.length) { const o = Object.fromEntries(cat.fixos.map(x => [x.n, x])); cat.fixos = c.fixos.map((f, i) => ({ id: o[f.n]?.id || 'fx' + i + Date.now().toString(36), n: f.n, v: f.v, tipo: f.tipo, dia: f.dia, auto: !!f.auto, cat: m.fixos?.[f.n]?.cat ?? o[f.n]?.cat ?? '', forma: m.fixos?.[f.n]?.forma ?? o[f.n]?.forma ?? '', agenda: m.fixos?.[f.n]?.agenda ?? o[f.n]?.agenda ?? false })); }
  Store.set('catalogo', cat); applyCatalog();
}
/* renomear/mover: atualiza lançamentos (e orçamento/planos quando é categoria) */
async function moveField(field, de, para) {
  S.tx.forEach(t => { if (t[field] === de) t[field] = para; });
  if (!Api.live) Store.set('tx', S.tx);
  if (field === 'categoria') {
    for (const k of Object.keys(S.orc)) { if (k === de) { S.orc[para] = S.orc[k]; delete S.orc[k]; } else if (k.endsWith('|' + de)) { S.orc[k.slice(0, -de.length) + para] = S.orc[k]; delete S.orc[k]; } }
    S.planos.forEach(p => { if (p.categoria === de) p.categoria = para; }); await Api.saveOrcamento(S.orc); await Api.savePlanos(S.planos);
  }
  return { col: { categoria: 'G', forma: 'H', transacao: 'A' }[field], de, para };
}
const usoDe = (field, n) => S.tx.filter(t => t[field] === n).length;
const splitEmoji = n => { const m = String(n).match(/^([^\p{L}\p{N}]+)\s*(.*)$/u); return m ? [m[1].trim(), m[2]] : ['', n]; };

/* ---------- shell com sub-menus ---------- */
function viewPerfil() {
  const t = S.cfgTab || 'dados', V = { dados: cfgDados, aparencia: cfgAparencia, notif: cfgNotif, cats: cfgCats, trans: cfgTrans, pag: cfgPag, fixos: cfgFixos, agenda: cfgAgenda, conexao: cfgConexao };
  return `<div class="crumb"><span>⚙️ Configurações ›</span><select class="sel" id="cfgSec">${CFG_TABS.map(([k, i, l]) => `<option value="${k}" ${k === t ? 'selected' : ''}>${i} ${l}</option>`).join('')}</select></div><div class="cfgbox">${V[t]()}</div>`;
}
function cfgDados() {
  const p = perfil();
  const f = (k, l, ph) => `<div class="fld"><label>${l}</label><input class="inp" data-pf="${k}" placeholder="${ph || ''}" value="${esc(p[k] || '')}"></div>`;
  return `<div class="card prof"><div class="avwrap" id="bigAv" title="Alterar foto"><div class="avatar big" style="${avatarStyle()}">${avatarHtml()}</div><span class="avedit">✏️</span></div><div><h2>${esc(p.nome || 'Seu nome')}</h2><span class="t-mut">${esc([p.profissao, p.email].filter(Boolean).join(' · ') || 'Complete seus dados ao lado')}</span></div></div>
      <div class="card"><h3>👤 Meus dados</h3>${f('nome', 'Nome', 'Como quer ser chamado')}${f('email', 'E-mail')}${f('contato', 'Contato')}${f('profissao', 'Profissão')}${f('descricao', 'Sobre você')}
      <button class="btn" id="pfPhoto" style="margin-bottom:12px">🖼 Alterar foto ou avatar</button><br>
      <button class="btn primary" id="pfSave">Salvar perfil</button></div>`;
}
function cfgAparencia() { return `<div class="card"><h3>🎨 Aparência</h3><div class="seg" id="segTheme">${[['dark', '🌙 Escuro'], ['light', '☀️ Claro'], ['auto', '🖥 Automático']].map(([k, l]) => `<button data-th="${k}" class="${Store.get('theme', 'dark') === k ? 'on' : ''}">${l}</button>`).join('')}</div><p class="t-mut" style="margin-top:8px;font-size:13px">Automático segue o tema do seu celular ou computador.</p></div>`; }
function cfgNotif() { return `      <div class="card"><h3>🔔 Notificações</h3>
        <div class="nrow"><label class="tgl"><input type="checkbox" data-n="email.on" ${S.notif.email.on ? 'checked' : ''}><i></i></label><div><b>E-mail</b><input class="inp" data-n="email.addr" placeholder="seu@email.com" value="${esc(S.notif.email.addr)}"></div></div>
        <div class="nrow"><label class="tgl"><input type="checkbox" data-n="wpp.on" ${S.notif.wpp.on ? 'checked' : ''}><i></i></label><div><b>WhatsApp</b><input class="inp" data-n="wpp.num" placeholder="+55 11 99999-9999" value="${esc(S.notif.wpp.num)}"><input class="inp" style="margin-top:6px" data-n="wpp.key" placeholder="Chave do CallMeBot" value="${esc(S.notif.wpp.key)}"><small class="t-mut">Usa o CallMeBot (gratuito, não oficial). Ative seu número em callmebot.com e cole a chave recebida.</small></div></div>
        <h3 style="margin:14px 0 8px;font-size:13px" class="t-mut">O QUE AVISAR</h3>
        <div class="nrow"><label class="tgl"><input type="checkbox" data-n="alerts.orcamento.on" ${S.notif.alerts.orcamento.on ? 'checked' : ''}><i></i></label><div><b>Orçamento</b><small class="t-mut">Avisar quando uma categoria chegar a <input class="inp mini" type="number" min="50" max="150" step="5" data-n="alerts.orcamento.pct" value="${S.notif.alerts.orcamento.pct}">% do planejado</small></div></div>
        <div class="nrow"><label class="tgl"><input type="checkbox" data-n="alerts.vencimentos.on" ${S.notif.alerts.vencimentos.on ? 'checked' : ''}><i></i></label><div><b>Vencimentos</b><small class="t-mut">Avisar <input class="inp mini" type="number" min="0" max="15" data-n="alerts.vencimentos.dias" value="${S.notif.alerts.vencimentos.dias}"> dias antes (valores fixos)</small></div></div>
        <div class="nrow"><label class="tgl"><input type="checkbox" data-n="alerts.resumo.on" ${S.notif.alerts.resumo.on ? 'checked' : ''}><i></i></label><div><b>Resumo financeiro</b><small class="t-mut"><select class="sel mini" data-n="alerts.resumo.freq">${[['diario', 'Diário'], ['semanal', 'Semanal (segunda)'], ['mensal', 'Mensal (dia 1)']].map(([k, l]) => `<option value="${k}" ${S.notif.alerts.resumo.freq === k ? 'selected' : ''}>${l}</option>`).join('')}</select></small></div></div>
        <div class="nrow"><label class="tgl"><input type="checkbox" data-n="alerts.metas.on" ${S.notif.alerts.metas.on ? 'checked' : ''}><i></i></label><div><b>Metas e Planos</b><small class="t-mut">Aporte abaixo do necessário para o prazo</small></div></div>
        <div class="nrow"><label class="tgl"><input type="checkbox" data-n="alerts.semcat.on" ${S.notif.alerts.semcat.on ? 'checked' : ''}><i></i></label><div><b>Sem categoria</b><small class="t-mut">Lançamentos importados que ficaram em "Outros"</small></div></div>
        <div class="nrow"><div style="width:46px"></div><div><b>Horário de envio</b><small class="t-mut"><select class="sel mini" data-n="hora">${[6, 7, 8, 9, 12, 18, 20].map(h => `<option value="${h}" ${+S.notif.hora === h ? 'selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('')}</select> (e-mail/WhatsApp)</small></div></div>
        <div style="display:flex;gap:8px;margin-top:6px"><button class="btn primary" id="nSave">Salvar</button><button class="btn" id="nTest">Enviar teste</button></div>
      </div>`; }
function cfgConexao() { const cfg = Store.get('cfg', {}); return `      <div class="card"><h3>🔌 Conexão com a planilha</h3>
        <div class="fld"><label>URL do Web App (Apps Script)</label><input class="inp" id="cu" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(cfg.url || '')}"></div>
        <div class="fld"><label>Token de acesso</label><input class="inp" id="ct" type="password" placeholder="igual ao APP_TOKEN do Apps Script" value="${esc(cfg.token || '')}"></div>
        <button class="btn primary" id="csave">Testar e salvar</button> <div class="t-mut" style="font-size:13px;margin-top:8px">Modo atual: ${esc(Api.name)}. URL vazia = demonstração.</div></div>
      <div class="card"><h3>🧪 Dados de demonstração</h3><p class="t-mut" style="margin-bottom:12px">Os lançamentos de exemplo ficam só neste navegador.</p><button class="btn danger" id="creset">Restaurar dados de exemplo</button></div>
      <div class="card insight"><div class="e">🔐</div><div><b>Segurança — chave do Gemini</b><span class="t-mut">Mantenha a chave apenas nas Propriedades do script (Apps Script), nunca no GitHub. Se a planilha for compartilhada, gere uma nova chave.</span></div></div>`; }

/* ---------- Categorias ---------- */
const lista = (titulo, sub, novo, linhas) => `<div class="card"><div class="chd"><div><h3 style="margin:0">${titulo}</h3><small class="t-mut">${sub}</small></div><button class="btn primary sm" data-ca="${novo}">＋ Novo</button></div><div class="clist">${linhas || '<div class="empty">Nada cadastrado.</div>'}</div></div>`;
const acoes = (k, i) => `<div class="cact"><button class="btn sm" data-ca="${k}.edit" data-i="${i}">✏️</button><button class="btn sm danger" data-ca="${k}.del" data-i="${i}">🗑</button></div>`;
function cfgCats() {
  const q = (S.cfgQ || '').toLowerCase();
  const rows = S.cat.categorias.map((c, i) => ({ c, i })).filter(({ c }) => !q || (c.n + c.d).toLowerCase().includes(q))
    .map(({ c, i }) => `<div class="crow"><span class="cem">${esc(splitEmoji(c.n)[0] || '•')}</span><div class="cmid"><b>${esc(splitEmoji(c.n)[1])}</b><small class="t-mut">${esc(c.d) || 'Sem descrição'}</small></div><span class="pill">${esc(c.g)}</span><span class="t-mut cuse" title="Lançamentos">${usoDe('categoria', c.n)}</span>${acoes('cat', i)}</div>`).join('');
  return `<input class="inp" id="cfgQ" placeholder="🔍 Buscar categoria…" value="${esc(S.cfgQ || '')}" style="width:100%;margin-bottom:12px">` +
    lista('Categorias', 'Aparecem nos lançamentos, gráficos e no planejamento. A descrição ajuda a IA a categorizar.', 'cat.new', rows);
}
function editCat(i, grupo) {
  const e = i != null, c = e ? S.cat.categorias[i] : { n: '', d: '', g: grupo || 'Essencial' }, [em, nm] = splitEmoji(c.n);
  modal(`<h2>${e ? 'Editar categoria' : 'Nova categoria'}<button class="x" data-close>×</button></h2>
  <div class="fr"><div class="fld"><label>Emoji</label><input class="inp" id="ce" maxlength="4" value="${esc(em)}" placeholder="🛒"></div><div class="fld"><label>Nome</label><input class="inp" id="cn" value="${esc(nm)}" placeholder="Ex.: Mercado"></div></div>
  <div class="fld"><label>Descrição (ajuda a IA a categorizar)</label><input class="inp" id="cd" value="${esc(c.d)}" placeholder="Ex.: Compras de supermercado e feira"></div>
  <div class="fld"><label>Grupo no planejamento</label><select class="sel" id="cg">${opts(GRUPOS, c.g)}</select></div>
  ${e ? `<small class="t-mut">Renomear atualiza também os ${usoDe('categoria', c.n)} lançamentos, o orçamento e as metas ligados a ela.</small>` : ''}
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="cs">Salvar</button></div>`);
  attachEmoji('ce');
  $('#cs').onclick = async () => {
    const nome = ($('#ce').value.trim() + ' ' + $('#cn').value.trim()).trim(); if (!$('#cn').value.trim()) return toast('Informe o nome');
    if (S.cat.categorias.some((x, k) => k !== i && x.n.toLowerCase() === nome.toLowerCase())) return toast('Já existe uma categoria com esse nome');
    const novo = { n: nome, d: $('#cd').value.trim(), g: $('#cg').value }; closeModal(); const ren = [];
    if (e && nome !== c.n) ren.push(await moveField('categoria', c.n, nome));
    e ? S.cat.categorias[i] = novo : S.cat.categorias.push(novo);
    persistCatalog(ren); toast(e ? 'Categoria atualizada' : 'Categoria criada ✔');
  };
}
function delItem(field, nome, opcoes, fallback, apply) {
  const n = usoDe(field, nome);
  modal(`<h2>Excluir "${esc(nome)}"?<button class="x" data-close>×</button></h2>
  ${n ? `<p class="t-mut" style="margin-bottom:12px">${n} lançamento(s) usam este item. Para onde movê-los?</p><div class="fld"><select class="sel" id="dmv">${opts(opcoes.filter(o => o !== nome), fallback)}</select></div>` : '<p class="t-mut">Nenhum lançamento usa este item.</p>'}
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn danger" id="dok">Excluir</button></div>`);
  $('#dok').onclick = async () => { const ren = n ? [await moveField(field, nome, $('#dmv').value)] : []; closeModal(); apply(); persistCatalog(ren); toast('Excluído'); };
}

/* ---------- Transações (lista simples) ---------- */
function cfgTrans() {
  return lista('Transações', 'Tipo de transação usado na coluna "Transação" dos lançamentos.', 'tr.new',
    S.cat.transacoes.map((t, i) => `<div class="crow"><span class="cem">${esc(splitEmoji(t)[0] || '•')}</span><div class="cmid"><b>${esc(splitEmoji(t)[1])}</b></div><span class="t-mut cuse">${usoDe('transacao', t)}</span>${acoes('tr', i)}</div>`).join(''));
}
function editSimples(i, titulo, lst, field, label) {
  const e = i != null, [em, nm] = splitEmoji(e ? lst[i] : '');
  modal(`<h2>${e ? 'Editar' : 'Novo'} ${titulo}<button class="x" data-close>×</button></h2><div class="fr"><div class="fld"><label>Emoji</label><input class="inp" id="se" maxlength="4" value="${esc(em)}"></div><div class="fld"><label>${label}</label><input class="inp" id="sn" value="${esc(nm)}"></div></div>
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="ss">Salvar</button></div>`);
  attachEmoji('se');
  $('#ss').onclick = async () => {
    const nome = ($('#se').value.trim() + ' ' + $('#sn').value.trim()).trim(); if (!$('#sn').value.trim()) return toast('Informe o nome');
    if (lst.some((x, k) => k !== i && x.toLowerCase() === nome.toLowerCase())) return toast('Já existe');
    closeModal(); const ren = []; if (e && nome !== lst[i]) ren.push(await moveField(field, lst[i], nome)); e ? lst[i] = nome : lst.push(nome); persistCatalog(ren);
  };
}

/* ---------- Pagamentos: contas/formas + cartões ---------- */
function cfgPag() {
  const contas = S.cat.formas.map((f, i) => ({ f, i })).filter(x => x.f.t !== 'Cartão'), cart = S.cat.formas.map((f, i) => ({ f, i })).filter(x => x.f.t === 'Cartão');
  return lista('Contas e formas de pagamento', 'Pix, bancos, dinheiro, boleto…', 'pg.new', contas.map(({ f, i }) => `<div class="crow"><span class="cem">🏦</span><div class="cmid"><b>${esc(f.n)}</b></div><span class="t-mut cuse">${usoDe('forma', f.n)}</span>${acoes('pg', i)}</div>`).join('')) +
    '<div style="height:14px"></div>' +
    lista('Cartões de crédito', 'Usados na importação de faturas e para lembrar o vencimento.', 'cc.new', cart.map(({ f, i }) => `<div class="crow"><span class="cem">💳</span><div class="cmid"><b>${esc(f.n)}</b><small class="t-mut">${f.limite ? 'Limite ' + brl(f.limite) + ' · ' : ''}${f.fecha ? 'fecha dia ' + f.fecha : ''}${f.venc ? ' · vence dia ' + f.venc : ''}${!f.limite && !f.fecha && !f.venc ? 'Complete os dados do cartão' : ''}</small></div><span class="t-mut cuse">${usoDe('forma', f.n)}</span>${acoes('cc', i)}</div>`).join(''));
}
function editPag(i, cartao) {
  const e = i != null, f = e ? S.cat.formas[i] : { n: '', t: cartao ? 'Cartão' : 'Conta', limite: 0, fecha: 0, venc: 0, conta: '', agenda: false }, isC = f.t === 'Cartão';
  modal(`<h2>${e ? 'Editar' : 'Novo'} ${isC ? 'cartão' : 'forma de pagamento'}<button class="x" data-close>×</button></h2>
  <div class="fr"><div class="fld"><label>Nome</label><input class="inp" id="pn" value="${esc(f.n)}" placeholder="${isC ? 'Ex.: Nubank Mastercard' : 'Ex.: Santander'}"></div>
  <div class="fld"><label>Tipo</label><select class="sel" id="pt"><option ${isC ? '' : 'selected'}>Conta</option><option value="Cartão" ${isC ? 'selected' : ''}>Cartão de crédito</option></select></div></div>
  <div id="cf" ${isC ? '' : 'hidden'}><div class="fr"><div class="fld"><label>Limite (R$)</label><input class="inp" id="pl" inputmode="decimal" value="${f.limite || ''}"></div><div class="fld"><label>Conta que paga a fatura</label><select class="sel" id="pc">${opts(S.cat.formas.filter(x => x.t !== 'Cartão').map(x => x.n), f.conta, '—')}</select></div></div>
  <div class="fr"><div class="fld"><label>Dia do fechamento</label><input class="inp" id="pf" type="number" min="1" max="31" value="${f.fecha || ''}"></div><div class="fld"><label>Dia do vencimento</label><input class="inp" id="pv" type="number" min="1" max="31" value="${f.venc || ''}"></div></div>
  <div class="nrow"><label class="tgl"><input type="checkbox" id="pa" ${f.agenda ? 'checked' : ''}><i></i></label><div><b>Lembrar vencimento da fatura na agenda</b></div></div></div>
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="ps">Salvar</button></div>`);
  $('#pt').onchange = () => { $('#cf').hidden = $('#pt').value !== 'Cartão'; };
  $('#ps').onclick = async () => {
    const n = $('#pn').value.trim(); if (!n) return toast('Informe o nome');
    const card = $('#pt').value === 'Cartão', dup = S.cat.formas.findIndex((x, k) => k !== i && x.n.toLowerCase() === n.toLowerCase());
    if (dup >= 0 && !(card && !e && S.cat.formas[dup].t !== 'Cartão')) return toast('Já existe');   // novo cartão com nome de uma conta existente: converte a conta em cartão
    const novo = card ? { n, t: 'Cartão', limite: parseBR($('#pl').value), conta: $('#pc').value, fecha: +$('#pf').value || 0, venc: +$('#pv').value || 0, agenda: $('#pa').checked } : { n, t: 'Conta' };
    closeModal(); const ren = []; if (e && n !== f.n) ren.push(await moveField('forma', f.n, n));
    if (e) S.cat.formas[i] = novo; else if (dup >= 0) S.cat.formas[dup] = novo; else S.cat.formas.push(novo);
    persistCatalog(ren); if (dup >= 0 && !e) toast(`"${n}" agora é cartão de crédito`);
  };
}

/* ---------- Lançamentos fixos (automáticos) ---------- */
function cfgFixos() {
  return `<div class="card insight" style="margin-bottom:14px"><div class="e">💡</div><div><b>Como funciona</b><span class="t-mut">Valores que se repetem todo mês (financiamento, salário…). Com "lançar automaticamente" ligado, o app cria o lançamento do mês no dia combinado — uma vez só, sem duplicar.</span></div></div>` +
    lista('Lançamentos fixos', 'Mensais', 'fx.new', S.cat.fixos.map((f, i) => `<div class="crow"><span class="cem">${f.tipo === 'Receita' ? '💰' : f.tipo === 'Investimentos' ? '📈' : '💸'}</span><div class="cmid"><b>${esc(f.n)}</b><small class="t-mut">${brl(f.v)} · todo dia ${f.dia} · ${esc(f.tipo)}${f.auto ? ' · ⚡ automático' : ''}${f.agenda ? ' · 📅' : ''}</small></div>${acoes('fx', i)}</div>`).join(''));
}
function editFixo(i) {
  const e = i != null, f = e ? S.cat.fixos[i] : { id: 'fx' + Date.now().toString(36), n: '', v: '', tipo: 'Despesa', dia: 5, cat: '', forma: '', auto: false, agenda: false };
  modal(`<h2>${e ? 'Editar' : 'Novo'} lançamento fixo<button class="x" data-close>×</button></h2>
  <div class="fld"><label>Descrição</label><input class="inp" id="xn" value="${esc(f.n)}" placeholder="Ex.: Financiamento - Apto"></div>
  <div class="fr"><div class="fld"><label>Valor (R$)</label><input class="inp" id="xv" inputmode="decimal" value="${f.v ? String(f.v).replace('.', ',') : ''}"></div><div class="fld"><label>Dia do mês</label><input class="inp" id="xd" type="number" min="1" max="31" value="${f.dia}"></div></div>
  <div class="fr"><div class="fld"><label>Tipo</label><select class="sel" id="xt">${opts(['Despesa', 'Receita', 'Investimentos'], f.tipo)}</select></div><div class="fld"><label>Forma de pagamento</label><select class="sel" id="xf">${opts(FORMAS, f.forma, '—')}</select></div></div>
  <div class="fld"><label>Categoria</label><select class="sel" id="xc">${opts(CATEGORIAS.map(c => c.n), f.cat, '—')}</select></div>
  <div class="nrow"><label class="tgl"><input type="checkbox" id="xa" ${f.auto ? 'checked' : ''}><i></i></label><div><b>Lançar automaticamente</b><small class="t-mut">Cria o lançamento do mês no dia combinado</small></div></div>
  <div class="nrow"><label class="tgl"><input type="checkbox" id="xg" ${f.agenda ? 'checked' : ''}><i></i></label><div><b>Lembrete na agenda</b><small class="t-mut">Evento mensal no seu calendário</small></div></div>
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="xs">Salvar</button></div>`);
  $('#xs').onclick = () => {
    const n = $('#xn').value.trim(), v = parseBR($('#xv').value); if (!n || !v) return toast('Informe descrição e valor');
    if ($('#xa').checked && (!$('#xc').value || !$('#xf').value)) return toast('Para lançar automático, escolha categoria e forma');
    const novo = { id: f.id, n, v, dia: Math.min(31, Math.max(1, +$('#xd').value || 1)), tipo: $('#xt').value, cat: $('#xc').value, forma: $('#xf').value, auto: $('#xa').checked, agenda: $('#xg').checked }; closeModal();
    e ? S.cat.fixos[i] = novo : S.cat.fixos.push(novo); persistCatalog(); runFixos();
  };
}
/* cria o lançamento do mês dos fixos automáticos (id determinístico FX-<id>-<AAAAMM>: nunca duplica) */
function runFixos() {
  const now = new Date(), ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`, novos = [];
  S.cat.fixos.filter(f => f.auto && f.cat && f.forma).forEach(f => {
    const id = `FX-${f.id}-${ym.replace('-', '')}`; if (now.getDate() < f.dia || S.tx.some(t => t.id === id)) return;
    novos.push({ id, tipo: f.tipo === 'Receita' ? 'Receita' : f.tipo === 'Investimentos' ? 'Poupança' : 'Despesa', transacao: 'Outros', favorecido: f.n, valor: f.v, categoria: f.cat, forma: f.forma, data: `${ym}-${String(Math.min(f.dia, 28)).padStart(2, '0')}`, origem: 'Automático' });
  });
  if (novos.length) { commit(() => S.tx.unshift(...novos), () => Api.createMany(novos)); toast(`⚡ ${novos.length} lançamento(s) fixo(s) criado(s) automaticamente`); }
}

/* ---------- Agenda (compromissos + .ics + Google Agenda) ---------- */
const LEMBRETES = [[0, 'No dia (9h)'], [1440, '1 dia antes'], [4320, '3 dias antes'], [10080, '1 semana antes']];
const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function proximaData(dia) {
  const h = new Date(); h.setHours(0, 0, 0, 0);
  const clamp = (y, m) => new Date(y, m, Math.min(dia, new Date(y, m + 1, 0).getDate()));
  let r = clamp(h.getFullYear(), h.getMonth()); if (r < h) r = clamp(h.getFullYear(), h.getMonth() + 1); return isoLocal(r);
}
function agendaEvents() {
  const lem = S.agenda.lembrete, out = S.agenda.itens.map(c => ({ titulo: '📌 ' + c.t + (c.v ? ' · ' + brl(c.v) : ''), data: c.data, rec: c.rec, lembrete: c.lem ?? lem, desc: c.nota || '' }));
  S.cat.fixos.filter(f => f.agenda).forEach(f => out.push({ titulo: `${f.tipo === 'Receita' ? '💰' : '💸'} ${f.n} · ${brl(f.v)}`, data: proximaData(f.dia), rec: 'monthly', lembrete: lem, desc: 'Lançamento fixo — Controlei7' }));
  cartoes().filter(c => c.agenda && c.venc).forEach(c => out.push({ titulo: `💳 Fatura ${c.n}`, data: proximaData(c.venc), rec: 'monthly', lembrete: lem, desc: 'Vencimento da fatura — Controlei7' }));
  return out;
}
const RECS = { none: 'Única', monthly: 'Mensal', yearly: 'Anual' };
function cfgAgenda() {
  const ev = agendaEvents();
  return `<div class="card"><h3>📅 Sincronizar com sua agenda</h3><p class="t-mut" style="margin-bottom:12px">Leve vencimentos, faturas e compromissos para o Google Agenda, Outlook ou iPhone.</p>
    <div class="fld"><label>Lembrete padrão</label><select class="sel" id="agLem">${LEMBRETES.map(([m, l]) => `<option value="${m}" ${S.agenda.lembrete === m ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-ca="ag.ics">📥 Baixar arquivo .ics</button><button class="btn" data-ca="ag.sync">📆 Sincronizar com Google Agenda</button></div>
    <small class="t-mut" style="display:block;margin-top:8px">O .ics funciona em qualquer agenda (importe uma vez). O Google Agenda direto cria um calendário "Controlei7" e exige a planilha conectada.</small></div>
  <div style="height:14px"></div>` +
    lista('Compromissos financeiros', 'Ex.: IPVA, seguro anual, renegociação, reunião com o banco', 'ag.new', S.agenda.itens.map((c, i) => `<div class="crow"><span class="cem">📌</span><div class="cmid"><b>${esc(c.t)}</b><small class="t-mut">${fmtD(c.data)} · ${RECS[c.rec]}${c.v ? ' · ' + brl(c.v) : ''}</small></div>${acoes('ag', i)}</div>`).join('')) +
    `<div class="card" style="margin-top:14px"><h3>O que vai para a agenda (${ev.length})</h3>${ev.length ? ev.map(e => `<div class="crow"><div class="cmid"><b>${esc(e.titulo)}</b><small class="t-mut">${fmtD(e.data)} · ${RECS[e.rec]}</small></div></div>`).join('') : '<div class="empty">Ative "Lembrete na agenda" em um lançamento fixo ou cartão, ou crie um compromisso.</div>'}</div>`;
}
function editCompromisso(i) {
  const e = i != null, c = e ? S.agenda.itens[i] : { t: '', data: isoLocal(new Date()), v: '', rec: 'none', lem: null, nota: '' };
  modal(`<h2>${e ? 'Editar' : 'Novo'} compromisso<button class="x" data-close>×</button></h2>
  <div class="fld"><label>Título</label><input class="inp" id="gt" value="${esc(c.t)}" placeholder="Ex.: IPVA do carro"></div>
  <div class="fr"><div class="fld"><label>Data</label><input class="inp" type="date" id="gd" value="${c.data}"></div><div class="fld"><label>Valor (opcional)</label><input class="inp" id="gv" inputmode="decimal" value="${c.v || ''}"></div></div>
  <div class="fr"><div class="fld"><label>Repetição</label><select class="sel" id="gr">${Object.entries(RECS).map(([k, l]) => `<option value="${k}" ${c.rec === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="fld"><label>Lembrete</label><select class="sel" id="gl"><option value="">Padrão</option>${LEMBRETES.map(([m, l]) => `<option value="${m}" ${c.lem === m ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
  <div class="fld"><label>Notas</label><input class="inp" id="gn" value="${esc(c.nota)}"></div>
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="gs">Salvar</button></div>`);
  $('#gs').onclick = () => {
    if (!$('#gt').value.trim() || !$('#gd').value) return toast('Informe título e data');
    const n = { t: $('#gt').value.trim(), data: $('#gd').value, v: parseBR($('#gv').value), rec: $('#gr').value, lem: $('#gl').value === '' ? null : +$('#gl').value, nota: $('#gn').value.trim() };
    e ? S.agenda.itens[i] = n : S.agenda.itens.push(n); Store.set('agenda', S.agenda); closeModal(); render();
  };
}
function icsFrom(events) {
  const esc2 = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Controlei7//PT-BR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Controlei7'];
  events.forEach((e, i) => {
    const d = e.data.replace(/-/g, ''), nx = new Date(e.data + 'T00:00'); nx.setDate(nx.getDate() + 1); const off = 540 - e.lembrete;
    L.push('BEGIN:VEVENT', `UID:c7-${i}-${d}@controlei7`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${isoLocal(nx).replace(/-/g, '')}`, `SUMMARY:${esc2(e.titulo)}`);
    if (e.desc) L.push(`DESCRIPTION:${esc2(e.desc)}`);
    if (e.rec === 'monthly') L.push('RRULE:FREQ=MONTHLY'); if (e.rec === 'yearly') L.push('RRULE:FREQ=YEARLY');
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc2(e.titulo)}`, `TRIGGER:${off < 0 ? '-' : ''}PT${Math.abs(off)}M`, 'END:VALARM', 'END:VEVENT');
  });
  return L.concat('END:VCALENDAR').join('\r\n');
}

/* ---------- ações (delegação de eventos) ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-ct]'); if (t) { S.cfgTab = t.dataset.ct; render(); return; }
  const b = e.target.closest('[data-ca]'); if (!b) return; const [k, a] = b.dataset.ca.split('.'), i = b.dataset.i != null ? +b.dataset.i : null, C = S.cat;
  if (k === 'cat') a === 'del' ? delItem('categoria', C.categorias[i].n, C.categorias.map(c => c.n), '🤷 Outros', () => C.categorias.splice(i, 1)) : editCat(a === 'edit' ? i : null, b.dataset.g);
  if (k === 'tr') a === 'del' ? delItem('transacao', C.transacoes[i], C.transacoes, 'Outros', () => C.transacoes.splice(i, 1)) : editSimples(a === 'edit' ? i : null, 'transação', C.transacoes, 'transacao', 'Nome da transação');
  if (k === 'pg' || k === 'cc') a === 'del' ? delItem('forma', C.formas[i].n, C.formas.map(f => f.n), C.formas.find(f => f.t !== 'Cartão')?.n, () => C.formas.splice(i, 1)) : editPag(a === 'edit' ? i : null, k === 'cc');
  if (k === 'fx') a === 'del' ? (C.fixos.splice(i, 1), persistCatalog(), toast('Excluído')) : editFixo(a === 'edit' ? i : null);
  if (k === 'ag') {
    if (a === 'del') { S.agenda.itens.splice(i, 1); Store.set('agenda', S.agenda); render(); }
    else if (a === 'ics') { const ev = agendaEvents(); if (!ev.length) return toast('Nada para exportar ainda'); const u = URL.createObjectURL(new Blob([icsFrom(ev)], { type: 'text/calendar' })), l = document.createElement('a'); l.href = u; l.download = 'controlei7.ics'; l.click(); toast('Arquivo .ics baixado — importe na sua agenda'); }
    else if (a === 'sync') { if (!Api.agendaSync) return toast('Conecte a planilha (aba Conexão) para sincronizar com o Google Agenda'); const ev = agendaEvents(); if (!ev.length) return toast('Nada para sincronizar ainda'); toast('Sincronizando…'); try { const r = await Api.agendaSync({ events: ev }); toast(`📆 ${r.criados} eventos no Google Agenda ✔`); } catch (er) { toast('Falhou: ' + er.message); } }
    else editCompromisso(a === 'edit' ? i : null);
  }
});
document.addEventListener('input', e => { if (e.target.id === 'cfgQ') { S.cfgQ = e.target.value; const p = e.target.selectionStart; render(); const n = $('#cfgQ'); n.focus(); n.setSelectionRange(p, p); } });
document.addEventListener('change', e => { if (e.target.id === 'cfgSec') { S.cfgTab = e.target.value; render(); } if (e.target.id === 'agLem') { S.agenda.lembrete = +e.target.value; Store.set('agenda', S.agenda); render(); } });

/* ---------- seletor de emojis (abre ao tocar no campo Emoji) ---------- */
const EMO_LIB = {
  'Casa': '🏠🏡🏢🏛🏗🛋🛏🚿🛁🔑💡💧🔥⚙️🧹🧺🪴🔌📺🧊🍳',
  'Comida': '🛒🥦🍎🍞🥩🍕🍔🌮🍣🥘🥪🍰☕🍺🍷🧧🥤🍽️🧃',
  'Transporte': '🚗🚙🚌🚇✈️🛵🏍🚲⛽🛣️🅿️🚨🔧🛡️🚕🚢🧳🗺️',
  'Saúde': '💊🏥🩺🦷👓💉🧘🏋️‍♂️🏃🧴💄💅💇‍♂️🧼',
  'Dinheiro': '💰💵💳💸🏦📈📉🪙💎🧾🤝🏧💼🎯🐷🏆',
  'Lazer': '🎬🎮🎵🎁🎉📚🎓📱💻🎨⚽🏖️🌎🏕️🎟️📷🐶🐱👶👕👟👜',
  'Outros': '❓🤷📌⭐❤️🔔📅📝🛠️♻️🧩🌱🙏✝️'
};
function attachEmoji(id) {
  const inp = document.getElementById(id); if (!inp) return;
  const box = document.createElement('div'); box.className = 'emopick'; box.hidden = true;
  box.innerHTML = '<input class="inp" placeholder="🔍 Filtrar por grupo (casa, comida…)">' + Object.entries(LIB_HTML()).join('');
  function LIB_HTML() { const o = {}; Object.entries(EMO_LIB).forEach(([g, s]) => { o[g] = `<div class="emog" data-g="${g.toLowerCase()}"><small class="t-mut">${g}</small><div>${[...new Intl.Segmenter('pt', { granularity: 'grapheme' }).segment(s)].map(x => `<button type="button">${x.segment}</button>`).join('')}</div></div>`; }); return o; }
  box.innerHTML = '<input class="inp" placeholder="🔍 Filtrar grupo (casa, comida…)">' + Object.values(LIB_HTML()).join('');
  inp.closest('.fld').appendChild(box);
  inp.addEventListener('focus', () => box.hidden = false); inp.addEventListener('click', () => box.hidden = false);
  box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { inp.value = b.textContent; box.hidden = true; } });
  box.querySelector('input').addEventListener('input', e => { const q = e.target.value.toLowerCase(); box.querySelectorAll('.emog').forEach(g => g.hidden = q && !g.dataset.g.includes(q)); });
}

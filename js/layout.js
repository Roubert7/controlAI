/* ===== Novo layout (v34): Início limpo, menu Mais, Conta, Suporte, filtros recolhidos ===== */
const HIDE_SIDE = ['mais', 'conta', 'suporte', 'admin'];

/* ---------- Início ---------- */
function viewHome() {
  const nome = (S.perfil.nome || 'você').split(' ')[0];
  const yms = S.tx.map(t => t.data.slice(0, 7)).sort(), nowYm = new Date().toISOString().slice(0, 7), ym = yms.length ? (yms.includes(nowYm) ? nowYm : yms[yms.length - 1]) : nowYm;
  const y = ym.slice(0, 4), m = +ym.slice(5, 7) - 1, T = S.tx.filter(t => t.data.startsWith(ym));
  const R = sum(T.filter(t => t.tipo === 'Receita')), D = sum(T.filter(isDesp)), saldo = R - D;
  const plan = sum(CATEGORIAS.filter(c => c.g !== 'Receitas'), c => budget(c.n, y, m)), pc = plan ? Math.min(100, D / plan * 100) : 0;
  let nivel = '', seq = '';
  try { const s = gState(), st = streaks(); nivel = `⭐ Nível ${s.lvl}`; seq = `🔥 ${st.atual} dia${st.atual === 1 ? '' : 's'}`; } catch (e) {}
  const alerts = computeAlerts(), a0 = alerts[0];
  const tile = (r, ico, l) => `<button class="hm-tile" data-r="${r}"><span>${ico}</span>${l}</button>`;
  const last = [...S.tx].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 3);
  return `<div class="hm-top"><button class="avatar hm-av" data-act="perfil" style="${typeof avatarStyle === 'function' ? avatarStyle(S.perfil) : ''}">${typeof avatarHtml === 'function' ? avatarHtml(S.perfil) : ''}</button>
    <div><b class="hm-hi">Olá, ${esc(nome)}</b><small class="t-mut">${nivel}${nivel && seq ? ' · ' : ''}${seq}</small></div></div>
  <div class="card hm-main"><small class="t-mut">Saldo de ${MESES[m]} de ${y}</small><div class="hm-bal ${saldo < 0 ? 't-red' : ''}">${brl(saldo)}</div>
    <div class="hm-two"><div><small class="t-mut">Receitas</small><b class="t-green">${brl(R)}</b></div><div><small class="t-mut">Despesas</small><b class="t-red">${brl(D)}</b></div></div>
    ${plan ? `<div class="hm-pl"><span>Plano do mês</span><b>${Math.round(D / plan * 100)}% usado</b></div><div class="bar ${D > plan ? 'bad' : pc > 80 ? 'warn' : ''}"><i style="width:${pc}%"></i></div><small class="t-mut">${brl(D)} de ${brl(plan)} planejados</small>` : `<button class="btn sm" data-r="plan" style="margin-top:12px">Definir o plano do mês</button>`}</div>
  ${a0 ? `<button class="card hm-alert" data-r="${a0.go}"><span>${a0.ico}</span><div><b>${esc(a0.tit)}</b><small>${esc(a0.txt)}</small></div><i>›</i></button>` : ''}
  <h3 class="hm-h">Atalhos</h3>
  <div class="hm-tiles">${tile('geral', '📊', 'Análise')}${tile('planos', '🎯', 'Metas')}${tile('balanco', '⚖️', 'Balanço')}${tile('calc', '🧮', 'Calculadoras')}${tile('notas', '📝', 'Notas')}${tile('patrimonio', '🏠', 'Patrimônio')}${tile('ir', '📑', 'Imp. de Renda')}${tile('conquistas', '🏆', 'Conquistas')}<button class="hm-tile" data-act="imp"><span>✨</span>Importar</button>${tile('extras', '🎁', 'Extras')}${tile('plan', '🗓️', 'Planejar')}<button class="hm-tile" data-act="tour"><span>🎓</span>Tutoriais</button></div>
  <div class="hm-h2"><h3>Últimas movimentações</h3><button class="btn sm ghost" data-r="lanc">Ver todas</button></div>
  <div class="card" style="padding:4px 12px">${last.map(t => `<div class="lc" data-id="${t.id}"><div class="ico">${emo(t.categoria)}</div><div class="mid"><b>${esc(t.favorecido)}</b><small>${fmtD(t.data)} · ${esc(catName(t.categoria))}</small></div><div class="val ${t.tipo === 'Receita' ? 't-green' : ''}">${t.tipo === 'Receita' ? '+' : '−'}${brl(t.valor)}</div></div>`).join('') || '<div class="empty">Nenhum lançamento ainda. Toque no ✨ para começar.</div>'}</div>`;
}

/* ---------- Mais ---------- */
function viewMais() {
  let s = { lvl: 1, xp: 0, pct: 0, toNext: 0, ok: 0, A: [] }, st = { atual: 0 };
  try { s = gState(); st = streaks(); } catch (e) {}
  const row = (act, ico, l, d = '') => `<button class="mrow" ${act.startsWith('r:') ? `data-r="${act.slice(2)}"` : `data-act="${act}"`}><span class="mi">${ico}</span><div><b>${l}</b>${d ? `<small>${d}</small>` : ''}</div><i>›</i></button>`;
  const sec = (t, rows) => `<div class="msec">${t}</div><div class="card mlist">${rows}</div>`;
  const arcOk = s.lvl >= ARC_LVL;
  return `<div class="card mperfil"><div class="mp-top"><button class="avatar mp-av" data-act="avatar" style="${typeof avatarStyle === 'function' ? avatarStyle(S.perfil) : ''}">${typeof avatarHtml === 'function' ? avatarHtml(S.perfil) : ''}</button>
    <div><b>${esc(S.perfil.nome || 'Você')}</b><small class="t-mut">Nível ${s.lvl} · ${Math.round(s.xp)} XP · ${st.atual} dia${st.atual === 1 ? '' : 's'} seguidos</small></div></div>
    <div class="bar"><i style="width:${s.pct}%"></i></div><small class="t-mut">Faltam ${Math.round(s.toNext)} XP para o nível ${s.lvl + 1}</small>
    <div class="mp-btns"><button class="btn primary" data-act="avatar">Meu avatar</button><button class="btn" data-act="cfg:dados">Meus dados</button></div></div>
  ${sec('Meu dinheiro', row('r:resumo', '📬', 'Resumo do mês', 'Como foi o mês passado') + row('r:planos', '🎯', 'Metas e planos') + row('r:balanco', '⚖️', 'Balanço', 'Patrimônio e dívidas') + row('r:geral', '📊', 'Análise do mês', 'Gráficos e categorias'))}
  ${sec('Ferramentas', row('r:calc', '🧮', 'Calculadoras') + row('r:notas', '📝', 'Notas', 'Listas de compras e tarefas') + row('r:patrimonio', '🏠', 'Patrimônio', 'Imóveis, veículos, IPTU e IPVA') + row('r:ir', '📑', 'Imposto de Renda', 'Dúvidas, como fazer e links') + row('imp', '✨', 'Importar com IA', 'Fatura, extrato ou comprovante') + row('r:extras', '✨', 'Extras', 'Resumo do mês, backup, assinaturas'))}
  ${sec('Você', row('r:conquistas', '🏆', 'Conquistas', `${s.ok} de ${s.A.length || 50} desbloqueadas`) + (arcOk ? row('arcade', '🕹️', 'Arcade') : `<div class="mrow soon"><span class="mi">🔒</span><div><b>Arcade</b><small>Desbloqueia no nível ${ARC_LVL}</small></div></div>`))}
  ${sec('Configurações', row('cfg:aparencia', '🎨', 'Aparência') + row('cfg:cats', '🏷️', 'Categorias') + row('cfg:notif', '⚙️', 'Ajustes gerais', 'Notificações, pagamentos, agenda, conexão'))}
  ${sec('Conta', row('r:conta', '👤', 'Minha conta', 'E-mail, login, contato e senha') + row('tour', '🎓', 'Tutoriais', 'Passo a passo do app e dos lançamentos') + row('r:suporte', '💬', 'Falar com o suporte', 'Abrir um chamado') + (typeof isAdmin === 'function' && isAdmin() ? row('r:admin', '🛡️', 'Painel Admin', 'Usuários, acessos e uso da IA') : ''))}
  <button class="btn danger mlogout" data-act="logout">Sair do app</button><div class="t-mut" style="text-align:center;font-size:12px;margin:12px 0 24px">Controlei7 · v34</div>`;
}

/* ---------- Minha conta (pronta para receber o login do Firebase) ---------- */
function viewConta() {
  const a = { ...Store.get('conta', {}), ...(FB_ON && FB.user ? { email: FB.user.email } : {}) }, f = (k, l, ph, type = 'text') => `<div class="fld"><label>${l}</label><input class="inp" type="${type}" data-ct="${k}" placeholder="${ph}" value="${esc(a[k] || '')}"></div>`;
  return `<p class="t-mut" style="margin:0 0 12px">Seus dados de acesso. Com o login online, alterações de e-mail e senha passam a pedir confirmação.</p>
  <div class="card">${FB_ON && FB.user ? `<div class="fld"><label>E-mail</label><div class="rowx"><input class="inp" value="${esc(FB.user.email)}" disabled><button class="btn sm" data-act="email">Alterar</button></div></div>` : f('email', 'E-mail', 'seu@email.com', 'email')}${f('login', 'Login (usuário)', 'seu.usuario')}${f('tel', 'Contato (celular)', '(11) 90000-0000', 'tel')}<button class="btn primary" data-act="ctsave">Salvar alterações</button></div>
  <div class="card" style="margin-top:12px"><button class="mrow" data-act="senha" style="padding:0"><span class="mi">🔑</span><div><b>Alterar senha</b><small>Trocar a senha de acesso</small></div><i>›</i></button></div>
  <div class="msec" style="color:var(--red)">Zona de risco</div><button class="btn danger" data-act="excluir" style="width:100%">Excluir minha conta</button>
  ${FB_ON && FB.user ? '<div class="card" style="margin-top:12px"><button class="mrow" data-act="migrar" style="padding:0"><span class="mi">☁️</span><div><b>Enviar dados deste aparelho</b><small>Lançamentos e configurações antigas para a sua conta</small></div><i>›</i></button></div>' : ''}${FB_ON && FB.user ? `<small class="t-mut" style="display:block;margin-top:12px">Seu ID de usuário (para o administrador): <b style="user-select:all;word-break:break-all">${FB.user.uid}</b></small>` : ''}<small class="t-mut" style="display:block;margin-top:8px">Apaga seus lançamentos, planejamento e conquistas. Não dá para desfazer.</small>`;
}
function viewSuporte() {
  const L = Store.get('tickets', []);
  return `<p class="t-mut" style="margin:0 0 12px">Conte o que aconteceu. Quanto mais detalhes, mais rápido a resposta.</p>
  <div class="card"><div class="fld"><label>Assunto</label><input class="inp" id="tkS" placeholder="Ex.: problema ao importar fatura"></div><div class="fld"><label>Descrição</label><textarea class="inp" id="tkD" rows="5" placeholder="Descreva o problema com o máximo de detalhes…"></textarea></div><button class="btn primary" data-act="tksend">Enviar chamado</button></div>
  <h3 class="hm-h">Seus chamados</h3><div class="card" style="padding:4px 12px">${L.map(t => `<div class="lc"><div class="ico">💬</div><div class="mid"><b>${esc(t.s)}</b><small>#${t.n} · ${fmtD(t.d)} · guardado neste aparelho</small></div></div>`).join('') || '<div class="empty">Nenhum chamado aberto.</div>'}</div>`;
}

/* ---------- ações (botões data-act) ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
  if (a === 'imp') openImport();
  else if (a === 'tour') tourMenu();
  else if (a === 'arcade') openArcade();
  else if (a === 'avatar') openAvatarGame();
  else if (a === 'perfil') location.hash = 'mais';
  else if (a.startsWith('cfg:')) goCfg(a.slice(4));
  else if (a === 'ctsave') { const o = {}; document.querySelectorAll('[data-ct]').forEach(i => o[i.dataset.ct] = i.value.trim()); Store.set('conta', o); toast('Dados salvos ✔'); }
  else if (a === 'email') fbEmail();
  else if (a === 'migrar') fbMigrate();
  else if (a === 'senha' && FB_ON && FB.user) fbSenha();
  else if (a === 'excluir' && FB_ON && FB.user) fbExcluir();
  else if (a === 'logout' && FB_ON && FB.user) fbLogout();
  else if (a === 'senha') modal(`<h2>Alterar senha<button class="x" data-close>×</button></h2><p class="t-mut">A troca de senha fica ativa quando o login online (Firebase) for ligado. Seus dados atuais continuam salvos neste aparelho.</p><div class="mact"><button class="btn primary" data-close>Entendi</button></div>`);
  else if (a === 'excluir') modal(`<h2>Excluir conta<button class="x" data-close>×</button></h2><p>Isso apagaria seus lançamentos, planejamento e conquistas, <b>sem volta</b>. A exclusão de conta online será ativada junto com o login. Para apagar os dados deste aparelho agora, use "Zerar dados" em Configurações ▸ Conexão.</p><div class="mact"><button class="btn primary" data-close>Entendi</button></div>`);
  else if (a === 'tksend') { const s = $('#tkS').value.trim(), d = $('#tkD').value.trim(); if (!s || !d) return toast('Preencha assunto e descrição'); const L = Store.get('tickets', []); L.unshift({ n: String(L.length + 1).padStart(4, '0'), s, desc: d, d: new Date().toISOString().slice(0, 10) }); Store.set('tickets', L); if (FB_ON && FB.user) fbTicket(s, d).then(() => toast('Chamado enviado ✔')).catch(() => toast('Guardado; envio falhou')); else toast('Chamado registrado ✔'); render(); }
  else if (a === 'logout') modal(`<h2>Sair do app<button class="x" data-close>×</button></h2><p>Com o login online (próxima etapa), este botão encerra a sua sessão. Por enquanto o app funciona sem login, então não há o que encerrar.</p><div class="mact"><button class="btn primary" data-close>Entendi</button></div>`);
});

/* ---------- filtros recolhidos ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-ftog]'); if (t) { S.fopen = !S.fopen; render(); return; }
  const g = e.target.closest('[data-shut]'); if (g) { S.shut = S.shut || {}; S.shut[g.dataset.shut] = !S.shut[g.dataset.shut]; render(); }
});

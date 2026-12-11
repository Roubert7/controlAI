/* ===== Painel Admin (só a conta cujo UID está em FB_ADMIN_UID; as regras do Firestore também exigem isso) =====
   Mostra: usuários, acessos, uso da IA e chamados. NÃO mostra senhas (o Firebase só guarda hash) nem dados financeiros dos usuários. */
const isAdmin = () => typeof FB_ON !== 'undefined' && FB_ON && FB.user && typeof FB_ADMIN_UID !== 'undefined' && !!FB_ADMIN_UID && FB.user.uid === FB_ADMIN_UID;
let ADM = null, ADM_BUSY = false;
const admDt = x => x && x.toDate ? x.toDate() : (x ? new Date(x) : null);
const admAgo = d => { if (!d) return '—'; const m = Math.round((Date.now() - d) / 6e4); return m < 1 ? 'agora' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d'; };
const admDay = d => d ? d.toLocaleDateString('pt-BR') : '—';

async function admLoad() {
  if (ADM_BUSY) return; ADM_BUSY = true;
  try {
    const [p, u, t] = await Promise.all([FB.db.collection('profiles').get(), FB.db.collection('usage').orderBy('ts', 'desc').limit(500).get(), FB.db.collection('tickets').orderBy('created', 'desc').limit(50).get()]);
    const m = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
    ADM = { profiles: m(p), usage: m(u), tickets: m(t), at: new Date(), err: '' };
  } catch (e) { ADM = { profiles: [], usage: [], tickets: [], at: new Date(), err: e.message }; }
  ADM_BUSY = false; if (S.route === 'admin') render();
}

function viewAdmin() {
  if (!isAdmin()) return '<div class="empty">Acesso restrito ao administrador.</div>';
  if (!ADM) { admLoad(); return '<div class="empty"><span class="spin"></span> Carregando painel…</div>'; }
  const A = ADM, now = Date.now(), d7 = now - 7 * 864e5, d1 = new Date(); d1.setHours(0, 0, 0, 0);
  const prof = A.profiles.map(p => ({ ...p, _u: admDt(p.ultimoAcesso), _c: admDt(p.criado) }));
  const use = A.usage.map(x => ({ ...x, _t: admDt(x.ts) })).filter(x => x._t);
  const ativos = prof.filter(p => p._u && p._u >= d7).length, novos = prof.filter(p => p._c && p._c >= d7).length;
  const iaHoje = use.filter(x => x._t >= d1).length, ia7 = use.filter(x => x._t >= d7), err7 = ia7.filter(x => !x.ok).length;
  const porUser = {}; ia7.forEach(x => porUser[x.uid] = (porUser[x.uid] || 0) + 1);
  const kpi = (l, v, c = '') => `<div class="card kpi"><div class="l ${c}">${l}</div><div class="v">${v}</div></div>`;
  const rows = [...prof].sort((a, b) => (b._u || 0) - (a._u || 0)).map(p => `<tr><td>${esc(p.email || p.id)}</td><td>${admDay(p._c)}</td><td title="${p._u ? p._u.toLocaleString('pt-BR') : ''}">${admAgo(p._u)}</td><td class="r">${p.nTx ?? '—'}</td><td class="r">${porUser[p.id] || 0}</td><td class="t-mut">${esc(p.aparelho || '')}</td><td><button class="btn sm" data-adm-reset="${esc(p.email || '')}">Redefinir senha</button></td></tr>`).join('');
  const urows = use.slice(0, 40).map(x => `<tr><td>${x._t.toLocaleString('pt-BR')}</td><td>${esc(x.email || x.uid)}</td><td>${esc(x.action)}</td><td class="${x.ok ? 't-green' : 't-red'}">${x.ok ? 'ok' : 'erro'}</td><td class="r">${x.ms ?? ''} ms</td><td class="t-mut">${esc(x.err || '')}</td></tr>`).join('');
  const trows = A.tickets.map(t => `<div class="lc"><div class="ico">💬</div><div class="mid"><b>${esc(t.subject)}</b><small>${esc(t.email || '')} · ${admDay(admDt(t.created))}<br>${esc(t.desc || '')}</small></div></div>`).join('');
  const prj = typeof FB_CONFIG !== 'undefined' ? FB_CONFIG.projectId : '';
  return `${A.err ? `<div class="auth-err" style="margin-bottom:12px">Erro ao carregar: ${esc(A.err)} — confira se as regras do Firestore foram atualizadas e se o UID de admin está correto.</div>` : ''}
  <div class="filters"><span class="t-mut" style="flex:1">Atualizado às ${A.at.toLocaleTimeString('pt-BR')}</span><button class="btn" data-adm="refresh">↻ Atualizar</button></div>
  <div class="grid kpis" style="margin-bottom:14px">${kpi('Usuários', prof.length)}${kpi('Ativos (7 dias)', ativos, 't-green')}${kpi('Novos (7 dias)', novos, 't-blue')}${kpi('IA hoje', iaHoje)}${kpi('IA (7 dias)', ia7.length)}${kpi('Erros da IA (7 dias)', err7, err7 ? 't-red' : '')}</div>
  <div class="card" style="margin-bottom:14px"><h3>Usuários</h3><div class="tbl-wrap" style="overflow-x:auto"><table class="tbl"><thead><tr><th>E-mail</th><th>Criada em</th><th>Último acesso</th><th class="r">Lançam.</th><th class="r">IA 7d</th><th>Aparelho</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="7" class="empty">Nenhum usuário ainda</td></tr>'}</tbody></table></div></div>
  <div class="card" style="margin-bottom:14px"><h3>Uso da IA (últimas 40 chamadas)</h3><div class="tbl-wrap" style="overflow-x:auto"><table class="tbl"><thead><tr><th>Quando</th><th>Usuário</th><th>Ação</th><th>Resultado</th><th class="r">Tempo</th><th>Erro</th></tr></thead><tbody>${urows || '<tr><td colspan="6" class="empty">Sem chamadas registradas</td></tr>'}</tbody></table></div></div>
  <div class="card" style="margin-bottom:14px"><h3>Chamados de suporte</h3>${trows || '<div class="empty">Nenhum chamado</div>'}</div>
  <div class="card"><h3>Gerenciar</h3><p class="t-mut" style="margin:0 0 10px">Senhas: o Firebase guarda só um código criptografado (hash). Ninguém consegue ver a senha de ninguém; use "Redefinir senha" para enviar um link ao usuário. Seus dados financeiros também não aparecem aqui: as regras só deixam cada pessoa ler os próprios.</p>
    <div class="filters"><a class="btn" target="_blank" rel="noopener" href="https://console.firebase.google.com/project/${esc(prj)}/authentication/users">Bloquear / excluir usuários</a><a class="btn" target="_blank" rel="noopener" href="https://console.firebase.google.com/project/${esc(prj)}/firestore">Banco de dados</a><a class="btn" target="_blank" rel="noopener" href="https://console.firebase.google.com/project/${esc(prj)}/usage">Uso e cotas</a></div></div>`;
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-adm],[data-adm-reset]'); if (!b || !isAdmin()) return;
  if (b.dataset.adm === 'refresh') { ADM = null; render(); }
  else if (b.dataset.admReset) { const em = b.dataset.admReset; if (!em) return; FB.auth.sendPasswordResetEmail(em).then(() => toast('Link de redefinição enviado para ' + em)).catch(x => toast('Falhou: ' + fbMsg(x))); }
});

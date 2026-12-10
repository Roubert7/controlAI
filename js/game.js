/* ===== Gamificação: XP, nível, 50 conquistas, avatar personalizável, menu do usuário ===== */
const GK = 'game';
const ARC_GRACE = 3, ARC_FLOOR = 0.4; // dias sem lançar antes de perder XP; XP nunca cai abaixo de 40% do total ganho
const ARC_LVL = 5; // nível em que o Arcade aparece no menu lateral (mude aqui)
const GDEF = () => ({ bonus: 0, seen: null, flags: {}, hi: {}, play: {}, solved24: 0, av: { base: '😀', hat: '', eyes: '', extra: '', bg: '#22e05a' }, day: { d: '', n: 0 }, pen: 0, last: '', n: 0, accr: 0, lvlSeen: 0 });
const G = () => ({ ...GDEF(), ...Store.get(GK, {}) });
const Gset = g => Store.set(GK, g);
function gFlag(k) { const g = G(); gTouch(g); g.flags[k] = 1; Gset(g); }
const lvlOf = xp => Math.floor(Math.sqrt(Math.max(0, xp) / 40)) + 1, lvlThr = l => 40 * (l - 1) ** 2;

function gMetrics(lvl) {
  const g = G(), st = streaks(), ms = mesesComDados().map(resumoDados).filter(m => m.rec > 0).sort((a, b) => a.ym.localeCompare(b.ym));
  let seq = 0, seqMax = 0; ms.forEach(m => { seq = m.saldo > 0 ? seq + 1 : 0; seqMax = Math.max(seqMax, seq); });
  const metas = S.planos.map(planCalc), o = x => S.tx.filter(t => x.test(t.origem || '')).length, p = S.perfil || {}, nt = S.notif || {};
  return {
    g, lvl, nTx: S.tx.length, stBest: st.melhor, azul: ms.filter(m => m.saldo > 0).length, seq: seqMax, taxa: Math.max(0, ...ms.map(m => m.taxa)), poup: sum(S.tx.filter(t => t.tipo === 'Poupança')),
    nMetas: S.planos.length, metaMax: Math.max(0, ...metas.map(m => m.pct)), metasOk: metas.filter(m => m.falta === 0 && m.guardado > 0).length,
    ia: o(/Importado/), foto: o(/Comprovante/), tg: o(/Telegram/), autos: o(/Autom/), fixAuto: S.cat.fixos.filter(f => f.auto).length, cartoes: cartoes().length, agenda: S.agenda.itens.length,
    orc: Object.keys(S.orc || {}).length, perfilOk: !!(p.nome && p.email && p.contato), perfilFoto: !!(p.foto || p.emoji), notif: !!((nt.email && nt.email.on) || (nt.wpp && nt.wpp.on)), live: !!Api.live,
    fl: g.flags, play: g.play, hi: g.hi, s24: g.solved24,
  };
}
function achDefs(m) {
  const A = [], seen = new Set((m.g && m.g.seen) || []), add = (id, e, n, d, pts, cur, goal) => { const ok = cur >= goal || seen.has(id); A.push({ id, e, n, d, pts, cur: ok ? goal : Math.min(cur, goal), goal, ok }); };
  [[1, '🌱', 'Primeiro passo', 10], [10, '📝', 'Pegando o jeito', 20], [50, '📒', 'Organizado', 30], [100, '📚', 'Centenário', 50], [250, '🗂️', 'Arquivista', 80], [500, '🏛️', 'Memória de elefante', 120], [1000, '👑', 'Lenda dos lançamentos', 200]]
    .forEach(([n, e, t, p]) => add('tx' + n, e, t, `Fazer ${n} lançamento${n > 1 ? 's' : ''}`, p, m.nTx, n));
  [[3, '🔥', 'Aquecendo', 20], [7, '🔥', 'Semana firme', 40], [14, '⚡', 'Duas semanas', 60], [30, '🌋', 'Mês de ferro', 100], [60, '💪', 'Imparável', 150], [100, '🏆', 'Cem dias', 250]]
    .forEach(([n, e, t, p]) => add('st' + n, e, t, `${n} dias seguidos lançando`, p, m.stBest, n));
  add('azul1', '💚', 'Mês no azul', 'Fechar um mês com saldo positivo', 30, m.azul, 1); add('azul3', '🥉', 'Trimestre no azul', '3 meses seguidos no azul', 80, m.seq, 3);
  add('azul6', '🥈', 'Semestre no azul', '6 meses seguidos no azul', 150, m.seq, 6); add('azul12', '🥇', 'Ano no azul', '12 meses seguidos no azul', 300, m.seq, 12);
  add('eco10', '🐷', 'Poupador', 'Taxa de economia ≥ 10% em um mês', 30, m.taxa, 10); add('eco20', '💰', 'Economista', 'Taxa de economia ≥ 20% em um mês', 60, m.taxa, 20); add('eco30', '🏦', 'Mestre da economia', 'Taxa de economia ≥ 30% em um mês', 120, m.taxa, 30);
  add('poup1000', '💎', 'Primeiro milhar', 'Guardar R$ 1.000 em poupança', 60, m.poup, 1000); add('poup10000', '🏝️', 'Dez mil guardados', 'Guardar R$ 10.000 em poupança', 200, m.poup, 10000);
  add('meta1', '🎯', 'Sonhador', 'Criar uma meta em Planos', 20, m.nMetas, 1); add('meta50', '⛰️', 'Metade do caminho', 'Uma meta chegar a 50%', 60, m.metaMax, 50); add('metaok', '🏆', 'Meta batida', 'Concluir uma meta', 150, m.metasOk, 1);
  add('ia1', '🤖', 'Aliado da IA', 'Importar lançamentos com IA', 30, m.ia, 1); add('ia50', '🧠', 'Mestre da importação', '50 lançamentos vindos de importação', 80, m.ia, 50);
  add('foto1', '📷', 'Fotógrafo de notas', 'Lançar a partir da foto de um comprovante', 30, m.foto, 1); add('tg1', '✈️', 'Piloto do Telegram', 'Lançar pelo Telegram', 40, m.tg, 1);
  add('auto1', '🔁', 'Piloto automático', 'Ter um lançamento fixo automático', 30, m.fixAuto, 1); add('auto6', '⚙️', 'Relógio suíço', '6 lançamentos criados automaticamente', 80, m.autos, 6);
  add('cartao1', '💳', 'Dono do cartão', 'Cadastrar um cartão de crédito', 20, m.cartoes, 1); add('agenda1', '📅', 'Compromissado', 'Criar um compromisso na agenda', 20, m.agenda, 1);
  add('orc10', '🧮', 'Planejador', 'Definir 10 valores de orçamento', 40, m.orc, 10);
  add('perfilok', '👤', 'Perfil completo', 'Preencher nome, e-mail e contato', 20, +m.perfilOk, 1); add('perfilfoto', '🖼️', 'Com a minha cara', 'Escolher foto ou avatar', 15, +m.perfilFoto, 1); add('notif', '🔔', 'Bem avisado', 'Ligar notificações por e-mail ou WhatsApp', 25, +m.notif, 1);
  add('live', '🔌', 'Conectado', 'Ligar o app à sua planilha', 40, +m.live, 1);
  add('f_resumo', '🗓️', 'Resumo compartilhado', 'Baixar ou compartilhar o resumo do mês', 20, +!!m.fl.resumo, 1); add('f_bk', '💾', 'Backup em dia', 'Fazer um backup', 30, +!!m.fl.bk, 1);
  add('f_avatar', '🎭', 'Estilo próprio', 'Personalizar o seu avatar', 25, +!!m.fl.avatar, 1); add('f_secret', '🕹️', 'Achou o segredo', 'Descobrir o arcade escondido', 50, +!!m.fl.secret, 1);
  add('p_tetris', '🧱', 'Peça encaixada', 'Jogar Tetris', 15, +!!m.play.tetris, 1); add('p_snake', '🐍', 'Primeira mordida', 'Jogar Cobrinha', 15, +!!m.play.snake, 1); add('p_g24', '🔢', 'Fazendo as contas', 'Jogar o Jogo do 24', 15, +!!m.play.g24, 1);
  add('hi_snake', '🍎', 'Cobra faminta', 'Comer 10 maçãs na Cobrinha', 50, m.hi.snake || 0, 10); add('hi_tetris', '🏗️', 'Construtor', 'Fazer 500 pontos no Tetris', 60, m.hi.tetris || 0, 500); add('s24', '🧩', 'Mente rápida', 'Resolver 5 desafios do 24', 60, m.s24, 5);
  add('lvl5', '⭐', 'Nível 5', 'Chegar ao nível 5', 80, m.lvl, 5); add('lvl10', '🌟', 'Nível 10', 'Chegar ao nível 10', 200, m.lvl, 10);
  return A;
}
const effXp = (raw, g) => Math.round(Math.max(raw * ARC_FLOOR, raw - (g.pen || 0)));
const dayDiff = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
function gState() {
  const g = G(), m0 = gMetrics(0), A0 = achDefs(m0), base = S.tx.length * 5 + g.bonus + sum(A0.filter(a => a.ok && !/^lvl/.test(a.id)), a => a.pts);
  const A = achDefs({ ...m0, lvl: lvlOf(effXp(base, g)) }), raw = base + sum(A.filter(a => a.ok && /^lvl/.test(a.id)), a => a.pts), xp = effXp(raw, g), lvl = lvlOf(xp), lo = lvlThr(lvl), hi = lvlThr(lvl + 1);
  const idle = g.last ? Math.max(0, dayDiff(g.last, isoLocal(new Date()))) : 0, rate = 8 + 2 * lvl;
  return { A, xp, lvl, raw, lost: raw - xp, idle, rate, pct: Math.min(100, (xp - lo) / (hi - lo) * 100), toNext: hi - xp, ok: A.filter(a => a.ok).length, g };
}
/* Inatividade: lançar, importar, jogar… zera o contador; passados ARC_GRACE dias parados, perde (8 + 2×nível) XP por dia */
function gTouch(g) { g.last = isoLocal(new Date()); g.accr = 0; }
function gDecay() {
  const g = G(), today = isoLocal(new Date()), n = S.tx.length; if (!n) return;
  if (!g.last) { g.last = today; g.n = n; Gset(g); return; }
  if (n > g.n) gTouch(g); g.n = n;
  const st = gState(), due = Math.max(0, dayDiff(g.last, today) - ARC_GRACE) - (g.accr || 0);
  if (due > 0 && g.seen) { g.pen = (g.pen || 0) + due * st.rate; g.accr = (g.accr || 0) + due; Gset(g); const x = gState(); if (x.lvl < st.lvl || x.lost > st.lost) setTimeout(() => toast(`📉 ${x.idle} dias sem lançar: você perdeu ${x.lost - st.lost} XP${x.lvl < st.lvl ? ' e caiu para o nível ' + x.lvl : ''}. Lance algo para parar a queda!`), 800); }
  else Gset(g);
}
let _chk = 0;
function checkAch() {
  const now = Date.now(); if (now - _chk < 1500 || !S.cat) return; _chk = now;
  try {
    gDecay(); const { A, g, lvl } = gState(); refreshArcNav(lvl); const ids = A.filter(a => a.ok).map(a => a.id);
    if (!g.seen) { g.seen = ids; g.arc = lvl >= ARC_LVL ? 1 : 0; Gset(g); return; }
    if (lvl < ARC_LVL && g.arc) { g.arc = 0; Gset(g); }
    if (lvl >= ARC_LVL && !g.arc) { g.arc = 1; Gset(g); setTimeout(() => toast('🕹️ Arcade desbloqueado no menu lateral!'), 600); }
    const nu = A.filter(a => a.ok && !g.seen.includes(a.id)); if (!nu.length) return;
    g.seen = g.seen.concat(nu.map(a => a.id)); Gset(g); nu.slice(0, 2).forEach((a, i) => setTimeout(() => toast(`🏆 Conquista: ${a.n} · +${a.pts} XP`), i * 1000));
  } catch (e) { }
}
function gAward(raw) {
  const g = G(), d = isoLocal(new Date()); if (g.day.d !== d) g.day = { d, n: 0 };
  const pts = Math.max(0, Math.min(raw, 60, 150 - g.day.n)); g.day.n += pts; g.bonus += pts; gTouch(g); Gset(g); return pts;
}
function gGame(k, score) { const g = G(); gTouch(g); g.play[k] = 1; if (score > (g.hi[k] || 0)) g.hi[k] = score; Gset(g); _chk = 0; setTimeout(checkAch, 50); }

/* ---------- avatar personalizável ---------- */
const AV = {
  base: [['😀', 0], ['🙂', 0], ['😎', 0], ['🤓', 2], ['🥳', 3], ['😺', 4], ['🐶', 5], ['🦊', 6], ['🐼', 7], ['🦁', 8], ['🤖', 9], ['👽', 10]].map(([e, l]) => [e, { t: 'lvl', v: l }]),
  hat: [['', 0], ['🧢', 'tx10'], ['🎩', 'L3'], ['🤠', 'st7'], ['🎓', 'meta1'], ['👒', 'perfilok'], ['👑', 'L8'], ['⛑️', 'tx100']],
  eyes: [['', 0], ['👓', 'L2'], ['🕶️', 'L4'], ['🥽', 'ia1']],
  extra: [['', 0], ['🧣', 'L3'], ['🎧', 'p_snake'], ['💎', 'poup1000'], ['🏅', 'metaok'], ['🔥', 'st30'], ['🎮', 'f_secret'], ['🌟', 'L10']],
  bg: [['#22e05a', 0], ['#4d8dff', 0], ['#ffb23d', 0], ['#f472b6', 2], ['#a46bff', 3], ['#2dd4bf', 4], ['#ff7a2d', 5], ['#ff4d4d', 6], ['#1f2a22', 7], ['#fde047', 9]],
};
function avUnlocked(r, st) { if (r === 0 || r.v === 0) return true; if (typeof r === 'object' && r.t === 'lvl') return st.lvl >= r.v; if (/^L\d+$/.test(r)) return st.lvl >= +r.slice(1); return !!st.A.find(a => a.id === r)?.ok; }
function avReq(r, st) { if (typeof r === 'object') return `nível ${r.v}`; if (/^L\d+$/.test(r)) return `nível ${r.slice(1)}`; const a = st.A.find(x => x.id === r); return a ? `conquista "${a.n}"` : ''; }
function avCanvas(av, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), k = size / 256, F = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  x.fillStyle = av.bg || '#22e05a'; x.fillRect(0, 0, size, size); x.textAlign = 'center'; x.textBaseline = 'middle';
  const put = (e, fs, px, py) => { if (!e) return; x.font = `${fs * k}px ${F}`; x.fillText(e, px * k, py * k); };
  put(av.base, 150, 128, 142); put(av.eyes, 92, 128, 128); put(av.hat, 100, 128, 46); put(av.extra, 64, 206, 208);
  return c;
}
function openAvatarGame() {
  const st = gState(), av = { ...G().av };
  const slot = (k, lab) => `<div class="fld"><label>${lab}</label><div class="avopts">${AV[k].map(([e, r]) => { const rr = k === 'base' ? r : r, ok = avUnlocked(k === 'base' ? r : r, st), sel = (k === 'bg' ? av.bg : av[k]) === e;
    return `<button type="button" class="avo ${sel ? 'on' : ''} ${ok ? '' : 'lock'}" data-slot="${k}" data-v="${e}" ${ok ? '' : 'disabled'} title="${ok ? '' : 'Desbloqueie com ' + avReq(r, st)}">${k === 'bg' ? `<i style="background:${e}"></i>` : (e || '∅')}${ok ? '' : '<u>🔒</u>'}</button>`; }).join('')}</div></div>`;
  modal(`<h2>🎭 Meu avatar<button class="x" data-close>×</button></h2><div style="text-align:center"><canvas id="avCv" width="256" height="256" class="avprev"></canvas><small class="t-mut" style="display:block">Nível ${st.lvl} · itens com 🔒 abrem com conquistas e níveis</small></div>
  ${slot('base', 'Personagem')}${slot('hat', 'Chapéu')}${slot('eyes', 'Óculos')}${slot('extra', 'Acessório')}${slot('bg', 'Fundo')}
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="avOk">Usar como minha foto</button></div>`);
  const draw = () => { const c = $('#avCv'), x = c.getContext('2d'); x.clearRect(0, 0, 256, 256); x.drawImage(avCanvas(av), 0, 0); document.querySelectorAll('.avo').forEach(b => b.classList.toggle('on', (b.dataset.slot === 'bg' ? av.bg : av[b.dataset.slot]) === b.dataset.v)); };
  draw();
  document.querySelector('.modal').onclick = e => { const b = e.target.closest('.avo'); if (!b || b.disabled) return; av[b.dataset.slot] = b.dataset.v; draw(); };
  $('#avOk').onclick = () => { const g = G(); g.av = av; g.flags.avatar = 1; Gset(g); S.perfil.foto = avCanvas(av).toDataURL('image/png'); S.perfil.emoji = ''; Store.set('perfil', S.perfil); closeModal(); renderAvatar(); render(); toast('Avatar atualizado ✔'); };
}

/* ---------- cartão na Visão Geral ---------- */
function gameCard() {
  try {
    const s = gState(), st = streaks(), next = s.A.filter(a => !a.ok).sort((a, b) => b.cur / b.goal - a.cur / a.goal)[0];
    return `<div class="card gcard" data-r="conquistas"><div class="avatar" style="${avatarStyle(S.perfil)}">${avatarHtml(S.perfil)}</div><div class="gmid"><div class="gtop"><b>Nível ${s.lvl}</b><span class="t-mut">${s.xp.toLocaleString('pt-BR')} XP</span><span class="gch">🔥 ${st.atual}</span><span class="gch">🏆 ${s.ok}/${s.A.length}</span></div>
      <div class="bar"><i style="width:${s.pct}%"></i></div>${idleMsg(s, st)}<small class="t-mut">${next ? `Próxima: ${next.e} ${esc(next.n)} — ${esc(next.d)}` : 'Todas as conquistas desbloqueadas! 🎉'}</small></div></div>`;
  } catch (e) { return ''; }
}

function idleMsg(s, st) {
  if (s.idle > ARC_GRACE) return `<small class="t-red">📉 ${s.idle} dias sem lançar · já perdeu ${s.lost} XP (−${s.rate}/dia). Lance algo hoje!</small>`;
  if (s.idle >= 1) return `<small class="t-amber">⏳ ${s.idle} dia${s.idle > 1 ? 's' : ''} sem lançar — a partir de ${ARC_GRACE + 1} dias você perde ${s.rate} XP por dia.</small>`;
  return s.lost > 0 ? `<small class="t-mut">Recupere os ${s.lost} XP perdidos continuando a lançar.</small>` : '';
}
/* ---------- tela de conquistas ---------- */
function viewConq() {
  const s = gState(), st = streaks(), done = s.A.filter(a => a.ok), todo = s.A.filter(a => !a.ok).sort((a, b) => b.cur / b.goal - a.cur / a.goal);
  const card = a => `<div class="ach ${a.ok ? 'on' : ''}"><span class="ae">${a.e}</span><div><b>${esc(a.n)}</b><small class="t-mut">${esc(a.d)}</small>${a.ok ? '' : `<div class="bar"><i style="width:${a.cur / a.goal * 100}%"></i></div>`}</div><span class="apt">+${a.pts}</span></div>`;
  return `<div class="card gcard big"><div class="avatar" style="${avatarStyle(S.perfil)}">${avatarHtml(S.perfil)}</div><div class="gmid"><div class="gtop"><b>Nível ${s.lvl}</b><span class="t-mut">${s.xp.toLocaleString('pt-BR')} XP</span></div><div class="bar"><i style="width:${s.pct}%"></i></div><small class="t-mut">Faltam ${s.toNext} XP para o nível ${s.lvl + 1}</small></div><button class="btn primary" id="gAv">🎭 Meu avatar</button></div>
  <div class="kpis" style="margin:14px 0"><div class="card kpi"><div class="l">🔥 Sequência atual</div><div class="v">${st.atual} dia${st.atual === 1 ? '' : 's'}</div></div><div class="card kpi"><div class="l">Melhor sequência</div><div class="v">${st.melhor} dias</div></div><div class="card kpi"><div class="l">🏆 Conquistas</div><div class="v">${s.ok}/${s.A.length}</div></div><div class="card kpi"><div class="l">🎮 Pontos do arcade</div><div class="v">${s.g.bonus}</div></div></div>
  <div class="card insight" style="margin-bottom:14px"><div class="e">💡</div><div><b>Como ganhar XP</b><span class="t-mut">5 XP por lançamento, o prêmio de cada conquista e pontos nos jogos do arcade secreto. <b>Atenção:</b> depois de ${ARC_GRACE} dias sem lançar, importar ou jogar, você perde ${s.rate} XP por dia (nunca abaixo de ${Math.round(ARC_FLOOR * 100)}% do que já ganhou) e pode descer de nível; as conquistas já abertas ficam com você. Subir de nível libera personagens, chapéus, óculos e fundos para o seu avatar. Dica: toque 5 vezes no logotipo para descobrir o segredo. 😉</span></div></div>
  <h3 style="margin:0 0 10px">Em andamento · ${todo.length}</h3><div class="achgrid">${todo.map(card).join('')}</div>
  <h3 style="margin:18px 0 10px">Desbloqueadas · ${done.length}</h3><div class="achgrid">${done.map(card).join('') || '<div class="empty">Nenhuma ainda — comece lançando!</div>'}</div>`;
}

/* ---------- menu do usuário em cascata ---------- */
function goCfg(k) { closeUserMenu(); S.cfgTab = k; if (location.hash === '#perfil') render(); else location.hash = 'perfil'; }
function closeUserMenu() { const m = $('#umenu'); if (m) m.remove(); }
function openUserMenu() {
  if ($('#umenu')) return closeUserMenu();
  const s = gState(), el = document.createElement('div'); el.id = 'umenu'; el.className = 'umenu';
  const it = (a, e, l, ex = '') => `<button class="ui" data-um="${a}"><span>${e}</span>${l}${ex}</button>`, sub = CFG_TABS.filter(([k]) => ['notif', 'trans', 'pag', 'fixos', 'agenda', 'conexao'].includes(k));
  el.innerHTML = `<div class="uhd"><div class="avatar" style="${avatarStyle(S.perfil)}">${avatarHtml(S.perfil)}</div><div><b>${esc(S.perfil.nome || 'Você')}</b><small class="t-mut">Nível ${s.lvl} · ${s.xp} XP</small></div></div>
  ${it('cfg:dados', '👤', 'Meus dados')}${it('cfg:aparencia', '🎨', 'Aparência')}${it('cfg:cats', '🏷️', 'Categorias')}
  <button class="ui" data-um="more"><span>⚙️</span>Ajustes gerais<i class="chev">▾</i></button><div class="usub" hidden>${sub.map(([k, i, l]) => `<button class="ui s" data-um="cfg:${k}"><span>${i}</span>${l}</button>`).join('')}</div>
  <div class="usep"></div>${it('go:conquistas', '🏆', 'Conquistas e avatar')}${it('go:calc', '🧮', 'Calculadoras')}${it('go:extras', '✨', 'Extras')}`;
  document.body.appendChild(el);
  el.onclick = e => { const b = e.target.closest('[data-um]'); if (!b) return; const a = b.dataset.um; if (a === 'more') { el.querySelector('.usub').hidden = !el.querySelector('.usub').hidden; b.classList.toggle('open'); } else if (a.startsWith('cfg:')) goCfg(a.slice(4)); else { closeUserMenu(); location.hash = a.slice(3); } };
  setTimeout(() => document.addEventListener('click', function f(e) { if (!e.target.closest('#umenu')) { closeUserMenu(); document.removeEventListener('click', f); } }), 0);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeUserMenu(); });
document.addEventListener('click', e => { if (e.target.id === 'gAv') openAvatarGame(); });

/* ---------- segredo: 5 toques no logotipo ---------- */
let _lt = [];
document.addEventListener('click', e => {
  if (!e.target.closest('.logo,.logo-top')) return; const n = Date.now(); _lt = _lt.filter(t => n - t < 3000); _lt.push(n);
  if (_lt.length >= 5) { _lt = []; gFlag('secret'); openArcade(); }
});

/* ---------- Arcade no menu lateral a partir do nível ARC_LVL ---------- */
function refreshArcNav(lvl) {
  const side = $('#side'); if (!side) return; if (lvl == null) lvl = gState().lvl;
  let b = $('#sideArc'); const ok = lvl >= ARC_LVL;
  if (!b) { b = document.createElement('button'); b.id = 'sideArc'; side.insertBefore(b, $('#sideImp')); b.onclick = () => { if (b.dataset.ok) { document.body.classList.remove('drawer'); openArcade(); } }; }
  b.dataset.ok = ok ? '1' : ''; b.className = 'nav-i' + (ok ? '' : ' soon'); b.disabled = !ok;
  b.innerHTML = ok ? '<span class="ic">🕹️</span>Arcade' : `<span class="ic">🔒</span>Arcade <small>nível ${ARC_LVL}</small>`;
}

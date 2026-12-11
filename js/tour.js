/* ===== Tutorial guiado (tour): destaca cada recurso e explica em passos =====
   PERSONALIZE: edite a lista TOUR_STEPS. Cada passo:
     sel   → seletor CSS do elemento a destacar (vários separados por vírgula; vale o primeiro visível). Sem "sel" = cartão centralizado.
     ico   → emoji do título · t → título · d → texto (aceita <b>negrito</b>) */
const TOUR_STEPS = [
  { ico: '👋', t: 'Bem-vindo ao Controlei7!', d: 'Em menos de 1 minuto você conhece o essencial. Vamos juntos? Você pode pular quando quiser.' },
  { sel: '.hm-main', ico: '💰', t: 'Seu resumo do mês', d: 'Aqui você vê o <b>saldo</b>, quanto <b>entrou</b> e quanto <b>saiu</b>, e quanto do seu <b>plano</b> já foi usado.' },
  { sel: '#fabImp', ico: '✨', t: 'Registrar um gasto', d: 'Toque neste botão para <b>lançar à mão</b>, <b>importar uma fatura</b> ou <b>fotografar um comprovante</b>. A IA categoriza para você.' },
  { sel: '#bottom [data-r="lanc"], #side [data-r="lanc"]', ico: '🧾', t: 'Lançamentos', d: 'Toda a sua movimentação, com busca e filtros. Toque em um item para <b>editar</b> ou apagar.' },
  { sel: '#bottom [data-r="plan"], #side [data-r="plan"]', ico: '🗓️', t: 'Planejamento', d: 'Defina quanto quer gastar em cada categoria e acompanhe <b>planejado × realizado</b>, por grupo.' },
  { sel: '.hm-tiles', ico: '🧭', t: 'Atalhos', d: '<b>Análise</b> (gráficos), <b>Metas</b>, <b>Balanço</b>, <b>Calculadoras</b> e <b>Conquistas</b> ficam a um toque daqui.' },
  { sel: '#bell', ico: '🔔', t: 'Avisos', d: 'Alertas de gasto acima do plano, contas a vencer e metas. Ajuste o que quer receber nas configurações.' },
  { sel: '#bottom [data-r="mais"], #side [data-r="perfil"]', ico: '☰', t: 'Mais', d: 'Seu perfil, <b>categorias</b>, aparência, suporte e a sua conta. Personalize o app do seu jeito por aqui.' },
  { ico: '🎉', t: 'Tudo pronto!', d: 'Comece lançando seu primeiro gasto. Para rever este tutorial, abra <b>Mais ▸ Ver tutorial</b>.' },
];
let TOUR = null;
const tourVis = sel => { for (const el of document.querySelectorAll(sel)) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return el; } return null; };

function tourStart(from = 0) {
  if (TOUR) tourEnd(true); if (location.hash !== '#home' && location.hash !== '') location.hash = 'home';
  document.body.classList.remove('drawer'); toggleQuick && toggleQuick(false);
  const root = document.createElement('div'); root.id = 'tourRoot';
  root.innerHTML = '<div class="tr-hole" id="trHole"></div><div class="tr-card" id="trCard" role="dialog" aria-live="polite"><i class="tr-arrow" id="trArrow"></i><div class="tr-body" id="trBody"></div></div>';
  document.body.appendChild(root); TOUR = { i: from, root }; addEventListener('resize', tourPlace);
  tourShow(from);
}
function tourEnd(silent) {
  if (!TOUR) return; removeEventListener('resize', tourPlace); TOUR.root.remove(); TOUR = null; if (!silent) { Store.set('tour', { done: new Date().toISOString().slice(0, 10) }); }
}
function tourShow(i) {
  const st = TOUR_STEPS[i]; if (!st) return tourEnd(); TOUR.i = i;
  const n = TOUR_STEPS.length, el = st.sel ? tourVis(st.sel) : null;
  $('#trBody').innerHTML = `<div class="tr-ico">${st.ico}</div><h3>${st.t}</h3><p>${st.d}</p>
    <div class="tr-foot"><div class="tr-dots">${TOUR_STEPS.map((_, k) => `<b class="${k === i ? 'on' : ''}"></b>`).join('')}</div>
    <div class="tr-btns">${i < n - 1 ? '<button class="tr-skip" data-tr="skip">Pular</button>' : ''}${i > 0 ? '<button class="btn sm" data-tr="back">Voltar</button>' : ''}<button class="btn primary sm" data-tr="next">${i === n - 1 ? 'Começar!' : 'Avançar'}</button></div></div>`;
  const card = $('#trCard'); card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(tourPlace, 380); }
  tourPlace();
}
function tourPlace() {
  if (!TOUR) return; const st = TOUR_STEPS[TOUR.i], el = st.sel ? tourVis(st.sel) : null, hole = $('#trHole'), card = $('#trCard'), arrow = $('#trArrow');
  const vw = innerWidth, vh = innerHeight, cw = Math.min(340, vw - 24); card.style.width = cw + 'px';
  if (!el) {                                     // passo centralizado
    hole.style.cssText = `left:${vw / 2}px;top:${vh / 2}px;width:0;height:0;border-radius:50%`; arrow.style.display = 'none';
    card.style.left = (vw - cw) / 2 + 'px'; card.style.top = Math.max(16, vh / 2 - card.offsetHeight / 2) + 'px'; return;
  }
  const r = el.getBoundingClientRect(), pad = 8;
  hole.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px;border-radius:${Math.min(22, (r.height + pad * 2) / 2)}px`;
  const ch = card.offsetHeight, below = r.bottom + pad + 16 + ch < vh - 8, top = below ? r.bottom + pad + 14 : Math.max(8, r.top - pad - 14 - ch);
  const left = Math.min(vw - cw - 12, Math.max(12, r.left + r.width / 2 - cw / 2));
  card.style.left = left + 'px'; card.style.top = top + 'px';
  arrow.style.display = 'block'; arrow.className = 'tr-arrow ' + (below ? 'up' : 'down'); arrow.style.left = Math.min(cw - 28, Math.max(18, r.left + r.width / 2 - left - 8)) + 'px';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tr]'); if (!b || !TOUR) return; const a = b.dataset.tr;
  if (a === 'next') TOUR.i >= TOUR_STEPS.length - 1 ? tourEnd() : tourShow(TOUR.i + 1);
  else if (a === 'back') tourShow(TOUR.i - 1); else tourEnd();
});
document.addEventListener('keydown', e => { if (!TOUR) return; if (e.key === 'ArrowRight' || e.key === 'Enter') tourShow(Math.min(TOUR_STEPS.length - 1, TOUR.i + 1)); else if (e.key === 'ArrowLeft') tourShow(Math.max(0, TOUR.i - 1)); else if (e.key === 'Escape') tourEnd(); });
/* primeira vez: abre sozinho quando não há janela aberta */
function tourAuto() {
  if (Store.get('tour')) return; let n = 0;
  const t = setInterval(() => { if (++n > 40) return clearInterval(t); if (!$('#modalRoot').innerHTML.trim() && !$('#authRoot')) { clearInterval(t); if (!Store.get('tour')) tourStart(); } }, 800);
}

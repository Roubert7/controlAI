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
/* Passo a passo dentro das janelas de lançamento (abrem sozinhos no 1º uso de uma conta nova; ❓ reabre) */
const TOUR_MANUAL = [
  { ico: '✍️', t: 'Lançamento manual', d: 'Vamos preencher um lançamento em poucos passos. Só <b>valor</b> e <b>categoria</b> são obrigatórios; o resto ajuda a organizar seus relatórios.' },
  { sel: '#segTipo', ico: '🔀', t: 'Tipo do lançamento', d: '<b>Despesa</b> é dinheiro que saiu, <b>Receita</b> é o que entrou (salário, vendas), <b>Poupança</b> é o que você guardou ou investiu. <b>Desejos</b> e <b>Outros</b> servem para o que não se encaixa.' },
  { sel: '#fv', ico: '💵', t: 'Valor', d: 'Digite o valor em reais, com vírgula nos centavos (ex.: <b>35,90</b>). Não precisa colocar sinal de menos: o tipo já diz se entrou ou saiu.' },
  { sel: '#fd', ico: '📅', t: 'Data do pagamento', d: 'Vem preenchida com <b>hoje</b>. Toque para escolher outro dia se o gasto foi antes.' },
  { sel: '#ff', ico: '💳', t: 'Forma de pagamento', d: 'Escolha de onde o dinheiro saiu: Pix, cartão, dinheiro, conta… Você cadastra suas contas e cartões em <b>Mais ▸ Categorias</b>.' },
  { sel: '#fn', ico: '🏪', t: 'Favorecido', d: 'Quem recebeu (ou pagou) o valor: um mercado, um app, uma pessoa. Ao digitar, o app <b>sugere a categoria</b> com base nos seus lançamentos anteriores.' },
  { sel: '#fc', ico: '🏷️', t: 'Categoria', d: 'Obrigatória. É ela que alimenta o <b>planejamento</b> e os gráficos da Análise. Se tiver dúvida, escolha a mais próxima: dá para editar depois.' },
  { sel: '#ft', ico: '🔖', t: 'Transação', d: 'Um rótulo rápido para descrever o gasto (supermercado, restaurante, salário…). Opcional.' },
  { sel: '#fsave', ico: '✅', t: 'Lançar', d: 'Toque em <b>Lançar</b> para salvar. O lançamento aparece em <b>Lançamentos</b>, agrupado pelo dia, e o saldo do mês é atualizado. Para corrigir, é só tocar nele.' },
];
const TOUR_FOTO = [
  { ico: '📷', t: 'Lançar por foto', d: 'Fotografe um comprovante, nota ou cupom e a <b>IA lê os dados</b> para você. Você só confere e confirma.' },
  { sel: '#rcDrop', ico: '📸', t: 'Tirar foto agora', d: 'Abre a câmera do celular. Deixe o comprovante <b>reto, bem iluminado</b> e com o valor e o nome do local visíveis.' },
  { sel: '#rcFiles', ico: '🖼️', t: 'Anexar do aparelho', d: 'Já tem a imagem salva? Escolha na galeria ou nos arquivos, como um print de Pix ou um PDF de comprovante.' },
  { ico: '🤖', t: 'A IA preenche', d: 'Ela identifica <b>valor, data, estabelecimento</b> e sugere a categoria. Pode levar alguns segundos. Há um limite diário de leituras por conta.' },
  { ico: '🔎', t: 'Confira antes de lançar', d: 'Os campos aparecem editáveis. <b>Corrija o que estiver errado</b> (a IA pode errar valores em fotos borradas) e toque em <b>Lançar</b>.' },
];
const TOUR_IMPORT = [
  { ico: '✨', t: 'Importação inteligente', d: 'Traga <b>vários lançamentos de uma vez</b> a partir da fatura do cartão ou do extrato do banco. A IA categoriza cada linha.' },
  { sel: '.modal .seg', ico: '🔀', t: 'Extrato ou fatura', d: '<b>Extrato</b> é o movimento da sua conta (arquivo OFX ou CSV). <b>Fatura</b> é a do cartão de crédito (PDF ou CSV).' },
  { sel: '.modal .card', ico: '⚙️', t: 'Configurações', d: 'Escolha o <b>banco</b> (ou o cartão), o <b>formato</b> do arquivo e se quer usar <b>IA</b>. Dica: no app do banco, procure “exportar extrato” em <b>OFX</b>: é o formato mais fiel.' },
  { sel: '#drop', ico: '📎', t: 'Escolher o arquivo', d: 'Depois de preencher tudo, este campo libera. Toque para anexar o arquivo <b>CSV, OFX ou PDF</b> (ou arraste, no computador).' },
  { ico: '🧾', t: 'Revise a lista', d: 'Cada linha vem com categoria sugerida. <b>Desmarque</b> o que não quer importar e ajuste as categorias. Linhas com <b>“já existe”</b> vêm desmarcadas para não duplicar.' },
  { ico: '✅', t: 'Importar', d: 'As linhas em <b>Outros</b> estão pendentes: vale categorizar antes. Quando estiver certo, toque em <b>Importar</b> e tudo entra de uma vez.' },
];
const TOUR_PLAN = [
  { ico: '🗓️', t: 'Planejamento', d: 'Aqui você define <b>quanto pretende gastar</b> em cada categoria no mês e compara com o que realmente gastou. É o coração do controle financeiro.' },
  { sel: '#plMes', ico: '📆', t: 'Escolha o mês', d: 'Troque o <b>mês e o ano</b> para planejar ou revisar qualquer período.' },
  { sel: '.kpis', ico: '📊', t: 'Visão do mês', d: 'A <b>receita</b> do mês, o total <b>planejado</b>, o <b>realizado</b> e a <b>sobra planejada</b> (receita menos o que você planejou gastar).' },
  { sel: '.pgrp', ico: '🧩', t: 'Grupos', d: 'As categorias ficam em grupos: <b>Essencial</b>, <b>Estilo de vida</b>, <b>Investimentos e dívidas</b> e <b>Outros</b>. Toque no nome do grupo para recolher.' },
  { sel: '[data-pl="new"]', ico: '➕', t: 'Nova linha', d: 'Toque em <b>＋ Linha</b> para planejar uma categoria neste grupo, informando o valor e a partir de que mês vale.' },
  { sel: '.pl-in', ico: '✏️', t: 'Valor planejado', d: 'Digite aqui quanto quer gastar na categoria. O app salva sozinho e a barra ao lado mostra o <b>quanto já usou</b>: verde está ok, amarelo passou de 80%, vermelho estourou.' },
  { sel: '#plRep', ico: '🔁', t: 'Replicar para o ano', d: 'Planejou um mês bom? <b>Replique</b> para o ano todo e ajuste só o que for diferente. Os alertas de “estourou o planejado” usam estes valores.' },
];
const TOUR_METAS = [
  { ico: '🎯', t: 'Metas e planos', d: 'Suas “caixinhas”: viagem, carro, reserva de emergência… O app calcula <b>quanto falta</b>, em quanto tempo você chega lá e qual aporte mensal precisa fazer.' },
  { sel: '#newPlan', ico: '➕', t: 'Criar uma meta', d: 'Toque em <b>＋ Nova meta</b>. Informe o <b>nome</b>, o <b>valor da meta</b>, o <b>aporte mensal</b> que pretende guardar e o <b>prazo</b>.' },
  { ico: '🔗', t: 'Categoria vinculada', d: 'Ao criar, vincule uma categoria de <b>Poupança</b>. Todo lançamento de Poupança nessa categoria soma <b>automaticamente</b> no “guardado” da meta.' },
  { sel: '.plan .bar', ico: '📈', t: 'Progresso', d: 'A barra mostra o <b>percentual da meta</b> já alcançado, com o total guardado, o que falta e o status.' },
  { sel: '.plan .tip', ico: '💡', t: 'Aporte necessário', d: 'Se o seu aporte estiver <b>abaixo do necessário</b> para bater o prazo, o app avisa e diz o valor ideal por mês. Também avisa quando você está no caminho certo.' },
];
const TOUR_CATS = [
  { ico: '🏷️', t: 'Contas, cartões e categorias', d: 'Antes de lançar, deixe o app com a <b>sua cara</b>: suas contas, cartões e categorias. Faça uma vez e tudo fica pronto nos formulários.' },
  { sel: '[data-ca="pg.new"]', ico: '🏦', t: 'Contas e formas de pagamento', d: 'Cadastre seus bancos, Pix, dinheiro, boleto… Elas aparecem em <b>Forma de pagamento</b> em cada lançamento.' },
  { sel: '[data-ca="cc.new"]', ico: '💳', t: 'Cartões de crédito', d: 'Informe o nome, o <b>limite</b>, o dia de <b>fechamento</b> e de <b>vencimento</b>, e a conta que paga a fatura. Isso é usado na importação de faturas e nos lembretes.' },
  { pre: () => { S.cfgTab = 'cats'; render(); }, sel: '[data-ca="cat.new"]', ico: '🗂️', t: 'Categorias', d: 'Crie, renomeie ou apague categorias. A <b>descrição</b> ajuda a IA a classificar melhor seus lançamentos. Elas alimentam o planejamento e os gráficos.' },
];
const TOUR_NOTAS = [
  { ico: '📝', t: 'Notas', d: 'Listas de <b>compras</b> (mercado, feira, açougue, festa) e de <b>tarefas</b>, para você riscar o que já fez.' },
  { sel: '[data-na="newlist"]', ico: '➕', t: 'Nova lista', d: 'Dê um <b>título</b> e escolha a <b>categoria</b> (Mercado, Feira, Açougue, Festa, Compras, Tarefas…).' },
  { sel: '.nadd', ico: '⌨️', t: 'Adicionar itens', d: 'Digite o item e toque <b>Enter</b>. Dá para editar ou excluir cada linha pelos botões ✏️ e 🗑.' },
  { sel: '.nck', ico: '✅', t: 'Marcar como feito', d: 'Toque no círculo e a linha é <b>riscada</b> com uma animação. A barra mostra o progresso da lista.' },
  { sel: '.seg', ico: '▦', t: 'Lista ou Kanban', d: 'No <b>Kanban</b> os itens se organizam em <b>A fazer · Em andamento · Parado · Feito</b>. Arraste os cartões ou use ◀ ▶. O status também se muda ao editar o item.' },
];
const TOUR_FATURA = [
  { ico: '💳', t: 'Importar a fatura do cartão', d: 'Em vez de digitar compra por compra, você anexa a fatura e o app lança tudo de uma vez, já categorizado.' },
  { sel: '[data-c="cartao"]', ico: '💳', t: 'Qual cartão?', d: 'Escolha o cartão da fatura. Se a lista estiver vazia, cadastre em <b>Mais ▸ Configurações ▸ Pagamentos</b> com o dia de fechamento e vencimento.' },
  { sel: '[data-c="banco"]', ico: '🏦', t: 'Conta que paga a fatura', d: 'Indique de qual conta sai o pagamento da fatura. Assim o pagamento da fatura não é contado como gasto em dobro.' },
  { sel: '[data-c="fmt"]', ico: '📄', t: 'Formato', d: 'Baixe a fatura no app do banco em <b>PDF</b> ou <b>CSV</b> e escolha o mesmo formato aqui.' },
  { ico: '🗓️', t: 'Fechamento da fatura', d: 'Compras feitas <b>depois do fechamento</b> entram na próxima fatura. Importe a fatura <b>já fechada</b> para não faltar nada, e revise estornos e pagamentos: eles vêm desmarcados.' },
  { sel: '#drop', ico: '📎', t: 'Anexar e revisar', d: 'Depois de preencher tudo, anexe o arquivo, confira as categorias e toque em <b>Importar</b>.' },
];
const TOUR_IR = [
  { ico: '📑', t: 'Imposto de Renda', d: 'Esta tela organiza o ano todo para a declaração: <b>guia, dúvidas, documentos, despesas dedutíveis e links oficiais</b>.' },
  { sel: '#irTabs', ico: '🧭', t: 'Sete abas', d: '<b>Como fazer</b> (com a data limite), <b>Dúvidas</b>, <b>Documentos</b> (checklist e anexos), <b>Dependentes</b>, <b>Simulador</b> (completa × simplificada), <b>Suas despesas</b> e <b>Links</b>.' },
  { pre: () => { IR.tab = 'doc'; render(); }, sel: '#irBody', ico: '📂', t: 'Checklist de documentos', d: 'Marque o que já separou e <b>anexe a foto ou o PDF</b> do informe. Os anexos ficam salvos só neste aparelho. O progresso fica salvo por ano.' },
  { pre: () => { IR.tab = 'desp'; render(); }, sel: '#irBody', ico: '🧾', t: 'Suas despesas', d: 'O app soma dos seus lançamentos o que parece <b>saúde, educação e previdência</b> e gera um <b>PDF</b> para você conferir na hora de declarar.' },
  { pre: () => { IR.tab = 'links'; render(); }, sel: '#irBody', ico: '🔗', t: 'Links oficiais', d: 'Atalhos para o programa, o Perguntão da Receita e o atendimento virtual. As regras mudam todo ano: confirme sempre lá.' },
];
const TOUR_PAT = [
  { ico: '🏠', t: 'Patrimônio', d: 'Cadastre <b>imóveis, veículos e outros bens</b>. O app estima o <b>IPTU e o IPVA</b>, soma o patrimônio e lembra dos vencimentos.' },
  { sel: '[data-pa="new"]', ico: '➕', t: 'Novo bem', d: 'Escolha o tipo e preencha. Para <b>imóvel</b>: valor venal (está no carnê), alíquota ou o valor do IPTU. Para <b>veículo</b>: valor FIPE, estado e alíquota ou valor do IPVA.' },
  { ico: '📅', t: 'Vencimentos', d: 'Informe o <b>mês e o dia</b> de IPTU, IPVA, licenciamento e seguro. O app mostra os próximos e avisa quando faltar 30 dias ou menos.' },
  { ico: '💡', t: 'Valor de aquisição', d: 'Guarde também o <b>valor de aquisição</b> (o que você pagou): é ele que vai em “Bens e Direitos” no Imposto de Renda.' },
];
const TOURS = { ir: TOUR_IR, patrimonio: TOUR_PAT, app: TOUR_STEPS, manual: TOUR_MANUAL, foto: TOUR_FOTO, importar: TOUR_IMPORT, planejamento: TOUR_PLAN, metas: TOUR_METAS, categorias: TOUR_CATS, notas: TOUR_NOTAS, fatura: TOUR_FATURA };
const TOUR_ROUTE = { planejamento: 'plan', metas: 'planos', notas: 'notas', categorias: 'perfil', ir: 'ir', patrimonio: 'patrimonio' };   // telas que o tutorial abre antes de começar
const TOUR_ON_ROUTE = { plan: 'planejamento', planos: 'metas', notas: 'notas', ir: 'ir', patrimonio: 'patrimonio' };                      // primeira visita (conta nova) abre sozinho
const TOUR_PRE = { categorias: () => { S.cfgTab = 'pag'; } };
const TOUR_KEY = n => n === 'app' ? 'tour' : 'tour_' + n;
let TOUR = null;
const tourVis = sel => { for (const el of document.querySelectorAll(sel)) { const r = el.getBoundingClientRect(); if (r.width > 0 && r.height > 0) return el; } return null; };

function tourStart(name) {
  if (typeof name !== 'string') name = 'app'; const from = 0, route = TOUR_ROUTE[name], modalTour = name !== 'app' && !route;
  if (TOUR) tourEnd(true); if (route) { closeModal(); TOUR_PRE[name] && TOUR_PRE[name](); document.body.classList.remove('drawer'); if (location.hash !== '#' + route) { location.hash = route; } else render(); return setTimeout(() => tourGo(name, from), 450); }
  if (!modalTour) { if (location.hash !== '#home' && location.hash !== '') location.hash = 'home'; document.body.classList.remove('drawer'); toggleQuick && toggleQuick(false); }
  tourGo(name, from);
}
function tourGo(name, from) {
  if (TOUR) tourEnd(true); (TOURS[name] || []).forEach(x => delete x._ran);
  const root = document.createElement('div'); root.id = 'tourRoot';
  root.innerHTML = '<div class="tr-block"></div><div class="tr-hole" id="trHole"></div><div class="tr-card" id="trCard" role="dialog" aria-live="polite"><i class="tr-arrow" id="trArrow"></i><div class="tr-body" id="trBody"></div></div>';
  document.body.appendChild(root); TOUR = { i: from, root, name, steps: TOURS[name] }; addEventListener('resize', tourPlace);
  tourShow(from);
}
function tourEnd(silent) {
  if (!TOUR) return; const nm = TOUR.name; removeEventListener('resize', tourPlace); TOUR.root.remove(); TOUR = null; if (!silent) { Store.set(TOUR_KEY(nm), { done: new Date().toISOString().slice(0, 10) }); }
}
function tourShow(i) {
  const ST = TOUR.steps, st = ST[i]; if (!st) return tourEnd(); TOUR.i = i; if (st.pre && !st._ran) { st.pre(); st._ran = 1; setTimeout(() => tourShow(i), 450); return; }
  const n = ST.length, el = st.sel ? tourVis(st.sel) : null;
  $('#trBody').innerHTML = `<div class="tr-ico">${st.ico}</div><h3>${st.t}</h3><p>${st.d}</p>
    <div class="tr-foot"><div class="tr-dots">${ST.map((_, k) => `<b class="${k === i ? 'on' : ''}"></b>`).join('')}</div>
    <div class="tr-btns">${i < n - 1 ? '<button class="tr-skip" data-tr="skip">Pular</button>' : ''}${i > 0 ? '<button class="btn sm" data-tr="back">Voltar</button>' : ''}<button class="btn primary sm" data-tr="next">${i === n - 1 ? 'Começar!' : 'Avançar'}</button></div></div>`;
  const card = $('#trCard'); card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(tourPlace, 380); }
  tourPlace();
}
function tourPlace() {
  if (!TOUR) return; const st = TOUR.steps[TOUR.i], el = st.sel ? tourVis(st.sel) : null, hole = $('#trHole'), card = $('#trCard'), arrow = $('#trArrow');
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
  if (a === 'next') TOUR.i >= TOUR.steps.length - 1 ? tourEnd() : tourShow(TOUR.i + 1);
  else if (a === 'back') tourShow(TOUR.i - 1); else tourEnd();
});
document.addEventListener('keydown', e => { if (!TOUR) return; if (e.key === 'ArrowRight' || e.key === 'Enter') tourShow(Math.min(TOUR.steps.length - 1, TOUR.i + 1)); else if (e.key === 'ArrowLeft') tourShow(Math.max(0, TOUR.i - 1)); else if (e.key === 'Escape') tourEnd(); });
/* primeira vez: abre sozinho quando não há janela aberta */
function tourAuto() {
  if (Store.get('tour')) return; let n = 0;
  const t = setInterval(() => { if (++n > 40) return clearInterval(t); if (!$('#modalRoot').innerHTML.trim() && !$('#authRoot')) { clearInterval(t); if (!Store.get('tour')) tourStart(); } }, 800);
}

/* abre sozinho no 1º uso de uma conta nova; "❓" e o menu Tutoriais reabrem */
function tourModal(name) {
  if (TOUR || Store.get(TOUR_KEY(name)) || (S.tx && S.tx.length >= 3)) return;
  setTimeout(() => { if (!TOUR && $('#modalRoot').innerHTML.trim()) tourStart(name); }, 550);
}
const tourHelp = name => `<button type="button" class="x tq" data-tour="${name}" aria-label="Passo a passo" title="Passo a passo">❓</button>`;
function tourMenu() {
  const T = [['app', '🏠', 'Conhecendo o app', 'Visão geral das telas'], ['manual', '✍️', 'Lançamento manual', 'Como preencher cada campo'], ['foto', '📷', 'Lançar por foto', 'Comprovantes lidos pela IA'], ['importar', '✨', 'Importar extrato', 'CSV, OFX e PDF'], ['fatura', '💳', 'Importar fatura do cartão', 'Fechamento e conta que paga'], ['planejamento', '🗓️', 'Planejamento', 'Planejado × realizado'], ['metas', '🎯', 'Metas e planos', 'Aporte necessário'], ['categorias', '🏷️', 'Contas, cartões e categorias', 'Deixe o app com a sua cara'], ['notas', '📝', 'Notas', 'Listas e kanban'], ['ir', '📑', 'Imposto de Renda', 'Guia, simulador e documentos'], ['patrimonio', '🏠', 'Patrimônio', 'Imóveis, veículos e vencimentos']];
  modal(`<h2>🎓 Tutoriais<button class="x" data-close>×</button></h2><div class="pdfopt">${T.map(([k, i, n, d]) => `<button data-tourgo="${k}"><span>${i}</span><b>${n}<small>${d}</small></b></button>`).join('')}</div>`);
  document.querySelectorAll('[data-tourgo]').forEach(b => b.onclick = () => { const k = b.dataset.tourgo; closeModal(); if (k === 'app' || TOUR_ROUTE[k]) return tourStart(k); if (k === 'manual') openForm(); else if (k === 'foto') openReceipt(); else { openImport(); if (k === 'fatura') { IMP.modo = 'fatura'; redrawImport(); } } setTimeout(() => tourStart(k), 450); });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (b) { e.preventDefault(); tourStart(b.dataset.tour); } });

/* primeira visita a uma tela (conta nova): abre o tutorial sozinho */
function tourRoute() {
  const n = TOUR_ON_ROUTE[S.route]; if (!n || TOUR || Store.get(TOUR_KEY(n)) || (S.tx && S.tx.length >= 3)) return;
  setTimeout(() => { if (!TOUR && TOUR_ON_ROUTE[S.route] === n && !$('#modalRoot').innerHTML.trim() && !$('#authRoot')) tourStart(n); }, 900);
}

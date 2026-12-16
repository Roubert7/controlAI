/* ===== Imposto de Renda: guia, dúvidas, checklist, despesas dedutíveis e links oficiais ===== */
const IR_LINKS = [
  ['📑', 'Meu Imposto de Renda', 'Programa, aplicativo, prazos e serviços (restituição, DARF, malha fiscal)', 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda'],
  ['❓', 'Perguntas e respostas do IRPF', 'O “Perguntão” oficial da Receita Federal, atualizado a cada ano', 'https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/dirpf'],
  ['🖥️', 'Atendimento virtual e e-CAC', 'Consultas, pendências, retificação e documentos de malha fiscal', 'https://www.gov.br/receitafederal/pt-br/canais_atendimento/atendimento-virtual'],
  ['🏛️', 'Receita Federal', 'Página inicial: notícias, tabelas e orientações', 'https://www.gov.br/receitafederal/pt-br'],
];
const IR_DOCS = [
  ['inf_emp', 'Informe de rendimentos do(s) empregador(es) ou fonte pagadora'], ['inf_banco', 'Informe de rendimentos de bancos e corretoras (saldo em 31/12, aplicações)'],
  ['saude', 'Recibos e notas de despesas médicas, dentista e plano de saúde'], ['educ', 'Comprovantes de mensalidade escolar, faculdade, curso técnico'],
  ['prev', 'Comprovante de previdência privada (PGBL) e INSS pago por conta própria'], ['dep', 'CPF e data de nascimento de dependentes'],
  ['bens', 'Escrituras, contratos de financiamento e documentos de veículos'], ['alug', 'Recibos de aluguel pago ou recebido'],
  ['dividas', 'Saldo devedor de financiamentos e empréstimos em 31/12'], ['doacoes', 'Comprovantes de doações e pensão alimentícia'],
];
const IR_FAQ = [
  ['Quem precisa declarar?', 'Em geral, quem recebeu rendimentos tributáveis acima de um limite anual, rendimentos isentos acima de outro limite, tinha bens e direitos acima de certo valor, vendeu bens com ganho de capital ou operou na bolsa, entre outras regras. Os valores mudam todo ano: confira a lista atualizada no site da Receita (botão “Perguntas e respostas” abaixo).'],
  ['Declaração completa ou simplificada?', 'No <b>modelo simplificado</b> a Receita aplica um desconto padrão (percentual da renda, com teto) no lugar das deduções. No <b>completo</b> você informa despesas médicas, educação, dependentes e previdência. O programa compara e indica o mais vantajoso: vale testar os dois antes de transmitir.'],
  ['Quais despesas posso deduzir?', '<b>Saúde</b> (médicos, dentistas, exames, plano de saúde), sem limite de valor. <b>Educação</b>, com limite anual por pessoa. <b>Dependentes</b>, com valor fixo por dependente. <b>Previdência privada PGBL</b>, até um percentual da renda. Sempre com comprovante (nota ou recibo com CPF/CNPJ).'],
  ['Preciso declarar meus bens?', 'Sim, se estiver obrigado a declarar. Imóveis, veículos, contas, investimentos e dinheiro em espécie acima de limite entram em <b>Bens e Direitos</b>, pelo <b>valor de aquisição</b> (o que pagou), e não pelo valor de mercado. Use a tela Patrimônio para guardar esses valores.'],
  ['Como declarar financiamento?', 'O imóvel ou veículo entra em Bens e Direitos pelo que já foi pago (entrada + parcelas). O saldo devedor em 31/12 entra em <b>Dívidas e Ônus</b>. O contrato e o extrato do banco ajudam a conferir.'],
  ['Vendi um bem ou investi na bolsa. E agora?', 'Venda de imóveis, veículos e ações pode gerar <b>ganho de capital</b> ou exigir DARF mensal, com regras e isenções específicas. Se isso aconteceu, vale consultar um contador ou o programa da Receita antes de declarar.'],
  ['Declaração pré-preenchida', 'Com conta gov.br de nível prata ou ouro, você pode usar a declaração pré-preenchida, que já traz rendimentos e despesas informados por empresas, bancos e planos de saúde. Confira tudo: nem tudo vem preenchido.'],
  ['Restituição: quando recebo?', 'A restituição é paga em lotes, geralmente de maio a setembro, com prioridades legais (idosos, pessoas com deficiência, professores, etc.). Quanto antes entregar sem erros, antes entra na fila. Consulte pelo site ou app da Receita.'],
  ['O que é malha fina?', 'É quando a Receita encontra divergências entre sua declaração e as informações de terceiros (bancos, empresas, médicos). Você pode corrigir com uma <b>retificadora</b> ou enviar os documentos. Guardar os comprovantes por 5 anos evita dor de cabeça.'],
  ['Esqueci de declarar. E agora?', 'Entregue assim que possível: o atraso gera multa e ela aumenta com o tempo. Quem está obrigado e não declara pode ter CPF irregular e outros problemas. Se tiver dúvida, procure um contador.'],
];
const IR_PASSOS = [
  ['Reúna os documentos', 'Use a aba “Documentos” para marcar o que já separou.'], ['Baixe o programa ou o app', 'Meu Imposto de Renda, no site da Receita ou na loja de aplicativos.'],
  ['Entre com a conta gov.br', 'Contas prata ou ouro liberam a declaração pré-preenchida.'], ['Confira rendimentos', 'Compare os informes de empregadores e bancos com o que está preenchido.'],
  ['Informe as deduções', 'Saúde, educação, dependentes e previdência. A aba “Suas despesas” mostra o que o Controlei7 encontrou.'], ['Declare bens e dívidas', 'Pelo valor de aquisição, com os dados da tela Patrimônio.'],
  ['Escolha o modelo e a restituição', 'Deixe o programa comparar completo e simplificado; informe uma chave Pix para receber.'], ['Transmita e guarde o recibo', 'Guarde o recibo e os comprovantes por 5 anos.'],
];
const IR = { tab: 'guia', ano: '' };
const irState = () => Store.get('ir', {});
function irAno() { const ys = anos(); const prev = String(new Date().getFullYear() - 1); return IR.ano && ys.includes(IR.ano) ? IR.ano : (ys.includes(prev) ? prev : ys[ys.length - 1] || prev); }
const IR_CAT = { saude: [/sa[uú]de|farm[aá]cia|m[eé]dic|odont|dentis|consult|exame|hospital|cl[ií]nica|psic|fisio|laborat|plano de sa/i, '🩺', 'Saúde'], educ: [/educa|escola|faculdade|p[oó]s|curso|mensalidade|col[eé]gio|universid/i, '🎓', 'Educação'], prev: [/previd|pgbl|inss/i, '🏦', 'Previdência'] };
function irDeduz(y) {
  const T = S.tx.filter(t => t.data.startsWith(y) && isDesp(t));
  return Object.entries(IR_CAT).map(([k, [rx, ico, nome]]) => { const L = T.filter(t => rx.test(t.categoria) || rx.test(t.transacao || '')); const by = {}; L.forEach(t => by[t.favorecido] = (by[t.favorecido] || 0) + t.valor); return { k, ico, nome, L, total: sum(L), top: Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 6) }; });
}
function viewIR() {
  const tabs = [['guia', '🧭', 'Como fazer'], ['duv', '❓', 'Dúvidas'], ['doc', '📂', 'Documentos'], ['dep', '👨‍👩‍👧', 'Dependentes'], ['sim', '🧮', 'Simulador'], ['desp', '🧾', 'Suas despesas'], ['links', '🔗', 'Links']];
  const body = { guia: irGuia, duv: irDuv, doc: irDoc, dep: irDep, sim: irSim, desp: irDesp, links: irLinks }[IR.tab]();
  if (IR.tab === 'doc') setTimeout(irLoadAnx, 0);
  return `<div class="card insight irhead"><div class="e">📑</div><div><b>Imposto de Renda sem susto</b><span class="t-mut">Um guia para você se organizar o ano todo. Não substitui um contador e as regras mudam: confirme sempre no site da Receita Federal.</span></div></div>
  <div class="mnav cfgtabs" id="irTabs">${tabs.map(([k, i, l]) => `<button data-irt="${k}" class="${IR.tab === k ? 'on' : ''}">${i} ${l}</button>`).join('')}</div><div id="irBody">${body}</div>`;
}
function irGuia() {
  const hoje = new Date(), m = hoje.getMonth(), fase = m >= 2 && m <= 4 ? '🟢 Estamos no período de entrega da declaração (normalmente de março a maio).' : '📅 A entrega costuma ocorrer de março a maio. Use o resto do ano para juntar comprovantes.';
  const st = irState(), pz = st.prazo || '', dias = pz ? Math.ceil((new Date(pz + 'T23:59') - hoje) / 864e5) : null;
  return `<div class="card"><h3>Onde estamos</h3><p>${fase}</p><div class="fld" style="margin-top:8px"><label>Data limite de entrega (informe a data oficial do ano)</label><input class="inp" type="date" id="irPrazo" value="${pz}"></div>${dias != null ? `<p class="${dias < 0 ? 't-mut' : dias <= 15 ? 't-red' : ''}"><b>${dias < 0 ? 'Prazo encerrado' : dias === 0 ? 'Último dia!' : 'Faltam ' + dias + ' dias'}</b></p>` : '<small class="t-mut">Com a data informada, o app avisa no sino quando estiver chegando. O prazo de 2026 terminou em 29/05/2026; confira o do próximo ano em “Meu Imposto de Renda” (aba Links).</small>'}</div>
  <div class="card"><h3>Passo a passo</h3><ol class="irsteps">${IR_PASSOS.map(([t, d]) => `<li><b>${t}</b><small class="t-mut">${d}</small></li>`).join('')}</ol></div>
  <div class="card"><h3>💡 Dicas para facilitar</h3><ul class="irtips"><li>Lance saúde e educação com a <b>categoria certa</b> o ano inteiro: a aba “Suas despesas” soma tudo para você.</li><li>Guarde notas e recibos (foto do comprovante serve como backup) por <b>5 anos</b>.</li><li>Cadastre imóveis e veículos em <b>Patrimônio</b> com o valor de aquisição: eles vão para Bens e Direitos.</li><li>Faça a declaração assim que os informes estiverem disponíveis: restituição sai em lotes.</li></ul></div>`;
}
function irDuv() {
  return `<div class="card"><input class="inp" id="irQ" placeholder="🔍 Buscar nas dúvidas…" style="width:100%;margin-bottom:10px"><div id="irFaq">${irFaqHtml('')}</div></div>`;
}
const irFaqHtml = q => { const r = IR_FAQ.filter(([a, b]) => !q || (a + b).toLowerCase().includes(q)); return r.map(([a, b]) => `<details class="irq"><summary>${a}</summary><p>${b}</p></details>`).join('') || '<div class="empty">Nada encontrado. Veja o “Perguntão” oficial na aba Links.</div>'; };
function irDoc() {
  const st = irState(), y = irAno(), ok = st[y] || {}, n = IR_DOCS.filter(([k]) => ok[k]).length;
  return `<div class="card"><div class="chd"><h3>Documentos do ano-base</h3><select class="sel" id="irAno">${anos().map(a => `<option ${a === y ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
  <div class="bar" style="margin:6px 0 4px"><i style="width:${n / IR_DOCS.length * 100}%"></i></div><small class="t-mut">${n} de ${IR_DOCS.length} separados · anexos sincronizam entre seus aparelhos (até 700 KB cada)</small>
  <div class="irdocs">${IR_DOCS.map(([k, t]) => `<div><label class="ird ${ok[k] ? 'ok' : ''}"><input type="checkbox" data-ird="${k}" ${ok[k] ? 'checked' : ''}><span>${t}</span></label><div class="anx" data-anx="${k}"><button data-anxadd="${k}">📎 Anexar foto ou PDF</button></div></div>`).join('')}</div><input type="file" id="irFile" accept="image/*,application/pdf" hidden></div>`;
}
/* anexos: IndexedDB do aparelho (fotos são reduzidas; PDF até 5 MB). Não vão para a nuvem. */
const irDB = () => new Promise((ok, no) => { const r = indexedDB.open('c7files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const irTx = async (mode, fn) => { const db = await irDB(); return new Promise((ok, no) => { const t = db.transaction('f', mode), st = t.objectStore('f'), q = fn(st); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); };
const irAnxList = () => irTx('readonly', s => s.getAll()).then(r => r || []);
function irShrink(file, max = 600e3) { return new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(file); im.onerror = () => no(new Error('imagem inválida')); im.onload = async () => {
  URL.revokeObjectURL(u); let lado = 1600, q = .75, b; const enc = () => { const k = Math.min(1, lado / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', q)); };
  for (let i = 0; i < 6; i++) { b = await enc(); if (b && b.size <= max) break; q = Math.max(.5, q - .1); lado = Math.round(lado * .85); } b ? ok(b) : no(new Error('falha')); }; im.src = u; }); }
async function irLoadAnx() {
  typeof filesSync === 'function' && filesSync();
  let L = []; try { L = await irAnxList(); } catch (e) { return; } const y = irAno();
  document.querySelectorAll('[data-anx]').forEach(box => { const k = box.dataset.anx; box.querySelectorAll('.f').forEach(x => x.remove());
    L.filter(f => f.ano === y && f.doc === k).forEach(f => box.insertAdjacentHTML('afterbegin', `<span class="f"><a href="#" data-anxopen="${f.id}">📄 ${esc(f.nome.slice(0, 22))}</a> <button class="rm" data-anxdel="${f.id}" aria-label="Remover anexo">✕</button></span>`)); });
}

/* anexos na nuvem: Firestore users/{uid}/files/{id} (até ~700 KB cada; maiores ficam só neste aparelho) */
const FILE_MAX = 700 * 1024;
const fileCloud = () => !!(window.FB && FB.user && FB.db);
const anxB64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.readAsDataURL(blob); });
async function fileUp(rec, quiet) {
  if (!fileCloud()) return false; if (rec.blob.size > FILE_MAX) { if (!quiet) toast('Arquivo maior que 700 KB: ficou só neste aparelho'); return false; }
  try { await fbUDoc().collection('files').doc(rec.id).set({ ano: rec.ano, doc: rec.doc, nome: rec.nome, tipo: rec.blob.type || '', tam: rec.blob.size, b: firebase.firestore.Blob.fromBase64String(await anxB64(rec.blob)) }); return true; } catch (e) { return false; }
}
async function fileSave(rec) { await irTx('readwrite', s => s.put(rec)); return fileUp(rec); }
async function fileDel(id) { await irTx('readwrite', s => s.delete(id)); if (fileCloud()) fbUDoc().collection('files').doc(id).delete().catch(() => { }); }
let _fsync = false;
async function filesSync() {
  if (_fsync || !fileCloud()) return; _fsync = true;
  try {
    const snap = await fbUDoc().collection('files').get(), local = await irAnxList(), have = new Set(local.map(f => f.id)), cloud = new Set();
    for (const d of snap.docs) { cloud.add(d.id); if (have.has(d.id)) continue; const v = d.data(); await irTx('readwrite', s => s.put({ id: d.id, ano: v.ano, doc: v.doc, nome: v.nome, blob: new Blob([v.b.toUint8Array()], { type: v.tipo || 'application/octet-stream' }) })); }
    for (const f of local) if (!cloud.has(f.id)) await fileUp(f, true);
    if (typeof render === 'function' && /^(notas|ir)$/.test(S.route) && !document.querySelector('#modalRoot .ov')) render();
  } catch (e) { _fsync = false; }
}
let irPick = null;
document.addEventListener('click', async e => {
  const add = e.target.closest('[data-anxadd]'); if (add) { irPick = add.dataset.anxadd; $('#irFile').value = ''; return $('#irFile').click(); }
  const op = e.target.closest('[data-anxopen]'); if (op) { e.preventDefault(); const f = (await irAnxList()).find(x => x.id === op.dataset.anxopen); if (f) window.open(URL.createObjectURL(f.blob), '_blank'); return; }
  const del = e.target.closest('[data-anxdel]'); if (del) { await fileDel(del.dataset.anxdel); irLoadAnx(); toast('Anexo removido'); }
});
document.addEventListener('change', async e => {
  if (e.target.id === 'irPrazo') { const st = irState(); st.prazo = e.target.value; Store.set('ir', st); toast('Data salva ✔'); render(); return; }
  if (e.target.id !== 'irFile' || !e.target.files[0] || !irPick) return; const file = e.target.files[0]; let blob = file;
  try { if (/^image\//.test(file.type)) blob = await irShrink(file); else if (file.size > 5e6) return toast('PDF muito grande (máx. 5 MB)');
    const up = await fileSave({ id: 'a' + Date.now().toString(36), ano: irAno(), doc: irPick, nome: file.name, blob }); if (up) toast('Anexo salvo e sincronizado ✔'); else if (!fileCloud()) toast('Anexo salvo neste aparelho ✔'); irLoadAnx(); } catch (x) { toast('Não consegui salvar o anexo'); }
});
/* alerta no sino: prazo informado ou época de declarar */
function irAlert() {
  const st = irState(), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  if (st.prazo) { const d = Math.ceil((new Date(st.prazo + 'T00:00') - hoje) / 864e5); if (d >= 0 && d <= 45) return { k: 80 - d, ico: '📑', tit: d === 0 ? 'Hoje é o último dia do Imposto de Renda' : `Imposto de Renda: faltam ${d} dia${d === 1 ? '' : 's'}`, txt: 'Veja o guia e o checklist de documentos', go: 'ir' }; return null; }
  if (hoje.getMonth() >= 2 && hoje.getMonth() <= 4) return { k: 40, ico: '📑', tit: 'Chegou a época de declarar o Imposto de Renda', txt: 'Informe a data limite e confira seus documentos', go: 'ir' };
  return null;
}
/* ---------- Dependentes ---------- */
const IR_DEP = 2275.08, IR_EDU = 3561.50;
function irDeps() { return irState().deps || []; }
function irDepCalc(d, y) {
  const kw = String(d.kw || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean); if (!kw.length) return { s: 0, e: 0, n: 0 };
  const L = S.tx.filter(t => t.data.startsWith(y) && isDesp(t) && kw.some(k => t.favorecido.toLowerCase().includes(k)));
  const s = sum(L.filter(t => IR_CAT.saude[0].test(t.categoria) || IR_CAT.saude[0].test(t.transacao || ''))), e = sum(L.filter(t => IR_CAT.educ[0].test(t.categoria) || IR_CAT.educ[0].test(t.transacao || '')));
  return { s, e, n: L.length };
}
function irDep() {
  const y = irAno(), L = irDeps();
  return `<div class="card"><div class="chd"><h3>Dependentes</h3><button class="btn primary sm" data-irdep="new">＋ Novo</button></div>
  <p class="t-mut" style="margin:0 0 10px">Cadastre quem você declara como dependente. Informe <b>palavras-chave</b> (escola, médico, plano de saúde da pessoa) e o app soma, nos seus lançamentos de ${y}, as despesas de saúde e educação ligadas a ela. Não pedimos CPF.</p>
  ${L.length ? L.map(d => { const c = irDepCalc(d, y); return `<div class="card" style="margin-bottom:8px" data-did="${d.id}"><div class="depc"><span class="nli">👤</span><div class="nlt"><b>${esc(d.nome)}</b><small>${esc(d.par || 'Dependente')}${d.nasc ? ' · nasc. ' + fmtD(d.nasc) : ''}</small></div><button class="nbt" data-irdep="edit">✏️</button><button class="nbt" data-irdep="del">🗑</button></div>
    <div class="ln"><span>Dedução por dependente</span><b>${brl(IR_DEP)}</b></div><div class="ln"><span>🩺 Saúde em ${y}</span><b>${brl(c.s)}</b></div><div class="ln"><span>🎓 Educação em ${y} <small class="t-mut">(limite ${brl(IR_EDU)})</small></span><b>${brl(Math.min(c.e, IR_EDU))}${c.e > IR_EDU ? ` <small class="t-mut">de ${brl(c.e)}</small>` : ''}</b></div><small class="t-mut">${c.n} lançamentos encontrados${d.kw ? '' : ' · informe palavras-chave para somar'}</small></div>`; }).join('') : '<div class="empty">Nenhum dependente cadastrado.</div>'}
  ${L.length ? `<div class="ln" style="margin-top:8px"><span>Dedução fixa total (${L.length})</span><b>${brl(L.length * IR_DEP)}</b></div>` : ''}<small class="t-mut">Valores do ano-calendário 2026 (Receita Federal). Dedução por dependente: ${brl(IR_DEP)}; limite de instrução: ${brl(IR_EDU)} por pessoa.</small></div>`;
}
function irDepForm(d) {
  const e = !!d; d = d || { id: 'd' + Date.now().toString(36), nome: '', par: 'Filho(a)', nasc: '', kw: '' };
  modal(`<h2>${e ? 'Editar dependente' : 'Novo dependente'}<button class="x" data-close>×</button></h2>
  <div class="fld"><label>Nome</label><input class="inp" id="dn" value="${esc(d.nome)}"></div><div class="fr"><div class="fld"><label>Parentesco</label><select class="sel" id="dp">${['Filho(a)', 'Cônjuge', 'Pai/Mãe', 'Enteado(a)', 'Outro'].map(x => `<option ${d.par === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div><div class="fld"><label>Nascimento</label><input class="inp" type="date" id="dd" value="${d.nasc || ''}"></div></div>
  <div class="fld"><label>Palavras-chave dos favorecidos (separadas por vírgula)</label><input class="inp" id="dk" value="${esc(d.kw)}" placeholder="Ex.: Colégio Aurora, Dra. Ana, Unimed Kids"></div>
  <div class="mact"><div></div><div style="display:flex;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="dS">Salvar</button></div></div>`);
  $('#dS').onclick = () => { const n = $('#dn').value.trim(); if (!n) return toast('Informe o nome'); const o = { ...d, nome: n, par: $('#dp').value, nasc: $('#dd').value, kw: $('#dk').value.trim() }, st = irState(), L = st.deps || []; const i = L.findIndex(x => x.id === o.id); i >= 0 ? L[i] = o : L.push(o); st.deps = L; Store.set('ir', st); closeModal(); render(); };
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-irdep]'); if (!b || S.route !== 'ir') return; const a = b.dataset.irdep, id = b.closest('[data-did]')?.dataset.did, d = irDeps().find(x => x.id === id);
  if (a === 'new') return irDepForm(); if (a === 'edit' && d) return irDepForm(d);
  if (a === 'del' && d) { const st = irState(); st.deps = irDeps().filter(x => x.id !== id); Store.set('ir', st); render(); toast('Dependente removido'); }
});
/* ---------- Simulador: declaração completa × simplificada (tabelas oficiais, ano-calendário 2026) ---------- */
const IR_TAB = [[29145.60, 0, 0], [33919.80, .075, 2185.92], [45012.60, .15, 4729.91], [55976.16, .225, 8105.85], [Infinity, .275, 10904.66]], IR_SIMP = 17640.00;
const irImposto = base => { if (base <= 0) return 0; const f = IR_TAB.find(x => base <= x[0]); return Math.max(0, base * f[1] - f[2]); };
const irReducao = (rend, imp) => rend <= 60000 ? Math.min(imp, 2694.15) : rend < 88200 ? Math.max(0, Math.min(imp, 8429.73 - .095575 * rend)) : 0;
function irSim() {
  const y = irAno(), T = S.tx.filter(t => t.data.startsWith(y)), D = irDeduz(y), sv = IR.sim || (IR.sim = { rend: Math.round(sum(T.filter(t => t.tipo === 'Receita'))), inss: 0, prev: 0, saude: Math.round(D[0].total), educ: Math.round(D[1].total), irrf: 0, dep: irDeps().length, pessoas: 1 + irDeps().length });
  const f = (id, l, ph) => `<div class="fld"><label>${l}</label><input class="inp simi" data-sim="${id}" inputmode="decimal" value="${sv[id] ? String(sv[id]).replace('.', ',') : ''}" placeholder="${ph || '0'}"></div>`;
  return `<div class="card irsim"><div class="chd"><h3>Simulador do IR</h3><select class="sel" id="irAno">${anos().map(a => `<option ${a === y ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
  <p class="t-mut" style="margin:0 0 10px">Compare a declaração <b>completa</b> e a <b>simplificada</b> com a tabela oficial do ano-calendário 2026. Os campos vêm preenchidos com o que o app encontrou nos seus lançamentos: ajuste ao que consta nos seus informes.</p>
  <div class="fr">${f('rend', 'Rendimentos tributáveis do ano (R$)', 'Soma de salários etc.')}${f('irrf', 'Imposto já retido na fonte (R$)', 'Está no informe')}</div>
  <div class="fr">${f('inss', 'INSS / previdência oficial paga (R$)')}${f('prev', 'Previdência privada PGBL (R$)')}</div>
  <div class="fr">${f('saude', 'Despesas de saúde (R$)')}${f('educ', 'Despesas de educação (R$)')}</div>
  <div class="fr">${f('dep', 'Nº de dependentes')}${f('pessoas', 'Pessoas com despesa de educação')}</div></div><div id="simOut">${irSimOut()}</div>`;
}
function irSimOut() {
  const v = IR.sim || {}, n = k => parseBR(String(v[k] || '0')) || 0, rend = n('rend'), prevLim = Math.min(n('prev'), rend * .12);
  const compl = n('inss') + prevLim + n('dep') * IR_DEP + n('saude') + Math.min(n('educ'), IR_EDU * Math.max(1, n('pessoas'))), simp = Math.min(rend * .2, IR_SIMP);
  const calc = ded => { const base = Math.max(0, rend - ded), imp = irImposto(base), red = irReducao(rend, imp); return { base, imp, red, dev: Math.max(0, imp - red) }; };
  const A = calc(compl), B = calc(simp), ret = n('irrf'), best = A.dev <= B.dev ? 'c' : 's';
  const card = (k, tit, ded, r) => `<div class="card ${best === k ? 'win' : ''}"><b>${tit}${best === k ? ' ✅' : ''}</b><div class="ln"><span>Deduções</span><b>${brl(ded)}</b></div><div class="ln"><span>Base de cálculo</span><b>${brl(r.base)}</b></div><div class="ln"><span>Imposto (tabela)</span><b>${brl(r.imp)}</b></div><div class="ln"><span>Redução 2026</span><b>${brl(r.red)}</b></div><div class="ln"><span>Imposto devido</span><b>${brl(r.dev)}</b></div><div class="ln"><span>${r.dev - ret >= 0 ? 'A pagar' : 'A restituir'}</span><b class="${r.dev - ret >= 0 ? 't-red' : 't-green'}">${brl(Math.abs(r.dev - ret))}</b></div></div>`;
  if (!rend) return '<div class="empty">Informe os rendimentos para simular.</div>';
  return `<div class="simres">${card('c', 'Completa', compl, A)}${card('s', 'Simplificada', simp, B)}</div><div class="card insight"><div class="e">🏆</div><div><b>${best === 'c' ? 'A completa' : 'A simplificada'} tende a compensar mais</b><span class="t-mut">Diferença de ${brl(Math.abs(A.dev - B.dev))} no imposto devido. Simplificada: desconto de 20% limitado a ${brl(IR_SIMP)}.</span></div></div>
  <small class="t-mut">Estimativa com base nas tabelas da Receita Federal (ano-calendário 2026, declaração em 2027), consultadas em dezembro de 2026. Não considera 13º, PLR, ganho de capital, aluguéis, rendimentos no exterior nem a tributação mínima de altas rendas. Use o programa oficial para declarar.</small>`;
}
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.sim; if (!k || S.route !== 'ir') return; IR.sim[k] = e.target.value; $('#simOut').innerHTML = irSimOut(); });

function irDesp() {
  const y = irAno(), D = irDeduz(y), tot = sum(D, d => d.total);
  return `<div class="card"><div class="chd"><h3>Possíveis despesas dedutíveis</h3><select class="sel" id="irAno">${anos().map(a => `<option ${a === y ? 'selected' : ''}>${a}</option>`).join('')}</select></div>
  <p class="t-mut" style="margin:0 0 10px">O app procura nos seus lançamentos de ${y} categorias parecidas com saúde, educação e previdência. É uma <b>pista</b>: nem tudo é dedutível, e é preciso ter o comprovante.</p>
  <div class="grid kpis">${D.map(d => `<div class="card kpi"><div class="l">${d.ico} ${d.nome}</div><div class="v">${brl(d.total)}</div><small>${d.L.length} lançamentos</small></div>`).join('')}</div>
  ${D.map(d => d.top.length ? `<h4 style="margin:14px 0 6px">${d.ico} ${d.nome}: maiores favorecidos</h4>${d.top.map(([n, v]) => `<div class="ln"><span>${esc(n)}</span><b>${brl(v)}</b></div>`).join('')}` : '').join('')}
  ${tot ? '' : '<div class="empty">Nenhuma despesa encontrada neste ano. Dica: lance com categorias como Saúde, Farmácia ou Educação.</div>'}
  <div style="margin-top:14px"><button class="btn primary" id="irPdf" ${tot ? '' : 'disabled'}>📥 Baixar PDF das despesas</button></div></div>
  <div class="card"><h3>🏠 Bens e direitos (da tela Patrimônio)</h3>${irBens()}</div>`;
}
function irBens() {
  const P = typeof patItems === 'function' ? patItems() : []; if (!P.length) return '<p class="t-mut">Você ainda não cadastrou imóveis ou veículos em Patrimônio.</p><button class="btn" data-r="patrimonio">Abrir Patrimônio</button>';
  return P.map(p => `<div class="ln"><span>${p.tipo === 'imovel' ? '🏠' : p.tipo === 'veiculo' ? '🚗' : '📦'} ${esc(p.nome)}${p.anoAq ? ' · ' + esc(p.anoAq) : ''}</span><b>${p.aq ? brl(p.aq) : '<span class="t-mut">informe o valor de aquisição</span>'}</b></div>`).join('') + '<small class="t-mut">Valor de aquisição é o que você pagou, não o de mercado.</small>';
}
function irLinks() {
  return `<div class="card"><h3>Links oficiais</h3>${IR_LINKS.map(([i, t, d, u]) => `<a class="mrow irlk" href="${u}" target="_blank" rel="noopener noreferrer"><span class="mi">${i}</span><div class="mt"><b>${t}</b><small>${d}</small></div><i>↗</i></a>`).join('')}</div>
  <div class="card"><small class="t-mut">Os links levam a sites do governo. Se algum mudar de endereço, procure por “Meu Imposto de Renda” no site da Receita Federal.</small></div>`;
}
document.addEventListener('click', e => {
  if (S.route !== 'ir') return; const t = e.target.closest('[data-irt]'); if (t) { IR.tab = t.dataset.irt; render(); return; }
  if (e.target.closest('#irPdf')) irPdf();
});
document.addEventListener('change', e => {
  if (S.route !== 'ir') return;
  if (e.target.id === 'irAno') { IR.ano = e.target.value; IR.sim = null; render(); }
  const c = e.target.closest('[data-ird]'); if (c) { const st = irState(), y = irAno(); st[y] = st[y] || {}; st[y][c.dataset.ird] = c.checked; Store.set('ir', st); render(); }
});
document.addEventListener('input', e => { if (e.target.id === 'irQ') $('#irFaq').innerHTML = irFaqHtml(e.target.value.toLowerCase()); });
function irPdf() {
  const y = irAno(), D = irDeduz(y), tot = sum(D, d => d.total);
  const body = pdfSum(`Em <b>${y}</b> o Controlei7 encontrou <b>${brl(tot)}</b> em despesas com possível dedução (saúde, educação e previdência), em ${sum(D, d => d.L.length)} lançamentos. Confira os comprovantes antes de declarar: nem toda despesa é dedutível.`) +
    `<div class="kpis">${D.map(d => pdfK(d.nome, brl(d.total))).join('')}${pdfK('Total', brl(tot))}</div>` +
    D.filter(d => d.L.length).map(d => `<h2>${d.ico} ${d.nome}</h2>` + pdfTbl(['Data', 'Favorecido', 'Categoria', 'Valor'], d.L.sort((a, b) => a.data.localeCompare(b.data)).map(t => pdfTr([fmtD(t.data), esc(t.favorecido), esc(catName(t.categoria)), brl(t.valor)])), `<tr class="tot"><td colspan="3">Total</td><td class="r">${brl(d.total)}</td></tr>`)).join('');
  pdfOpen('Despesas dedutíveis ' + y, `<h1>📑 Despesas para o Imposto de Renda</h1><p class="sub">Ano-base ${y}</p>${body}`);
}

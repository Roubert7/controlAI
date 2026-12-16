/* ===== Extras: assinaturas, resumo do mês, conquistas, simulador, comprovante por foto, offline, integrações ===== */
const EX_TABS = [['subs', '📺', 'Assinaturas'], ['resumo', '🗓️', 'Resumo do mês'], ['sim', '🎯', 'Simulador'], ['integ', '🔌', 'Backup e Telegram']];
const ymOf = d => d.slice(0, 7);
const mesNome = ym => { const [y, m] = ym.split('-'); return MESES[+m - 1] + ' ' + y; };
const pct1 = n => n.toFixed(1).replace('.', ',') + '%';

function viewExtras() {
  const t = S.exTab || 'subs', V = { subs: exSubs, resumo: exResumo, sim: exSim, integ: exInteg };
  return `<div class="mnav cfgtabs">${EX_TABS.map(([k, i, l]) => `<button data-et="${k}" class="${k === t ? 'on' : ''}">${i} ${l}</button>`).join('')}</div><div class="cfgbox">${V[t]()}</div>`;
}

/* ---------- 1) Assinaturas: cobranças que se repetem todo mês ---------- */
const normFav = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ' ').replace(/\b(parc|parcela|compra|pgto|pagamento|pix|debito|credito|ltda|sa)\b/g, ' ').replace(/\s+/g, ' ').trim();
function detectSubs() {
  const g = {};
  S.tx.filter(t => isDesp(t) && t.valor > 0).forEach(t => { const k = normFav(t.favorecido); if (k.length > 2) (g[k] ||= []).push(t); });
  const hoje = new Date(), ymHoje = isoLocal(hoje).slice(0, 7), out = [];
  Object.entries(g).forEach(([k, arr]) => {
    arr.sort((a, b) => a.data.localeCompare(b.data));
    const meses = [...new Set(arr.map(t => ymOf(t.data)))]; if (meses.length < 3) return;
    const porMes = meses.map(m => { const l = arr.filter(t => ymOf(t.data) === m); return { m, v: l.at(-1).valor, n: l.length, t: l.at(-1) }; });
    const vs = porMes.map(x => x.v), media = vs.reduce((a, b) => a + b, 0) / vs.length, dp = Math.sqrt(vs.reduce((a, b) => a + (b - media) ** 2, 0) / vs.length);
    const consec = porMes.filter((x, i) => i && (+x.m.slice(0, 4) * 12 + +x.m.slice(5)) - (+porMes[i - 1].m.slice(0, 4) * 12 + +porMes[i - 1].m.slice(5)) === 1).length;
    const ehAss = /Assinatura/i.test(arr.at(-1).categoria);
    if (!(ehAss || (consec >= 2 && dp / media < .15 && porMes.every(x => x.n === 1)))) return;
    const ult = porMes.at(-1), ant = porMes.at(-2), diff = ant ? ult.v - ant.v : 0;
    const mesesSem = (hoje.getFullYear() * 12 + hoje.getMonth()) - (+ult.m.slice(0, 4) * 12 + +ult.m.slice(5) - 1);
    out.push({ nome: arr.at(-1).favorecido, cat: arr.at(-1).categoria, valor: ult.v, diff, pctUp: ant && ant.v ? diff / ant.v * 100 : 0, ano: ult.v * 12, ult: ult.t.data, meses: meses.length, parada: mesesSem >= 3 });
  });
  return out.sort((a, b) => b.valor - a.valor);
}
function exSubs() {
  const l = detectSubs(), ativas = l.filter(x => !x.parada), tot = ativas.reduce((s, x) => s + x.valor, 0), subiu = ativas.filter(x => x.diff > .009);
  return `<div class="kpis"><div class="card kpi"><span>Assinaturas ativas</span><b>${ativas.length}</b></div><div class="card kpi"><span>Por mês</span><b>${brl(tot)}</b></div><div class="card kpi"><span>Por ano</span><b>${brl(tot * 12)}</b></div></div>
  ${subiu.length ? `<div class="card insight" style="margin:14px 0"><div class="e">📈</div><div><b>${subiu.length} aumentou de preço</b><span class="t-mut">${subiu.map(x => `${esc(x.nome)} (+${brl(x.diff)}, ${pct1(x.pctUp)})`).join(' · ')}</span></div></div>` : ''}
  <div class="card" style="margin-top:14px"><h3 style="margin-bottom:4px">Cobranças recorrentes detectadas</h3><small class="t-mut">O app procura gastos que se repetem todos os meses com valor parecido, ou da categoria Assinaturas.</small>
  <div class="clist">${l.length ? l.map(x => `<div class="crow"><span class="cem">${x.parada ? '💤' : esc(emo(x.cat) || '📺')}</span><div class="cmid"><b>${esc(x.nome)}</b><small class="t-mut">${x.meses} meses · última em ${fmtD(x.ult)}${x.parada ? ' · sem cobrança recente (cancelada?)' : ''}</small></div><div style="text-align:right"><b>${brl(x.valor)}</b>${x.diff > .009 ? `<small class="t-red" style="display:block">▲ ${brl(x.diff)}</small>` : x.diff < -.009 ? `<small class="t-green" style="display:block">▼ ${brl(-x.diff)}</small>` : `<small class="t-mut" style="display:block">${brl(x.ano)}/ano</small>`}</div></div>`).join('') : '<div class="empty">Nenhuma assinatura detectada ainda.</div>'}</div></div>`;
}
/* avisa no sino quando uma assinatura sobe de preço (uma vez por valor) */
function checkSubAlerts() {
  const vistos = Store.get('subSeen', {}), novos = [];
  detectSubs().filter(x => !x.parada && x.diff > .009).forEach(x => { const k = x.nome + x.valor; if (!vistos[k]) { vistos[k] = 1; novos.push(`📈 ${x.nome} subiu ${brl(x.diff)} (${pct1(x.pctUp)})`); } });
  if (novos.length) { Store.set('subSeen', vistos); S.extraAlerts = (S.extraAlerts || []).concat(novos); toast(novos[0] + (novos.length > 1 ? ` e mais ${novos.length - 1}` : '')); }
}

/* ---------- 2) Resumo do mês: cartão compartilhável (canvas → PNG) ---------- */
function mesesComDados() { return [...new Set(S.tx.map(t => ymOf(t.data)))].sort().reverse(); }
function resumoDados(ym) {
  const l = S.tx.filter(t => ymOf(t.data) === ym), rec = sum(l.filter(t => t.tipo === 'Receita')), des = sum(l.filter(isDesp)), inv = sum(l.filter(t => t.tipo === 'Poupança'));
  const [y, m] = ym.split('-').map(Number), prev = isoLocal(new Date(y, m - 2, 1)).slice(0, 7), desPrev = sum(S.tx.filter(t => ymOf(t.data) === prev && isDesp(t)));
  const porCat = {}; l.filter(isDesp).forEach(t => porCat[t.categoria] = (porCat[t.categoria] || 0) + t.valor);
  const top = Object.entries(porCat).sort((a, b) => b[1] - a[1]).slice(0, 3), maior = l.filter(isDesp).sort((a, b) => b.valor - a.valor)[0];
  return { ym, rec, des, inv, saldo: rec - des, taxa: rec ? inv / rec * 100 : 0, top, maior, varDes: desPrev ? (des - desPrev) / desPrev * 100 : null, n: l.length };
}
function exResumo() {
  const ms = mesesComDados(); if (!ms.length) return '<div class="empty">Sem lançamentos.</div>'; S.exMes = S.exMes && ms.includes(S.exMes) ? S.exMes : ms[0];
  return `<div class="card"><div class="filters"><select class="sel" id="exMes">${ms.map(m => `<option value="${m}" ${m === S.exMes ? 'selected' : ''}>${mesNome(m)}</option>`).join('')}</select><span style="flex:1"></span><button class="btn" data-ex="png">📥 Baixar imagem</button><button class="btn primary" data-ex="share">📤 Compartilhar</button></div>
  <div style="text-align:center;margin-top:14px"><canvas id="exCv" width="1080" height="1350" style="width:min(100%,420px);border-radius:18px;box-shadow:0 8px 30px #0006"></canvas></div></div>`;
}
function drawResumo() {
  const cv = document.getElementById('exCv'); if (!cv) return; const d = resumoDados(S.exMes), c = cv.getContext('2d'), W = 1080;
  const g = c.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#0e2a1a'); g.addColorStop(1, '#07120c'); c.fillStyle = g; c.fillRect(0, 0, W, 1350);
  const txt = (s, x, y, size, color = '#e8f5ec', w = 'bold', al = 'left') => { c.font = `${w} ${size}px system-ui,Segoe UI,Arial`; c.fillStyle = color; c.textAlign = al; c.fillText(s, x, y); };
  txt('Controlei7', 70, 110, 44, '#22c55e'); txt('Resumo de ' + mesNome(d.ym), 70, 190, 64);
  txt('Saldo do mês', 70, 300, 34, '#8fb09b', 'normal'); txt(brl(d.saldo), 70, 395, 110, d.saldo >= 0 ? '#22c55e' : '#f87171');
  const box = (x, y, l, v, col) => { c.fillStyle = '#ffffff12'; c.beginPath(); c.roundRect(x, y, 450, 150, 24); c.fill(); txt(l, x + 30, y + 52, 28, '#8fb09b', 'normal'); txt(v, x + 30, y + 112, 48, col); };
  box(70, 450, 'Receitas', brl(d.rec), '#22c55e'); box(560, 450, 'Despesas', brl(d.des), '#f87171'); box(70, 630, 'Investido', brl(d.inv), '#60a5fa'); box(560, 630, 'Taxa de economia', pct1(d.taxa), '#fbbf24');
  txt('Onde mais gastou', 70, 880, 38); const mx = d.top[0] ? d.top[0][1] : 1;
  d.top.forEach(([n, v], i) => { const y = 930 + i * 100; txt(n, 70, y + 30, 32, '#e8f5ec', 'normal'); txt(brl(v), 1010, y + 30, 32, '#e8f5ec', 'bold', 'right'); c.fillStyle = '#ffffff18'; c.fillRect(70, y + 48, 940, 14); c.fillStyle = '#22c55e'; c.fillRect(70, y + 48, 940 * v / mx, 14); });
  if (d.varDes != null) txt(`${d.varDes > 0 ? '▲' : '▼'} Despesas ${Math.abs(d.varDes).toFixed(0)}% ${d.varDes > 0 ? 'acima' : 'abaixo'} do mês anterior`, 70, 1270, 32, d.varDes > 0 ? '#f87171' : '#22c55e', 'normal');
  if (d.maior) txt(`Maior gasto: ${d.maior.favorecido.slice(0, 26)} · ${brl(d.maior.valor)}`, 70, 1315, 28, '#8fb09b', 'normal');
}
const cvBlob = () => new Promise(r => document.getElementById('exCv').toBlob(r, 'image/png'));

/* ---------- 3) Conquistas e sequência ---------- */
function streaks() {
  const dias = [...new Set(S.tx.map(t => t.data))].sort(), set = new Set(dias), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  let atual = 0, d = new Date(hoje); if (!set.has(isoLocal(d))) d.setDate(d.getDate() - 1); while (set.has(isoLocal(d))) { atual++; d.setDate(d.getDate() - 1); }
  let melhor = 0, run = 0, prev = null; dias.forEach(x => { const dt = new Date(x + 'T00:00'); run = prev && (dt - prev) / 864e5 === 1 ? run + 1 : 1; melhor = Math.max(melhor, run); prev = dt; });
  return { atual, melhor, dias: dias.length };
}
/* ---------- 4) Simulador de metas ---------- */
function simMeses(p, aporte, taxaMes) {
  let s = planCalc(p).guardado, n = 0; if (s >= p.meta) return 0; if (aporte <= 0 && taxaMes <= 0) return Infinity;
  while (s < p.meta && n < 600) { s = s * (1 + taxaMes) + aporte; n++; } return n < 600 ? n : Infinity;
}
function exSim() {
  if (!S.planos.length) return '<div class="empty">Crie uma meta em Planos para simular.</div>';
  const p = S.planos.find(x => x.id === S.simPlano) || S.planos[0], extra = S.simExtra ?? 300, tx = S.simTaxa ?? .8, c = planCalc(p);
  const base = simMeses(p, p.aporte, tx / 100), novo = simMeses(p, p.aporte + extra, tx / 100), dt = n => { const d = new Date(); d.setMonth(d.getMonth() + n); return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
  const fmt = n => n === Infinity ? 'nunca' : n === 0 ? 'já concluída' : n + (n === 1 ? ' mês' : ' meses') + ' · ' + dt(n), ganho = base !== Infinity && novo !== Infinity ? base - novo : null;
  return `<div class="card"><div class="fld"><label>Meta</label><select class="sel" id="simP">${S.planos.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></div>
  <div class="fld"><label>Guardar a mais por mês: <b id="simXv">${brl(extra)}</b></label><input type="range" id="simX" min="0" max="3000" step="50" value="${extra}" style="width:100%"></div>
  <div class="fld"><label>Rendimento esperado: <b id="simTv">${tx.toFixed(1).replace('.', ',')}% ao mês</b></label><input type="range" id="simT" min="0" max="1.5" step="0.1" value="${tx}" style="width:100%"></div></div>
  <div class="kpis" style="margin-top:14px"><div class="card kpi"><span>Hoje (${brl(p.aporte)}/mês)</span><b style="font-size:17px">${fmt(base)}</b></div><div class="card kpi"><span>Com +${brl(extra)} (${brl(p.aporte + extra)}/mês)</span><b style="font-size:17px" class="t-green">${fmt(novo)}</b></div></div>
  <div class="card insight" style="margin-top:14px"><div class="e">💡</div><div><b>${ganho > 0 ? `Você chega ${ganho} ${ganho === 1 ? 'mês' : 'meses'} antes` : 'Sem ganho de prazo com esse valor'}</b><span class="t-mut">Falta ${brl(c.falta)} de ${brl(p.meta)}. Prazo da meta: ${fmtD(p.prazo)}. ${novo !== Infinity && new Date(p.prazo + 'T00:00') < new Date(new Date().setMonth(new Date().getMonth() + novo)) ? 'Ainda passa do prazo — tente aumentar o aporte.' : 'Dentro do prazo. 🎉'}</span></div></div>`;
}

/* ---------- 5) Backup e Telegram (configuração no Apps Script) ---------- */
function exInteg() {
  const live = !!Api.live;
  return `<div class="card"><h3>💾 Backup automático</h3><p class="t-mut" style="margin:6px 0 12px">Todo dia 1º o Apps Script copia a planilha para a pasta "Controlei7 Backups" no seu Drive (guarda as 12 últimas) e envia um relatório em PDF por e-mail.</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-ex="bkNow" ${live ? '' : 'disabled'}>Fazer backup agora</button><button class="btn" data-ex="bkSched" ${live ? '' : 'disabled'}>Agendar todo dia 1º</button></div>${live ? '' : '<small class="t-mut" style="display:block;margin-top:8px">Conecte a planilha (Configurações › Conexão) para usar.</small>'}</div>
  <div class="card" style="margin-top:14px"><h3>✈️ Lançar pelo Telegram</h3><p class="t-mut" style="margin:6px 0 10px">Mande uma mensagem para o seu bot e o lançamento entra na planilha, com categoria sugerida pela IA. Exemplos: <code>gastei 45 no mercado</code> · <code>recebi 1200 freelance</code> · <code>investi 300 poupança</code>.</p>
  <ol class="t-mut" style="padding-left:18px;line-height:1.7"><li>No Telegram, fale com <b>@BotFather</b> → <code>/newbot</code> → copie o token.</li><li>No Apps Script, em Propriedades do script, crie <code>TG_TOKEN</code> (o token) e <code>TG_SECRET</code> (uma senha qualquer).</li><li>Reimplante o Web App e execute a função <code>telegramSetup</code> uma vez.</li><li>Mande <code>/start</code> ao bot; ele responde com seu ID. Salve-o em <code>TG_CHAT_ID</code> — só você poderá lançar.</li></ol>
  <small class="t-mut">Por que Telegram e não WhatsApp? O bot do Telegram é gratuito e oficial; o do WhatsApp exige serviço pago ou não oficial.</small></div>`;
}

/* ---------- 6) Comprovante por foto ---------- */
const RCP = {};
function openReceipt() {
  RCP.o = null; modal(`<h2>📷 Foto do comprovante<span class="hx">${tourHelp('foto')}<button class="x" data-close>×</button></span></h2><div id="rcBody">${receiptStep()}</div>`);
  bindReceipt(); typeof tourModal === 'function' && tourModal('foto');
}
function receiptStep() {
  if (RCP.busy) return '<div style="text-align:center;padding:30px"><span class="spin"></span> Lendo o comprovante…</div>';
  if (!RCP.o) return `<label class="drop" id="rcDrop"><span class="di">📷</span><b>Tirar foto agora</b><small class="t-mut">Abre a câmera do celular</small><input type="file" class="rcF" accept="image/*" capture="environment" hidden></label><label class="drop alt" id="rcFiles"><span class="di">📁</span><b>Anexar do aparelho</b><small class="t-mut">Galeria, arquivos ou PDF de comprovante</small><input type="file" class="rcF" accept="image/*,application/pdf" hidden></label>${Api.live ? '' : '<small class="t-mut" style="display:block;margin-top:8px">No modo demonstração a leitura é simulada; conectado à planilha, o Gemini lê a imagem de verdade.</small>'}`;
  const o = RCP.o; return `${RCP.img ? `<img src="${RCP.img}" alt="" style="max-height:160px;border-radius:10px;display:block;margin:0 auto 12px">` : '<div style="text-align:center;font-size:40px">📄</div>'}
  <div class="fr"><div class="fld"><label>Valor (R$)</label><input class="inp" id="rv" inputmode="decimal" value="${String(o.valor).replace('.', ',')}"></div><div class="fld"><label>Data</label><input class="inp" type="date" id="rd" value="${o.data}"></div></div>
  <div class="fld"><label>Estabelecimento</label><input class="inp" id="rn" value="${esc(o.favorecido)}"></div>
  <div class="fr"><div class="fld"><label>Categoria</label><select class="sel" id="rc">${opts(CATEGORIAS.map(c => c.n), o.categoria)}</select></div><div class="fld"><label>Forma</label><select class="sel" id="rf">${opts(FORMAS, o.forma)}</select></div></div>
  ${RCP.att ? '<small class="t-mut" style="display:block;margin-top:6px">📎 A foto será guardada como comprovante deste lançamento.</small>' : ''}
  <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="rs">Lançar</button></div>`;
}
function bindReceipt() {
  const root = $('#rcBody'), redraw = () => { root.innerHTML = receiptStep(); bindReceipt(); document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal); };
  document.querySelectorAll('.rcF').forEach(f => f.onchange = async () => {
    const file = f.files[0]; if (!file) return; RCP.busy = true; redraw();
    try {
      const pdf = /pdf/i.test(file.type), { b64, url } = pdf ? await fileB64(file) : await shrinkImage(file); RCP.img = pdf ? '' : url; RCP.att = null; try { RCP.att = await txPrep(file); } catch (e) { } let r;
      if (Api.live && Api.aiReceipt) r = await Api.aiReceipt({ b64, mime: pdf ? 'application/pdf' : 'image/jpeg', categorias: CATEGORIAS.map(c => c.n), formas: FORMAS });
      else { await delay(1100); const ia = iaCategorizar('supermercado'); r = { data: isoLocal(new Date()), favorecido: 'Supermercado (exemplo)', valor: 87.5, categoria: ia.categoria }; }
      RCP.o = { data: r.data || isoLocal(new Date()), favorecido: r.favorecido || '', valor: Math.abs(+r.valor || 0), categoria: CATEGORIAS.some(c => c.n === r.categoria) ? r.categoria : '🤷 Outros', forma: FORMAS.includes(r.forma) ? r.forma : FORMAS[0] };
    } catch (e) { toast('Não consegui ler: ' + e.message); }
    RCP.busy = false; redraw();
  });
  const s = $('#rs'); if (s) s.onclick = () => {
    const v = parseBR($('#rv').value); if (!v) return toast('Informe o valor');
    const t = { id: uid(), tipo: 'Despesa', transacao: 'Outros', favorecido: $('#rn').value.trim() || '—', valor: v, categoria: $('#rc').value, forma: $('#rf').value, data: $('#rd').value, origem: 'Comprovante (foto)' };
    if (RCP.att) { t.anx = [{ id: RCP.att.id, nome: RCP.att.nome, img: RCP.att.img }]; txSaveAnx(t.id, [RCP.att]); RCP.att = null; }
    closeModal(); toast('Lançamento criado a partir do comprovante ✔'); commit(() => S.tx.unshift(t), () => Api.create(t));
  };
}
const fileB64 = file => new Promise(ok => { const r = new FileReader(); r.onload = () => ok({ b64: String(r.result).split(',')[1], url: '' }); r.readAsDataURL(file); });
function shrinkImage(file) {
  return new Promise((ok, no) => { const img = new Image(), u = URL.createObjectURL(file); img.onerror = () => no(new Error('imagem inválida')); img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = img.width * k; cv.height = img.height * k; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); const url = cv.toDataURL('image/jpeg', .8); URL.revokeObjectURL(u); ok({ url, b64: url.split(',')[1] }); }; img.src = u; });
}

/* ---------- 7) Offline: fila de gravações que sincroniza ao voltar a internet ---------- */
const OUTBOX = 'outbox', OUTFAIL = 'outbox_fail', SYNC = { err: '' };
function setupOffline() {
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
  if (Api.live) ['create', 'createMany', 'update', 'remove', 'restore'].forEach(m => {
    const orig = Api[m]; if (!orig) return;
    Api[m] = async (...a) => {
      const q = Store.get(OUTBOX, []);
      if (!navigator.onLine) { q.push({ m, a }); Store.set(OUTBOX, q); showOutbox(); return; }
      if (q.length) { q.push({ m, a }); Store.set(OUTBOX, q); showOutbox(); await flushOutbox(); return; }   // há fila: respeita a ordem e tenta enviar já
      try { return await orig.apply(Api, a); } catch (e) { if (e instanceof TypeError) { SYNC.err = 'Sem resposta da planilha (' + e.message + ')'; q.push({ m, a }); Store.set(OUTBOX, q); showOutbox(); return; } throw e; }
    }; Api['_' + m] = orig;
  });
  addEventListener('online', () => { toast('Conexão de volta — enviando pendências'); flushOutbox(); }); addEventListener('offline', () => { toast('Sem internet — seus lançamentos ficam guardados e sobem depois'); showOutbox(); }); showOutbox(); if (navigator.onLine) flushOutbox();
  const b = $('#syncBadge'); if (b) b.onclick = openSync;
}
function showOutbox() {
  const n = Store.get(OUTBOX, []).length, f = Store.get(OUTFAIL, []).length, c = $('#conn'), b = $('#syncBadge'); if (!Api.live) return;
  if (b) { b.hidden = !(n || f); b.textContent = f ? '⚠' : '⏳'; b.title = f ? `${f} envio(s) recusado(s)` : `${n} lançamento(s) aguardando envio`; b.classList.toggle('bad', !!f); }
  if (!c) return; c.classList.toggle('warn', !navigator.onLine || n > 0);
  if (!navigator.onLine) c.textContent = 'Offline' + (n ? ` · ${n} pendente${n > 1 ? 's' : ''}` : ''); else if (n) c.textContent = `${n} pendente${n > 1 ? 's' : ''} · enviando…`;
}
let flushing = false;
async function flushOutbox() {
  if (flushing) return; flushing = true;
  try {
    let q = Store.get(OUTBOX, []);
    while (q.length && navigator.onLine) {
      const it = q[0];
      try { await Api['_' + it.m](...it.a); SYNC.err = ''; q.shift(); }
      catch (e) {
        if (e instanceof TypeError) { SYNC.err = 'Sem resposta da planilha (' + e.message + ')'; break; }
        SYNC.err = e.message; const fl = Store.get(OUTFAIL, []); fl.push({ ...it, err: e.message }); Store.set(OUTFAIL, fl); q.shift(); toast('⚠ A planilha recusou um envio: ' + e.message);
      }
      Store.set(OUTBOX, q);
    }
    if (!q.length && Api.live && !Store.get(OUTFAIL, []).length) { $('#conn').textContent = 'Planilha · sincronizada'; }
  } finally { flushing = false; showOutbox(); }
}
function openSync() {
  const q = Store.get(OUTBOX, []), f = Store.get(OUTFAIL, []), cnt = it => it.m === 'createMany' ? (it.a[0] || []).length : 1;
  modal(`<h2>☁️ Sincronização com a planilha<button class="x" data-close>×</button></h2>
  <p><b>${sum(q, cnt)}</b> lançamento(s) aguardando envio${q.length ? '' : ' — nada pendente'}.</p>${SYNC.err ? `<p class="t-red">Último erro: ${esc(SYNC.err)}</p>` : ''}
  ${f.length ? `<p class="t-red"><b>${sum(f, cnt)}</b> lançamento(s) foram recusados pela planilha: ${esc(f[f.length - 1].err)}</p>` : ''}
  <small class="t-mut">Se o erro for "Failed to fetch", confira em Configurações ▸ Conexão se a URL e o token estão certos e se a implantação do Apps Script está como "Qualquer pessoa".</small>
  <div class="mact"><button class="btn" id="syDrop">🗑 Descartar</button><button class="btn primary" id="syGo">🔄 Tentar enviar agora</button></div>`);
  $('#syGo').onclick = async () => { const o = Store.get(OUTFAIL, []); if (o.length) { Store.set(OUTBOX, o.map(({ m, a }) => ({ m, a })).concat(Store.get(OUTBOX, []))); Store.set(OUTFAIL, []); } toast('Enviando…'); await flushOutbox(); const rest = Store.get(OUTBOX, []).length; closeModal(); if (!rest) { toast('✔ Tudo enviado'); syncLive(); } else toast('Ainda não consegui: ' + SYNC.err); };
  $('#syDrop').onclick = () => { Store.set(OUTBOX, []); Store.set(OUTFAIL, []); closeModal(); showOutbox(); syncLive(); toast('Pendências descartadas'); };
}

/* ---------- ações ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-et]'); if (t) { S.exTab = t.dataset.et; render(); return; }
  const b = e.target.closest('[data-ex]'); if (!b) return; const a = b.dataset.ex;
  if (a === 'png' || a === 'share') typeof gFlag === 'function' && gFlag('resumo');
  if (a === 'png') { const bl = await cvBlob(), l = document.createElement('a'); l.href = URL.createObjectURL(bl); l.download = `resumo-${S.exMes}.png`; l.click(); }
  if (a === 'share') { const bl = await cvBlob(), f = new File([bl], `resumo-${S.exMes}.png`, { type: 'image/png' }); if (navigator.canShare?.({ files: [f] })) navigator.share({ files: [f], title: 'Meu resumo do mês' }).catch(() => { }); else { const l = document.createElement('a'); l.href = URL.createObjectURL(bl); l.download = f.name; l.click(); toast('Imagem baixada — compartilhe pelo seu app'); } }
  if (a === 'bkNow') { toast('Fazendo backup…'); try { const r = await Api.backupNow(); gFlag('bk'); toast('✔ Backup criado: ' + r.nome); } catch (er) { toast('Falhou: ' + er.message); } }
  if (a === 'bkSched') { try { await Api.backupSave({ ligar: true }); toast('✔ Backup agendado para todo dia 1º'); } catch (er) { toast('Falhou: ' + er.message); } }
});
document.addEventListener('change', e => {
  const i = e.target.id; if (!i) return;
  if (i === 'exMes') { S.exMes = e.target.value; drawResumo(); }
  if (i === 'simP') { S.simPlano = e.target.value; render(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'simX') { S.simExtra = +e.target.value; render(); const n = $('#simX'); n && n.focus(); }
  if (e.target.id === 'simT') { S.simTaxa = +e.target.value; render(); const n = $('#simT'); n && n.focus(); }
});
/* desenha o cartão do resumo depois que a tela é montada */
new MutationObserver(() => { if (document.getElementById('exCv') && !document.getElementById('exCv').dataset.d) { document.getElementById('exCv').dataset.d = 1; drawResumo(); } }).observe(document.documentElement, { childList: true, subtree: true });

/* ---------- comprovantes anexados a lançamentos (foto reduzida; sincroniza via Firestore, ver ir.js) ---------- */
async function txPrep(file) {
  const img = /^image\//.test(file.type); let blob = file;
  if (img) blob = await irShrink(file); else if (file.size > 5e6) { toast('Arquivo muito grande (máx. 5 MB)'); return null; } else if (file.size > FILE_MAX) toast('PDF maior que 700 KB: ficará só neste aparelho');
  return { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), nome: file.name || 'comprovante.jpg', img, blob };
}
const txSaveAnx = (txid, list) => Promise.all(list.map(a => fileSave({ id: a.id, ano: 'tx', doc: txid, nome: a.nome, blob: a.blob }))).catch(() => 0);

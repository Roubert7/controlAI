/* ===== Patrimônio: imóveis, veículos e outros bens, com IPTU, IPVA, licenciamento e seguro (e lembretes de vencimento) ===== */
const PAT_TIPOS = { imovel: ['🏠', 'Imóvel'], veiculo: ['🚗', 'Veículo'], outro: ['📦', 'Outro bem'] };
const IPVA_REF = { SP: 4, RJ: 4, MG: 4, PR: 3.5, RS: 3, SC: 2, DF: 3.5, GO: 3.75, BA: 2.5, PE: 3, CE: 3, ES: 2 };
const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
const MES_ABR = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function patItems() { return Store.get('patrimonio', []); }
function patSave(L) { Store.set('patrimonio', L); }
const pId = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
const pn = v => parseBR(String(v || '0')) || 0;
/* imposto anual: valor do carnê/boleto, se informado; senão, base × alíquota */
const patIPTU = p => p.iptuValor ? pn(p.iptuValor) : pn(p.venal) * pn(p.iptuAliq) / 100;
const patIPVA = p => p.ipvaValor ? pn(p.ipvaValor) : pn(p.fipe) * pn(p.ipvaAliq) / 100;
const patImposto = p => p.tipo === 'imovel' ? patIPTU(p) : p.tipo === 'veiculo' ? patIPVA(p) : 0;
const patValor = p => pn(p.mercado || p.fipe || p.aq);
/* próximos vencimentos (mês/dia que se repetem todo ano) */
function patVenc() {
  const hoje = new Date(); hoje.setHours(0, 0, 0, 0); const out = [];
  const add = (p, nome, m, d, ico) => { m = +m; d = +d || 1; if (!m) return; let dt = new Date(hoje.getFullYear(), m - 1, d); if (dt < hoje) dt = new Date(hoje.getFullYear() + 1, m - 1, d); out.push({ p, nome, ico, dt, dias: Math.round((dt - hoje) / 864e5) }); };
  patItems().forEach(p => { if (p.tipo === 'imovel') add(p, 'IPTU', p.iptuM, p.iptuD, '🏠'); if (p.tipo === 'veiculo') { add(p, 'IPVA', p.ipvaM, p.ipvaD, '🚗'); add(p, 'Licenciamento', p.licM, p.licD, '📋'); add(p, 'Seguro', p.segM, p.segD, '🛡️'); } });
  return out.sort((a, b) => a.dt - b.dt);
}
function viewPatrimonio() {
  const L = patItems(), tot = sum(L, patValor), imp = sum(L, patImposto), V = patVenc();
  const bar = `<div class="ntbar"><span class="t-mut">Seus bens e os impostos que vêm com eles.</span><button class="btn primary" data-pa="new">＋ Novo bem</button></div>`;
  if (!L.length) return `${bar}<div class="card empty ntempty"><div style="font-size:44px">🏠</div><b>Nenhum bem cadastrado</b><p class="t-mut">Cadastre imóveis e veículos para acompanhar o patrimônio, calcular IPTU e IPVA e receber lembretes dos vencimentos. Também ajuda na hora de declarar o Imposto de Renda.</p><button class="btn primary" data-pa="new">＋ Cadastrar meu primeiro bem</button></div>`;
  return `${bar}<div class="grid kpis" style="margin-bottom:14px"><div class="card kpi"><div class="l">Patrimônio estimado</div><div class="v">${brl(tot)}</div></div><div class="card kpi"><div class="l t-red">Impostos por ano</div><div class="v">${brl(imp)}</div></div><div class="card kpi"><div class="l">Por mês (média)</div><div class="v">${brl(imp / 12)}</div></div><div class="card kpi"><div class="l">Bens</div><div class="v">${L.length}</div></div></div>
  ${V.length ? `<div class="card"><h3>📅 Próximos vencimentos</h3>${V.slice(0, 6).map(v => `<div class="ln"><span>${v.ico} ${v.nome} · ${esc(v.p.nome)}</span><b class="${v.dias <= 30 ? 't-red' : ''}">${v.dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} · ${v.dias === 0 ? 'hoje' : 'em ' + v.dias + ' d'}</b></div>`).join('')}</div>` : ''}
  <div class="ngrid" style="margin-top:14px">${L.map(patCard).join('')}</div>
  <div class="card insight" style="margin-top:14px"><div class="e">💡</div><div><b>Imposto de Renda</b><span class="t-mut">Se você declara, imóveis e veículos entram em “Bens e Direitos” pelo valor de aquisição. Informe esse valor em cada bem.</span><div class="acts"><button class="btn sm" data-r="ir">Abrir Imposto de Renda</button></div></div></div>`;
}
function patCard(p) {
  const [ico, nm] = PAT_TIPOS[p.tipo] || PAT_TIPOS.outro, imp = patImposto(p), venc = patVenc().filter(v => v.p.id === p.id);
  const ln = (a, b) => b ? `<div class="ln"><span>${a}</span><b>${b}</b></div>` : '';
  return `<section class="card nlist" data-pid="${p.id}"><header class="nlh"><span class="nli">${ico}</span><div class="nlt"><b>${esc(p.nome)}</b><small>${nm}${p.cidade ? ' · ' + esc(p.cidade) : ''}${p.placa ? ' · ' + esc(p.placa) : ''}</small></div><button class="nbt" data-pa="edit" aria-label="Editar">✏️</button><button class="nbt" data-pa="del" aria-label="Excluir">🗑</button></header>
    ${ln('Valor estimado', patValor(p) ? brl(patValor(p)) : '')}${ln('Valor de aquisição (IR)', p.aq ? brl(pn(p.aq)) : '')}
    ${p.tipo === 'imovel' ? ln('IPTU por ano', imp ? brl(imp) : '') : p.tipo === 'veiculo' ? ln(`IPVA por ano${p.ipvaAliq ? ' (' + String(p.ipvaAliq).replace('.', ',') + '%)' : ''}`, imp ? brl(imp) : '') : ''}
    ${imp && p.tipo === 'imovel' && p.cotaDesc ? ln('Cota única com desconto', brl(imp * (1 - pn(p.cotaDesc) / 100))) : ''}
    ${venc.length ? venc.map(v => `<div class="ln"><span>${v.ico} ${v.nome}</span><b class="${v.dias <= 30 ? 't-red' : ''}">${v.dt.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</b></div>`).join('') : '<small class="t-mut">Sem lembretes. Edite e informe os meses de vencimento.</small>'}</section>`;
}
const mesSel = (id, v) => `<select class="sel" id="${id}"><option value="">—</option>${MES_ABR.map((m, i) => `<option value="${i + 1}" ${+v === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select>`;
function patForm(p) {
  const e = !!p; p = p || { id: pId(), tipo: 'imovel', nome: '' };
  const f = (id, l, v, ph = '', ex = '') => `<div class="fld"><label>${l}</label><input class="inp" id="${id}" value="${esc(v || '')}" placeholder="${ph}" ${ex}></div>`;
  const dia = (id, v) => `<input class="inp" id="${id}" inputmode="numeric" maxlength="2" placeholder="dia" value="${esc(v || '')}">`;
  modal(`<h2>${e ? 'Editar bem' : 'Novo bem'}<span class="hx">${tourHelp('patrimonio')}<button class="x" data-close>×</button></span></h2>
  <div class="fld"><div class="seg" id="patTipo">${Object.entries(PAT_TIPOS).map(([k, [i, n]]) => `<button type="button" data-pt="${k}" class="${p.tipo === k ? 'on' : ''}">${i} ${n}</button>`).join('')}</div></div>
  ${f('pnome', 'Nome', p.nome, 'Ex.: Casa da praia, Honda Civic')}
  <div id="patCampos"></div>
  <div class="mact"><div></div><div style="display:flex;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="patSave">Salvar</button></div></div>`, true);
  const draw = () => {
    const t = p.tipo, F = (id, l, ph, ex) => f(id, l, p[id], ph, ex), money = 'inputmode="decimal"';
    $('#patCampos').innerHTML = t === 'imovel' ? `${F('cidade', 'Cidade / endereço', 'Ex.: Curitiba')}<div class="fr">${F('venal', 'Valor venal (R$)', 'Está no carnê do IPTU', money)}${F('mercado', 'Valor de mercado (R$)', 'Quanto vale hoje', money)}</div>
      <div class="fr">${F('aq', 'Valor de aquisição (R$)', 'O que você pagou (para o IR)', money)}${F('anoAq', 'Ano da compra', 'Ex.: 2019', 'inputmode="numeric" maxlength="4"')}</div>
      <div class="card" style="margin:6px 0 10px"><h3>IPTU</h3><div class="fr">${F('iptuAliq', 'Alíquota (%)', 'Ex.: 0,8', money)}${F('iptuValor', 'ou valor do ano (R$)', 'Do carnê (opcional)', money)}</div><small class="t-mut" id="patCalc"></small>
      <div class="fr" style="margin-top:8px"><div class="fld"><label>Vencimento (mês)</label>${mesSel('iptuM', p.iptuM)}</div><div class="fld"><label>Dia</label>${dia('iptuD', p.iptuD)}</div></div>${F('cotaDesc', 'Desconto na cota única (%)', 'Ex.: 5 (opcional)', money)}</div>`
      : t === 'veiculo' ? `<div class="fr">${F('placa', 'Placa', 'ABC1D23', 'maxlength="8"')}${F('anoV', 'Ano', 'Ex.: 2020', 'inputmode="numeric" maxlength="4"')}</div>
      <div class="fr">${F('fipe', 'Valor FIPE (R$)', 'Consulte a tabela FIPE', money)}${F('aq', 'Valor de aquisição (R$)', 'O que você pagou (para o IR)', money)}</div>${F('anoAq', 'Ano da compra', 'Ex.: 2021', 'inputmode="numeric" maxlength="4"')}
      <div class="card" style="margin:6px 0 10px"><h3>IPVA</h3><div class="fr"><div class="fld"><label>Estado (UF)</label><select class="sel" id="uf"><option value="">—</option>${UFS.map(u => `<option ${p.uf === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>${F('ipvaAliq', 'Alíquota (%)', 'Sugestão ao escolher a UF', money)}</div>${F('ipvaValor', 'ou valor do ano (R$)', 'Do boleto (opcional)', money)}<small class="t-mut" id="patCalc"></small>
      <div class="fr" style="margin-top:8px"><div class="fld"><label>Venc. IPVA (mês)</label>${mesSel('ipvaM', p.ipvaM)}</div><div class="fld"><label>Dia</label>${dia('ipvaD', p.ipvaD)}</div></div></div>
      <div class="card" style="margin:6px 0 10px"><h3>Licenciamento e seguro</h3><div class="fr"><div class="fld"><label>Licenciamento (mês)</label>${mesSel('licM', p.licM)}</div><div class="fld"><label>Dia</label>${dia('licD', p.licD)}</div></div><div class="fr"><div class="fld"><label>Seguro vence (mês)</label>${mesSel('segM', p.segM)}</div><div class="fld"><label>Dia</label>${dia('segD', p.segD)}</div></div><small class="t-mut">Licenciamento e IPVA têm datas definidas pelo seu estado, normalmente conforme o final da placa. Confira no site do Detran/Sefaz.</small></div>`
      : `<div class="fr">${F('mercado', 'Valor estimado (R$)', '', money)}${F('aq', 'Valor de aquisição (R$)', 'Para o IR', money)}</div>${F('anoAq', 'Ano da compra', 'Ex.: 2022', 'inputmode="numeric" maxlength="4"')}`;
    const calc = () => { const el = $('#patCalc'); if (!el) return; const q = { ...p, ...patRead(p.tipo) }; const v = patImposto(q); el.textContent = v ? `Imposto estimado: ${brl(v)} por ano (${brl(v / 12)} por mês)` : 'Informe a alíquota ou o valor para estimar o imposto.'; };
    document.querySelectorAll('#patCampos input,#patCampos select').forEach(x => x.oninput = x.onchange = () => { if (x.id === 'uf') { const r = IPVA_REF[x.value]; if (r && !$('#ipvaAliq').value) { $('#ipvaAliq').value = String(r).replace('.', ','); } } calc(); }); calc();
  };
  const patRead = t => { const o = {}; document.querySelectorAll('#patCampos input,#patCampos select').forEach(x => o[x.id] = x.value.trim()); return o; };
  document.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { Object.assign(p, patRead(p.tipo)); p.tipo = b.dataset.pt; document.querySelectorAll('[data-pt]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
  draw();
  $('#patSave').onclick = () => { const nome = $('#pnome').value.trim(); if (!nome) return toast('Dê um nome ao bem'); const o = { ...p, ...patRead(p.tipo), nome }; const L = patItems(); const i = L.findIndex(x => x.id === o.id); i >= 0 ? L[i] = o : L.unshift(o); patSave(L); closeModal(); render(); toast(e ? 'Bem atualizado ✔' : 'Bem cadastrado ✔'); };
}
document.addEventListener('click', e => {
  if (S.route !== 'patrimonio') return; const b = e.target.closest('[data-pa]'); if (!b) return; const a = b.dataset.pa, id = b.closest('[data-pid]')?.dataset.pid, p = patItems().find(x => x.id === id);
  if (a === 'new') return patForm();
  if (a === 'edit' && p) return patForm(p);
  if (a === 'del' && p) { modal(`<h2>Excluir bem<button class="x" data-close>×</button></h2><p>Excluir <b>${esc(p.nome)}</b>? Isso não pode ser desfeito.</p><div class="mact"><div></div><div style="display:flex;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn danger" id="pdY">Excluir</button></div></div>`); $('#pdY').onclick = () => { patSave(patItems().filter(x => x.id !== id)); closeModal(); render(); toast('Bem excluído'); }; }
});

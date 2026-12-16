/* Kanban estilo Trello: quadros, colunas editáveis e cartões completos.
   Dados do quadro → Firestore (kv 'kanban'). Arquivos anexos → IndexedDB do aparelho (reaproveita irTx/irShrink de ir.js). */
const KB_LAB = [['#22c55e', 'Verde'], ['#eab308', 'Amarelo'], ['#f97316', 'Laranja'], ['#ef4444', 'Vermelho'], ['#a855f7', 'Roxo'], ['#3b82f6', 'Azul']];
const KB_COV = [...KB_LAB.map(x => x[0]), '#334155', '#ec4899'];
const KS = { card: null, urls: {} };
const kId = () => 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function kbNewBoard(nome) { return { id: kId(), nome, cols: ['A fazer', 'Em andamento', 'Concluído'].map(n => ({ id: kId(), nome: n })), cards: [] }; }
function kbD() {
  let d = Store.get('kanban', null);
  if (!d || !Array.isArray(d.boards) || !d.boards.length) { const b = kbNewBoard('Meu quadro'); d = { boards: [b], cur: b.id }; Store.set('kanban', d); }
  S.kanban = d; return d;
}
const kbB = () => { const d = kbD(); return d.boards.find(b => b.id === d.cur) || d.boards[0]; };
const kbSave = () => { Store.set('kanban', S.kanban); if (window.kbHook) kbHook(); };
const kbCard = id => kbB().cards.find(c => c.id === id);
const kbHoje = () => new Date().toISOString().slice(0, 10);
function kbDue(c) {
  if (!c.fim) return ''; const d = Math.round((new Date(c.fim + 'T00:00') - new Date(kbHoje() + 'T00:00')) / 864e5);
  const cls = c.done ? 'ok' : d < 0 ? 'late' : d <= 1 ? 'soon' : '';
  return `<span class="tb ${cls}">🕒 ${fmtD(c.fim).slice(0, 5)}</span>`;
}
function kbChk(c) { const n = (c.chk || []).length, d = (c.chk || []).filter(x => x.d).length; return { n, d }; }
function kbView(bar) {
  const D = kbD(), B = kbB();
  const top = `<div class="ktop"><select class="sel" id="kbSel">${D.boards.map(b => `<option value="${b.id}" ${b.id === B.id ? 'selected' : ''}>${esc(b.nome)}</option>`).join('')}</select><button class="btn" data-kc="bshare" aria-label="Compartilhar quadro" title="Compartilhar">${B.share ? '🔗' : '📤'}</button><button class="btn" data-kc="bmenu" aria-label="Opções do quadro">⋮</button><button class="btn" data-kc="bnew">＋ Quadro</button></div>`;
  const cols = B.cols.map(col => {
    const cs = B.cards.filter(c => c.col === col.id), add = KS.add === col.id;
    return `<div class="kcol tcol tc${B.cols.indexOf(col) % 6}" data-col="${col.id}"><div class="kh"><b data-kc="cedit" data-col="${col.id}">${esc(col.nome)}</b><span>${cs.length}</span><button class="nbt" data-kc="cmenu" data-col="${col.id}" aria-label="Opções da lista">⋮</button></div>
    <div class="kbody">${cs.map(kbFace).join('')}
    ${add ? `<form class="kadd" data-col="${col.id}"><textarea class="inp" rows="2" placeholder="Título do cartão…" maxlength="140"></textarea><div><button class="btn primary sm" type="submit">Adicionar cartão</button><button class="btn sm" type="button" data-kc="acancel">✕</button></div></form>` : `<button class="kadd0" data-kc="aopen" data-col="${col.id}">＋ Adicionar cartão</button>`}</div></div>`;
  }).join('');
  setTimeout(kbCovers, 0); setTimeout(() => typeof filesSync === 'function' && filesSync(), 800);
  return `${bar || ''}${top}<div class="kb">${cols}<div class="kcol tcol tnew"><button class="kadd0" data-kc="cnew">＋ Adicionar outra lista</button></div></div>`;
}
function kbFace(c) {
  const k = kbChk(c), cv = c.capaImg ? `<div class="tcov img" data-cov="${c.capaImg}"></div>` : c.cor ? `<div class="tcov" style="background:${c.cor}"></div>` : '';
  const bd = [(c.labels || []).length ? '' : '', c.desc ? '<span class="tb">☰</span>' : '', kbDue(c), k.n ? `<span class="tb ${k.d === k.n ? 'ok' : ''}">☑ ${k.d}/${k.n}</span>` : '', (c.anx || []).length ? `<span class="tb">📎 ${c.anx.length}</span>` : '', (c.com || []).length ? `<span class="tb">💬 ${c.com.length}</span>` : ''].join('');
  return `<div class="tcard ${c.done ? 'done' : ''}" draggable="true" data-id="${c.id}">${cv}<div class="tin">${(c.labels || []).length ? `<div class="tlabs">${c.labels.map(l => `<i style="background:${l}"></i>`).join('')}</div>` : ''}<div class="trow"><button class="kck" data-kc="tog" aria-label="Concluir"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><span class="ntt">${esc(c.t)}</span></div>${bd ? `<div class="tbs">${bd}</div>` : ''}</div></div>`;
}
/* capas com imagem: lê o arquivo do IndexedDB */
async function kbBlobUrl(id) { if (KS.urls[id]) return KS.urls[id]; try { const f = (await irAnxList()).find(x => x.id === id); if (f) return KS.urls[id] = URL.createObjectURL(f.blob); } catch (e) { } return ''; }
async function kbCovers() { for (const el of document.querySelectorAll('[data-cov]')) { const u = await kbBlobUrl(el.dataset.cov); if (u) el.style.backgroundImage = `url(${u})`; else el.classList.add('miss'); } }

/* ---------- cartão aberto ---------- */
function kbOpen(id) {
  const c = kbCard(id); if (!c) return; KS.card = id; const B = kbB(), keep = document.querySelector('.modal.kcm'), sc = keep ? keep.scrollTop : 0, k = kbChk(c);
  const cv = c.capaImg ? `<div class="kcv img" data-cov="${c.capaImg}"></div>` : c.cor ? `<div class="kcv" style="background:${c.cor}"></div>` : '';
  modal(`<div class="kct"><button class="nbt" data-close aria-label="Fechar">✕</button><button class="nbt" data-kc="cdel" aria-label="Excluir cartão">🗑</button></div>${cv}
  <div class="kctit"><button class="kck ${c.done ? 'on' : ''}" data-kc="ctog" aria-label="Concluir"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><textarea class="inp" id="kcT" rows="1" maxlength="140">${esc(c.t)}</textarea></div>
  <div class="kcmv"><span class="t-mut">Na lista</span><select class="sel" id="kcCol">${B.cols.map(x => `<option value="${x.id}" ${x.id === c.col ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}</select></div>
  <div class="kcs"><div class="kcl">☰ Descrição</div><textarea class="inp" id="kcD" rows="3" placeholder="Adicionar descrição do cartão">${esc(c.desc || '')}</textarea></div>
  <div class="kcs"><div class="kcl">🏷️ Etiquetas</div><div class="kclab">${KB_LAB.map(([cor, n]) => `<button data-kc="lab" data-v="${cor}" class="${(c.labels || []).includes(cor) ? 'on' : ''}" style="background:${cor}">${n}${(c.labels || []).includes(cor) ? ' ✓' : ''}</button>`).join('')}</div></div>
  <div class="kcs"><div class="kcl">🖼️ Capa</div><div class="kclab cov">${KB_COV.map(cor => `<button data-kc="cor" data-v="${cor}" class="${c.cor === cor && !c.capaImg ? 'on' : ''}" style="background:${cor}" aria-label="Cor da capa"></button>`).join('')}${c.cor || c.capaImg ? '<button class="rmc" data-kc="cor" data-v="">Remover capa</button>' : ''}</div></div>
  <div class="kcs"><div class="kcl">🕒 Datas</div><div class="fr"><div class="fld"><label>Início</label><input class="inp" type="date" id="kcI" value="${c.ini || ''}"></div><div class="fld"><label>Entrega</label><input class="inp" type="date" id="kcF" value="${c.fim || ''}"></div></div></div>
  <div class="kcs"><div class="kcl">☑ Checklist ${k.n ? `<small class="t-mut">${k.d}/${k.n}</small>` : ''}</div>${k.n ? `<div class="bar"><i style="width:${k.d / k.n * 100}%"></i></div>` : ''}
    <div class="kchk">${(c.chk || []).map(x => `<div class="${x.d ? 'd' : ''}" data-x="${x.id}"><button class="kck ${x.d ? 'on' : ''}" data-kc="xtog" aria-label="Marcar"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button><span>${esc(x.t)}</span><button class="nbt" data-kc="xdel" aria-label="Remover">✕</button></div>`).join('')}</div>
    <form class="kcf" data-f="chk"><input class="inp" placeholder="Adicionar item" maxlength="120"><button class="btn sm primary">＋</button></form></div>
  <div class="kcs"><div class="kcl">📎 Anexos</div><div class="kanx">${(c.anx || []).map(a => `<div data-a="${a.id}"><span class="ai">${a.img ? '🖼️' : '📄'}</span><a href="#" data-kc="aopenf">${esc(a.nome.slice(0, 30))}</a>${a.img ? `<button class="nbt" data-kc="acover" title="Usar como capa">${c.capaImg === a.id ? '★' : '☆'}</button>` : ''}<button class="nbt" data-kc="adel" aria-label="Remover anexo">✕</button></div>`).join('')}</div>
    <button class="btn sm" data-kc="aadd">＋ Anexar foto ou arquivo</button><input type="file" id="kcFile" hidden accept="image/*,application/pdf"><small class="t-mut" style="display:block;margin-top:4px">Sincroniza entre seus aparelhos (até 700 KB por arquivo).</small></div>
  <div class="kcs"><div class="kcl">💬 Comentários e atividade</div><form class="kcf" data-f="com"><input class="inp" placeholder="Adicionar comentário" maxlength="300"><button class="btn sm primary">Enviar</button></form>
    <div class="kcom">${(c.com || []).slice().reverse().map(m => `<div><b>${esc(m.t)}</b><small class="t-mut">${m.at}</small></div>`).join('')}<div class="act"><small class="t-mut">Cartão criado em ${c.cri || '—'}</small></div></div></div>`, true);
  const m = document.querySelector('.modal'); m.classList.add('kcm'); m.scrollTop = sc; kbCovers(); const t = $('#kcT'); t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px';
}
const kbAgora = () => new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
function kbMove(id, col, before) {
  const B = kbB(), i = B.cards.findIndex(c => c.id === id); if (i < 0) return; const [c] = B.cards.splice(i, 1); c.col = col;
  const j = before ? B.cards.findIndex(x => x.id === before) : -1; if (j >= 0) B.cards.splice(j, 0, c); else { let last = -1; B.cards.forEach((x, n) => { if (x.col === col) last = n; }); B.cards.splice(last + 1, 0, c); }
  kbSave();
}
function kbAsk(titulo, valor, ok, extra) {
  modal(`<h3 style="margin:0 0 10px">${titulo}</h3><input class="inp" id="kaI" value="${esc(valor || '')}" maxlength="60"><div class="mact"><div>${extra || ''}</div><div style="display:flex;gap:8px"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="kaS">Salvar</button></div></div>`);
  const i = $('#kaI'); i.focus(); i.select(); const go = () => { const v = i.value.trim(); if (!v) return toast('Digite um nome'); closeModal(); ok(v); }; $('#kaS').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-kc]'); if (!b) return; const a = b.dataset.kc, B = kbB(); const cardEl = b.closest('.tcard'), cid = cardEl ? cardEl.dataset.id : KS.card;
  if (!cardEl && !b.closest('.kcm') && !b.closest('.kcol') && !b.closest('.ktop') && !b.closest('.modal')) return;
  if (a === 'tog' && cardEl) { e.stopPropagation(); const c = kbCard(cid); c.done = !c.done; kbSave(); return render(); }
  if (a === 'aopen') { KS.add = b.dataset.col; render(); const t = document.querySelector('.kadd textarea'); t && t.focus(); return; }
  if (a === 'acancel') { KS.add = null; return render(); }
  if (a === 'cnew') return kbAsk('Nome da nova lista', '', v => { B.cols.push({ id: kId(), nome: v }); kbSave(); render(); });
  if (a === 'cedit' || a === 'cmenu') { const col = B.cols.find(x => x.id === b.dataset.col), i = B.cols.indexOf(col); if (!col) return;
    return kbAsk('Renomear lista', col.nome, v => { col.nome = v; kbSave(); render(); }, `<button class="btn sm" data-ck="l">◀</button> <button class="btn sm" data-ck="r">▶</button> <button class="btn sm" data-ck="d" style="color:var(--red)">🗑 Excluir</button>`), setTimeout(() => document.querySelectorAll('[data-ck]').forEach(x => x.onclick = () => {
      const k = x.dataset.ck; if (k === 'd') { const n = B.cards.filter(c => c.col === col.id).length; if (B.cols.length < 2) return toast('O quadro precisa de pelo menos uma lista'); if (!confirm(`Excluir a lista "${col.nome}"${n ? ' e seus ' + n + ' cartões' : ''}?`)) return; B.cols = B.cols.filter(c => c !== col); B.cards = B.cards.filter(c => c.col !== col.id); }
      else { const j = i + (k === 'l' ? -1 : 1); if (j < 0 || j >= B.cols.length) return; [B.cols[i], B.cols[j]] = [B.cols[j], B.cols[i]]; }
      kbSave(); closeModal(); render(); }), 0); }
  if (a === 'bnew') return kbAsk('Nome do novo quadro', '', v => { const n = kbNewBoard(v); S.kanban.boards.push(n); S.kanban.cur = n.id; kbSave(); render(); });
  if (a === 'bmenu') return kbAsk('Renomear quadro', B.nome, v => { B.nome = v; kbSave(); render(); }, `<button class="btn sm" data-ck="d" style="color:var(--red)">🗑 Excluir quadro</button>`), setTimeout(() => document.querySelectorAll('[data-ck]').forEach(x => x.onclick = () => {
    if (S.kanban.boards.length < 2) return toast('Mantenha pelo menos um quadro'); if (!confirm(`Excluir o quadro "${B.nome}" com todos os cartões?`)) return; S.kanban.boards = S.kanban.boards.filter(q => q !== B); S.kanban.cur = S.kanban.boards[0].id; kbSave(); closeModal(); render(); }), 0);
  if (a === 'open' || (cardEl && !a)) return;
  /* dentro do cartão */
  const c = kbCard(KS.card); if (!c) return; const re = () => { kbSave(); render(); kbOpen(c.id); };
  if (a === 'ctog') { c.done = !c.done; return re(); }
  if (a === 'cdel') { if (!confirm('Excluir este cartão?')) return; for (const x of c.anx || []) fileDel(x.id).catch(() => 0); B.cards = B.cards.filter(x => x !== c); kbSave(); closeModal(); return render(); }
  if (a === 'lab') { const v = b.dataset.v; c.labels = (c.labels || []).includes(v) ? c.labels.filter(x => x !== v) : [...(c.labels || []), v]; return re(); }
  if (a === 'cor') { c.cor = b.dataset.v; c.capaImg = ''; return re(); }
  if (a === 'xtog') { const x = c.chk.find(q => q.id === b.closest('[data-x]').dataset.x); x.d = !x.d; return re(); }
  if (a === 'xdel') { c.chk = c.chk.filter(q => q.id !== b.closest('[data-x]').dataset.x); return re(); }
  if (a === 'aadd') { $('#kcFile').value = ''; return $('#kcFile').click(); }
  if (a === 'aopenf') { e.preventDefault(); const u = await kbBlobUrl(b.closest('[data-a]').dataset.a); return u ? window.open(u, '_blank') : toast('Arquivo não está neste aparelho'); }
  if (a === 'adel') { const id = b.closest('[data-a]').dataset.a; c.anx = c.anx.filter(q => q.id !== id); if (c.capaImg === id) c.capaImg = ''; fileDel(id).catch(() => 0); return re(); }
  if (a === 'acover') { const id = b.closest('[data-a]').dataset.a; c.capaImg = c.capaImg === id ? '' : id; if (c.capaImg) c.cor = ''; return re(); }
});
/* abrir cartão ao tocar nele */
document.addEventListener('click', e => { const f = e.target.closest('.tcard'); if (!f || e.target.closest('[data-kc]')) return; kbOpen(f.dataset.id); });
document.addEventListener('submit', async e => {
  const kf = e.target.closest('.kadd[data-col]'); if (kf) { e.preventDefault(); const t = kf.querySelector('textarea').value.trim(); if (!t) return; kbB().cards.push({ id: kId(), col: kf.dataset.col, t, cri: kbAgora() }); kbSave(); render(); const n = document.querySelector('.kadd textarea'); n && n.focus(); return; }
  const f = e.target.closest('.kcf'); if (!f) return; e.preventDefault(); const c = kbCard(KS.card), inp = f.querySelector('input'), v = inp.value.trim(); if (!c || !v) return;
  if (f.dataset.f === 'chk') (c.chk = c.chk || []).push({ id: kId(), t: v, d: false }); else (c.com = c.com || []).push({ t: v, at: kbAgora() });
  kbSave(); kbOpen(c.id); const nf = document.querySelector(`.kcf[data-f="${f.dataset.f}"] input`); f.dataset.f === 'chk' && nf && nf.focus();
});
document.addEventListener('change', async e => {
  if (e.target.id === 'kbSel') { S.kanban.cur = e.target.value; kbSave(); return render(); }
  const c = kbCard(KS.card); if (!c || !e.target.closest('.kcm')) return; const id = e.target.id;
  if (id === 'kcT') { const v = e.target.value.trim(); if (v) c.t = v; kbSave(); render(); }
  else if (id === 'kcD') { c.desc = e.target.value.trim(); kbSave(); render(); }
  else if (id === 'kcI') { c.ini = e.target.value; kbSave(); }
  else if (id === 'kcF') { c.fim = e.target.value; kbSave(); render(); }
  else if (id === 'kcCol') { kbMove(c.id, e.target.value); render(); toast('Cartão movido ✔'); }
  else if (id === 'kcFile' && e.target.files[0]) {
    const file = e.target.files[0], img = /^image\//.test(file.type); try { let blob = file; if (img) blob = await irShrink(file); else if (file.size > 5e6) return toast('Arquivo muito grande (máx. 5 MB)'); else if (file.size > FILE_MAX) toast('PDF maior que 700 KB: ficará só neste aparelho');
      const aid = kId(); await fileSave({ id: aid, ano: 'kb', doc: c.id, nome: file.name, blob }); (c.anx = c.anx || []).push({ id: aid, nome: file.name, img }); if (img && !c.capaImg && !c.cor) c.capaImg = aid; kbSave(); kbOpen(c.id); render(); } catch (x) { toast('Não consegui salvar o anexo'); }
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey && e.target.closest && e.target.closest('.kadd textarea')) { e.preventDefault(); e.target.closest('form').requestSubmit(); }
  if (e.key === 'Enter' && e.target.id === 'kcT') { e.preventDefault(); e.target.blur(); }
});
/* arrastar e soltar (computador); no celular use “Na lista” dentro do cartão */
let kDrag = null;
document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('.tcard'); if (!c) return; kDrag = c.dataset.id; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', kDrag); } catch (x) { } });
document.addEventListener('dragend', () => { kDrag = null; document.querySelectorAll('.tcard.drag,.tcol.over').forEach(x => x.classList.remove('drag', 'over')); });
document.addEventListener('dragover', e => { const col = e.target.closest && e.target.closest('.tcol[data-col]'); if (col && kDrag) { e.preventDefault(); document.querySelectorAll('.tcol.over').forEach(x => x !== col && x.classList.remove('over')); col.classList.add('over'); } });
document.addEventListener('drop', e => {
  const col = e.target.closest && e.target.closest('.tcol[data-col]'); if (!col || !kDrag) return; e.preventDefault();
  const after = [...col.querySelectorAll('.tcard:not(.drag)')].find(el => e.clientY < el.getBoundingClientRect().top + el.offsetHeight / 2);
  kbMove(kDrag, col.dataset.col, after ? after.dataset.id : null); kDrag = null; render();
});

/* ===== Notas: listas de compras e tarefas (lista ou kanban) ===== */
const NOTA_CATS = [['mercado', '🛒', 'Mercado'], ['feira', '🥬', 'Feira'], ['acougue', '🥩', 'Açougue'], ['festa', '🎉', 'Festa'], ['compras', '🛍️', 'Compras'], ['tarefas', '✅', 'Tarefas'], ['outros', '📝', 'Outros']];
const NOTA_ST = [['novo', 'A fazer', '⚪'], ['andamento', 'Em andamento', '🟡'], ['parado', 'Parado', '🔴'], ['feito', 'Feito', '🟢']];
const nCat = k => NOTA_CATS.find(c => c[0] === k) || NOTA_CATS[NOTA_CATS.length - 1];
const nSt = k => NOTA_ST.find(c => c[0] === k) || NOTA_ST[0];
const NT = { view: 'lista', cat: '', kb: '', open: null, addCol: null };
const nId = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function notas() { if (!S.notas) S.notas = Store.get('notas', []); return S.notas; }
function notasSave() { Store.set('notas', S.notas); }

function viewNotas() {
  S.notas = Store.get('notas', []);
  const all = notas(), L = all.filter(l => !NT.cat || l.cat === NT.cat);
  const chips = `<div class="mnav ntchips"><button data-nf="" class="${!NT.cat ? 'on' : ''}">Todas</button>${NOTA_CATS.map(([k, i, n]) => `<button data-nf="${k}" class="${NT.cat === k ? 'on' : ''}">${i} ${n}</button>`).join('')}</div>`;
  const bar = `<div class="ntbar"><div class="seg"><button data-nv="lista" class="${NT.view === 'lista' ? 'on' : ''}">☰ Lista</button><button data-nv="kanban" class="${NT.view === 'kanban' ? 'on' : ''}">▦ Kanban</button></div><button class="btn primary" data-na="newlist">＋ Nova lista</button></div>`;
  if (NT.view === 'kanban') return kbView(bar.replace(/<button class="btn primary" data-na="newlist">[^<]*<\/button>/, ''));
  if (!all.length) return `${bar}<div class="card empty ntempty"><div style="font-size:44px">📝</div><b>Nenhuma lista ainda</b><p class="t-mut">Crie listas de compras do mercado, da feira, do açougue ou de tarefas e marque o que já foi feito.</p><button class="btn primary" data-na="newlist">＋ Criar minha primeira lista</button></div>`;
  return `${bar}${chips}${nLista(L)}`;
}
const nProg = l => { const n = l.itens.length, d = l.itens.filter(i => i.st === 'feito').length; return { n, d, p: n ? Math.round(d / n * 100) : 0 }; };
function nItem(l, i) {
  return `<div class="nit ${i.st === 'feito' ? 'done' : ''}" data-l="${l.id}" data-i="${i.id}"><button class="nck" data-na="tog" aria-label="Marcar como feito"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
    <span class="ntx" data-na="editi"><span class="ntt">${esc(i.txt)}</span></span>${i.st !== 'novo' && i.st !== 'feito' ? `<span class="nst st-${i.st}">${nSt(i.st)[2]} ${nSt(i.st)[1]}</span>` : ''}
    <button class="nbt" data-na="editi" aria-label="Editar">✏️</button><button class="nbt" data-na="deli" aria-label="Excluir">🗑</button></div>`;
}
function nLista(L) {
  if (!L.length) return '<div class="empty">Nenhuma lista nesta categoria.</div>';
  return `<div class="ngrid">${L.map(l => { const [, ico, cn] = nCat(l.cat), p = nProg(l);
    return `<section class="card nlist" data-l="${l.id}"><header class="nlh"><span class="nli">${ico}</span><div class="nlt"><b>${esc(l.titulo)}</b><small>${cn} · ${p.d}/${p.n} feitos${l.share ? ' · 🔗 compartilhada' : ''}</small></div><button class="nbt" data-na="share" aria-label="Compartilhar lista" title="Compartilhar">${l.share ? '🔗' : '📤'}</button><button class="nbt" data-na="editl" aria-label="Editar lista">✏️</button><button class="nbt" data-na="dell" aria-label="Excluir lista">🗑</button></header>
      <div class="bar"><i style="width:${p.p}%"></i></div>
      <div class="nitems">${l.itens.map(i => nItem(l, i)).join('') || '<div class="t-mut" style="padding:10px 4px">Lista vazia. Adicione o primeiro item abaixo.</div>'}</div>
      <form class="nadd" data-l="${l.id}"><input class="inp" placeholder="＋ Adicionar item e tocar Enter" maxlength="120" autocomplete="off"><button class="btn primary sm" type="submit">Adicionar</button></form></section>`; }).join('')}</div>`;
}
const nFind = el => { const lid = el.closest('[data-l]')?.dataset.l, iid = el.closest('[data-i]')?.dataset.i, l = notas().find(x => x.id === lid); return { l, i: l && l.itens.find(x => x.id === iid) }; };
function nSetSt(l, i, st) { i.st = st; notasSave(); render(); }

function nListForm(l) {
  const e = !!l; l = l || { id: nId(), titulo: '', cat: NT.cat || 'mercado', itens: [], criada: new Date().toISOString().slice(0, 10) };
  modal(`<h2>${e ? 'Editar lista' : 'Nova lista'}<button class="x" data-close>×</button></h2>
    <div class="fld"><label>Título da lista</label><input class="inp" id="nlT" maxlength="60" value="${esc(l.titulo)}" placeholder="Ex.: Compras da semana"></div>
    <div class="fld"><label>Categoria</label><div class="ncats">${NOTA_CATS.map(([k, i, n]) => `<button type="button" data-nc="${k}" class="${l.cat === k ? 'on' : ''}">${i}<small>${n}</small></button>`).join('')}</div></div>
    <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="nlS">Salvar</button></div>`);
  document.querySelectorAll('[data-nc]').forEach(b => b.onclick = () => { l.cat = b.dataset.nc; document.querySelectorAll('[data-nc]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#nlS').onclick = () => { const t = $('#nlT').value.trim(); if (!t) return toast('Dê um título à lista'); l.titulo = t; if (!e) notas().unshift(l); notasSave(); NT.kb = l.id; closeModal(); render(); toast(e ? 'Lista atualizada ✔' : 'Lista criada ✔'); };
  setTimeout(() => $('#nlT') && $('#nlT').focus(), 50);
}
function nItemForm(l, i) {
  modal(`<h2>Editar item<button class="x" data-close>×</button></h2>
    <div class="fld"><label>Item</label><input class="inp" id="niT" maxlength="120" value="${esc(i.txt)}"></div>
    <div class="fld"><label>Status</label><div class="nstseg">${NOTA_ST.map(([k, n, ic]) => `<button type="button" data-ns="${k}" class="${i.st === k ? 'on' : ''}">${ic} ${n}</button>`).join('')}</div></div>
    <div class="mact"><button class="btn danger" id="niD">Excluir</button><span style="flex:1"></span><button class="btn" data-close>Cancelar</button><button class="btn primary" id="niS">Salvar</button></div>`);
  let st = i.st; document.querySelectorAll('[data-ns]').forEach(b => b.onclick = () => { st = b.dataset.ns; document.querySelectorAll('[data-ns]').forEach(x => x.classList.toggle('on', x === b)); });
  $('#niS').onclick = () => { const t = $('#niT').value.trim(); if (!t) return toast('Digite o item'); i.txt = t; i.st = st; notasSave(); closeModal(); render(); };
  $('#niD').onclick = () => { l.itens = l.itens.filter(x => x !== i); notasSave(); closeModal(); render(); toast('Item excluído'); };
}
function nDelList(l) {
  modal(`<h2>Excluir lista<button class="x" data-close>×</button></h2><p>Excluir <b>${esc(l.titulo)}</b> e seus ${l.itens.length} itens? Isso não pode ser desfeito.</p><div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn danger" id="ndY">Excluir</button></div>`);
  $('#ndY').onclick = () => { S.notas = notas().filter(x => x !== l); notasSave(); closeModal(); render(); toast('Lista excluída'); };
}
document.addEventListener('click', e => {
  if (S.route !== 'notas') return;
  const f = e.target.closest('[data-nf]'); if (f) { NT.cat = f.dataset.nf; return render(); }
  const v = e.target.closest('[data-nv]'); if (v) { NT.view = v.dataset.nv; return render(); }
  const b = e.target.closest('[data-na]'); if (!b) return; const a = b.dataset.na;
  if (a === 'newlist') return nListForm();
  const { l, i } = nFind(b);
  if (a === 'editl' && l) return nListForm(l);
  if (a === 'dell' && l) return nDelList(l);
  if (a === 'editi' && l && i) return nItemForm(l, i);
  if (a === 'deli' && l && i) { const row = b.closest('.nit'); row.classList.add('out'); return setTimeout(() => { l.itens = l.itens.filter(x => x !== i); notasSave(); render(); }, 260); }
  if (a === 'tog' && l && i) { const row = b.closest('.nit'), done = i.st !== 'feito'; i.st = done ? 'feito' : 'novo'; notasSave(); row.classList.toggle('done', done); row.classList.toggle('pop', done);
    const p = nProg(l), sec = row.closest('.nlist'); sec.querySelector('.bar i').style.width = p.p + '%'; sec.querySelector('.nlt small').textContent = `${nCat(l.cat)[2]} · ${p.d}/${p.n} feitos`; if (done && p.n && p.d === p.n) toast('Lista concluída! 🎉'); return; }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('.nadd'); if (!f) return; e.preventDefault(); const inp = f.querySelector('input'), t = inp.value.trim(), l = notas().find(x => x.id === f.dataset.l); if (!t || !l) return;
  l.itens.push({ id: nId(), txt: t, st: 'novo' }); notasSave(); render(); const again = document.querySelector(`.nadd[data-l="${l.id}"] input`); again && again.focus();
});

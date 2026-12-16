/* Compartilhar listas de Notas por link (quem recebe não precisa de conta). Dados: shares/{chave} no Firestore. */
const SH_DEV = Math.random().toString(36).slice(2, 8), SH = { unsub: {}, t: {}, cb: {} };
const shOn = () => typeof FB !== "undefined" && !!(FB.user && FB.db);
const shKey = () => { const a = new Uint8Array(24); crypto.getRandomValues(a); return [...a].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); };
const shUrl = k => new URL('c.html', location.href).href.split('#')[0] + '#' + k;
const shRef = k => FB.db.collection('shares').doc(k);
const shItens = l => l.itens.map(i => ({ id: i.id, txt: i.txt, st: i.st || 'novo', by: i.by || '' }));

/* manda alterações locais da lista compartilhada (um pouco depois da última mudança) */
function shPush(l) {
  if (!l.share || !shOn()) return; clearTimeout(SH.t[l.id]);
  SH.t[l.id] = setTimeout(() => shRef(l.share.key).update({ titulo: l.titulo, cat: l.cat, modo: l.share.modo, itens: shItens(l), upd: Date.now(), by: SH_DEV }).catch(() => { }), 450);
}
const _notasSave = notasSave;
notasSave = function () { _notasSave(); notas().forEach(shPush); };

/* recebe alterações de quem colabora */
function shListen() {
  if (!shOn()) return;
  notas().filter(l => l.share && !SH.unsub[l.share.key]).forEach(l => {
    const key = l.share.key;
    SH.unsub[key] = shRef(key).onSnapshot(SH.cb[key] = s => {
      const cur = notas().find(x => x.share && x.share.key === key); if (!cur) return;
      if (!s.exists) { delete cur.share; _notasSave(); SH.unsub[key](); delete SH.unsub[key]; return; }
      const d = s.data(), mine = d.by === SH_DEV; cur.share.n = Object.keys(d.membros || {}).length;
      if (!mine && JSON.stringify(shItens(cur)) !== JSON.stringify(d.itens || [])) {
        cur.itens = (d.itens || []).map(i => ({ id: i.id, txt: i.txt, st: i.st || 'novo', by: i.by || '' })); _notasSave();
        if (S.route === 'notas' && !document.querySelector('#modalRoot .ov') && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.value)) render();
      }
    }, () => { });
  });
}
const _viewNotas = viewNotas;
viewNotas = function () { const h = _viewNotas(); setTimeout(shListen, 300); return h; };

function shModal(l) {
  const s = l.share;
  if (!s) {
    modal(`<h2>📤 Compartilhar “${esc(l.titulo)}”<button class="x" data-close>×</button></h2>
    <p class="t-mut">Qualquer pessoa com o link abre a lista no navegador, <b>sem instalar nada e sem criar conta</b>, e vê tudo atualizado na hora.</p>
    <div class="shmodo"><label class="on"><input type="radio" name="shm" value="edit" checked><b>✏️ Pode editar</b><small>Marca, adiciona e remove itens</small></label><label><input type="radio" name="shm" value="view"><b>👁️ Só ver</b><small>Acompanha sem mexer</small></label></div>
    <p class="t-mut" style="font-size:12px">Quem tiver o link consegue abrir: envie só para quem você confia. Você pode parar de compartilhar quando quiser.</p>
    <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="shGo">Criar link</button></div>`);
    document.querySelectorAll('.shmodo label').forEach(lb => lb.onclick = () => document.querySelectorAll('.shmodo label').forEach(x => x.classList.toggle('on', x === lb)));
    $('#shGo').onclick = async () => {
      if (!shOn()) return toast('Entre na sua conta para compartilhar');
      const modo = document.querySelector('[name=shm]:checked').value, key = shKey(); $('#shGo').disabled = true;
      try { await shRef(key).set({ owner: FB.user.uid, titulo: l.titulo, cat: l.cat, modo, itens: shItens(l), upd: Date.now(), by: SH_DEV, membros: {} }); }
      catch (e) { $('#shGo').disabled = false; return toast('Não foi possível criar o link. Verifique se as regras do Firestore foram publicadas.'); }
      l.share = { key, modo, n: 0 }; _notasSave(); shListen(); render(); shModal(l);
    };
    return;
  }
  const url = shUrl(s.key), msg = `Colabore comigo na lista "${l.titulo}" (Controlei7): ${url}`;
  modal(`<h2>🔗 Lista compartilhada<button class="x" data-close>×</button></h2>
  <p class="t-mut" style="margin-top:-6px"><b>${esc(l.titulo)}</b> · ${s.n || 0} ${s.n === 1 ? 'pessoa entrou' : 'pessoas entraram'}</p>
  <div class="shmodo"><label class="${s.modo === 'edit' ? 'on' : ''}"><input type="radio" name="shm" value="edit" ${s.modo === 'edit' ? 'checked' : ''}><b>✏️ Pode editar</b><small>Marca, adiciona e remove</small></label><label class="${s.modo === 'view' ? 'on' : ''}"><input type="radio" name="shm" value="view" ${s.modo === 'view' ? 'checked' : ''}><b>👁️ Só ver</b><small>Acompanha sem mexer</small></label></div>
  <div class="shurl"><span>🔗</span><input class="inp" readonly value="${url}" id="shU"></div>
  <div class="fr"><button class="btn" id="shCp">📋 Copiar link</button><a class="btn" id="shWa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">💬 WhatsApp</a></div>
  <div class="mact"><button class="btn danger" id="shStop">Parar de compartilhar</button><button class="btn primary" data-close>Pronto</button></div>`);
  document.querySelectorAll('[name=shm]').forEach(r => r.onchange = async () => { l.share.modo = r.value; _notasSave(); document.querySelectorAll('.shmodo label').forEach(x => x.classList.toggle('on', x.contains(r))); try { await shRef(s.key).update({ modo: r.value, upd: Date.now(), by: SH_DEV }); toast(r.value === 'edit' ? 'Agora quem tem o link pode editar' : 'Agora o link é só para ver'); } catch (e) { toast('Não foi possível mudar'); } });
  $('#shCp').onclick = async () => { try { await navigator.clipboard.writeText(url); } catch (e) { $('#shU').select(); document.execCommand('copy'); } toast('Link copiado ✔'); };
  $('#shU').onclick = e => e.target.select();
  $('#shStop').onclick = async () => { if (!confirm('Parar de compartilhar? O link deixa de funcionar para todos.')) return; try { await shRef(s.key).delete(); } catch (e) { } if (SH.unsub[s.key]) { SH.unsub[s.key](); delete SH.unsub[s.key]; } delete l.share; _notasSave(); closeModal(); render(); toast('Compartilhamento encerrado'); };
}
document.addEventListener('click', e => { const b = e.target.closest('[data-na="share"]'); if (!b) return; const l = notas().find(x => x.id === (b.closest('[data-l]') || {}).dataset?.l); if (l) shModal(l); });

/* ===== Kanban compartilhado (cartões sem imagens/anexos pesados) ===== */
const kbPay = B => ({ cols: B.cols, cards: B.cards.map(c => { const { capaImg, anx, ...r } = c; return JSON.parse(JSON.stringify(r)); }) });
function kbPush(B) {
  if (!B.share || !shOn()) return; clearTimeout(SH.t[B.id]);
  SH.t[B.id] = setTimeout(() => shRef(B.share.key).update({ titulo: B.nome, modo: B.share.modo, itens: kbPay(B), upd: Date.now(), by: SH_DEV }).catch(() => { }), 450);
}
window.kbHook = () => { if (S.kanban) S.kanban.boards.forEach(kbPush); };
function kbListen() {
  if (!shOn() || !S.kanban) return;
  S.kanban.boards.filter(b => b.share && !SH.unsub[b.share.key]).forEach(b => {
    const key = b.share.key;
    SH.unsub[key] = shRef(key).onSnapshot(SH.cb[key] = s => {
      const cur = (S.kanban || kbD()).boards.find(x => x.share && x.share.key === key); if (!cur) return;
      if (!s.exists) { delete cur.share; Store.set('kanban', S.kanban); SH.unsub[key](); delete SH.unsub[key]; return; }
      const d = s.data(); cur.share.n = Object.keys(d.membros || {}).length;
      if (d.by !== SH_DEV && d.itens && d.itens.cards && JSON.stringify(kbPay(cur)) !== JSON.stringify(d.itens)) {
        const old = {}; cur.cards.forEach(c => old[c.id] = c);
        cur.cols = d.itens.cols; cur.cards = d.itens.cards.map(c => { const o = old[c.id]; return o ? { ...c, ...(o.capaImg ? { capaImg: o.capaImg } : {}), ...(o.anx ? { anx: o.anx } : {}) } : c; });
        Store.set('kanban', S.kanban);
        if (S.route === 'notas' && !document.querySelector('#modalRoot .ov') && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.value)) render();
      }
    }, () => { });
  });
}
const _kbView = kbView;
kbView = function (bar) { const h = _kbView(bar); setTimeout(kbListen, 300); return h; };

function kbShareModal(B) {
  const s = B.share;
  if (!s) {
    modal(`<h2>📤 Compartilhar quadro “${esc(B.nome)}”<button class="x" data-close>×</button></h2>
    <p class="t-mut">Qualquer pessoa com o link abre o quadro no navegador, <b>sem instalar nada e sem criar conta</b>, e acompanha as mudanças na hora.</p>
    <div class="shmodo"><label class="on"><input type="radio" name="shm" value="edit" checked><b>✏️ Pode editar</b><small>Move, cria e comenta cartões</small></label><label><input type="radio" name="shm" value="view"><b>👁️ Só ver</b><small>Acompanha sem mexer</small></label></div>
    <p class="t-mut" style="font-size:12px">Capas com imagem e anexos ficam só com você; o resto do cartão é compartilhado. Envie o link só para quem você confia.</p>
    <div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="shGo">Criar link</button></div>`);
    document.querySelectorAll('.shmodo label').forEach(lb => lb.onclick = () => document.querySelectorAll('.shmodo label').forEach(x => x.classList.toggle('on', x === lb)));
    $('#shGo').onclick = async () => {
      if (!shOn()) return toast('Entre na sua conta para compartilhar');
      const modo = document.querySelector('[name=shm]:checked').value, key = shKey(); $('#shGo').disabled = true;
      try { await shRef(key).set({ owner: FB.user.uid, tipo: 'kanban', titulo: B.nome, modo, itens: kbPay(B), upd: Date.now(), by: SH_DEV, membros: {} }); }
      catch (e) { $('#shGo').disabled = false; return toast('Não foi possível criar o link. Verifique as regras do Firestore.'); }
      B.share = { key, modo, n: 0 }; Store.set('kanban', S.kanban); kbListen(); render(); kbShareModal(B);
    };
    return;
  }
  const url = shUrl(s.key), msg = `Colabore comigo no quadro "${B.nome}" (Controlei7): ${url}`;
  modal(`<h2>🔗 Quadro compartilhado<button class="x" data-close>×</button></h2>
  <p class="t-mut" style="margin-top:-6px"><b>${esc(B.nome)}</b> · ${s.n || 0} ${s.n === 1 ? 'pessoa entrou' : 'pessoas entraram'}</p>
  <div class="shmodo"><label class="${s.modo === 'edit' ? 'on' : ''}"><input type="radio" name="shm" value="edit" ${s.modo === 'edit' ? 'checked' : ''}><b>✏️ Pode editar</b><small>Move, cria e comenta</small></label><label class="${s.modo === 'view' ? 'on' : ''}"><input type="radio" name="shm" value="view" ${s.modo === 'view' ? 'checked' : ''}><b>👁️ Só ver</b><small>Acompanha sem mexer</small></label></div>
  <div class="shurl"><span>🔗</span><input class="inp" readonly value="${url}" id="shU"></div>
  <div class="fr"><button class="btn" id="shCp">📋 Copiar link</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">💬 WhatsApp</a></div>
  <div class="mact"><button class="btn danger" id="shStop">Parar de compartilhar</button><button class="btn primary" data-close>Pronto</button></div>`);
  document.querySelectorAll('[name=shm]').forEach(r => r.onchange = async () => { B.share.modo = r.value; Store.set('kanban', S.kanban); document.querySelectorAll('.shmodo label').forEach(x => x.classList.toggle('on', x.contains(r))); try { await shRef(s.key).update({ modo: r.value, upd: Date.now(), by: SH_DEV }); toast(r.value === 'edit' ? 'Agora quem tem o link pode editar' : 'Agora o link é só para ver'); } catch (e) { toast('Não foi possível mudar'); } });
  $('#shCp').onclick = async () => { try { await navigator.clipboard.writeText(url); } catch (e) { $('#shU').select(); document.execCommand('copy'); } toast('Link copiado ✔'); };
  $('#shU').onclick = e => e.target.select();
  $('#shStop').onclick = async () => { if (!confirm('Parar de compartilhar? O link deixa de funcionar para todos.')) return; try { await shRef(s.key).delete(); } catch (e) { } if (SH.unsub[s.key]) { SH.unsub[s.key](); delete SH.unsub[s.key]; } delete B.share; Store.set('kanban', S.kanban); closeModal(); render(); toast('Compartilhamento encerrado'); };
}
document.addEventListener('click', e => { const b = e.target.closest('[data-kc="bshare"]'); if (b) kbShareModal(kbB()); });

/* garante que as escutas ao vivo existam mesmo se o login terminar depois de abrir a tela, e ressincroniza ao voltar para a aba */
setInterval(() => { try { shListen(); kbListen(); } catch (e) { } }, 4000);
/* atualização automática invisível: a cada 6 s (só com a tela aberta) busca no servidor o que os convidados mudaram */
setInterval(() => {
  if (document.visibilityState !== 'visible' || !shOn()) return;
  Object.keys(SH.cb).forEach(k => { shRef(k).get({ source: 'server' }).then(SH.cb[k]).catch(() => { }); });
}, 6000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && shOn()) Object.keys(SH.cb).forEach(k => shRef(k).get({ source: 'server' }).then(SH.cb[k]).catch(() => { })); });

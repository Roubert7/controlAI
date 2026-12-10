/* ===== Campo de lista com busca (🔍): vale para TODOS os <select> longos do app, sem mexer em cada tela =====
   Regras: select com ≥ PK_MIN opções abre uma folha com campo de busca; use data-nosearch para desligar. */
const PK_MIN = 14;
const pkNorm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const pkOk = s => s && s.tagName === 'SELECT' && !s.multiple && !s.disabled && !s.hasAttribute('data-nosearch') && s.options.length >= PK_MIN;
function pkClose() { const o = document.getElementById('spk'); if (o) { o.remove(); document.body.classList.remove('spk-open'); } }
function pkOpen(sel) {
  pkClose(); const lab = (sel.closest('.fld') || {}).querySelector ? ((sel.closest('.fld').querySelector('label') || {}).textContent || '') : '';
  const items = []; let grp = '';
  [...sel.children].forEach(ch => { if (ch.tagName === 'OPTGROUP') { [...ch.children].forEach(o => items.push({ o, g: ch.label })); } else items.push({ o: ch, g: '' }); });
  const el = document.createElement('div'); el.id = 'spk'; el.className = 'spk';
  el.innerHTML = `<div class="spk-box" role="dialog" aria-label="Escolher"><div class="spk-hd"><b>${esc(lab || 'Escolher')}</b><button type="button" class="spk-x" aria-label="Fechar">×</button></div>
    <div class="spk-s"><span>🔍</span><input type="search" class="inp" placeholder="Digite para buscar…" autocomplete="off" enterkeyhint="search"><button type="button" class="spk-c" hidden aria-label="Limpar">×</button></div>
    <div class="spk-l" role="listbox"></div></div>`;
  document.body.appendChild(el); document.body.classList.add('spk-open');
  const inp = el.querySelector('input'), list = el.querySelector('.spk-l'), clr = el.querySelector('.spk-c');
  const draw = () => {
    const q = pkNorm(inp.value.trim()); clr.hidden = !q; let last = null, n = 0, html = '';
    items.forEach(({ o, g }, i) => {
      if (o.disabled) return; const t = o.textContent; if (q && !pkNorm(t).includes(q)) return;
      if (g && g !== last) { html += `<div class="spk-g">${esc(g)}</div>`; last = g; }
      html += `<button type="button" class="spk-i ${o.value === sel.value ? 'on' : ''}" data-i="${i}" role="option"><span>${esc(t) || '—'}</span><i>${o.value === sel.value ? '✔' : ''}</i></button>`; n++;
    });
    list.innerHTML = html || '<div class="empty" style="padding:18px">Nada encontrado para essa busca.</div>';
    if (!q) { const on = list.querySelector('.on'); on && on.scrollIntoView({ block: 'center' }); } else list.scrollTop = 0;
  };
  const pick = i => { const { o } = items[i]; sel.value = o.value; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); pkClose(); sel.focus({ preventScroll: true }); };
  inp.oninput = draw; clr.onclick = () => { inp.value = ''; draw(); inp.focus(); };
  list.onclick = e => { const b = e.target.closest('[data-i]'); if (b) pick(+b.dataset.i); };
  el.onclick = e => { if (e.target === el || e.target.closest('.spk-x')) pkClose(); };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const f = list.querySelector('[data-i]'); f && pick(+f.dataset.i); } };
  draw(); setTimeout(() => inp.focus(), 60);
}
/* captura antes do seletor nativo do navegador */
document.addEventListener('mousedown', e => { const s = e.target.closest('select'); if (pkOk(s)) { e.preventDefault(); } }, true);
document.addEventListener('click', e => { const s = e.target.closest('select'); if (pkOk(s)) { e.preventDefault(); e.stopPropagation(); pkOpen(s); } }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.getElementById('spk')) { e.stopPropagation(); pkClose(); return; }
  const s = document.activeElement; if (pkOk(s) && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && !document.getElementById('spk')) { e.preventDefault(); pkOpen(s); }
}, true);

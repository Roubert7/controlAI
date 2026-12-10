/* ===== Arcade secreto: Tetris, Cobrinha e Jogo do 24 (pontos viram XP) ===== */
let ARCID = 0;
const alive0 = () => !!document.getElementById('arcCv') || !!document.getElementById('arc24');
function openArcade() {
  ARCID++;
  const g = G();
  modal(`<h2>🕹️ Arcade secreto<button class="x" data-close>×</button></h2><p class="t-mut" style="margin-bottom:12px">Jogue e ganhe XP (máx. 150 por dia). Recordes: 🧱 ${g.hi.tetris || 0} · 🐍 ${g.hi.snake || 0} · 🔢 ${g.solved24} resolvidos</p>
  <div id="arc"><div class="arcmenu"><button class="btn big" data-g="tetris">🧱 Tetris</button><button class="btn big" data-g="snake">🐍 Cobrinha</button><button class="btn big" data-g="g24">🔢 Jogo do 24</button></div></div>`);
  $('#arc').onclick = e => { const b = e.target.closest('[data-g]'); if (b) ({ tetris: gTetris, snake: gSnake, g24: game24 })[b.dataset.g](); };
}
function arcEnd(kind, score, label) {
  const pts = gAward(kind === 'tetris' ? Math.floor(score / 50) : kind === 'snake' ? score * 2 : score * 8); gGame(kind, kind === 'g24' ? 0 : score);
  const r = $('#arcRes'); if (r) r.innerHTML = `<b>${label}</b> ${pts ? `· <span class="t-green">+${pts} XP</span>` : '· <span class="t-mut">limite diário de XP atingido</span>'} <button class="btn sm primary" data-again>Jogar de novo</button> <button class="btn sm" data-back>Menu</button>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-back]')) openArcade(); });

/* ---------- Tetris ---------- */
const TET = { I: [[1, 1, 1, 1]], O: [[1, 1], [1, 1]], T: [[0, 1, 0], [1, 1, 1]], S: [[0, 1, 1], [1, 1, 0]], Z: [[1, 1, 0], [0, 1, 1]], J: [[1, 0, 0], [1, 1, 1]], L: [[0, 0, 1], [1, 1, 1]] };
const TCOL = { I: '#22d3ee', O: '#facc15', T: '#a855f7', S: '#22c55e', Z: '#ef4444', J: '#3b82f6', L: '#f97316' };
function gTetris() {
  const my = ++ARCID, alive = () => my === ARCID && !!document.getElementById('arcCv'); 
  $('#arc').innerHTML = `<div class="arcwrap"><canvas id="arcCv" width="240" height="480"></canvas><div class="arcside"><div class="arcsc">Pontos<b id="arcS">0</b></div><div class="arcsc">Linhas<b id="arcL">0</b></div><div id="arcRes"></div></div></div>
  <div class="pad"><button data-k="left">◀</button><button data-k="rot">⟳</button><button data-k="right">▶</button><button data-k="down">▼</button><button data-k="drop">⏬</button></div>`;
  const W = 10, H = 20, C = 24, cv = $('#arcCv'), x = cv.getContext('2d'); let b = Array.from({ length: H }, () => Array(W).fill('')), score = 0, lines = 0, over = false, p, timer;
  const mk = () => { const k = Object.keys(TET)[Math.random() * 7 | 0]; return { k, m: TET[k].map(r => r.slice()), x: 3, y: 0 }; };
  const hit = (q, dx = 0, dy = 0, m = q.m) => m.some((r, yy) => r.some((v, xx) => v && (q.x + xx + dx < 0 || q.x + xx + dx >= W || q.y + yy + dy >= H || (q.y + yy + dy >= 0 && b[q.y + yy + dy][q.x + xx + dx]))));
  const rot = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  const draw = () => {
    x.fillStyle = '#0b0f0c'; x.fillRect(0, 0, 240, 480); x.strokeStyle = '#ffffff10'; for (let i = 1; i < W; i++) { x.beginPath(); x.moveTo(i * C, 0); x.lineTo(i * C, 480); x.stroke(); }
    const cell = (cx, cy, col) => { x.fillStyle = col; x.fillRect(cx * C + 1, cy * C + 1, C - 2, C - 2); };
    b.forEach((r, yy) => r.forEach((v, xx) => v && cell(xx, yy, v))); p.m.forEach((r, yy) => r.forEach((v, xx) => v && cell(p.x + xx, p.y + yy, TCOL[p.k])));
    $('#arcS').textContent = score; $('#arcL').textContent = lines;
  };
  const lock = () => {
    p.m.forEach((r, yy) => r.forEach((v, xx) => { if (v && p.y + yy >= 0) b[p.y + yy][p.x + xx] = TCOL[p.k]; }));
    const keep = b.filter(r => r.some(v => !v)), n = H - keep.length; if (n) { b = Array.from({ length: n }, () => Array(W).fill('')).concat(keep); lines += n; score += [0, 100, 300, 500, 800][n]; }
    p = mk(); if (hit(p)) { over = true; clearTimeout(timer); draw(); arcEnd('tetris', score, `Fim de jogo: ${score} pontos`); }
  };
  const down = () => { if (!hit(p, 0, 1)) p.y++; else lock(); };
  const act = k => {
    if (over) return;
    if (k === 'left' && !hit(p, -1)) p.x--; else if (k === 'right' && !hit(p, 1)) p.x++; else if (k === 'down') { down(); score++; }
    else if (k === 'rot') { const m = rot(p.m); if (!hit(p, 0, 0, m)) p.m = m; else if (!hit(p, -1, 0, m)) { p.x--; p.m = m; } else if (!hit(p, 1, 0, m)) { p.x++; p.m = m; } }
    else if (k === 'drop') { while (!hit(p, 0, 1)) { p.y++; score += 2; } lock(); }
    draw();
  };
  const loop = () => { if (!alive()) return document.removeEventListener('keydown', kd); if (!over) { down(); draw(); timer = setTimeout(loop, Math.max(110, 650 - lines * 22)); } };
  const kd = e => { if (!alive()) return document.removeEventListener('keydown', kd); const m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'rot', ' ': 'drop' }[e.key]; if (m) { e.preventDefault(); act(m); } };
  document.addEventListener('keydown', kd);
  $('#arc').querySelector('.pad').onclick = e => { const bt = e.target.closest('[data-k]'); if (bt) act(bt.dataset.k); };
  $('#arc').onclick = e => { if (e.target.closest('[data-again]')) { document.removeEventListener('keydown', kd); gTetris(); } else if (e.target.closest('[data-back]')) { document.removeEventListener('keydown', kd); openArcade(); } };
  p = mk(); draw(); timer = setTimeout(loop, 650);
}

/* ---------- Cobrinha ---------- */
function gSnake() {
  const my = ++ARCID, alive = () => my === ARCID && !!document.getElementById('arcCv'); 
  $('#arc').innerHTML = `<div class="arcwrap"><canvas id="arcCv" width="320" height="320"></canvas><div class="arcside"><div class="arcsc">Maçãs<b id="arcS">0</b></div><div id="arcRes"></div></div></div>
  <div class="pad"><button data-k="L">◀</button><button data-k="U">▲</button><button data-k="D">▼</button><button data-k="R">▶</button></div>`;
  const N = 20, C = 16, x = $('#arcCv').getContext('2d'); let s = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], d = { x: 1, y: 0 }, nd = d, f, sc = 0, over = false, timer;
  const food = () => { do f = { x: Math.random() * N | 0, y: Math.random() * N | 0 }; while (s.some(c => c.x === f.x && c.y === f.y)); }; food();
  const dir = { L: { x: -1, y: 0 }, R: { x: 1, y: 0 }, U: { x: 0, y: -1 }, D: { x: 0, y: 1 } };
  const turn = k => { const n = dir[k]; if (n && !(n.x === -d.x && n.y === -d.y)) nd = n; };
  const draw = () => { x.fillStyle = '#0b0f0c'; x.fillRect(0, 0, 320, 320); x.fillStyle = '#ef4444'; x.beginPath(); x.arc(f.x * C + 8, f.y * C + 8, 6, 0, 7); x.fill(); s.forEach((c, i) => { x.fillStyle = i ? '#22c55e' : '#86efac'; x.fillRect(c.x * C + 1, c.y * C + 1, C - 2, C - 2); }); $('#arcS').textContent = sc; };
  const step = () => {
    if (!alive()) return document.removeEventListener('keydown', kd); d = nd; const h = { x: s[0].x + d.x, y: s[0].y + d.y };
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || s.some(c => c.x === h.x && c.y === h.y)) { over = true; draw(); return arcEnd('snake', sc, `Fim de jogo: ${sc} maçãs`); }
    s.unshift(h); if (h.x === f.x && h.y === f.y) { sc++; food(); } else s.pop(); draw(); timer = setTimeout(step, Math.max(60, 140 - sc * 4));
  };
  const kd = e => { if (!alive()) return document.removeEventListener('keydown', kd); const m = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (m) { e.preventDefault(); turn(m); } };
  document.addEventListener('keydown', kd);
  $('#arc').querySelector('.pad').onclick = e => { const bt = e.target.closest('[data-k]'); if (bt) turn(bt.dataset.k); };
  let t0; const cv = $('#arcCv'); cv.ontouchstart = e => { t0 = e.touches[0]; }; cv.ontouchend = e => { if (!t0) return; const t = e.changedTouches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY; if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); };
  $('#arc').onclick = e => { if (e.target.closest('[data-again]')) { document.removeEventListener('keydown', kd); gSnake(); } else if (e.target.closest('[data-back]')) { document.removeEventListener('keydown', kd); openArcade(); } };
  draw(); timer = setTimeout(step, 500);
}

/* ---------- Jogo do 24 (frações exatas) ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const R = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
const rOp = (a, o, b) => o === '+' ? R(a.n * b.d + b.n * a.d, a.d * b.d) : o === '−' ? R(a.n * b.d - b.n * a.d, a.d * b.d) : o === '×' ? R(a.n * b.n, a.d * b.d) : (b.n ? R(a.n * b.d, a.d * b.n) : null);
const rTxt = r => r.d === 1 ? String(r.n) : `${r.n}/${r.d}`;
function solv24(a) { if (a.length === 1) return a[0].n === 24 * a[0].d; for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) { if (i === j) continue; for (const o of ['+', '−', '×', '÷']) { const v = rOp(a[i], o, a[j]); if (!v) continue; if (solv24(a.filter((_, k) => k !== i && k !== j).concat([v]))) return true; } } return false; }
function game24() {
  let cards, hist, sel = null, op = null, solved = 0;
  const newPuzzle = () => { let a; do a = [1, 2, 3, 4].map(() => R(1 + Math.random() * 9 | 0)); while (!solv24(a)); cards = a; hist = []; sel = op = null; };
  const draw = (msg = '') => {
    $('#arc').innerHTML = `<div id="arc24"><p class="t-mut" style="text-align:center;margin-bottom:8px">Combine os 4 números com + − × ÷ para chegar a <b>24</b>. Resolvidos agora: <b>${solved}</b></p>
    <div class="cards24">${cards.map((c, i) => `<button class="c24 ${sel === i ? 'on' : ''}" data-c="${i}">${rTxt(c)}</button>`).join('')}</div>
    <div class="ops24">${['+', '−', '×', '÷'].map(o => `<button class="o24 ${op === o ? 'on' : ''}" data-o="${o}">${o}</button>`).join('')}</div>
    <div class="t-mut" style="text-align:center;min-height:22px;margin:8px 0">${msg}</div>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn sm" data-a="undo">↩ Desfazer</button><button class="btn sm" data-a="reset">⟲ Recomeçar</button><button class="btn sm" data-a="skip">⏭ Pular</button><button class="btn sm primary" data-a="end">Encerrar e pontuar</button></div></div>`;
    $('#arc24').onclick = e => {
      const c = e.target.closest('[data-c]'), o = e.target.closest('[data-o]'), a = e.target.closest('[data-a]');
      if (c) { const i = +c.dataset.c; if (sel === null) { sel = i; draw(); } else if (sel === i) { sel = null; draw(); } else if (op) { const v = rOp(cards[sel], op, cards[i]); if (!v) return draw('Divisão por zero! 🙈'); hist.push(cards); cards = cards.filter((_, k) => k !== sel && k !== i).concat([v]); sel = op = null;
          if (cards.length === 1) { if (cards[0].n === 24 * cards[0].d) { solved++; const g = G(); g.solved24++; Gset(g); newPuzzle(); return draw('🎉 Isso! Próximo desafio:'); } return draw(`Deu ${rTxt(cards[0])}. Desfaça ou recomece.`); } draw(); } else { sel = i; draw('Escolha uma operação'); } }
      else if (o) { op = op === o.dataset.o ? null : o.dataset.o; draw(); }
      else if (a) { const k = a.dataset.a; if (k === 'undo' && hist.length) { cards = hist.pop(); sel = op = null; draw(); } else if (k === 'reset' && hist.length) { cards = hist[0]; hist = []; sel = op = null; draw(); } else if (k === 'skip') { newPuzzle(); draw('Pulou!'); } else if (k === 'end') { $('#arc24').innerHTML = '<div id="arcRes" style="text-align:center;padding:24px"></div>'; arcEnd('g24', solved, `${solved} desafio${solved === 1 ? '' : 's'} resolvido${solved === 1 ? '' : 's'}`); } }
    };
  };
  newPuzzle(); draw(); gGame('g24', 0);
  $('#arc').onclick = e => { if (e.target.closest('[data-again]')) { solved = 0; newPuzzle(); draw(); } else if (e.target.closest('[data-back]')) openArcade(); };
}

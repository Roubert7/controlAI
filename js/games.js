/* ===== Arcade: tela própria com Tetris, Cobrinha e Jogo do 24 (pontos viram XP) ===== */
let ARCID = 0;
const ARC = { paused: false, cur: null };
const openArcade = () => { location.hash = 'jogos'; };
const arcAlive = my => my === ARCID && !!document.getElementById('arc');
function viewJogos() { setTimeout(arcMenu, 0); return '<div id="arc"></div>'; }
function arcMenu() {
  const a = $('#arc'); if (!a) return; ARCID++; ARC.paused = false; const g = G();
  a.innerHTML = `<div class="gmenu"><div class="gmhero"><span>🕹️</span><div><b>Arcade</b><small>Jogue para relaxar e ganhe XP (máx. 150 por dia)</small></div></div>
  <button class="gcard t" data-g="tetris"><i>🧱</i><div><b>Tetris</b><small>Encaixe as peças e limpe linhas</small></div><em>Recorde<br><b>${g.hi.tetris || 0}</b></em></button>
  <button class="gcard s" data-g="snake"><i>🐍</i><div><b>Cobrinha</b><small>Pegue as maçãs sem bater</small></div><em>Recorde<br><b>${g.hi.snake || 0}</b></em></button>
  <button class="gcard n" data-g="g24"><i>🔢</i><div><b>Jogo do 24</b><small>Combine 4 números para chegar a 24</small></div><em>Resolvidos<br><b>${g.solved24 || 0}</b></em></button></div>`;
}
/* estrutura comum de um jogo: barra, placar, palco com canvas e comandos */
function arcShell(title, stats, ratio, pad) {
  $('#arc').innerHTML = `<div class="gm"><div class="gmbar"><button class="gmb" data-back>‹ Jogos</button><b class="gmt">${title}</b><button class="gmb" data-pause aria-label="Pausar">⏸</button></div><div class="gmhud">${stats}</div>
  <div class="gmstage" id="gmStage"><canvas id="arcCv"></canvas><div class="gmov" id="gmOv" hidden></div></div>${pad || ''}</div>`;
  const fit = () => { const s = $('#gmStage'), cv = $('#arcCv'); if (!s || !cv) return removeEventListener('resize', fit); const w = Math.min(s.clientWidth, s.clientHeight * ratio); cv.style.width = w + 'px'; cv.style.height = w / ratio + 'px'; };
  addEventListener('resize', fit); requestAnimationFrame(fit); setTimeout(fit, 120);
}
const arcOver = html => { const o = $('#gmOv'); if (o) { o.innerHTML = html; o.hidden = false; } };
function arcEnd(kind, score, label) {
  const pts = gAward(kind === 'tetris' ? Math.floor(score / 50) : kind === 'snake' ? score * 2 : score * 8); gGame(kind, kind === 'g24' ? 0 : score);
  const hi = G().hi[kind] || 0;
  arcOver(`<div class="gmend"><div class="e">${kind !== 'g24' && score >= hi && score ? '🏆' : '🎮'}</div><h3>Fim de jogo</h3><p>${label}</p><p class="xp">${pts ? '+' + pts + ' XP' : 'Limite diário de XP atingido'}</p>${kind !== 'g24' ? `<small>Recorde: ${hi}</small>` : ''}<div><button class="btn primary" data-again>Jogar de novo</button><button class="btn" data-back>Menu</button></div></div>`);
}
document.addEventListener('click', e => {
  if (!e.target.closest('#arc')) return;
  const g = e.target.closest('[data-g]'); if (g) { ARC.paused = false; return ({ tetris: gTetris, snake: gSnake, g24: game24 })[g.dataset.g](); }
  if (e.target.closest('[data-back]')) return arcMenu();
  if (e.target.closest('[data-again]')) { ARC.paused = false; return ARC.cur && ARC.cur(); }
  const p = e.target.closest('[data-pause]'); if (p) { ARC.paused = !ARC.paused; const bt = document.querySelector('.gmbar [data-pause]'); if (bt) bt.textContent = ARC.paused ? '▶' : '⏸'; if (ARC.paused) arcOver('<div class="gmend"><div class="e">⏸</div><h3>Pausado</h3><div><button class="btn primary" data-pause>Continuar</button></div></div>'); else { const o = $('#gmOv'); if (o) o.hidden = true; } }
});
/* desenho */
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function block(x, cx, cy, s, col, alpha = 1) {
  const a = cx * s, b = cy * s; x.globalAlpha = alpha; const gr = x.createLinearGradient(0, b, 0, b + s); gr.addColorStop(0, col); gr.addColorStop(1, col + 'aa');
  x.fillStyle = gr; rr(x, a + 1.5, b + 1.5, s - 3, s - 3, s * .2); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; rr(x, a + 4, b + 4, s - 8, Math.max(2, s * .16), 2); x.fill(); x.globalAlpha = 1;
}
const padHold = (el, fn, rep) => { let t; const stop = () => { clearInterval(t); t = null; }; el.onpointerdown = e => { e.preventDefault(); fn(); if (rep) t = setInterval(fn, 110); }; ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el['on' + ev] = stop); };

/* ---------- Tetris ---------- */
const TET = { I: [[1, 1, 1, 1]], O: [[1, 1], [1, 1]], T: [[0, 1, 0], [1, 1, 1]], S: [[0, 1, 1], [1, 1, 0]], Z: [[1, 1, 0], [0, 1, 1]], J: [[1, 0, 0], [1, 1, 1]], L: [[0, 0, 1], [1, 1, 1]] };
const TCOL = { I: '#22d3ee', O: '#facc15', T: '#a855f7', S: '#22c55e', Z: '#ef4444', J: '#3b82f6', L: '#f97316' };
function gTetris() {
  ARC.cur = gTetris; const my = ++ARCID, alive = () => arcAlive(my), hi = G().hi.tetris || 0;
  arcShell('🧱 Tetris', `<div><small>Pontos</small><b id="arcS">0</b></div><div><small>Linhas</small><b id="arcL">0</b></div><div><small>Nível</small><b id="arcV">1</b></div><div><small>Recorde</small><b>${hi}</b></div><div class="nx"><small>Próxima</small><canvas id="arcNx" width="64" height="40"></canvas></div>`, .5,
    `<div class="pad"><button data-k="left">◀</button><button data-k="rot">⟳</button><button data-k="down">▼</button><button data-k="right">▶</button><button data-k="drop" class="hard">⏬</button></div>`);
  const W = 10, H = 20, C = 30, cv = $('#arcCv'), x = cv.getContext('2d'), nx = $('#arcNx').getContext('2d'); cv.width = W * C; cv.height = H * C;
  let b = Array.from({ length: H }, () => Array(W).fill('')), score = 0, lines = 0, over = false, p, q, timer;
  const mk = () => { const k = Object.keys(TET)[Math.random() * 7 | 0]; return { k, m: TET[k].map(r => r.slice()), x: k === 'O' ? 4 : 3, y: 0 }; };
  const hit = (o, dx = 0, dy = 0, m = o.m) => m.some((r, yy) => r.some((v, xx) => v && (o.x + xx + dx < 0 || o.x + xx + dx >= W || o.y + yy + dy >= H || (o.y + yy + dy >= 0 && b[o.y + yy + dy][o.x + xx + dx]))));
  const rot = m => m[0].map((_, i) => m.map(r => r[i]).reverse());
  const lvl = () => 1 + Math.floor(lines / 10);
  const draw = () => {
    x.fillStyle = '#0a0f0c'; x.fillRect(0, 0, W * C, H * C); x.strokeStyle = 'rgba(255,255,255,.045)'; x.lineWidth = 1;
    for (let i = 1; i < W; i++) { x.beginPath(); x.moveTo(i * C, 0); x.lineTo(i * C, H * C); x.stroke(); } for (let i = 1; i < H; i++) { x.beginPath(); x.moveTo(0, i * C); x.lineTo(W * C, i * C); x.stroke(); }
    b.forEach((r, yy) => r.forEach((v, xx) => v && block(x, xx, yy, C, v)));
    if (!over) { let gy = 0; while (!hit(p, 0, gy + 1)) gy++; p.m.forEach((r, yy) => r.forEach((v, xx) => v && block(x, p.x + xx, p.y + gy + yy, C, TCOL[p.k], .22))); }
    p.m.forEach((r, yy) => r.forEach((v, xx) => v && block(x, p.x + xx, p.y + yy, C, TCOL[p.k])));
    $('#arcS').textContent = score; $('#arcL').textContent = lines; $('#arcV').textContent = lvl();
    nx.clearRect(0, 0, 64, 40); const s = 12, ox = (64 - q.m[0].length * s) / 2, oy = (40 - q.m.length * s) / 2; nx.save(); nx.translate(ox, oy); q.m.forEach((r, yy) => r.forEach((v, xx) => v && block(nx, xx, yy, s, TCOL[q.k]))); nx.restore();
  };
  const lock = () => {
    p.m.forEach((r, yy) => r.forEach((v, xx) => { if (v && p.y + yy >= 0) b[p.y + yy][p.x + xx] = TCOL[p.k]; }));
    const keep = b.filter(r => r.some(v => !v)), n = H - keep.length; if (n) { b = Array.from({ length: n }, () => Array(W).fill('')).concat(keep); lines += n; score += [0, 100, 300, 500, 800][n] * lvl(); if (navigator.vibrate) navigator.vibrate(30); }
    p = q; q = mk(); if (hit(p)) { over = true; clearTimeout(timer); draw(); arcEnd('tetris', score, `${score} pontos · ${lines} linhas`); }
  };
  const down = () => { if (!hit(p, 0, 1)) p.y++; else lock(); };
  const act = k => {
    if (over || ARC.paused) return;
    if (k === 'left' && !hit(p, -1)) p.x--; else if (k === 'right' && !hit(p, 1)) p.x++; else if (k === 'down') { down(); score++; }
    else if (k === 'rot') { const m = rot(p.m); if (!hit(p, 0, 0, m)) p.m = m; else if (!hit(p, -1, 0, m)) { p.x--; p.m = m; } else if (!hit(p, 1, 0, m)) { p.x++; p.m = m; } }
    else if (k === 'drop') { while (!hit(p, 0, 1)) { p.y++; score += 2; } lock(); }
    if (!over) draw();
  };
  const loop = () => { if (!alive()) return removeEventListener('keydown', kd); if (over) return; if (!ARC.paused) { down(); if (!over) draw(); } timer = setTimeout(loop, Math.max(90, 700 - (lvl() - 1) * 60)); };
  const kd = e => { if (!alive()) return removeEventListener('keydown', kd); const m = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'rot', ' ': 'drop' }[e.key]; if (m) { e.preventDefault(); act(m); } };
  addEventListener('keydown', kd);
  document.querySelectorAll('.pad [data-k]').forEach(bt => padHold(bt, () => act(bt.dataset.k), ['left', 'right', 'down'].includes(bt.dataset.k)));
  /* gestos no palco: toque = girar, arrastar = mover/descer */
  const st = $('#gmStage'); let t0, lx, ly, moved; st.style.touchAction = 'none';
  st.ontouchstart = e => { t0 = Date.now(); lx = e.touches[0].clientX; ly = e.touches[0].clientY; moved = 0; };
  st.ontouchmove = e => { const t = e.touches[0], dx = t.clientX - lx; if (Math.abs(dx) > 26) { act(dx > 0 ? 'right' : 'left'); lx = t.clientX; moved = 1; } if (t.clientY - ly > 40) { act('down'); ly = t.clientY; moved = 1; } };
  st.ontouchend = () => { if (!moved && Date.now() - t0 < 250) act('rot'); };
  p = mk(); q = mk(); draw(); timer = setTimeout(loop, 600);
}

/* ---------- Cobrinha ---------- */
function gSnake() {
  ARC.cur = gSnake; const my = ++ARCID, alive = () => arcAlive(my), hi = G().hi.snake || 0;
  arcShell('🐍 Cobrinha', `<div><small>Maçãs</small><b id="arcS">0</b></div><div><small>Recorde</small><b>${hi}</b></div><div class="hint"><small>Deslize no jogo ou use as setas</small></div>`, 1,
    `<div class="pad dp"><span></span><button data-k="U">▲</button><span></span><button data-k="L">◀</button><button data-k="D">▼</button><button data-k="R">▶</button></div>`);
  const N = 20, C = 24, cv = $('#arcCv'), x = cv.getContext('2d'); cv.width = cv.height = N * C;
  let s = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], d = { x: 1, y: 0 }, nd = d, f, sc = 0, over = false, timer;
  const food = () => { do f = { x: Math.random() * N | 0, y: Math.random() * N | 0 }; while (s.some(c => c.x === f.x && c.y === f.y)); }; food();
  const dir = { L: { x: -1, y: 0 }, R: { x: 1, y: 0 }, U: { x: 0, y: -1 }, D: { x: 0, y: 1 } };
  const turn = k => { const n = dir[k]; if (n && !(n.x === -d.x && n.y === -d.y)) nd = n; };
  const draw = () => {
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { x.fillStyle = (i + j) % 2 ? '#0e1511' : '#0a100c'; x.fillRect(i * C, j * C, C, C); }
    const fx = f.x * C + C / 2, fy = f.y * C + C / 2; x.fillStyle = '#ef4444'; x.beginPath(); x.arc(fx, fy + 1, C * .36, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(fx - 3, fy - 3, 3, 0, 7); x.fill(); x.strokeStyle = '#84cc16'; x.lineWidth = 2; x.beginPath(); x.moveTo(fx, fy - 7); x.lineTo(fx + 3, fy - 11); x.stroke();
    for (let i = s.length - 1; i >= 0; i--) { const c = s[i], t = 1 - i / (s.length + 4); x.fillStyle = `rgb(${Math.round(34 - (1 - t) * 10)},${Math.round(120 + t * 100)},${Math.round(70 + t * 40)})`; rr(x, c.x * C + 1.5, c.y * C + 1.5, C - 3, C - 3, i ? 7 : 9); x.fill(); }
    const h = s[0], ex = d.x ? 0 : 5, ey = d.y ? 0 : 5, cx = h.x * C + C / 2 + d.x * 4, cy = h.y * C + C / 2 + d.y * 4;
    [-1, 1].forEach(a => { x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + a * ey, cy + a * ex, 3.2, 0, 7); x.fill(); x.fillStyle = '#0a100c'; x.beginPath(); x.arc(cx + a * ey + d.x, cy + a * ex + d.y, 1.6, 0, 7); x.fill(); });
    $('#arcS').textContent = sc;
  };
  const step = () => {
    if (!alive()) return removeEventListener('keydown', kd); if (over) return; if (ARC.paused) { timer = setTimeout(step, 150); return; }
    d = nd; const h = { x: s[0].x + d.x, y: s[0].y + d.y };
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || s.some(c => c.x === h.x && c.y === h.y)) { over = true; draw(); if (navigator.vibrate) navigator.vibrate(80); return arcEnd('snake', sc, `${sc} maçãs`); }
    s.unshift(h); if (h.x === f.x && h.y === f.y) { sc++; food(); } else s.pop(); draw(); timer = setTimeout(step, Math.max(65, 150 - sc * 4));
  };
  const kd = e => { if (!alive()) return removeEventListener('keydown', kd); const m = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key]; if (m) { e.preventDefault(); turn(m); } };
  addEventListener('keydown', kd);
  document.querySelectorAll('.pad [data-k]').forEach(bt => bt.onpointerdown = e => { e.preventDefault(); turn(bt.dataset.k); });
  const st = $('#gmStage'); let t0; st.style.touchAction = 'none'; st.ontouchstart = e => { t0 = e.touches[0]; };
  st.ontouchmove = e => { if (!t0) return; const t = e.touches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY; if (Math.max(Math.abs(dx), Math.abs(dy)) > 22) { turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); t0 = t; } };
  draw(); timer = setTimeout(step, 450);
}

/* ---------- Jogo do 24 (frações exatas) ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const R = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
const rOp = (a, o, b) => o === '+' ? R(a.n * b.d + b.n * a.d, a.d * b.d) : o === '−' ? R(a.n * b.d - b.n * a.d, a.d * b.d) : o === '×' ? R(a.n * b.n, a.d * b.d) : (b.n ? R(a.n * b.d, a.d * b.n) : null);
const rTxt = r => r.d === 1 ? String(r.n) : `${r.n}/${r.d}`;
function solv24(a) { if (a.length === 1) return a[0].n === 24 * a[0].d; for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) { if (i === j) continue; for (const o of ['+', '−', '×', '÷']) { const v = rOp(a[i], o, a[j]); if (!v) continue; if (solv24(a.filter((_, k) => k !== i && k !== j).concat([v]))) return true; } } return false; }
function game24() {
  ARC.cur = game24; ARCID++; let cards, hist, sel = null, op = null, solved = 0, ended = false;
  const newPuzzle = () => { let a; do a = [1, 2, 3, 4].map(() => R(1 + Math.random() * 9 | 0)); while (!solv24(a)); cards = a; hist = []; sel = op = null; };
  const draw = (msg = 'Escolha um número, uma operação e outro número') => {
    $('#arc').innerHTML = `<div class="gm g24"><div class="gmbar"><button class="gmb" data-back>‹ Jogos</button><b class="gmt">🔢 Jogo do 24</b><span></span></div>
    <div class="gmhud"><div><small>Meta</small><b>24</b></div><div><small>Resolvidos agora</small><b>${solved}</b></div></div>
    <div class="g24box gmstage"><div class="cards24">${cards.map((c, i) => `<button class="c24 ${sel === i ? 'on' : ''}" data-c="${i}">${rTxt(c)}</button>`).join('')}</div>
    <div class="ops24">${['+', '−', '×', '÷'].map(o => `<button class="o24 ${op === o ? 'on' : ''}" data-o="${o}">${o}</button>`).join('')}</div>
    <div class="g24msg">${msg}</div>
    <div class="g24act"><button class="btn" data-a="undo">↩ Desfazer</button><button class="btn" data-a="reset">⟲ Recomeçar</button><button class="btn" data-a="skip">⏭ Pular</button><button class="btn primary" data-a="end">Encerrar e pontuar</button></div><div class="gmov" id="gmOv" hidden></div></div></div>`;
    $('.g24box').onclick = e => {
      if (ended) return; const c = e.target.closest('[data-c]'), o = e.target.closest('[data-o]'), a = e.target.closest('[data-a]');
      if (c) { const i = +c.dataset.c; if (sel === null) { sel = i; draw(); } else if (sel === i) { sel = null; draw(); } else if (op) { const v = rOp(cards[sel], op, cards[i]); if (!v) return draw('Divisão por zero! 🙈'); hist.push(cards); cards = cards.filter((_, k) => k !== sel && k !== i).concat([v]); sel = op = null;
          if (cards.length === 1) { if (cards[0].n === 24 * cards[0].d) { solved++; const g = G(); g.solved24++; Gset(g); newPuzzle(); return draw('🎉 Isso! Próximo desafio:'); } return draw(`Deu ${rTxt(cards[0])}. Desfaça ou recomece.`); } draw(); } else { sel = i; draw('Agora escolha uma operação'); } }
      else if (o) { op = op === o.dataset.o ? null : o.dataset.o; draw(); }
      else if (a) { const k = a.dataset.a; if (k === 'undo' && hist.length) { cards = hist.pop(); sel = op = null; draw(); } else if (k === 'reset' && hist.length) { cards = hist[0]; hist = []; sel = op = null; draw(); } else if (k === 'skip') { newPuzzle(); draw('Pulou!'); } else if (k === 'end') { ended = true; arcEnd('g24', solved, `${solved} desafio${solved === 1 ? '' : 's'} resolvido${solved === 1 ? '' : 's'}`); } }
    };
  };
  newPuzzle(); draw(); gGame('g24', 0);
}

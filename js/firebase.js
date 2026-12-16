/* ===== Firebase: login (e-mail/senha + Google) e dados por usuário no Firestore =====
   Estrutura: users/{uid}/tx/{id} (lançamentos) · users/{uid}/kv/{chave} (perfil, planos, orçamento, jogo…) · tickets/{id} (suporte) */
const FB_ON = typeof FB_CONFIG !== 'undefined' && !!FB_CONFIG.apiKey && typeof firebase !== 'undefined';
const FB = { user: null };
const ORC_SEED = Object.fromEntries(CATEGORIAS.filter(c => c.b).map(c => [c.n, c.b])), CAT_ORIG = catalogDefault;
const KV = ['resumo', 'ir', 'patrimonio', 'notas', 'kanban', 'tour', 'perfil', 'notif', 'game', 'catalogo', 'agenda', 'conta', 'tickets', 'theme', 'planos', 'orc', 'subSeen'];

function startApp() { if (!FB_ON) return boot(); fbStart(); }

function fbStart() {
  firebase.initializeApp(FB_CONFIG); FB.auth = firebase.auth(); FB.db = firebase.firestore();
  FB.db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  let started = false;
  FB.auth.onAuthStateChanged(async u => {
    if (!u) { if (started) return location.reload(); return authShow('login'); }
    if (started) return; started = true; FB.user = u; authHide();
    try { await fbPrepare(u); } catch (e) { console.warn(e); }
    const ci = CFG_TABS.findIndex(t => t[0] === 'conexao'); if (ci >= 0) CFG_TABS.splice(ci, 1);   // planilha pessoal não aparece para usuários do app
    // conta nova começa "crua": sem dados de exemplo do protótipo (perfil, metas, orçamento e contas fixas vazios)
    const nm = (u.displayName || (u.email || '').split('@')[0] || 'Você').replace(/[._]/g, ' ');
    S.perfil = Store.get('perfil', { nome: nm.charAt(0).toUpperCase() + nm.slice(1) }); S.notif = mergeNotif(Store.get('notif', {}));
    catalogDefault = () => ({ ...CAT_ORIG(), fixos: [] });
    Api = FirestoreAdapter; boot(); setTimeout(fbOfferMigrate, 1500); setTimeout(fbTrack, 3000); setTimeout(tourAuto, 2500);
  });
}
const fbUDoc = () => FB.db.collection('users').doc(FB.user.uid);

/* troca de usuário no mesmo aparelho: limpa dados locais do anterior; depois baixa os da nuvem */
async function fbPrepare(u) {
  const last = localStorage.getItem('c7_uid');
  if (last && last !== u.uid) Object.keys(localStorage).filter(k => k.startsWith('c7_') && k !== 'c7_theme').forEach(k => localStorage.removeItem(k));
  if (last && last !== u.uid) { try { indexedDB.deleteDatabase('c7files'); } catch (e) {} }
  localStorage.setItem('c7_uid', JSON.stringify(u.uid));
  const s = await fbUDoc().collection('kv').get();
  s.forEach(d => { try { localStorage.setItem('c7_' + d.id, d.data().v); } catch (e) {} });
  setTimeout(() => typeof filesSync === 'function' && filesSync(), 1500);
  const orig = Store.set.bind(Store), timers = {};
  Store.set = (k, v) => { orig(k, v); if (KV.includes(k)) { clearTimeout(timers[k]); timers[k] = setTimeout(() => fbUDoc().collection('kv').doc(k).set({ v: JSON.stringify(v) }).catch(() => {}), 700); } };
}

/* ---------- adaptador de dados ---------- */
const clean = o => JSON.parse(JSON.stringify(o));
const fbTx = () => fbUDoc().collection('tx');
/* registra acesso e uso (monitoramento do admin) */
function fbTrack() {
  const dev = (/iPhone|iPad/.test(navigator.userAgent) ? 'iOS' : /Android/.test(navigator.userAgent) ? 'Android' : /Windows/.test(navigator.userAgent) ? 'Windows' : /Mac/.test(navigator.userAgent) ? 'Mac' : 'Outro') + ' · ' + (matchMedia('(display-mode: standalone)').matches ? 'app' : 'navegador');
  FB.db.collection('profiles').doc(FB.user.uid).set({ email: FB.user.email || '', nome: (S.perfil && S.perfil.nome) || '', criado: new Date(FB.user.metadata.creationTime), ultimoAcesso: firebase.firestore.FieldValue.serverTimestamp(), nTx: S.tx.length, aparelho: dev }, { merge: true }).catch(() => {});
}
function fbLog(action, ok, ms, err) {
  FB.db.collection('usage').add({ uid: FB.user.uid, email: FB.user.email || '', action, ok, ms, err: err ? String(err).slice(0, 160) : '', ts: firebase.firestore.FieldValue.serverTimestamp() }).catch(() => {});
}
async function fbAI(action, p) {
  const t0 = Date.now(); try { const r = await fbAI0(action, p); fbLog(action, true, Date.now() - t0); return r; } catch (e) { fbLog(action, false, Date.now() - t0, e.message); throw e; }
}
async function fbAI0(action, p) {
  if (!FB_AI_URL) throw new Error('IA ainda não configurada (FB_AI_URL)');
  const idToken = await FB.user.getIdToken();
  const r = await fetch(FB_AI_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ idToken, action, ...p }) });
  const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Falha na IA'); return j.data;
}
const FirestoreAdapter = {
  ...MockAdapter, name: 'Sua conta · nuvem', live: false,
  async planos() { return Store.get('planos', []); }, async orcamento() { return Store.get('orc', {}); },
  async list() { const s = await fbTx().get(); return s.docs.map(d => d.data()); },
  async create(tx) { tx.id = tx.id || uid(); fbTx().doc(tx.id).set(clean(tx)).catch(e => toast('Não sincronizou: ' + e.message)); return tx; },
  async createMany(list) {
    list.forEach(x => x.id = x.id || 'IA-' + uid().slice(2));
    for (let i = 0; i < list.length; i += 400) { const b = FB.db.batch(); list.slice(i, i + 400).forEach(x => b.set(fbTx().doc(x.id), clean(x))); const p = b.commit(); if (navigator.onLine) await p; else p.catch(() => {}); }
    return list;
  },
  async update(tx) { fbTx().doc(tx.id).set(clean(tx)).catch(e => toast('Não sincronizou: ' + e.message)); return tx; },
  async remove(id) { fbTx().doc(id).delete().catch(() => {}); },
  async restore(tx) { fbTx().doc(tx.id).set(clean(tx)).catch(() => {}); },
  aiParse: p => fbAI('aiParse', p), aiReceipt: p => fbAI('aiReceipt', p),
  config: async () => ({}), reset() {},
};

/* ---------- migração: dados deste aparelho → conta ---------- */
function fbLocalTx() { const a = Store.get('tx', []), b = Store.get('cache_tx', []); return (b.length > a.length ? b : a); }
async function fbOfferMigrate() {
  if (localStorage.getItem('c7_migrated') || !FB.user) return;
  const n = fbLocalTx().length; if (!n) return localStorage.setItem('c7_migrated', '1');
  const cloud = await fbTx().limit(1).get(); if (!cloud.empty) return localStorage.setItem('c7_migrated', '1');
  modal(`<h2>Trazer seus dados<button class="x" data-close>×</button></h2><p>Encontrei <b>${n} lançamentos</b>, o planejamento e as configurações salvos neste aparelho. Enviar para a sua conta?</p><div class="mact"><button class="btn" data-close>Agora não</button><button class="btn primary" id="fbMig">Enviar para minha conta</button></div>`);
  $('#fbMig').onclick = fbMigrate;
}
async function fbMigrate() {
  const L = fbLocalTx(); if ($('#fbMig')) $('#fbMig').innerHTML = '<span class="spin"></span> Enviando…';
  for (let i = 0; i < L.length; i += 400) { const b = FB.db.batch(); L.slice(i, i + 400).forEach(x => b.set(fbTx().doc(x.id || uid()), clean({ ...x, id: x.id || uid() }))); await b.commit(); }
  if (localStorage.getItem('c7_planos') == null) Store.set('planos', PLANOS_SEED);   // dono: leva os dados de exemplo/atuais do aparelho
  if (localStorage.getItem('c7_orc') == null) Store.set('orc', ORC_SEED);
  if (localStorage.getItem('c7_catalogo') == null) Store.set('catalogo', CAT_ORIG());
  for (const k of KV) { const v = localStorage.getItem('c7_' + k); if (v != null) await fbUDoc().collection('kv').doc(k).set({ v }); }
  localStorage.setItem('c7_migrated', '1'); closeModal(); toast('✔ ' + L.length + ' lançamentos enviados'); S.tx = await Api.list(); render();
}

/* ---------- tela de entrada ---------- */
const FB_ERR = { 'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/wrong-password': 'Senha incorreta.', 'auth/user-not-found': 'Não achei uma conta com esse e-mail.', 'auth/email-already-in-use': 'Esse e-mail já tem conta. Use "Entrar".', 'auth/weak-password': 'Use uma senha de pelo menos 6 caracteres.', 'auth/invalid-email': 'E-mail inválido.', 'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.', 'auth/network-request-failed': 'Sem internet.', 'auth/popup-closed-by-user': 'Login com Google cancelado.', 'auth/requires-recent-login': 'Por segurança, entre de novo e repita.' };
const fbMsg = e => FB_ERR[e.code] || ('Erro: ' + (e.message || e.code));
function authShow(mode) {
  let el = $('#authRoot'); if (!el) { el = document.createElement('div'); el.id = 'authRoot'; document.body.appendChild(el); }
  const t = { login: ['Entrar', 'Entre para ver suas finanças.'], signup: ['Criar conta', 'Leva menos de um minuto.'], reset: ['Recuperar senha', 'Enviamos um link para o seu e-mail.'] }[mode];
  el.innerHTML = `<div class="auth"><div class="logo auth-logo"></div><h1>Controlei7</h1><p class="t-mut">${t[1]}</p>
    <div class="fld"><label>E-mail</label><input class="inp" id="aE" type="email" autocomplete="email" placeholder="seu@email.com"></div>
    ${mode !== 'reset' ? `<div class="fld"><label>Senha</label><input class="inp" id="aP" type="password" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" placeholder="••••••••"></div>` : ''}
    <div class="auth-err" id="aErr" hidden></div>
    <button class="btn primary auth-go" id="aGo">${mode === 'login' ? 'Entrar' : mode === 'signup' ? 'Criar conta' : 'Enviar link'}</button>
    ${mode !== 'reset' ? '<button class="btn auth-go" id="aG">Continuar com Google</button>' : ''}
    <div class="auth-links">${mode === 'login' ? '<a href="#" data-am="reset">Esqueci minha senha</a><a href="#" data-am="signup">Criar conta</a>' : '<a href="#" data-am="login">← Voltar para entrar</a>'}</div></div>`;
  el.querySelectorAll('[data-am]').forEach(a => a.onclick = e => { e.preventDefault(); authShow(a.dataset.am); });
  const err = m => { const x = $('#aErr'); x.hidden = false; x.textContent = m; };
  const run = async f => { try { $('#aGo').disabled = true; await f(); } catch (e) { err(fbMsg(e)); $('#aGo').disabled = false; } };
  $('#aGo').onclick = () => run(async () => {
    const em = $('#aE').value.trim(), pw = $('#aP') ? $('#aP').value : '';
    if (!em) throw { code: 'auth/invalid-email' };
    if (mode === 'login') await FB.auth.signInWithEmailAndPassword(em, pw);
    else if (mode === 'signup') await FB.auth.createUserWithEmailAndPassword(em, pw);
    else { await FB.auth.sendPasswordResetEmail(em); $('#aGo').disabled = false; const x = $('#aErr'); x.hidden = false; x.className = 'auth-err ok'; x.textContent = 'Link enviado. Confira seu e-mail (e o spam).'; }
  });
  $('#aG') && ($('#aG').onclick = () => run(async () => { try { await FB.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); } catch (e) { if (e.code === 'auth/popup-blocked') return FB.auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider()); throw e; } }));
}
const authHide = () => { const el = $('#authRoot'); if (el) el.remove(); };

/* ---------- conta: sair, senha, e-mail, excluir, suporte ---------- */
const fbIsPwd = () => FB.user.providerData.some(p => p.providerId === 'password');
async function fbReauth(pw) {
  if (fbIsPwd()) return FB.user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(FB.user.email, pw));
  return FB.user.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
}
function fbLogout() { modal(`<h2>Sair do app<button class="x" data-close>×</button></h2><p>Seus dados continuam salvos na sua conta. Para voltar, é só entrar de novo.</p><div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn danger" id="fbOut">Sair</button></div>`); $('#fbOut').onclick = async () => { await FB.auth.signOut(); }; }
function fbSenha() {
  if (!fbIsPwd()) return modal(`<h2>Alterar senha<button class="x" data-close>×</button></h2><p>Você entra com o Google, então a senha é a da sua conta Google.</p><div class="mact"><button class="btn primary" data-close>Entendi</button></div>`);
  modal(`<h2>Alterar senha<button class="x" data-close>×</button></h2><div class="fld"><label>Senha atual</label><input class="inp" id="sp0" type="password"></div><div class="fld"><label>Nova senha</label><input class="inp" id="sp1" type="password"></div><div class="fld"><label>Confirmar nova senha</label><input class="inp" id="sp2" type="password"></div><div class="auth-err" id="spE" hidden></div><div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="spG">Salvar</button></div>`);
  $('#spG').onclick = async () => { const e = $('#spE'); try { if ($('#sp1').value !== $('#sp2').value) throw { message: 'A confirmação não bate.' }; await fbReauth($('#sp0').value); await FB.user.updatePassword($('#sp1').value); closeModal(); toast('Senha alterada ✔'); } catch (x) { e.hidden = false; e.textContent = fbMsg(x); } };
}
function fbEmail() {
  if (!fbIsPwd()) return toast('Você entra com o Google: o e-mail é o da conta Google.');
  modal(`<h2>Alterar e-mail<button class="x" data-close>×</button></h2><div class="fld"><label>Novo e-mail</label><input class="inp" id="se1" type="email"></div><div class="fld"><label>Senha atual</label><input class="inp" id="se0" type="password"></div><p class="t-mut" style="font-size:13px">Enviamos um link de confirmação para o novo e-mail. A troca vale depois de confirmar.</p><div class="auth-err" id="seE" hidden></div><div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn primary" id="seG">Enviar confirmação</button></div>`);
  $('#seG').onclick = async () => { const e = $('#seE'); try { await fbReauth($('#se0').value); await FB.user.verifyBeforeUpdateEmail($('#se1').value.trim()); closeModal(); toast('Confirme no novo e-mail ✔'); } catch (x) { e.hidden = false; e.textContent = fbMsg(x); } };
}
function fbExcluir() {
  modal(`<h2>Excluir conta<button class="x" data-close>×</button></h2><p>Isso apaga <b>todos</b> os seus lançamentos, planejamento, metas e conquistas, sem volta.</p>${fbIsPwd() ? '<div class="fld"><label>Digite sua senha para confirmar</label><input class="inp" id="xp" type="password"></div>' : '<p class="t-mut">Você vai confirmar com o Google.</p>'}<div class="auth-err" id="xE" hidden></div><div class="mact"><button class="btn" data-close>Cancelar</button><button class="btn danger" id="xG">Excluir minha conta</button></div>`);
  $('#xG').onclick = async () => {
    const e = $('#xE'); try {
      await fbReauth($('#xp') ? $('#xp').value : ''); $('#xG').innerHTML = '<span class="spin"></span> Apagando…';
      for (const c of ['tx', 'kv']) { for (;;) { const s = await fbUDoc().collection(c).limit(400).get(); if (s.empty) break; const b = FB.db.batch(); s.docs.forEach(d => b.delete(d.ref)); await b.commit(); } }
      await FB.user.delete(); Object.keys(localStorage).filter(k => k.startsWith('c7_')).forEach(k => localStorage.removeItem(k)); location.reload();
    } catch (x) { e.hidden = false; e.textContent = fbMsg(x); $('#xG').textContent = 'Excluir minha conta'; }
  };
}
async function fbTicket(s, d) { await FB.db.collection('tickets').add({ uid: FB.user.uid, email: FB.user.email, subject: s, desc: d, created: firebase.firestore.FieldValue.serverTimestamp() }); }

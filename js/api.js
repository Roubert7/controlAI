/* Camada de dados. O app só conversa com `Api` — nunca direto com a planilha.
   Trocar o adaptador (mock → Apps Script → Firebase) não exige mexer nas telas.

   Adaptador "mock": localStorage (protótipo).
   Adaptador "sheets": fetch para um Web App do Google Apps Script (fase 1 real).
   Adaptador "firebase": Firestore (fase 2 / SaaS).  */

const Store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('c7_' + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem('c7_' + k, JSON.stringify(v)); },
};
const delay = (ms = 250) => new Promise(r => setTimeout(r, ms));
const uid = () => 'L-' + Math.random().toString(36).slice(2, 8).toUpperCase();

const MockAdapter = {
  name: 'Demonstração (dados locais)',
  async list() {
    await delay(120);
    let t = Store.get('tx'); if (!t) { t = seedTransactions(); Store.set('tx', t); } return t;
  },
  async create(tx) { await delay(); const t = Store.get('tx', []); tx.id = tx.id || uid(); t.unshift(tx); Store.set('tx', t); return tx; },
  async createMany(list) { await delay(400); const t = Store.get('tx', []); list.forEach(x => { x.id = x.id || 'IA-' + uid().slice(2); t.unshift(x); }); Store.set('tx', t); return list; },
  async update(tx) { await delay(); const t = Store.get('tx', []); const i = t.findIndex(x => x.id === tx.id); if (i >= 0) t[i] = tx; Store.set('tx', t); return tx; },
  async remove(id) { await delay(150); Store.set('tx', Store.get('tx', []).filter(x => x.id !== id)); },
  async restore(tx) { const t = Store.get('tx', []); t.unshift(tx); Store.set('tx', t); },
  async planos() { return Store.get('planos', PLANOS_SEED); },
  async savePlanos(p) { Store.set('planos', p); },
  async orcamento() { return Store.get('orc', Object.fromEntries(CATEGORIAS.filter(c => c.b).map(c => [c.n, c.b]))); },
  async saveOrcamento(o) { Store.set('orc', o); },
  reset() { ['tx', 'planos', 'orc', 'catalogo', 'agenda'].forEach(k => localStorage.removeItem('c7_' + k)); },
};

/* Esboço do adaptador real. O Apps Script expõe doGet/doPost e devolve JSON.
   Chamadas: GET ?action=list | POST {action:'create'|'update'|'delete'|'ai.parse', token, ...}
   A chave do Gemini fica só no Apps Script (PropertiesService), nunca no front-end. */
const SheetsAdapter = (url, token) => {
  // text/plain evita o preflight CORS (o Apps Script não responde OPTIONS)
  const call = async body => {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ token, ...body }) });
    const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Falha na API'); return j.data;
  };
  return {
    name: 'Google Sheets', live: true,
    ping: () => call({ action: 'ping' }),
    cached: () => Store.get('cache_tx'),
    async list() { const d = await call({ action: 'list' }); Store.set('cache_tx', d); return d; },
    config: () => call({ action: 'config' }),
    create: tx => call({ action: 'create', tx }),
    createMany: list => call({ action: 'createMany', list }),
    update: tx => call({ action: 'update', tx }),
    remove: id => call({ action: 'remove', id }),
    restore: tx => call({ action: 'create', tx }),
    aiParse: p => call({ action: 'aiParse', ...p }),
    aiReceipt: p => call({ action: 'aiReceipt', ...p }),
    backupNow: () => call({ action: 'backupNow' }),
    backupSave: p => call({ action: 'backupSave', ...p }),
    catalogSave: p => call({ action: 'catalogSave', ...p }),
    agendaSync: p => call({ action: 'agendaSync', ...p }),
    notifSave: p => call({ action: 'notifSave', ...p }),
    notifTest: p => call({ action: 'notifTest', ...p }),
  };
};

/* Planos e orçamento ainda ficam locais no modo real (próxima etapa: ler/gravar na planilha) */
let Api = MockAdapter;
(function selectAdapter() {
  const c = Store.get('cfg', {});
  if (c.url && c.token) Api = { ...MockAdapter, ...SheetsAdapter(c.url, c.token) };
})();

/* ---------- "IA" simulada: categorização por regras ----------
   No app real isto é o Gemini (via Apps Script). Aqui usamos regras só para demonstrar o fluxo. */
const REGRAS_IA = [
  [/shibata|atacad|mercado dom|supermerc|carrefour/i, '🛒 Mercado', '🛒 Supermercado', 0.97],
  [/99 ?ride|uber/i, '🚙 Uber/99', 'Outros', 0.96], [/99food|ifood|rappi/i, '🧧 Alimentação por Delivery', 'Outros', 0.95],
  [/amazon/i, '👜 Compras Amazon', 'Outros', 0.93], [/shopee/i, '👜 Compras Shopee', 'Outros', 0.93], [/mercadolivre|mercado livre/i, '👜 Compras Mercado Livre', 'Outros', 0.93],
  [/netflix|spotify|google one|prime/i, '📺 Assinaturas', 'Outros', 0.94], [/restaur|giulia|tio basilio|sabor|churrasc/i, '🥘 Restaurantes', '🍽 Restaurante', 0.88],
  [/padaria|sorvet|lanche/i, '🥪 Lanches Rápidos e Padaria', 'Outros', 0.85], [/posto|shell|ipiranga/i, '⛽ Combustível', '⛽ Gasolina', 0.92],
  [/drog|farm/i, '💊 Farmácia', '💊 Farmácia', 0.94], [/sem parar|pedagio|pedágio/i, '🛣️ Pedágio', 'Outros', 0.9],
  [/cea |renner|zara/i, '👕 Roupas', '👕 Roupas Novas', 0.86], [/oficina|auto center/i, '🚨 Oficina Mecânica', 'Outros', 0.8],
  [/salario|salário|folha pgto/i, '🏢 Salário CLT (Fixo)', '💰 Salário', 0.98],
];
function iaCategorizar(desc) {
  for (const [re, cat, trans, conf] of REGRAS_IA) if (re.test(desc)) return { categoria: cat, transacao: trans, conf };
  return { categoria: '🤷 Outros', transacao: 'Outros', conf: 0.35 };
}

const SAMPLE_EXTRATO = [
  ['2026-11-03', 'SHIBATA SUPERMERCADOS', -212.4], ['2026-11-04', '99 RIDE', -14.9], ['2026-11-05', 'SALARIO FOLHA PGTO', 4199.99],
  ['2026-11-06', 'GIULIAFDESOUSACIA', -25.0], ['2026-11-07', 'AMAZON MKTPLACE', -89.9], ['2026-11-08', 'DROGASIL 1234', -64.3],
  ['2026-11-09', 'PIX ENVIADO JOAO S', -150.0], ['2026-11-10', 'POSTO SHELL AV BRASIL', -180.0], ['2026-11-10', 'NETFLIX.COM', -39.9],
];

/* Dados de exemplo (mock) baseados na estrutura REAL da planilha Controlei7.
   Categorias, formas de pagamento e tipos vêm da aba "Configurações". */

const CATEGORIAS = [
  // Essencial
  { n: '🛒 Mercado', g: 'Essencial', b: 700 }, { n: '💧 Água', g: 'Essencial', b: 80 },
  { n: '💡 Energia', g: 'Essencial', b: 250 }, { n: '📺 Assinaturas', g: 'Essencial', b: 150 },
  { n: '💊 Farmácia', g: 'Essencial', b: 350 }, { n: '🏛 Financiamento', g: 'Essencial', b: 1100 },
  { n: '🅿️ Estacionamento', g: 'Essencial', b: 50 }, { n: '⛽ Combustível', g: 'Essencial', b: 400 },
  { n: '🌐 Internet / Celular', g: 'Essencial', b: 200 }, { n: '⚙️ Gás', g: 'Essencial', b: 50 },
  { n: '🏢 Condomínio', g: 'Essencial', b: 400 }, { n: '🚙 Uber/99', g: 'Essencial', b: 200 },
  { n: '🏥 Consultas Médicas', g: 'Essencial', b: 50 }, { n: '🛣️ Pedágio', g: 'Essencial', b: 50 },
  { n: '🚨 Oficina Mecânica', g: 'Essencial', b: 0 }, { n: '🛡️ Seguro de Veículo', g: 'Essencial', b: 300 },
  { n: '🥪 Lanches Rápidos e Padaria', g: 'Essencial', b: 200 },
  // Estilo de vida
  { n: '🏋️‍♂️ Suplementos', g: 'Estilo de Vida', b: 100 }, { n: '👕 Roupas', g: 'Estilo de Vida', b: 0 },
  { n: '💄 Cosméticos/Maquiagem', g: 'Estilo de Vida', b: 50 }, { n: '🎁 Presente', g: 'Estilo de Vida', b: 150 },
  { n: '🥘 Restaurantes', g: 'Estilo de Vida', b: 350 }, { n: '🧧 Alimentação por Delivery', g: 'Estilo de Vida', b: 350 },
  { n: '👜 Compras Amazon', g: 'Estilo de Vida', b: 150 }, { n: '👜 Compras Shopee', g: 'Estilo de Vida', b: 100 },
  { n: '👜 Compras Mercado Livre', g: 'Estilo de Vida', b: 100 }, { n: '📚 Livros e Cursos', g: 'Estilo de Vida', b: 80 },
  // Investimentos & dívidas
  { n: '📈 Investimento', g: 'Investimentos & Dívidas', b: 100 }, { n: '🏛️ Rendimento de Poupança', g: 'Investimentos & Dívidas', b: 150 },
  { n: '🤝 Divida', g: 'Investimentos & Dívidas', b: 0 },
  // Metas (caixinhas)
  { n: '🌎 Viagem ao Chile', g: 'Metas', b: 0 }, { n: '🚗 Carro Novo', g: 'Metas', b: 0 },
  { n: '🏍 Moto Nova', g: 'Metas', b: 0 }, { n: '🏡 Casa Nova', g: 'Metas', b: 0 }, { n: '📱 Celular Novo', g: 'Metas', b: 0 },
  // Receitas
  { n: '🏢 Salário CLT (Fixo)', g: 'Receitas', b: 0 }, { n: '💸 Receita', g: 'Receitas', b: 0 },
];

const TIPOS = ['Despesa', 'Receita', 'Poupança', 'Desejos', 'Outros'];
const FORMAS = ['Nubank', 'Pix', 'Santander', 'Boleto', 'Caixa', 'Itaú', 'C6 Bank', 'Dinheiro', 'Transferência'];
const TRANSACOES = ['🛒 Supermercado', '🍽 Restaurante', '⛽ Gasolina', '💊 Farmácia', '💰 Salário', '🏠 Aluguel',
  '🎬 Netflix/AmazonPrime', '🎵 Spotify', '💧 Conta de Água', '💡 Conta de Luz', '📱 Internet / Celular',
  '👕 Roupas Novas', '🚗 Parcela carro', '💸 Poupança', '🚌 Transporte', 'Outros'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

const PLANOS_SEED = [
  { id: 'p1', nome: 'Viagem', categoria: '🌎 Viagem ao Chile', meta: 10000, aporte: 100, inicial: 0, prazo: '2028-12-01', img: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=600&q=60' },
  { id: 'p2', nome: 'Carro', categoria: '🚗 Carro Novo', meta: 125000, aporte: 0, inicial: 0, prazo: '2027-12-31', img: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600&q=60' },
  { id: 'p3', nome: 'Moto Elétrica', categoria: '🏍 Moto Nova', meta: 7500, aporte: 0, inicial: 0, prazo: '2032-07-10', img: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=600&q=60' },
  { id: 'p4', nome: 'Casa em Condomínio', categoria: '🏡 Casa Nova', meta: 375000, aporte: 0, inicial: 30000, prazo: '2038-01-01', img: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=60' },
  { id: 'p5', nome: 'Terreno em Realeza - PR', categoria: '📱 Celular Novo', meta: 150000, aporte: 5000, inicial: 0, prazo: '2029-01-01', img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=60' },
];

/* Gerador determinístico de lançamentos de exemplo */
function seedTransactions() {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const fav = {
    '🛒 Mercado': ['Shibata', 'Mercado Dom Bosco', 'Atacadão'], '🥘 Restaurantes': ['Giuliafdesousacia', 'Tio Basilio Restaurant', 'Express Jacarei Refeic'],
    '🚙 Uber/99': ['99 Ride', 'Uber'], '⛽ Combustível': ['Posto Ipiranga', 'Posto Shell'], '💊 Farmácia': ['Drogasil', 'Droga Raia'],
    '📺 Assinaturas': ['Netflix', 'Spotify', 'Google One'], '👜 Compras Amazon': ['Amazon'], '👜 Compras Shopee': ['Shopee'],
    '👜 Compras Mercado Livre': ['Mercadolivre'], '🧧 Alimentação por Delivery': ['99food', 'iFood'], '🥪 Lanches Rápidos e Padaria': ['Padaria Millenium', 'Chiquinho Sorvetes'],
    '👕 Roupas': ['Cea Jac', 'Cea Sjo (1/2)'], '🛣️ Pedágio': ['Sem Parar'], '🅿️ Estacionamento': ['Estapar'], '📚 Livros e Cursos': ['Kiwify'],
    '🎁 Presente': ['Americanas'], '🚨 Oficina Mecânica': ['Oficina Auto Center'], '🏥 Consultas Médicas': ['Clínica Vida'],
  };
  const pool = [['🛒 Mercado', 9, 40, 220], ['🥘 Restaurantes', 5, 25, 130], ['🚙 Uber/99', 4, 12, 60], ['🧧 Alimentação por Delivery', 3, 20, 70],
    ['🥪 Lanches Rápidos e Padaria', 3, 15, 60], ['⛽ Combustível', 2, 120, 260], ['💊 Farmácia', 1, 30, 150], ['👜 Compras Amazon', 1, 40, 200],
    ['👜 Compras Shopee', 1, 15, 90], ['👜 Compras Mercado Livre', 1, 30, 120], ['👕 Roupas', 1, 80, 200], ['🛣️ Pedágio', 1, 10, 40],
    ['📚 Livros e Cursos', 1, 20, 90], ['🎁 Presente', 1, 50, 150], ['🏥 Consultas Médicas', 1, 80, 250]];
  const fixed = [['📺 Assinaturas', 'Netflix', 39.9, 'Nubank', 5], ['📺 Assinaturas', 'Google One', 96.99, 'Nubank', 19], ['🏛 Financiamento', 'Caixa Imobiliário', 1100, 'Caixa', 25],
    ['🏢 Condomínio', 'Condomínio Res.', 400, 'Boleto', 10], ['💡 Energia', 'EDP Sao Paulo', 210, 'Boleto', 12], ['🌐 Internet / Celular', 'Vivo Fibra', 199.9, 'Boleto', 8],
    ['💧 Água', 'Sabesp', 72, 'Boleto', 15]];
  const out = []; let n = 1;
  const id = () => 'L-' + (100000 + n++).toString(36).toUpperCase();
  const add = (y, m, d, tipo, transacao, favorecido, valor, categoria, forma, origem) => out.push({
    id: id(), tipo, transacao, favorecido, valor: Math.round(valor * 100) / 100, categoria, forma,
    data: `${y}-${String(m + 1).padStart(2, '0')}-${String(Math.min(d, 28)).padStart(2, '0')}`, origem,
  });
  for (const y of [2025, 2026]) {
    const lastM = y === 2025 ? 11 : 9;
    for (let m = 0; m <= lastM; m++) {
      add(y, m, 5, 'Receita', '💰 Salário', 'SALARIO-MES', 3500 + Math.round(rnd() * 700), '🏢 Salário CLT (Fixo)', 'Santander', 'Manual');
      if (y === 2026) add(y, m, 20, 'Receita', '💰 Salário', 'SALARIO-MES-2', 3300 + Math.round(rnd() * 500) + (m === 4 || m === 8 ? 4000 : 0), '🏢 Salário CLT (Fixo)', 'Santander', 'Manual');
      fixed.forEach(f => add(y, m, f[4], 'Despesa', '🏠 Taxas de Moradia', f[1], f[2], f[0], f[3], 'Manual'));
      const qty = 14 + Math.floor(rnd() * 10);
      for (let i = 0; i < qty; i++) {
        const tot = pool.reduce((a, p) => a + p[1], 0); let r = rnd() * tot, p = pool[0];
        for (const c of pool) { if ((r -= c[1]) <= 0) { p = c; break; } }
        const origem = rnd() > 0.45 ? 'Importado e Revisado' : 'Manual';
        add(y, m, 1 + Math.floor(rnd() * 28), 'Despesa', pick(TRANSACOES.slice(0, 3)), pick(fav[p[0]] || ['Diversos']), p[2] + rnd() * (p[3] - p[2]), p[0], pick(['Nubank', 'Nubank', 'Nubank', 'Pix', 'Caixa']), origem);
      }
      if (y === 2026 && m % 2 === 1) add(y, m, 10, 'Poupança', '💸 Poupança', 'Aporte Viagem', 100, '🌎 Viagem ao Chile', 'Pix', 'Manual');
      if (y === 2026 && m % 3 === 0) add(y, m, 12, 'Poupança', '💸 Poupança', 'Tesouro Selic', 300 + Math.round(rnd() * 400), '📈 Investimento', 'Itaú', 'Manual');
    }
  }
  return out.sort((a, b) => b.data.localeCompare(a.data));
}

/* "Valores Fixos" da aba Configurações (descrição, valor, dia de vencimento) */
const FIXOS = [
  { n: 'Financiamento - Apto', v: 1200, dia: 25, tipo: 'Despesa' }, { n: 'Gasolina', v: 320, dia: 5, tipo: 'Despesa' },
  { n: 'Pós Graduação', v: 163, dia: 5, tipo: 'Despesa' }, { n: 'Poupança Mensal', v: 150, dia: 10, tipo: 'Investimentos' },
  { n: 'Salário Mensal', v: 5350, dia: 2, tipo: 'Receita' },
];
const NOTIF_DEF = { email: { on: false, addr: '' }, wpp: { on: false, num: '', key: '' }, hora: 8,
  alerts: { orcamento: { on: true, pct: 90 }, vencimentos: { on: true, dias: 3 }, resumo: { on: true, freq: 'semanal' }, metas: { on: true }, semcat: { on: false } } };

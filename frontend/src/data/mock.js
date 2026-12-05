// Dados mockados do protótipo — Empório da Prata
// Front-only: nenhum backend/banco é acessado. Substituível por API Node/PostgreSQL depois.

export const CATEGORIAS = [
  'Brincos',
  'Colares',
  'Pulseiras',
  'Anéis',
  'Pingentes',
  'Tornozeleiras',
]

export const GRUPOS_PRECIFICACAO = [
  { id: 1, nome: 'Prata Básica', margem: 60 },
  { id: 2, nome: 'Prata Premium', margem: 110 },
  { id: 3, nome: 'Linha Noiva', margem: 150 },
]

// SVG genérico de joia, tonalizado por categoria (evita depender de imagens externas)
export function joiaSvg(cor = '#c8d0da') {
  return (
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 220'>
        <rect width='300' height='220' fill='#f4f6f8'/>
        <g transform='translate(150 110)'>
          <circle r='62' fill='none' stroke='${cor}' stroke-width='10'/>
          <path d='M-26 -70 L0 -104 L26 -70 Z' fill='${cor}'/>
          <circle cx='0' cy='-70' r='9' fill='#ffffff' stroke='${cor}' stroke-width='3'/>
        </g>
      </svg>`
    )
  )
}

const CORES = {
  Brincos: '#b7c3d0',
  Colares: '#c9b7d0',
  Pulseiras: '#b7d0c6',
  Anéis: '#d0c7b7',
  Pingentes: '#c0c7d0',
  Tornozeleiras: '#d0b7c0',
}

// ---------------------------------------------------------------------------
// Imagem ILUSTRATIVA por tipo de joia + motivo do nome (100% SVG, sem arquivos).
// joiaImg('Brincos', 'Brinco Argola Prata 925') desenha argolas; 'Colar Coração'
// desenha um colar com pingente de coração, e assim por diante.
// ---------------------------------------------------------------------------
const PALETA = {
  Brincos: '#8fa3bb', Colares: '#a98fbb', Pulseiras: '#7fbb9f',
  Anéis: '#bba77f', Pingentes: '#8f9bbb', Tornozeleiras: '#bb8fa5',
}

// Motivo central (coração, pérola, zircônia...) conforme o nome da peça.
function motivo(nome, cor) {
  const n = (nome || '').toLowerCase()
  const W = '#ffffff'
  if (/cora[cç]/.test(n)) return `<path d='M0 9 C -11 -4 -19 -2 -19 -9 C -19 -15 -10 -17 0 -6 C 10 -17 19 -15 19 -9 C 19 -2 11 -4 0 9 Z' fill='${cor}'/>`
  if (/p[eé]rola|perola|shell/.test(n)) return `<circle r='13' fill='url(#pearl)'/>`
  if (/estrela/.test(n)) return `<path d='M0 -15 L4 -5 L15 -5 L6 2 L9 14 L0 6 L-9 14 L-6 2 L-15 -5 L-4 -5 Z' fill='${cor}'/>`
  if (/[aá]rvore|arvore/.test(n)) return `<g stroke='${cor}' stroke-width='2.4' fill='none'><circle r='14'/><path d='M0 9 V-3 M0 0 L-6 -6 M0 0 L6 -6 M0 -4 L-4 -9 M0 -4 L4 -9'/></g>`
  if (/mandala|flor/.test(n)) return `<g fill='${cor}'><circle r='4'/><ellipse cx='0' cy='-9' rx='3.4' ry='7'/><ellipse cx='0' cy='-9' rx='3.4' ry='7' transform='rotate(60)'/><ellipse cx='0' cy='-9' rx='3.4' ry='7' transform='rotate(120)'/><ellipse cx='0' cy='-9' rx='3.4' ry='7' transform='rotate(180)'/><ellipse cx='0' cy='-9' rx='3.4' ry='7' transform='rotate(240)'/><ellipse cx='0' cy='-9' rx='3.4' ry='7' transform='rotate(300)'/></g>`
  if (/infinito/.test(n)) return `<g fill='none' stroke='${cor}' stroke-width='3'><circle cx='-7' r='6'/><circle cx='7' r='6'/></g>`
  if (/gota/.test(n)) return `<path d='M0 -14 C 9 -4 11 2 0 13 C -11 2 -9 -4 0 -14 Z' fill='${W}' stroke='${cor}' stroke-width='2.4'/>`
  if (/argola/.test(n)) return `<circle r='13' fill='none' stroke='${cor}' stroke-width='4.5'/>`
  if (/mandala|nossa senhora/.test(n)) return `<circle r='12' fill='none' stroke='${cor}' stroke-width='3'/>`
  if (/z[ií]rc[oô]nia|zirconia|cristal|ponto de luz|brilho|\bluz\b|cravejad|riviera|solit[aá]rio/.test(n))
    return `<g><path d='M0 -14 L10 -3 L0 14 L-10 -3 Z' fill='${W}' stroke='${cor}' stroke-width='2'/><path d='M-10 -3 H10 M0 -14 V14' stroke='${cor}' stroke-width='1'/></g>`
  if (/bolinha|dots|elos|grumet|veneziana|portuguesa|singapura|corrente|cartier|berloque/.test(n))
    return `<g fill='${cor}'><circle cx='-12' r='3'/><circle cx='-4' r='3'/><circle cx='4' r='3'/><circle cx='12' r='3'/></g>`
  return `<circle r='11' fill='${W}' stroke='${cor}' stroke-width='3'/>` // gema genérica
}

// Base da ilustração conforme a CATEGORIA (forma reconhecível da joia).
function baseJoia(categoria, cor, nome) {
  const M = 'url(#metal)'
  const m = motivo(nome, cor)
  switch (categoria) {
    case 'Brincos':
      return `<g transform='translate(-32 0) scale(0.82)'><path d='M0 -22 a9 9 0 1 1 0.1 0' fill='none' stroke='${M}' stroke-width='3'/>${m}</g>
              <g transform='translate(32 0) scale(0.82)'><path d='M0 -22 a9 9 0 1 1 0.1 0' fill='none' stroke='${M}' stroke-width='3'/>${m}</g>`
    case 'Colares':
      return `<path d='M-92 -72 Q0 46 92 -72' fill='none' stroke='${M}' stroke-width='5'/><g transform='translate(0 40)'>${m}</g>`
    case 'Pulseiras':
      return `<ellipse rx='80' ry='48' fill='none' stroke='${M}' stroke-width='11'/><g transform='translate(0 -48) scale(0.85)'>${m}</g>`
    case 'Anéis':
      return `<ellipse cy='26' rx='44' ry='54' fill='none' stroke='${M}' stroke-width='12'/><g transform='translate(0 -34)'>${m}</g>`
    case 'Pingentes':
      return `<circle cy='-56' r='10' fill='none' stroke='${M}' stroke-width='4'/><path d='M0 -46 V-22' stroke='${M}' stroke-width='3'/><g transform='translate(0 4) scale(1.15)'>${m}</g>`
    case 'Tornozeleiras':
      return `<path d='M-96 -28 Q0 72 96 -28' fill='none' stroke='${M}' stroke-width='5'/>
              <g transform='translate(-42 20) scale(0.55)'>${m}</g><g transform='translate(0 38) scale(0.55)'>${m}</g><g transform='translate(42 20) scale(0.55)'>${m}</g>`
    default:
      return `<g>${m}</g>`
  }
}

export function joiaImg(categoria, nome = '') {
  const cor = PALETA[categoria] || '#9fb2c6'
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 220'>
    <defs>
      <linearGradient id='metal' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#eef1f4'/><stop offset='0.5' stop-color='#b9c2cc'/><stop offset='1' stop-color='#8a97a6'/></linearGradient>
      <radialGradient id='pearl' cx='0.35' cy='0.35' r='0.8'><stop offset='0' stop-color='#ffffff'/><stop offset='1' stop-color='#d7dde4'/></radialGradient>
    </defs>
    <rect width='300' height='220' fill='#f4f6f8'/>
    <g transform='translate(150 110)'>${baseJoia(categoria, cor, nome)}</g>
  </svg>`
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}

export const PRODUTOS = [
  { id: 1, nome: 'Brinco Argola Prata 925', categoria: 'Brincos', preco: 89.9, custo: 42, estoque: 24, grupo: 1, ativo: true, sku: 'BRC-001', descricao: 'Argola clássica em prata 925 com acabamento polido.' },
  { id: 2, nome: 'Brinco Ponto de Luz Zircônia', categoria: 'Brincos', preco: 69.9, custo: 30, estoque: 40, grupo: 1, ativo: true, sku: 'BRC-002', descricao: 'Delicado ponto de luz com zircônia cristal.' },
  { id: 3, nome: 'Colar Corrente Veneziana', categoria: 'Colares', preco: 129.9, custo: 58, estoque: 15, grupo: 2, ativo: true, sku: 'COL-001', descricao: 'Corrente veneziana 45cm em prata 925.' },
  { id: 4, nome: 'Colar Choker Coração', categoria: 'Colares', preco: 149.9, custo: 62, estoque: 0, grupo: 2, ativo: true, sku: 'COL-002', descricao: 'Choker com pingente de coração vazado.' },
  { id: 5, nome: 'Pulseira Riviera Zircônias', categoria: 'Pulseiras', preco: 199.9, custo: 85, estoque: 8, grupo: 2, ativo: true, sku: 'PUL-001', descricao: 'Riviera com zircônias em toda a volta.' },
  { id: 6, nome: 'Pulseira Elo Português', categoria: 'Pulseiras', preco: 159.9, custo: 70, estoque: 12, grupo: 1, ativo: true, sku: 'PUL-002', descricao: 'Elo português maciço, fecho gaveta.' },
  { id: 7, nome: 'Anel Solitário Zircônia', categoria: 'Anéis', preco: 119.9, custo: 48, estoque: 20, grupo: 2, ativo: true, sku: 'ANL-001', descricao: 'Solitário com zircônia lapidação brilhante.' },
  { id: 8, nome: 'Anel Aparador Cravejado', categoria: 'Anéis', preco: 99.9, custo: 40, estoque: 18, grupo: 1, ativo: true, sku: 'ANL-002', descricao: 'Aparador cravejado, ótimo para composição.' },
  { id: 9, nome: 'Pingente Árvore da Vida', categoria: 'Pingentes', preco: 79.9, custo: 33, estoque: 30, grupo: 1, ativo: true, sku: 'PIN-001', descricao: 'Pingente árvore da vida em prata 925.' },
  { id: 10, nome: 'Pingente Coração Liso', categoria: 'Pingentes', preco: 59.9, custo: 24, estoque: 0, grupo: 1, ativo: false, sku: 'PIN-002', descricao: 'Coração liso polido — item descontinuado.' },
  { id: 11, nome: 'Tornozeleira Bolinhas', categoria: 'Tornozeleiras', preco: 89.9, custo: 36, estoque: 14, grupo: 1, ativo: true, sku: 'TOR-001', descricao: 'Tornozeleira com bolinhas, ajustável.' },
  { id: 12, nome: 'Tornozeleira Coração Duplo', categoria: 'Tornozeleiras', preco: 109.9, custo: 45, estoque: 9, grupo: 2, ativo: true, sku: 'TOR-002', descricao: 'Corações duplos com extensor.' },
].map((p) => ({ ...p, img: joiaImg(p.categoria, p.nome) }))

// Fluxo de status do PEDIDO
export const STATUS_PEDIDO = {
  ABERTO: 'EM ABERTO',
  PROCESSAMENTO: 'EM PROCESSAMENTO',
  PAGO: 'PAGAMENTO REALIZADO',
  TRANSITO: 'EM TRÂNSITO',
  ENTREGUE: 'ENTREGUE',
  CANCELADO: 'CANCELADO',
}

// Sequência principal (para o admin avançar 1 passo por vez)
export const FLUXO_PEDIDO = [
  STATUS_PEDIDO.ABERTO,
  STATUS_PEDIDO.PROCESSAMENTO,
  STATUS_PEDIDO.PAGO,
  STATUS_PEDIDO.TRANSITO,
  STATUS_PEDIDO.ENTREGUE,
]

// Fluxo de status da TROCA (por item do pedido)
export const STATUS_TROCA = {
  SOLICITADA: 'TROCA SOLICITADA',
  ACEITA: 'TROCA ACEITA',
  NEGADA: 'TROCA NEGADA',
  ITEM_ENVIADO: 'ITEM ENVIADO',
  ITEM_RECEBIDO: 'ITEM RECEBIDO',
  PROCESSADA: 'TROCA PROCESSADA',
}

// compat: alguns componentes ainda referenciam STATUS_VENDA
export const STATUS_VENDA = STATUS_PEDIDO

export const CLIENTES = [
  {
    id: 1,
    nome: 'Ana Beatriz Souza',
    genero: 'Feminino',
    nascimento: '1995-04-12',
    cpf: '123.456.789-00',
    email: 'ana.souza@email.com',
    telefone: '(11) 98888-1234',
    ranking: 4,
    ativo: true,
    enderecos: [
      { id: 1, nome: 'Casa', tipo: 'Entrega', logradouro: 'Rua das Flores', numero: '120', bairro: 'Centro', cidade: 'São Paulo', estado: 'SP', cep: '01000-000', pais: 'Brasil' },
      { id: 2, nome: 'Cobrança', tipo: 'Cobrança', logradouro: 'Rua das Flores', numero: '120', bairro: 'Centro', cidade: 'São Paulo', estado: 'SP', cep: '01000-000', pais: 'Brasil' },
    ],
    cartoes: [
      { id: 1, numero: '**** **** **** 4321', nome: 'ANA B SOUZA', bandeira: 'Visa', preferencial: true },
    ],
  },
  {
    id: 2,
    nome: 'Carla Mendes Lima',
    genero: 'Feminino',
    nascimento: '1988-09-30',
    cpf: '987.654.321-00',
    email: 'carla.lima@email.com',
    telefone: '(21) 97777-5678',
    ranking: 5,
    ativo: true,
    enderecos: [
      { id: 3, nome: 'Apartamento', tipo: 'Entrega', logradouro: 'Av. Atlântica', numero: '900', bairro: 'Copacabana', cidade: 'Rio de Janeiro', estado: 'RJ', cep: '22000-000', pais: 'Brasil' },
    ],
    cartoes: [
      { id: 2, numero: '**** **** **** 8899', nome: 'CARLA M LIMA', bandeira: 'Mastercard', preferencial: true },
    ],
  },
  {
    id: 3,
    nome: 'Juliana Prata Rocha',
    genero: 'Feminino',
    nascimento: '2000-01-05',
    cpf: '456.789.123-00',
    email: 'juliana.rocha@email.com',
    telefone: '(31) 96666-9012',
    ranking: 3,
    ativo: false,
    enderecos: [
      { id: 4, nome: 'Casa', tipo: 'Entrega', logradouro: 'Rua Minas', numero: '45', bairro: 'Savassi', cidade: 'Belo Horizonte', estado: 'MG', cep: '30000-000', pais: 'Brasil' },
    ],
    cartoes: [],
  },
]

export const BANDEIRAS = ['Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard']

// Pedidos (estado inicial). Cada item pode ter um ciclo de troca (item.troca).
// pagamentos: combinação de cartões e cupons usada no pedido.
export const PEDIDOS = [
  {
    id: 2001, clienteId: 1, cliente: 'Ana Beatriz Souza', data: '2026-08-18', status: STATUS_PEDIDO.ENTREGUE, total: 219.8,
    endereco: 'Casa — Rua das Flores, 120, São Paulo/SP',
    itens: [
      { produtoId: 1, nome: 'Brinco Argola Prata 925', qtd: 1, preco: 89.9, categoria: 'Brincos', troca: null },
      { produtoId: 3, nome: 'Colar Corrente Veneziana', qtd: 1, preco: 129.9, categoria: 'Colares', troca: null },
    ],
    pagamentos: [{ tipo: 'Cartão', ref: 'Visa **** 4321', valor: 219.8 }],
  },
  {
    id: 2002, clienteId: 2, cliente: 'Carla Mendes Lima', data: '2026-08-20', status: STATUS_PEDIDO.TRANSITO, total: 199.9,
    endereco: 'Apartamento — Av. Atlântica, 900, Rio de Janeiro/RJ',
    itens: [{ produtoId: 5, nome: 'Pulseira Riviera Zircônias', qtd: 1, preco: 199.9, categoria: 'Pulseiras', troca: null }],
    pagamentos: [{ tipo: 'Cartão', ref: 'Mastercard **** 8899', valor: 199.9 }],
  },
  {
    id: 2003, clienteId: 1, cliente: 'Ana Beatriz Souza', data: '2026-08-21', status: STATUS_PEDIDO.ABERTO, total: 119.9,
    endereco: 'Casa — Rua das Flores, 120, São Paulo/SP',
    itens: [{ produtoId: 7, nome: 'Anel Solitário Zircônia', qtd: 1, preco: 119.9, categoria: 'Anéis', troca: null }],
    pagamentos: [{ tipo: 'Cartão', ref: 'Visa **** 4321', valor: 89.9 }, { tipo: 'Cupom', ref: 'PRATA10', valor: 10 }, { tipo: 'Cartão', ref: 'Mastercard **** 8899', valor: 20 }],
  },
  {
    id: 2004, clienteId: 2, cliente: 'Carla Mendes Lima', data: '2026-08-19', status: STATUS_PEDIDO.PAGO, total: 259.8,
    endereco: 'Apartamento — Av. Atlântica, 900, Rio de Janeiro/RJ',
    itens: [
      { produtoId: 6, nome: 'Pulseira Elo Português', qtd: 1, preco: 159.9, categoria: 'Pulseiras', troca: null },
      { produtoId: 9, nome: 'Pingente Árvore da Vida', qtd: 1, preco: 79.9, categoria: 'Pingentes', troca: null },
    ],
    pagamentos: [{ tipo: 'Cartão', ref: 'Mastercard **** 8899', valor: 130 }, { tipo: 'Cartão', ref: 'Visa **** 1122', valor: 129.8 }],
  },
  {
    id: 2005, clienteId: 1, cliente: 'Ana Beatriz Souza', data: '2026-08-12', status: STATUS_PEDIDO.ENTREGUE, total: 149.9,
    endereco: 'Casa — Rua das Flores, 120, São Paulo/SP',
    itens: [{ produtoId: 4, nome: 'Colar Choker Coração', qtd: 1, preco: 149.9, categoria: 'Colares', troca: { status: STATUS_TROCA.SOLICITADA, motivo: 'Peça com defeito no fecho' } }],
    pagamentos: [{ tipo: 'Cartão', ref: 'Visa **** 4321', valor: 149.9 }],
  },
  {
    id: 2006, clienteId: 2, cliente: 'Carla Mendes Lima', data: '2026-08-10', status: STATUS_PEDIDO.ENTREGUE, total: 109.9,
    endereco: 'Apartamento — Av. Atlântica, 900, Rio de Janeiro/RJ',
    itens: [{ produtoId: 12, nome: 'Tornozeleira Coração Duplo', qtd: 1, preco: 109.9, categoria: 'Tornozeleiras', troca: { status: STATUS_TROCA.ITEM_ENVIADO, motivo: 'Tamanho não serviu' } }],
    pagamentos: [{ tipo: 'Cupom', ref: 'TROCA-8842', valor: 30 }, { tipo: 'Cartão', ref: 'Mastercard **** 8899', valor: 79.9 }],
  },
]

// Série mensal por categoria (jan–ago 2026) para o gráfico gerencial de vendas
export const VENDAS_MENSAIS = [
  { mes: '2026-01', Brincos: 3200, Colares: 4100, Pulseiras: 2800, Anéis: 3600, Pingentes: 1500, Tornozeleiras: 900 },
  { mes: '2026-02', Brincos: 3600, Colares: 3900, Pulseiras: 3100, Anéis: 3300, Pingentes: 1700, Tornozeleiras: 1100 },
  { mes: '2026-03', Brincos: 4200, Colares: 4600, Pulseiras: 3500, Anéis: 3900, Pingentes: 2000, Tornozeleiras: 1300 },
  { mes: '2026-04', Brincos: 3900, Colares: 5000, Pulseiras: 3300, Anéis: 4200, Pingentes: 1800, Tornozeleiras: 1200 },
  { mes: '2026-05', Brincos: 4500, Colares: 5200, Pulseiras: 4000, Anéis: 4600, Pingentes: 2200, Tornozeleiras: 1500 },
  { mes: '2026-06', Brincos: 4800, Colares: 4800, Pulseiras: 4300, Anéis: 4400, Pingentes: 2100, Tornozeleiras: 1400 },
  { mes: '2026-07', Brincos: 5200, Colares: 5600, Pulseiras: 4700, Anéis: 4900, Pingentes: 2500, Tornozeleiras: 1700 },
  { mes: '2026-08', Brincos: 5600, Colares: 6000, Pulseiras: 5000, Anéis: 5200, Pingentes: 2700, Tornozeleiras: 1800 },
]

export const CUPONS = [
  { codigo: 'PRATA10', tipo: 'Promocional', valor: 10, percentual: false, validade: '2026-12-31', clienteId: null },
  { codigo: 'BEMVINDA', tipo: 'Promocional', valor: 15, percentual: true, validade: '2026-12-31', clienteId: null },
  { codigo: 'TROCA-8842', tipo: 'Troca', valor: 30, percentual: false, validade: '2026-10-31', clienteId: 1 },
  { codigo: 'TROCA-5521', tipo: 'Troca', valor: 45.9, percentual: false, validade: '2026-11-15', clienteId: 1 },
  { codigo: 'TROCA-9033', tipo: 'Troca', valor: 60, percentual: false, validade: '2026-11-30', clienteId: 2 },
]

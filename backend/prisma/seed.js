// Popula o banco com alguns clientes para demonstração/testes.
import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Gera um CPF válido a partir de 9 dígitos base.
function gerarCpf(base9) {
  const n = base9.split('').map(Number)
  let s = 0
  for (let i = 0; i < 9; i++) s += n[i] * (10 - i)
  let d1 = 11 - (s % 11); if (d1 >= 10) d1 = 0
  s = 0
  for (let i = 0; i < 9; i++) s += n[i] * (11 - i)
  s += d1 * 2
  let d2 = 11 - (s % 11); if (d2 >= 10) d2 = 0
  return base9 + d1 + d2
}

// Ana=1, Carlos=2, Mariana=3 (IDs preservados p/ as demais suítes). O administrador
// vem por último (id 4) para restringir o acesso à Análise de Vendas (RF0055 — perfil admin).
const base = [
  { genero: 'Feminino', nome: 'Ana Beatriz Souza', nascimento: '1995-04-12', tel: '(11) 98888-1111', email: 'ana@teste.com', b9: '529982247', ranking: 3, ativo: true },
  { genero: 'Masculino', nome: 'Carlos Eduardo Lima', nascimento: '1988-11-03', tel: '(11) 97777-2222', email: 'carlos@teste.com', b9: '111444777', ranking: 2, ativo: true },
  { genero: 'Feminino', nome: 'Mariana Prata Alves', nascimento: '2000-01-27', tel: '(21) 96666-3333', email: 'mariana@teste.com', b9: '390533447', ranking: 1, ativo: false },
  { genero: 'Masculino', nome: 'Administrador do Sistema', nascimento: '1990-01-01', tel: '(11) 90000-0000', email: 'admin@teste.com', b9: '771888999', ranking: 1, ativo: true, perfil: 'admin' },
]

// Produtos (joias) com estoque — base para o carrinho e a venda (preços redondos).
const produtos = [
  { codigo: 'JOIA001', nome: 'Brinco Argola Prata 925', categoria: 'Brincos', preco: 50.00, estoque: 10 },
  { codigo: 'JOIA002', nome: 'Brinco Ponto de Luz Zircônia', categoria: 'Brincos', preco: 60.00, estoque: 40 },
  { codigo: 'JOIA003', nome: 'Colar Corrente Veneziana', categoria: 'Colares', preco: 150.00, estoque: 3 },
  { codigo: 'JOIA004', nome: 'Colar Choker Coração', categoria: 'Colares', preco: 120.00, estoque: 0 },  // esgotado (RN0031)
  { codigo: 'JOIA005', nome: 'Pulseira Riviera Zircônias', categoria: 'Pulseiras', preco: 200.00, estoque: 2 }, // estoque baixo (RN0031)
  { codigo: 'JOIA006', nome: 'Anel Solitário Zircônia', categoria: 'Anéis', preco: 100.00, estoque: 5 },
  { codigo: 'JOIA007', nome: 'Pingente Árvore da Vida', categoria: 'Pingentes', preco: 80.00, estoque: 30 },
  { codigo: 'JOIA008', nome: 'Tornozeleira Bolinhas', categoria: 'Tornozeleiras', preco: 90.00, estoque: 14 },

  // ---- Massa adicional do catálogo (JOIA009+) — catálogo mais rico para a loja e o
  //      chatbot. NÃO altera os 8 produtos acima (ids 1..8, usados pelas suítes). Todas
  //      nas 6 categorias existentes; sem vendas históricas (não afetam a Análise).
  { codigo: 'JOIA009', nome: 'Brinco Ear Cuff Prata 925', categoria: 'Brincos', preco: 45.00, estoque: 25 },
  { codigo: 'JOIA010', nome: 'Brinco Pérola Shell', categoria: 'Brincos', preco: 70.00, estoque: 18 },
  { codigo: 'JOIA011', nome: 'Brinco Gota Zircônia Cristal', categoria: 'Brincos', preco: 85.00, estoque: 12 },
  { codigo: 'JOIA012', nome: 'Brinco Coração Vazado', categoria: 'Brincos', preco: 40.00, estoque: 30 },
  { codigo: 'JOIA013', nome: 'Brinco Argola Cravejada', categoria: 'Brincos', preco: 110.00, estoque: 8 },

  { codigo: 'JOIA014', nome: 'Colar Ponto de Luz Zircônia', categoria: 'Colares', preco: 130.00, estoque: 15 },
  { codigo: 'JOIA015', nome: 'Colar Mandala Vazada', categoria: 'Colares', preco: 160.00, estoque: 10 },
  { codigo: 'JOIA016', nome: 'Colar Elos Grumet', categoria: 'Colares', preco: 220.00, estoque: 6 },
  { codigo: 'JOIA017', nome: 'Colar Gargantilha Fina', categoria: 'Colares', preco: 95.00, estoque: 20 },
  { codigo: 'JOIA018', nome: 'Colar Pingente Infinito', categoria: 'Colares', preco: 140.00, estoque: 9 },

  { codigo: 'JOIA019', nome: 'Pulseira Veneziana Prata 925', categoria: 'Pulseiras', preco: 90.00, estoque: 16 },
  { codigo: 'JOIA020', nome: 'Pulseira Berloque', categoria: 'Pulseiras', preco: 180.00, estoque: 7 },
  { codigo: 'JOIA021', nome: 'Pulseira Elos Portuguesa', categoria: 'Pulseiras', preco: 150.00, estoque: 11 },
  { codigo: 'JOIA022', nome: 'Pulseira Pedras Coloridas', categoria: 'Pulseiras', preco: 120.00, estoque: 13 },
  { codigo: 'JOIA023', nome: 'Pulseira Cartier Cravejada', categoria: 'Pulseiras', preco: 240.00, estoque: 5 },

  { codigo: 'JOIA024', nome: 'Anel Aparador Cravejado', categoria: 'Anéis', preco: 75.00, estoque: 22 },
  { codigo: 'JOIA025', nome: 'Anel Meia Aliança Zircônia', categoria: 'Anéis', preco: 130.00, estoque: 10 },
  { codigo: 'JOIA026', nome: 'Anel Flor Delicado', categoria: 'Anéis', preco: 60.00, estoque: 28 },
  { codigo: 'JOIA027', nome: 'Anel Falange Liso', categoria: 'Anéis', preco: 35.00, estoque: 40 },
  { codigo: 'JOIA028', nome: 'Anel Trançado Prata 925', categoria: 'Anéis', preco: 90.00, estoque: 14 },

  { codigo: 'JOIA029', nome: 'Pingente Coração Liso', categoria: 'Pingentes', preco: 50.00, estoque: 30 },
  { codigo: 'JOIA030', nome: 'Pingente Nossa Senhora', categoria: 'Pingentes', preco: 65.00, estoque: 24 },
  { codigo: 'JOIA031', nome: 'Pingente Estrela Cadente', categoria: 'Pingentes', preco: 55.00, estoque: 20 },
  { codigo: 'JOIA032', nome: 'Pingente Pérola Shell', categoria: 'Pingentes', preco: 85.00, estoque: 12 },
  { codigo: 'JOIA033', nome: 'Pingente Gota Cristal', categoria: 'Pingentes', preco: 95.00, estoque: 9 },

  { codigo: 'JOIA034', nome: 'Tornozeleira Elos Singapura', categoria: 'Tornozeleiras', preco: 70.00, estoque: 18 },
  { codigo: 'JOIA035', nome: 'Tornozeleira Corações', categoria: 'Tornozeleiras', preco: 80.00, estoque: 15 },
  { codigo: 'JOIA036', nome: 'Tornozeleira Estrelas', categoria: 'Tornozeleiras', preco: 85.00, estoque: 13 },
  { codigo: 'JOIA037', nome: 'Tornozeleira Pingentes', categoria: 'Tornozeleiras', preco: 100.00, estoque: 10 },
  { codigo: 'JOIA038', nome: 'Tornozeleira Dupla Camada', categoria: 'Tornozeleiras', preco: 120.00, estoque: 7 },
]

// ---- +62 produtos GERADOS (JOIA039..JOIA100) → catálogo total de 100 itens ----
// Nas 6 categorias existentes, nomes que acionam os motivos das imagens (coração,
// pérola, zircônia, estrela...). Sem vendas históricas → não afetam a Análise.
;(() => {
  const SING = { Brincos: 'Brinco', Colares: 'Colar', Pulseiras: 'Pulseira', Anéis: 'Anel', Pingentes: 'Pingente', Tornozeleiras: 'Tornozeleira' }
  const TIPOS = {
    Brincos: ['Argola Lisa', 'Ear Cuff', 'Gota Cristal', 'Coração Vazado', 'Estrela', 'Pérola', 'Ponto de Luz', 'Flor', 'Cravejado', 'Pêndulo'],
    Colares: ['Corrente Veneziana', 'Choker', 'Mandala', 'Ponto de Luz', 'Elos Grumet', 'Gargantilha', 'Coração', 'Infinito', 'Estrela', 'Singapura'],
    Pulseiras: ['Veneziana', 'Berloque', 'Elos Portuguesa', 'Riviera', 'Pedras', 'Coração', 'Bolinhas', 'Pérola', 'Malha', 'Grumet', 'Cartier'],
    Anéis: ['Solitário', 'Aparador', 'Meia Aliança', 'Flor', 'Falange', 'Trançado', 'Coração', 'Pérola', 'Infinito', 'Chuveiro', 'Zircônia'],
    Pingentes: ['Árvore da Vida', 'Coração', 'Nossa Senhora', 'Estrela', 'Pérola', 'Gota', 'Infinito', 'Mandala', 'Flor', 'Cruz'],
    Tornozeleiras: ['Bolinhas', 'Corações', 'Estrelas', 'Pingentes', 'Singapura', 'Pérola', 'Berloque', 'Flor', 'Gota', 'Malha'],
  }
  const ACAB = ['Prata 925', 'Zircônia Cristal', 'Ródio Branco', 'Premium', 'Luxo', 'Rosé', 'Pérola', 'Diamantado', 'Cristal', 'Ouro']
  const BASE_PRECO = { Brincos: 45, Colares: 110, Pulseiras: 95, Anéis: 60, Pingentes: 55, Tornozeleiras: 70 }
  const QTD = { Brincos: 10, Colares: 10, Pulseiras: 11, Anéis: 11, Pingentes: 10, Tornozeleiras: 10 } // soma = 62
  let cod = 39
  Object.keys(SING).forEach((cat, ci) => {
    for (let i = 0; i < QTD[cat]; i++) {
      const tipo = TIPOS[cat][i % TIPOS[cat].length]
      const acab = ACAB[(i + ci * 3) % ACAB.length]
      produtos.push({
        codigo: 'JOIA' + String(cod++).padStart(3, '0'),
        nome: `${SING[cat]} ${tipo} ${acab}`,
        categoria: cat,
        preco: BASE_PRECO[cat] + (i % 6) * 20 + (i % 3) * 10,
        estoque: 4 + ((i * 13 + ci * 7) % 45),
      })
    }
  })
})()

// Domínios de precificação (RNF0013 — script de implantação de domínios; RN0013/RN0014).
const gruposPrecificacao = [
  { nome: 'Prata Básica', margem: 60.00 },
  { nome: 'Prata Premium', margem: 110.00 },
  { nome: 'Linha Noiva', margem: 150.00 },
]
// Categorias como tabela de domínio (habilita associação múltipla — RN0012).
const categoriasDominio = ['Brincos', 'Colares', 'Pulseiras', 'Anéis', 'Pingentes', 'Tornozeleiras']

// Grupo de precificação por faixa de preço (determinístico) e custo derivado do preço,
// de modo que preco ≈ custo × (1 + margem/100). Mantém os preços atuais (as suítes dependem).
function grupoPorPreco(preco) {
  if (preco >= 200) return 'Linha Noiva'
  if (preco >= 120) return 'Prata Premium'
  return 'Prata Básica'
}
function custoDoPreco(preco, margem) {
  return Math.round((preco / (1 + Number(margem) / 100)) * 100) / 100
}

// Cupons carregados previamente (geração de cupom está fora do escopo desta fase).
const cupons = [
  { codigo: 'PROMO10', tipo: 'promocional', valor: 10.00 },
  { codigo: 'TROCA20', tipo: 'troca', valor: 20.00 },
  { codigo: 'TROCA35', tipo: 'troca', valor: 35.00 },
  { codigo: 'TROCA40', tipo: 'troca', valor: 40.00 },
  { codigo: 'TROCA50', tipo: 'troca', valor: 50.00 },
]

async function main() {
  // Limpa e REINICIA as sequências (IDs determinísticos: Ana=1, produtos 1..5).
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "feedback_chat","preferencia_cliente","log_transacao","pagamento","item_pedido","pedido","cupom","produto","categoria","grupo_precificacao","cartao","endereco","cliente" RESTART IDENTITY CASCADE')

  // Domínios (RNF0013): grupos de precificação e categorias.
  const grupoPorNome = {}
  for (const g of gruposPrecificacao) grupoPorNome[g.nome] = await prisma.grupoPrecificacao.create({ data: g })
  const categoriaPorNome = {}
  for (const nome of categoriasDominio) categoriaPorNome[nome] = await prisma.categoria.create({ data: { nome } })

  const prodPorCodigo = {}
  for (const p of produtos) {
    const grupoNome = grupoPorPreco(p.preco)
    const grupo = grupoPorNome[grupoNome]
    const custo = custoDoPreco(p.preco, grupo.margem)
    prodPorCodigo[p.codigo] = await prisma.produto.create({
      data: {
        codigo: p.codigo, nome: p.nome, categoria: p.categoria,
        preco: p.preco, estoque: p.estoque, custo,
        grupoPrecificacaoId: grupo.id,
        categorias: { connect: [{ id: categoriaPorNome[p.categoria].id }] }, // categoria principal (RN0012)
      },
    })
  }
  const validade = new Date('2027-12-31')
  for (const c of cupons) await prisma.cupom.create({ data: { ...c, validade } })

  const senhaHash = await bcrypt.hash('Senha@123', 10)
  let i = 1
  for (const c of base) {
    await prisma.cliente.create({
      data: {
        codigo: 'CLI' + String(i).padStart(4, '0'),
        genero: c.genero,
        nome: c.nome,
        dataNascimento: new Date(c.nascimento),
        cpf: gerarCpf(c.b9),
        telefone: c.tel,
        email: c.email,
        senhaHash,
        perfil: c.perfil || 'cliente',
        ranking: c.ranking,
        ativo: c.ativo,
        // Endereço de entrega+cobrança (RN0021/RN0022) e um cartão preferencial.
        enderecos: {
          create: [{
            tipo: 'ambos', identificacao: 'Casa', tipoResidencia: 'Própria',
            tipoLogradouro: 'Rua', logradouro: 'das Flores', numero: String(100 + i),
            bairro: 'Centro', cep: '01000000', cidade: 'São Paulo', estado: 'SP', pais: 'Brasil',
          }],
        },
        cartoes: {
          create: [{
            numero: '4111111111111111', nomeImpresso: c.nome.toUpperCase(),
            bandeira: 'Visa', codSeguranca: '123', preferencial: true,
          }],
        },
      },
    })
    i++
  }

  // ----------------------------------------------------------------------------
  //  Massa de dados para a Análise de Vendas (RF0055 / RNF0043)
  //  Vendas históricas de 2026 em várias categorias e meses, com status distintos.
  //  RN0074 — compras APROVADA, EM TRANSPORTE ou ENTREGUE entram no gráfico; as demais
  //  (EM PROCESSAMENTO, REPROVADA, canceladas) servem de ruído e NÃO devem contar.
  //  As vendas "curadas" de jan–abr são todas ENTREGUE; o ruído dos mesmos meses usa só
  //  status que não contam, para manter os totais estáveis para os testes.
  //  Estes pedidos são registros históricos: não dão baixa no estoque (que segue
  //  determinístico para as demais suítes).
  // ----------------------------------------------------------------------------
  // categoria → produto usado (preços redondos para conferência direta)
  const PROD_CAT = {
    Brincos: 'JOIA001', Colares: 'JOIA003', Anéis: 'JOIA006',
    Pulseiras: 'JOIA005', Pingentes: 'JOIA007', Tornozeleiras: 'JOIA008',
  }

  async function criarVenda({ ym, categoria, status, qtd, clienteId = 2 }) {
    const prod = prodPorCodigo[PROD_CAT[categoria]]
    const [a, m] = ym.split('-').map(Number)
    const data = new Date(Date.UTC(a, m - 1, 15, 12, 0, 0)) // dia 15, meio-dia UTC (longe das bordas do mês)
    const valorUnitario = Number(prod.preco)
    const valorItens = valorUnitario * qtd
    return prisma.pedido.create({
      data: {
        // por padrão vinculadas ao Carlos (id 2): cliente real nunca excluído pelas suítes
        // (o cliente_crud exclui a Ana/id 1, que precisa ficar sem pedidos — FK).
        clienteId, data, status,
        valorItens, valorFrete: 0, valorTotal: valorItens,
        enderecoEntrega: 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)',
        itens: { create: [{ produtoId: prod.id, nomeProduto: prod.nome, quantidade: qtd, valorUnitario }] },
      },
    })
  }

  // Compras ENTREGUE (contam no gráfico). Valor mensal por categoria = preço × qtd.
  //   Brincos(×50)   01=200 02=300 03=400 04=500
  //   Colares(×150)  01=300 02=450 03=600 04=300
  //   Anéis(×100)    01=300 02=200 03=500 04=400
  //   Pulseiras(×200)01=200 02=400 03=200 04=600
  const entregues = [
    { ym: '2026-01', categoria: 'Brincos', qtd: 4 }, { ym: '2026-02', categoria: 'Brincos', qtd: 6 }, { ym: '2026-03', categoria: 'Brincos', qtd: 8 }, { ym: '2026-04', categoria: 'Brincos', qtd: 10 },
    { ym: '2026-01', categoria: 'Colares', qtd: 2 }, { ym: '2026-02', categoria: 'Colares', qtd: 3 }, { ym: '2026-03', categoria: 'Colares', qtd: 4 }, { ym: '2026-04', categoria: 'Colares', qtd: 2 },
    { ym: '2026-01', categoria: 'Anéis', qtd: 3 }, { ym: '2026-02', categoria: 'Anéis', qtd: 2 }, { ym: '2026-03', categoria: 'Anéis', qtd: 5 }, { ym: '2026-04', categoria: 'Anéis', qtd: 4 },
    { ym: '2026-01', categoria: 'Pulseiras', qtd: 1 }, { ym: '2026-02', categoria: 'Pulseiras', qtd: 2 }, { ym: '2026-03', categoria: 'Pulseiras', qtd: 1 }, { ym: '2026-04', categoria: 'Pulseiras', qtd: 3 },
  ]
  for (const v of entregues) await criarVenda({ ...v, status: 'ENTREGUE' })

  // Ruído (RN0074): status que NÃO contam, nos mesmos meses/categorias — totais inalterados.
  const ruido = [
    { ym: '2026-01', categoria: 'Colares', qtd: 10, status: 'REPROVADA' },
    { ym: '2026-02', categoria: 'Brincos', qtd: 20, status: 'EM PROCESSAMENTO' },
    { ym: '2026-03', categoria: 'Anéis', qtd: 7, status: 'EM PROCESSAMENTO' },
    { ym: '2026-04', categoria: 'Pulseiras', qtd: 5, status: 'REPROVADA' },
  ]
  for (const v of ruido) await criarVenda(v)

  // ---- Mais vendas ENTREGUE "gerais" (mai–ago/26), nas 6 categorias ----
  // Ficam FORA de jan–abr para não interferir nas conferências dos testes da análise.
  const geraisEntregues = [
    { ym: '2026-05', categoria: 'Brincos', qtd: 12 }, { ym: '2026-06', categoria: 'Brincos', qtd: 14 }, { ym: '2026-07', categoria: 'Brincos', qtd: 10 }, { ym: '2026-08', categoria: 'Brincos', qtd: 16 },
    { ym: '2026-05', categoria: 'Colares', qtd: 4 }, { ym: '2026-06', categoria: 'Colares', qtd: 5 }, { ym: '2026-07', categoria: 'Colares', qtd: 3 }, { ym: '2026-08', categoria: 'Colares', qtd: 6 },
    { ym: '2026-05', categoria: 'Anéis', qtd: 6 }, { ym: '2026-06', categoria: 'Anéis', qtd: 4 }, { ym: '2026-07', categoria: 'Anéis', qtd: 7 }, { ym: '2026-08', categoria: 'Anéis', qtd: 5 },
    { ym: '2026-05', categoria: 'Pulseiras', qtd: 2 }, { ym: '2026-06', categoria: 'Pulseiras', qtd: 3 }, { ym: '2026-07', categoria: 'Pulseiras', qtd: 2 }, { ym: '2026-08', categoria: 'Pulseiras', qtd: 4 },
    { ym: '2026-05', categoria: 'Pingentes', qtd: 5 }, { ym: '2026-06', categoria: 'Pingentes', qtd: 6 }, { ym: '2026-07', categoria: 'Pingentes', qtd: 7 }, { ym: '2026-08', categoria: 'Pingentes', qtd: 4 },
    { ym: '2026-05', categoria: 'Tornozeleiras', qtd: 3 }, { ym: '2026-06', categoria: 'Tornozeleiras', qtd: 4 }, { ym: '2026-07', categoria: 'Tornozeleiras', qtd: 2 }, { ym: '2026-08', categoria: 'Tornozeleiras', qtd: 5 },
  ]
  for (const v of geraisEntregues) await criarVenda({ ...v, status: 'ENTREGUE' })

  // Mais ruído geral (mai–ago) em status variados — NÃO contam (nenhum EM TRANSPORTE aqui,
  // para que os únicos "prontos para entregar" sejam os de demonstração abaixo).
  const geraisRuido = [
    { ym: '2026-05', categoria: 'Pulseiras', qtd: 4, status: 'REPROVADA' },
    { ym: '2026-06', categoria: 'Pingentes', qtd: 8, status: 'EM PROCESSAMENTO' },
    { ym: '2026-07', categoria: 'Colares', qtd: 5, status: 'REPROVADA' },
    { ym: '2026-08', categoria: 'Anéis', qtd: 9, status: 'EM PROCESSAMENTO' },
  ]
  for (const v of geraisRuido) await criarVenda(v)

  // ---- Pedidos EM TRANSPORTE prontos para "Confirmar entrega" (demonstração ao vivo) ----
  // Em /admin/pedidos, ao clicar em "Confirmar entrega" cada um passa a ENTREGUE e
  // passa a ser contabilizado no gráfico no seu mês/categoria (mai/26).
  const paraConfirmar = [
    { ym: '2026-05', categoria: 'Brincos', qtd: 4 },   // +R$ 200 em Brincos/mai   (600 → 800)
    { ym: '2026-05', categoria: 'Colares', qtd: 2 },   // +R$ 300 em Colares/mai   (600 → 900)
    { ym: '2026-05', categoria: 'Pingentes', qtd: 5 }, // +R$ 400 em Pingentes/mai (400 → 800)
  ]
  const idsConfirmar = []
  for (const v of paraConfirmar) {
    const p = await criarVenda({ ...v, status: 'EM TRANSPORTE' })
    const total = Number(prodPorCodigo[PROD_CAT[v.categoria]].preco) * v.qtd
    idsConfirmar.push(`#${p.id} ${v.categoria}/mai +R$${total}`)
  }

  // ----------------------------------------------------------------------------
  //  Massa AMPLA — 24 meses anteriores até o mês corrente (RF0055 / RNF0043).
  //  Gera vendas ENTREGUE nas 6 categorias para cada mês da janela (eixo X por mês/ano),
  //  dando ao gráfico um histórico longo para a demonstração. PULA os meses já curados
  //  (2026-01..2026-08) para NÃO alterar as asserções dos testes (jan–abr) nem a massa
  //  "gerais" (mai–ago). Inclui ruído (status != ENTREGUE) em meses variados.
  //  As vendas caem no dia 15 (criarVenda); no mês corrente o dia 15 já passou.
  // ----------------------------------------------------------------------------
  const CATS_AMPLA = ['Brincos', 'Colares', 'Anéis', 'Pulseiras', 'Pingentes', 'Tornozeleiras']
  const QTD_BASE = { Brincos: 8, Colares: 4, Anéis: 5, Pulseiras: 3, Pingentes: 5, Tornozeleiras: 4 }
  const CURADOS = new Set(['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08'])
  const hoje = new Date()
  let ampliadoEntregue = 0, ampliadoRuido = 0
  for (let i = 23; i >= 0; i--) { // i=23 → 24 meses atrás … i=0 → mês corrente
    const d = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() - i, 1))
    const ym = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
    if (CURADOS.has(ym)) continue
    const idx = 23 - i
    for (let c = 0; c < CATS_AMPLA.length; c++) {
      const qtd = QTD_BASE[CATS_AMPLA[c]] + ((idx + c) % 5) // variação determinística
      await criarVenda({ ym, categoria: CATS_AMPLA[c], qtd, status: 'ENTREGUE' })
      ampliadoEntregue++
    }
    if (idx % 3 === 0) { await criarVenda({ ym, categoria: 'Colares', qtd: 7, status: 'REPROVADA' }); ampliadoRuido++ }
    if (idx % 4 === 1) { await criarVenda({ ym, categoria: 'Brincos', qtd: 9, status: 'EM PROCESSAMENTO' }); ampliadoRuido++ }
  }

  // ----------------------------------------------------------------------------
  //  RNF0044 — Massa para o Chatbot de Recomendação com IA.
  //  Precisamos de pelo menos DOIS clientes com históricos DISTINTOS. O Carlos (id 2)
  //  já concentra o histórico das vendas acima (forte em Brincos/Anéis). Criamos aqui
  //  a Beatriz — cliente ATIVA, com histórico DISTINTO (Colares/Pingentes/Pulseiras) —
  //  em meses FORA de jan–abr (não interfere nas asserções da Análise de Vendas).
  //  Também gravamos as PREFERÊNCIAS explícitas (critério e) e um FEEDBACK inicial
  //  (útil/não útil) que serve de sinal supervisionado para o treino do recomendador.
  // ----------------------------------------------------------------------------
  const senhaHashBea = senhaHash
  const beatriz = await prisma.cliente.create({
    data: {
      codigo: 'CLI0005', genero: 'Feminino', nome: 'Beatriz Nicolle Ramos',
      dataNascimento: new Date('1998-07-19'), cpf: gerarCpf('640827395'),
      telefone: '(11) 95555-4444', email: 'beatriz@teste.com', senhaHash: senhaHashBea,
      perfil: 'cliente', ranking: 2, ativo: true,
      enderecos: { create: [{
        tipo: 'ambos', identificacao: 'Casa', tipoResidencia: 'Própria',
        tipoLogradouro: 'Rua', logradouro: 'das Acácias', numero: '77',
        bairro: 'Jardins', cep: '01400000', cidade: 'São Paulo', estado: 'SP', pais: 'Brasil',
      }] },
      cartoes: { create: [{
        numero: '5222222222222222', nomeImpresso: 'BEATRIZ N RAMOS',
        bandeira: 'Mastercard', codSeguranca: '321', preferencial: true,
      }] },
    },
  })

  // Histórico distinto da Beatriz (ENTREGUE em set/out — fora de jan–abr).
  const beatrizVendas = [
    { ym: '2026-09', categoria: 'Colares', qtd: 3 }, { ym: '2026-10', categoria: 'Colares', qtd: 4 },
    { ym: '2026-09', categoria: 'Pingentes', qtd: 5 }, { ym: '2026-10', categoria: 'Pingentes', qtd: 3 },
    { ym: '2026-10', categoria: 'Pulseiras', qtd: 2 },
  ]
  for (const v of beatrizVendas) await criarVenda({ ...v, status: 'ENTREGUE', clienteId: beatriz.id })

  // Preferências explícitas (critério e) coerentes com cada perfil.
  await prisma.preferenciaCliente.create({
    data: { clienteId: 2, categorias: 'Brincos,Anéis', faixaPrecoMin: 40, faixaPrecoMax: 120, ocasioes: 'Uso diário,Presente' },
  })
  await prisma.preferenciaCliente.create({
    data: { clienteId: beatriz.id, categorias: 'Colares,Pingentes', faixaPrecoMin: 80, faixaPrecoMax: 220, ocasioes: 'Casamento,Presente' },
  })

  // Feedback inicial (sinal de treino): útil reforça categoria, não útil penaliza.
  const pid = (cod) => prodPorCodigo[cod].id
  const feedbacks = [
    { clienteId: 2, pergunta: 'Quero um presente especial', resposta: 'Recomendo o Brinco Argola Prata 925.', produtosIds: String(pid('JOIA001')), util: true },
    { clienteId: 2, pergunta: 'Algo para usar no dia a dia', resposta: 'O Anel Solitário Zircônia combina com o seu estilo.', produtosIds: String(pid('JOIA006')), util: true },
    { clienteId: 2, pergunta: 'Tem pingente bonito?', resposta: 'Que tal o Pingente Árvore da Vida?', produtosIds: String(pid('JOIA007')), util: false },
    { clienteId: beatriz.id, pergunta: 'Colar para casamento', resposta: 'O Colar Corrente Veneziana é elegante para a ocasião.', produtosIds: String(pid('JOIA003')), util: true },
    { clienteId: beatriz.id, pergunta: 'Quero um pingente delicado', resposta: 'O Pingente Árvore da Vida é perfeito.', produtosIds: String(pid('JOIA007')), util: true },
    { clienteId: beatriz.id, pergunta: 'Mostra uns brincos grandes', resposta: 'Veja o Brinco Argola Prata 925.', produtosIds: String(pid('JOIA001')), util: false },
  ]
  for (const f of feedbacks) await prisma.feedbackChat.create({ data: f })

  const entregueCount = entregues.length + geraisEntregues.length + ampliadoEntregue
  const ruidoCount = ruido.length + geraisRuido.length + ampliadoRuido
  const totalHist = entregueCount + ruidoCount + paraConfirmar.length
  console.log(`Seed concluído: ${base.length} clientes (1 admin), ${produtos.length} produtos, ${cupons.length} cupons, ${totalHist} vendas históricas.`)
  console.log(`  ENTREGUE (contam no gráfico): ${entregueCount} · outros status (não contam): ${ruidoCount}`)
  console.log(`  Massa ampla (24 meses até o mês corrente): +${ampliadoEntregue} ENTREGUE · +${ampliadoRuido} ruído`)
  console.log(`  EM TRANSPORTE p/ confirmar entrega: ${idsConfirmar.join(' · ')}`)
  console.log(`  Chatbot IA (RNF0044): +1 cliente (Beatriz id ${beatriz.id}, set/out), 2 preferências, ${feedbacks.length} feedbacks iniciais.`)
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())

// Camada de Persistência — Análise de histórico de vendas (RF0055).
import { prisma } from '../config/prisma.js'

export const analiseRepository = {
  // Verificação de perfil para restringir o acesso ao gráfico (critério: só administrador).
  clientePorId(id) {
    return prisma.cliente.findUnique({ where: { id }, select: { id: true, nome: true, perfil: true } })
  },

  // Vendas contabilizáveis no período, com os itens e a categoria do produto.
  // RN0074 — somente compras com status APROVADA, EM TRANSPORTE ou ENTREGUE entram no
  // cálculo (REPROVADA/canceladas ficam de fora). Filtro por status e data no banco (RNF0011).
  vendasContabilizadas(inicio, fim) {
    return prisma.pedido.findMany({
      where: { status: { in: ['APROVADA', 'EM TRANSPORTE', 'ENTREGUE'] }, data: { gte: inicio, lt: fim } },
      select: {
        data: true,
        itens: {
          select: {
            quantidade: true,
            valorUnitario: true,
            produto: { select: { categoria: true } },
          },
        },
      },
    })
  },

  // Categorias disponíveis para comparação (distintas, a partir do catálogo).
  async categorias() {
    const linhas = await prisma.produto.findMany({
      distinct: ['categoria'],
      select: { categoria: true },
      orderBy: { categoria: 'asc' },
    })
    return linhas.map((l) => l.categoria)
  },
}

// Camada de Persistência — Chatbot de Recomendação com IA (RNF0044).
// Preferências do cliente, feedback das respostas e os dados de vendas/feedback
// usados para treinar o recomendador.
import { prisma } from '../config/prisma.js'

// Status que NÃO representam uma compra efetiva (não contam como preferência).
const STATUS_NAO_CONTA = ['CANCELADO', 'REPROVADA']

export const chatRepository = {
  clientePorId(id) {
    return prisma.cliente.findUnique({
      where: { id },
      select: { id: true, nome: true, perfil: true, ranking: true, ativo: true },
    })
  },

  // ---- Preferências explícitas (critério e) ----
  preferencia(clienteId) {
    return prisma.preferenciaCliente.findUnique({ where: { clienteId } })
  },
  salvarPreferencia(clienteId, dados) {
    return prisma.preferenciaCliente.upsert({
      where: { clienteId },
      create: { clienteId, ...dados },
      update: dados,
    })
  },

  // ---- Catálogo (âncora das recomendações — nunca sugerir fora daqui) ----
  produtosAtivos() {
    return prisma.produto.findMany({ where: { ativo: true }, orderBy: { id: 'asc' } })
  },
  // Produtos MAIS VENDIDOS (soma de quantidade em pedidos efetivos) — dado real,
  // evita o chatbot "inventar" o campeão de vendas.
  async maisVendidos(limite) {
    const grupos = await prisma.itemPedido.groupBy({
      by: ['produtoId'],
      where: { pedido: { status: { notIn: STATUS_NAO_CONTA } } },
      _sum: { quantidade: true },
      orderBy: { _sum: { quantidade: 'desc' } },
      take: Number.isFinite(limite) ? limite : 10,
    })
    const ids = grupos.map((g) => g.produtoId)
    if (!ids.length) return []
    const prods = await prisma.produto.findMany({ where: { id: { in: ids }, ativo: true } })
    const byId = Object.fromEntries(prods.map((p) => [p.id, p]))
    return grupos.map((g) => (byId[g.produtoId] ? { ...byId[g.produtoId], vendidos: g._sum.quantidade } : null)).filter(Boolean)
  },
  categoriasDosProdutos(ids) {
    return prisma.produto.findMany({ where: { id: { in: ids } }, select: { id: true, categoria: true } })
  },

  // ---- Feedback das respostas (critério d) ----
  criarFeedback(dados) {
    return prisma.feedbackChat.create({ data: dados })
  },
  feedbackPorId(id) {
    return prisma.feedbackChat.findUnique({ where: { id } })
  },
  atualizarFeedback(id, util) {
    return prisma.feedbackChat.update({ where: { id }, data: { util } })
  },

  // ---- Dados para treinar / re-treinar o recomendador (critério c) ----
  // Itens efetivamente comprados (categoria + preço + quantidade), por cliente.
  itensComprados() {
    return prisma.itemPedido.findMany({
      where: { pedido: { status: { notIn: STATUS_NAO_CONTA } } },
      select: {
        quantidade: true,
        valorUnitario: true,
        pedido: { select: { clienteId: true } },
        produto: { select: { categoria: true } },
      },
    })
  },
  // Feedback já avaliado (útil/não útil) — o sinal supervisionado do treino.
  feedbacksAvaliados() {
    return prisma.feedbackChat.findMany({
      where: { util: { not: null } },
      select: { clienteId: true, produtosIds: true, util: true },
    })
  },
}

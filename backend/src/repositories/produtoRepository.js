// Camada de Persistência — acesso a dados de Produto via Prisma.
import { prisma } from '../config/prisma.js'

const INCLUDE = { grupoPrecificacao: true, categorias: true }

export const produtoRepository = {
  // Loja: apenas produtos ativos (base do carrinho — RF0031).
  listar() {
    return prisma.produto.findMany({ where: { ativo: true }, orderBy: { nome: 'asc' }, include: INCLUDE })
  },
  // Admin: todos os produtos (inclui inativos/fora de mercado) — RF0015.
  listarTodos() {
    return prisma.produto.findMany({ orderBy: { nome: 'asc' }, include: INCLUDE })
  },
  buscarPorId(id) {
    return prisma.produto.findUnique({ where: { id }, include: INCLUDE })
  },
  buscarPorCodigo(codigo) {
    return prisma.produto.findUnique({ where: { codigo } })
  },
  criar(data) {
    return prisma.produto.create({ data, include: INCLUDE })
  },
  atualizar(id, data) {
    return prisma.produto.update({ where: { id }, data, include: INCLUDE })
  },
  // Produtos ativos sem estoque (candidatos à inativação automática — RF0013).
  semEstoqueAtivos() {
    return prisma.produto.findMany({ where: { ativo: true, estoque: 0 }, include: { itens: true } })
  },
  grupos() {
    return prisma.grupoPrecificacao.findMany({ orderBy: { margem: 'asc' } })
  },
  grupoPorId(id) {
    return prisma.grupoPrecificacao.findUnique({ where: { id } })
  },
  categorias() {
    return prisma.categoria.findMany({ orderBy: { nome: 'asc' } })
  },
  categoriasPorNomes(nomes) {
    return prisma.categoria.findMany({ where: { nome: { in: nomes } } })
  },
  // Maior código JOIA#### atual (para gerar o próximo — RNF0021).
  async ultimoCodigo() {
    const p = await prisma.produto.findFirst({
      where: { codigo: { startsWith: 'JOIA' } }, orderBy: { codigo: 'desc' }, select: { codigo: true },
    })
    return p?.codigo || null
  },
}

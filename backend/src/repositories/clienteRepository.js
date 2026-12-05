// Camada de Persistência — acesso a dados de Cliente via Prisma (ORM).
// Não contém regra de negócio (isso fica no service).
import { prisma } from '../config/prisma.js'

export const clienteRepository = {
  listar(filtro = {}) {
    return prisma.cliente.findMany({ where: filtro, orderBy: { nome: 'asc' } })
  },

  buscarPorId(id) {
    return prisma.cliente.findUnique({ where: { id }, include: { enderecos: true, cartoes: true } })
  },

  buscarPorCpf(cpf) {
    return prisma.cliente.findUnique({ where: { cpf } })
  },

  buscarPorEmail(email) {
    return prisma.cliente.findUnique({ where: { email } })
  },

  criar(dados) {
    return prisma.cliente.create({ data: dados })
  },

  atualizar(id, dados) {
    return prisma.cliente.update({ where: { id }, data: dados })
  },

  definirAtivo(id, ativo) {
    return prisma.cliente.update({ where: { id }, data: { ativo } })
  },

  excluir(id) {
    return prisma.cliente.delete({ where: { id } })
  },

  contarClientes() {
    return prisma.cliente.count()
  },

  // RNF0034 — substitui SOMENTE os endereços do cliente (fluxo isolado, sem tocar o resto).
  substituirEnderecos(id, enderecos) {
    return prisma.cliente.update({
      where: { id },
      data: { enderecos: { deleteMany: {}, create: enderecos } },
      include: { enderecos: true, cartoes: true },
    })
  },

  // RN0027 — perfil de compra: soma e contagem das compras efetivadas (não conta
  // EM PROCESSAMENTO nem REPROVADA).
  async resumoCompras(clienteId) {
    const pedidos = await prisma.pedido.findMany({
      where: { clienteId, status: { notIn: ['EM PROCESSAMENTO', 'REPROVADA'] } },
      select: { valorTotal: true },
    })
    const total = pedidos.reduce((s, p) => s + Number(p.valorTotal), 0)
    return { total, quantidade: pedidos.length }
  },
}

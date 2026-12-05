// Camada de Persistência — Pedido e entidades relacionadas à venda.
import { prisma } from '../config/prisma.js'

export const pedidoRepository = {
  clienteCompleto(id) {
    return prisma.cliente.findUnique({ where: { id }, include: { enderecos: true, cartoes: true } })
  },
  produtoPorId(id) {
    return prisma.produto.findUnique({ where: { id } })
  },
  cupomPorCodigo(codigo) {
    return prisma.cupom.findUnique({ where: { codigo } })
  },
  marcarCupomUsado(id) {
    return prisma.cupom.update({ where: { id }, data: { usado: true } })
  },
  criarEnderecoCliente(clienteId, dados) {
    return prisma.endereco.create({ data: { ...dados, clienteId } })
  },
  criarCartaoCliente(clienteId, dados) {
    return prisma.cartao.create({ data: { ...dados, clienteId } })
  },
  criarCupomTroca(clienteId, codigo, valor, validade) {
    return prisma.cupom.create({ data: { codigo, tipo: 'troca', valor, validade, clienteId } })
  },
  criarPedido(data) {
    return prisma.pedido.create({ data, include: { itens: true, pagamentos: true } })
  },
  buscarPorId(id) {
    return prisma.pedido.findUnique({ where: { id }, include: { itens: true, pagamentos: true, cliente: true } })
  },
  atualizarPedido(id, data) {
    return prisma.pedido.update({ where: { id }, data, include: { itens: true, pagamentos: true } })
  },
  listarPedidos(where = {}) {
    return prisma.pedido.findMany({ where, orderBy: { id: 'desc' }, include: { itens: true, pagamentos: true, cliente: true } })
  },
  ajustarEstoque(produtoId, delta) {
    return prisma.produto.update({ where: { id: produtoId }, data: { estoque: { increment: delta } } })
  },
  marcarItemTroca(itemId, emTroca) {
    return prisma.itemPedido.update({ where: { id: itemId }, data: { emTroca } })
  },
  cuponsDoCliente(clienteId) {
    return prisma.cupom.findMany({ where: { clienteId }, orderBy: { id: 'desc' } })
  },
  // ---- Reservas de estoque (bloqueio do carrinho — RN0044/RNF0045) ----
  criarReserva(clienteId, produtoId, quantidade, expiraEm) {
    return prisma.reserva.create({ data: { clienteId, produtoId, quantidade, expiraEm } })
  },
  reservasAtivas(clienteId) {
    return prisma.reserva.findMany({ where: { clienteId, ativa: true } })
  },
  expirarReservas(clienteId, agora) {
    // desativa reservas vencidas do cliente e retorna os produtos liberados
    return prisma.reserva.updateMany({
      where: { clienteId, ativa: true, expiraEm: { lte: agora } }, data: { ativa: false },
    })
  },
  reservasVencidas(clienteId, agora) {
    return prisma.reserva.findMany({ where: { clienteId, ativa: true, expiraEm: { lte: agora } } })
  },
  limparReservasCliente(clienteId) {
    return prisma.reserva.updateMany({ where: { clienteId, ativa: true }, data: { ativa: false } })
  },
}

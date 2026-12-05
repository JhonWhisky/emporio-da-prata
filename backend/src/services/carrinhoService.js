// Camada de Negócio — bloqueio temporário de itens no carrinho (RN0044, RN0045, RNF0042).
import { pedidoRepository } from '../repositories/pedidoRepository.js'

// Prazo parametrizado (segundos) a partir do último item incluído.
const PRAZO_S = Number(process.env.BLOQUEIO_SEGUNDOS || 300)

export const carrinhoService = {
  // RN0044 — ao adicionar, bloqueia (reserva) o item por um prazo parametrizado.
  async reservar(clienteId, produtoId, quantidade) {
    const expiraEm = new Date(Date.now() + PRAZO_S * 1000)
    await pedidoRepository.criarReserva(Number(clienteId), Number(produtoId), Number(quantidade), expiraEm)
    return { ok: true, prazoSegundos: PRAZO_S, expiraEm }
  },
  // Consulta os bloqueios ativos do cliente (para verificação/demonstração — RN0028).
  async ativas(clienteId) {
    return pedidoRepository.reservasAtivas(Number(clienteId))
  },
  // RN0032 — revalida o estoque entre a adição ao carrinho e a finalização.
  // Ajusta as quantidades ao disponível e marca como removidos os itens esgotados/indisponíveis.
  async revalidar(itens = []) {
    const resultado = []
    for (const it of itens) {
      const prod = await pedidoRepository.produtoPorId(Number(it.produtoId))
      const solicitada = Number(it.quantidade)
      const base = { produtoId: Number(it.produtoId), nome: prod?.nome || 'Produto', quantidadeSolicitada: solicitada }
      if (!prod || !prod.ativo || prod.estoque <= 0) {
        resultado.push({ ...base, estoque: prod?.estoque ?? 0, quantidadeFinal: 0, status: 'removido' })
      } else if (prod.estoque < solicitada) {
        resultado.push({ ...base, estoque: prod.estoque, quantidadeFinal: prod.estoque, status: 'ajustado' })
      } else {
        resultado.push({ ...base, estoque: prod.estoque, quantidadeFinal: solicitada, status: 'ok' })
      }
    }
    const ajustes = resultado.filter((r) => r.status !== 'ok')
    return { itens: resultado, ajustes, houveMudanca: ajustes.length > 0 }
  },
  // Expira os bloqueios: com forcar=true, vence tudo (gatilho de demonstração); senão só os vencidos.
  async expirar(clienteId, forcar) {
    const agora = forcar ? new Date(Date.now() + 1e12) : new Date()
    const vencidas = await pedidoRepository.reservasVencidas(Number(clienteId), agora)
    await pedidoRepository.expirarReservas(Number(clienteId), agora)
    // RN0045 — ao desbloquear, todos os itens do mesmo produto saem do carrinho.
    return { removidos: [...new Set(vencidas.map((r) => r.produtoId))] }
  },
}

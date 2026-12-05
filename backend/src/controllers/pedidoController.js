import { pedidoService } from '../services/pedidoService.js'

const h = (fn) => async (req, res, next) => { try { res.json(await fn(req)) } catch (e) { next(e) } }

export const pedidoController = {
  async criar(req, res, next) {
    try { res.status(201).json(await pedidoService.criar(req.body)) } catch (e) { next(e) }
  },
  resumo: h((req) => pedidoService.calcularResumo(req.body)),
  listar: h((req) => pedidoService.listar(req.query.clienteId)),
  cupons: h((req) => pedidoService.cuponsCliente(req.query.clienteId)),
  obter: h((req) => pedidoService.buscarPorId(req.params.id)),
  // Administrador — ciclo de status
  despachar: h((req) => pedidoService.despachar(Number(req.params.id))),
  entregar: h((req) => pedidoService.entregar(Number(req.params.id))),
  autorizarTroca: h((req) => pedidoService.autorizarTroca(Number(req.params.id))),
  receberTroca: h((req) => pedidoService.confirmarRecebimentoTroca(Number(req.params.id))),
  // Cliente — solicitar troca
  solicitarTroca: h((req) => pedidoService.solicitarTroca(Number(req.params.id), req.body)),
}

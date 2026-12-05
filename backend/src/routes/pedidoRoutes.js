import { Router } from 'express'
import { pedidoController } from '../controllers/pedidoController.js'

const router = Router()
router.post('/', pedidoController.criar)            // RF0033..RF0038 — criar pedido (→ APROVADA/REPROVADA)
router.post('/resumo', pedidoController.resumo)     // prévia de subtotal/frete/total
router.get('/cupons', pedidoController.cupons)      // cupons do cliente (?clienteId=)
router.get('/', pedidoController.listar)            // lista pedidos (?clienteId=)
router.get('/:id', pedidoController.obter)
// Ciclo de status (Administrador)
router.patch('/:id/despachar', pedidoController.despachar)        // APROVADA → EM TRANSPORTE
router.patch('/:id/entregar', pedidoController.entregar)          // EM TRANSPORTE → ENTREGUE
router.patch('/:id/troca/autorizar', pedidoController.autorizarTroca)  // EM TROCA → TROCA AUTORIZADA
router.patch('/:id/troca/receber', pedidoController.receberTroca)      // TROCA AUTORIZADA → TROCADO
// Troca (Cliente)
router.post('/:id/troca', pedidoController.solicitarTroca)        // ENTREGUE → EM TROCA
export default router

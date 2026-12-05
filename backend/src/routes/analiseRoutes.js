import { Router } from 'express'
import { analiseController } from '../controllers/analiseController.js'

const router = Router()
router.get('/categorias', analiseController.categorias) // categorias disponíveis para comparação
router.get('/vendas', analiseController.vendas)          // RF0055 — histórico por período/categoria (admin)
export default router

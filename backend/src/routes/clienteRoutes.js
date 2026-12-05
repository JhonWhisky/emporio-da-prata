// Rotas REST do módulo de Clientes.
import { Router } from 'express'
import { clienteController } from '../controllers/clienteController.js'

const router = Router()

router.get('/', clienteController.listar)            // RF0024 — consultar/filtrar
router.get('/:id', clienteController.obter)
router.post('/', clienteController.criar)            // RF0021 — cadastrar
router.put('/:id', clienteController.atualizar)      // RF0022 — alterar
router.patch('/:id/senha', clienteController.alterarSenha)   // RF0028 — alterar senha
router.patch('/:id/enderecos', clienteController.alterarEnderecos) // RNF0034 — alterar só endereços
router.patch('/:id/ranking', clienteController.recalcularRanking)  // RN0027 — recalcular ranking
router.patch('/:id/inativar', clienteController.inativar)    // RF0023 — inativar
router.patch('/:id/reativar', clienteController.reativar)
router.delete('/:id', clienteController.excluir)     // exclusão definitiva (≠ inativar)

export default router

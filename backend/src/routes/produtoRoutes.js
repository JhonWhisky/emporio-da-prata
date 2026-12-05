// Rotas REST do módulo de Produtos (Cadastro de Produtos — RF0011..RF0016).
import { Router } from 'express'
import { produtoController } from '../controllers/produtoController.js'

const router = Router()
router.get('/', produtoController.listar)                 // loja: ativos (base do carrinho — RF0031)
router.get('/admin', produtoController.listarAdmin)        // admin: todos (RF0015)
router.get('/dominios', produtoController.dominios)        // grupos de precificação + categorias (RNF0013)
router.post('/inativar-automatico', produtoController.inativarAutomatico) // RF0013/RN0016
router.get('/:id', produtoController.obter)
router.post('/', produtoController.criar)                  // RF0011 — cadastrar
router.put('/:id', produtoController.atualizar)            // RF0014 — alterar
router.patch('/:id/inativar', produtoController.inativar)  // RF0016 + RN0015
router.patch('/:id/ativar', produtoController.ativar)      // RF0015 + RN0017
export default router

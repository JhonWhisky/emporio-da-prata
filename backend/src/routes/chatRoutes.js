import { Router } from 'express'
import { chatController } from '../controllers/chatController.js'

const router = Router()
router.post('/mensagem', chatController.mensagem)          // RNF0044 — conversa + recomendação
router.patch('/feedback/:id', chatController.avaliar)      // RNF0044 d — avaliar resposta (útil/não útil)
router.get('/preferencias', chatController.preferencias)   // RNF0044 e — preferências do cliente (?clienteId=)
router.put('/preferencias', chatController.salvarPreferencias)
router.get('/modelo', chatController.modelo)               // RNF0044 c — metadados do modelo treinado (item 8)
router.post('/retreinar', chatController.retreinar)        // RNF0044 c — incorporar dados novos ao modelo
router.get('/treino/dados', chatController.treinoDados)    // dataset para o treino em Python
export default router

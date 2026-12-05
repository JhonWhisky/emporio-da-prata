// Camada de Apresentação — Chatbot de Recomendação com IA (RNF0044).
import { chatService } from '../services/chatService.js'
import { recomendadorService } from '../services/recomendadorService.js'

const h = (fn) => async (req, res, next) => { try { res.json(await fn(req)) } catch (e) { next(e) } }

export const chatController = {
  mensagem: h((req) => chatService.responder(req.body)),              // POST  /mensagem
  avaliar: h((req) => chatService.avaliar(req.params.id, req.body.util)), // PATCH /feedback/:id
  preferencias: h((req) => chatService.obterPreferencias(req.query.clienteId)), // GET /preferencias
  salvarPreferencias: h((req) => chatService.salvarPreferencias(req.body)),     // PUT /preferencias
  modelo: h(() => recomendadorService.metadata()),                    // GET  /modelo
  retreinar: h(() => chatService.retreinar()),                        // POST /retreinar
  treinoDados: h(() => chatService.exportarTreino()),                 // GET  /treino/dados
}

// Configuração da aplicação Express (camada de apresentação da API).
import express from 'express'
import cors from 'cors'
import clienteRoutes from './routes/clienteRoutes.js'
import authRoutes from './routes/authRoutes.js'
import produtoRoutes from './routes/produtoRoutes.js'
import pedidoRoutes from './routes/pedidoRoutes.js'
import carrinhoRoutes from './routes/carrinhoRoutes.js'
import analiseRoutes from './routes/analiseRoutes.js'
import chatRoutes from './routes/chatRoutes.js'
import { logTransacao } from './middlewares/logTransacao.js'
import { errorHandler } from './middlewares/errorHandler.js'

export function criarApp() {
  const app = express()
  app.use(cors())
  app.use(express.json())
  app.use(logTransacao)            // RNF0012 — log de toda operação de escrita

  app.get('/api/health', (_req, res) => res.json({ ok: true }))
  app.use('/api/clientes', clienteRoutes)
  app.use('/api/auth', authRoutes)
  app.use('/api/produtos', produtoRoutes)
  app.use('/api/pedidos', pedidoRoutes)
  app.use('/api/carrinho', carrinhoRoutes)
  app.use('/api/analise', analiseRoutes) // RF0055 — análise de histórico de vendas
  app.use('/api/chat', chatRoutes)       // RNF0044 — chatbot de recomendação com IA

  app.use(errorHandler)
  return app
}

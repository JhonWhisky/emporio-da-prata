import { Router } from 'express'
import { clienteService } from '../services/clienteService.js'

const router = Router()

// Login da loja — retorna o cliente autenticado (com endereços e cartões).
router.post('/login', async (req, res, next) => {
  try {
    const { email, senha } = req.body
    res.json(await clienteService.login(email, senha))
  } catch (e) { next(e) }
})

export default router

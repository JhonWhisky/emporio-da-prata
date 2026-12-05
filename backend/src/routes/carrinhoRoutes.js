import { Router } from 'express'
import { carrinhoService } from '../services/carrinhoService.js'

const router = Router()
router.post('/reservar', async (req, res, next) => {
  try { const { clienteId, produtoId, quantidade } = req.body; res.json(await carrinhoService.reservar(clienteId, produtoId, quantidade)) }
  catch (e) { next(e) }
})
router.post('/expirar', async (req, res, next) => {
  try { res.json(await carrinhoService.expirar(req.query.clienteId, req.query.forcar === '1')) }
  catch (e) { next(e) }
})
router.get('/reservas', async (req, res, next) => {
  try { res.json(await carrinhoService.ativas(req.query.clienteId)) }
  catch (e) { next(e) }
})
router.post('/revalidar', async (req, res, next) => {
  try { res.json(await carrinhoService.revalidar(req.body?.itens || [])) }
  catch (e) { next(e) }
})
export default router

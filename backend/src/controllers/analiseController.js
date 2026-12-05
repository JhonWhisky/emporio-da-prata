import { analiseService } from '../services/analiseService.js'

const h = (fn) => async (req, res, next) => { try { res.json(await fn(req)) } catch (e) { next(e) } }

export const analiseController = {
  categorias: h(() => analiseService.categorias()),
  // GET /api/analise/vendas?usuarioId=&inicio=AAAA-MM&fim=AAAA-MM&categorias=A,B
  vendas: h((req) => analiseService.historicoVendas({
    usuarioId: req.query.usuarioId,
    inicio: req.query.inicio,
    fim: req.query.fim,
    categorias: req.query.categorias,
  })),
}

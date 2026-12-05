import { produtoService } from '../services/produtoService.js'

export const produtoController = {
  async listar(_req, res, next) {
    try { res.json(await produtoService.listar()) } catch (e) { next(e) }
  },
  async listarAdmin(_req, res, next) {
    try { res.json(await produtoService.listarAdmin()) } catch (e) { next(e) }
  },
  async dominios(_req, res, next) {
    try { res.json(await produtoService.dominios()) } catch (e) { next(e) }
  },
  async obter(req, res, next) {
    try { res.json(await produtoService.buscarPorId(Number(req.params.id))) } catch (e) { next(e) }
  },
  async criar(req, res, next) {
    try { res.status(201).json(await produtoService.cadastrar(req.body)) } catch (e) { next(e) }
  },
  async atualizar(req, res, next) {
    try { res.json(await produtoService.alterar(Number(req.params.id), req.body)) } catch (e) { next(e) }
  },
  async inativar(req, res, next) {
    try { res.json(await produtoService.inativar(Number(req.params.id), req.body)) } catch (e) { next(e) }
  },
  async ativar(req, res, next) {
    try { res.json(await produtoService.ativar(Number(req.params.id), req.body)) } catch (e) { next(e) }
  },
  async inativarAutomatico(req, res, next) {
    try { res.json(await produtoService.inativarAutomatico(req.body)) } catch (e) { next(e) }
  },
}

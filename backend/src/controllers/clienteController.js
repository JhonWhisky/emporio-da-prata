// Camada de Controle — recebe a requisição, delega ao service e monta a resposta.
import { clienteService } from '../services/clienteService.js'

export const clienteController = {
  async listar(req, res, next) {
    try {
      res.json(await clienteService.consultar(req.query))
    } catch (e) { next(e) }
  },

  async obter(req, res, next) {
    try {
      res.json(await clienteService.buscarPorId(Number(req.params.id)))
    } catch (e) { next(e) }
  },

  async criar(req, res, next) {
    try {
      res.status(201).json(await clienteService.cadastrar(req.body))
    } catch (e) { next(e) }
  },

  async atualizar(req, res, next) {
    try {
      res.json(await clienteService.alterar(Number(req.params.id), req.body))
    } catch (e) { next(e) }
  },

  async alterarSenha(req, res, next) {
    try {
      const { senha, senha2 } = req.body
      res.json(await clienteService.alterarSenha(Number(req.params.id), senha, senha2))
    } catch (e) { next(e) }
  },

  async alterarEnderecos(req, res, next) {
    try {
      res.json(await clienteService.alterarEnderecos(Number(req.params.id), req.body.enderecos))
    } catch (e) { next(e) }
  },

  async recalcularRanking(req, res, next) {
    try {
      res.json(await clienteService.recalcularRanking(Number(req.params.id)))
    } catch (e) { next(e) }
  },

  async inativar(req, res, next) {
    try {
      res.json(await clienteService.inativar(Number(req.params.id)))
    } catch (e) { next(e) }
  },

  async reativar(req, res, next) {
    try {
      res.json(await clienteService.reativar(Number(req.params.id)))
    } catch (e) { next(e) }
  },

  async excluir(req, res, next) {
    try {
      res.json(await clienteService.excluir(Number(req.params.id)))
    } catch (e) { next(e) }
  },
}

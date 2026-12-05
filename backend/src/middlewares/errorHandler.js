// Tratamento centralizado de erros — devolve mensagens adequadas ao cliente.
import { RegraNegocioError } from '../utils/errors.js'

export function errorHandler(err, req, res, _next) {
  if (err instanceof RegraNegocioError) {
    return res.status(err.status).json({ mensagem: err.message, campos: err.campos })
  }
  // Violação de unicidade do Prisma (P2002) — fallback.
  if (err?.code === 'P2002') {
    const campo = err.meta?.target?.[0] || 'campo'
    return res.status(409).json({ mensagem: `Valor já cadastrado para ${campo}.`, campos: { [campo]: 'Já cadastrado.' } })
  }
  console.error(err)
  return res.status(500).json({ mensagem: 'Erro interno do servidor.' })
}

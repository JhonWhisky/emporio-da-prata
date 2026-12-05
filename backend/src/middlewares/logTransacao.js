// RNF0012 — Log de transação: registra toda operação de escrita
// (data, hora, usuário responsável e dados). Executa após a resposta.
// Dados sensíveis (senha, CVV, número de cartão) são mascarados.
import { prisma } from '../config/prisma.js'

const METODOS_ESCRITA = ['POST', 'PUT', 'PATCH', 'DELETE']
const CHAVES_SENSIVEIS = ['senha', 'senha2', 'codseguranca', 'cvv', 'senhahash']

// Oculta valores sensíveis recursivamente, preservando a estrutura.
function mascarar(valor) {
  if (Array.isArray(valor)) return valor.map(mascarar)
  if (valor && typeof valor === 'object') {
    const saida = {}
    for (const [k, v] of Object.entries(valor)) {
      if (CHAVES_SENSIVEIS.includes(k.toLowerCase())) saida[k] = '***'
      else saida[k] = mascarar(v)
    }
    return saida
  }
  // Número de cartão (13–19 dígitos): mantém só os 4 últimos.
  if (typeof valor === 'string' && /^\d{13,19}$/.test(valor)) {
    return '**** **** **** ' + valor.slice(-4)
  }
  return valor
}

// Identifica o responsável pela operação (cliente logado) sem exigir sessão.
function identificarUsuario(req) {
  const header = req.header('X-Usuario')
  if (header) return header
  const b = req.body || {}
  if (b.email) return b.email
  if (b.clienteId) return `cliente ${b.clienteId}`
  return 'sistema'
}

export function logTransacao(req, res, next) {
  if (!METODOS_ESCRITA.includes(req.method)) return next()

  res.on('finish', async () => {
    if (res.statusCode < 200 || res.statusCode >= 300) return // só sucessos
    try {
      await prisma.logTransacao.create({
        data: {
          usuario: identificarUsuario(req),
          operacao: req.method,
          entidade: req.originalUrl,
          dados: JSON.stringify(mascarar(req.body ?? {})),
        },
      })
    } catch {
      // Log é auxiliar; não deve quebrar a requisição principal.
    }
  })
  next()
}

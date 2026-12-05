// Erro de regra de negócio / validação, com mapa de erros por campo.
export class RegraNegocioError extends Error {
  constructor(mensagem, campos = {}, status = 400) {
    super(mensagem)
    this.name = 'RegraNegocioError'
    this.status = status
    this.campos = campos // { campo: 'mensagem' }
  }
}

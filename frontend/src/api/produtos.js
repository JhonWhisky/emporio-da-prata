// Cliente HTTP do módulo de Produtos (Cadastro de Produtos — RF0011..RF0016).
// O front NUNCA acessa o banco diretamente (MVC íntegro).
const API = import.meta.env.VITE_API_URL || 'http://localhost:3333/api'

async function req(url, options = {}) {
  const resp = await fetch(API + url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const corpo = resp.status === 204 ? null : await resp.json().catch(() => null)
  if (!resp.ok) {
    const err = new Error(corpo?.mensagem || 'Erro na requisição')
    err.campos = corpo?.campos || {}
    err.status = resp.status
    throw err
  }
  return corpo
}

export const produtosApi = {
  listarAdmin: () => req('/produtos/admin'),
  dominios: () => req('/produtos/dominios'),
  criar: (dados) => req('/produtos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id, dados) => req(`/produtos/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  inativar: (id, motivo, categoriaMotivo) => req(`/produtos/${id}/inativar`, { method: 'PATCH', body: JSON.stringify({ motivo, categoriaMotivo }) }),
  ativar: (id, motivo, categoriaMotivo) => req(`/produtos/${id}/ativar`, { method: 'PATCH', body: JSON.stringify({ motivo, categoriaMotivo }) }),
  inativarAutomatico: (valorMinimo) => req('/produtos/inativar-automatico', { method: 'POST', body: JSON.stringify(valorMinimo != null ? { valorMinimo } : {}) }),
}

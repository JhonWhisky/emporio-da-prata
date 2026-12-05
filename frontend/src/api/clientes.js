// Cliente HTTP do módulo de Clientes — comunicação da camada de apresentação
// (React) com a API REST. O front NUNCA acessa o banco diretamente (MVC íntegro).
const API = import.meta.env.VITE_API_URL || 'http://localhost:3333/api'

async function req(url, options = {}) {
  const resp = await fetch(API + url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const corpo = resp.status === 204 ? null : await resp.json().catch(() => null)
  if (!resp.ok) {
    // Propaga a mensagem e os campos de erro vindos do back-end.
    const err = new Error(corpo?.mensagem || 'Erro na requisição')
    err.campos = corpo?.campos || {}
    err.status = resp.status
    throw err
  }
  return corpo
}

export const clientesApi = {
  listar: (busca = '') => req(`/clientes?busca=${encodeURIComponent(busca)}`),
  obter: (id) => req(`/clientes/${id}`),
  criar: (dados) => req('/clientes', { method: 'POST', body: JSON.stringify(dados) }),
  alterarSenha: (id, senha, senha2) => req(`/clientes/${id}/senha`, { method: 'PATCH', body: JSON.stringify({ senha, senha2 }) }),
  atualizar: (id, dados) => req(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  inativar: (id) => req(`/clientes/${id}/inativar`, { method: 'PATCH' }),
  reativar: (id) => req(`/clientes/${id}/reativar`, { method: 'PATCH' }),
  excluir: (id) => req(`/clientes/${id}`, { method: 'DELETE' }),
}

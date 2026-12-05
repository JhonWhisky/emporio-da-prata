// Cliente HTTP dos módulos de Produto e Pedido (criação de pedido).
const API = import.meta.env.VITE_API_URL || 'http://localhost:3333/api'

async function req(url, options = {}) {
  const resp = await fetch(API + url, { headers: { 'Content-Type': 'application/json' }, ...options })
  const corpo = resp.status === 204 ? null : await resp.json().catch(() => null)
  if (!resp.ok) {
    const err = new Error(corpo?.mensagem || 'Erro na requisição')
    err.campos = corpo?.campos || {}; err.status = resp.status
    throw err
  }
  return corpo
}

export const produtosApi = {
  listar: () => req('/produtos'),
}

export const pedidosApi = {
  resumo: (dados) => req('/pedidos/resumo', { method: 'POST', body: JSON.stringify(dados) }),
  criar: (dados) => req('/pedidos', { method: 'POST', body: JSON.stringify(dados) }),
  listar: (clienteId) => req(`/pedidos${clienteId ? `?clienteId=${clienteId}` : ''}`),
  cupons: (clienteId) => req(`/pedidos/cupons?clienteId=${clienteId}`),
  // Administrador — ciclo de status e troca
  despachar: (id) => req(`/pedidos/${id}/despachar`, { method: 'PATCH' }),
  entregar: (id) => req(`/pedidos/${id}/entregar`, { method: 'PATCH' }),
  autorizarTroca: (id) => req(`/pedidos/${id}/troca/autorizar`, { method: 'PATCH' }),
  receberTroca: (id) => req(`/pedidos/${id}/troca/receber`, { method: 'PATCH' }),
  // Cliente — solicitar troca
  solicitarTroca: (id, dados) => req(`/pedidos/${id}/troca`, { method: 'POST', body: JSON.stringify(dados) }),
}

export const clientesApiMin = {
  obter: (id) => req(`/clientes/${id}`),
}

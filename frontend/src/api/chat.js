// Cliente HTTP do Chatbot de Recomendação com IA (RNF0044).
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

export const chatApi = {
  // Conversa: envia a mensagem + histórico recente e recebe resposta + recomendações.
  mensagem: (clienteId, texto, historico) => req('/chat/mensagem', { method: 'POST', body: JSON.stringify({ clienteId, texto, historico }) }),
  // Avaliação da resposta (útil / não útil) — RNF0044 d.
  avaliar: (feedbackId, util) => req(`/chat/feedback/${feedbackId}`, { method: 'PATCH', body: JSON.stringify({ util }) }),
  // Preferências explícitas do cliente — RNF0044 e.
  preferencias: (clienteId) => req(`/chat/preferencias?clienteId=${clienteId}`),
  salvarPreferencias: (dados) => req('/chat/preferencias', { method: 'PUT', body: JSON.stringify(dados) }),
  // Metadados do modelo treinado (para exibir o treino — item 8).
  modelo: () => req('/chat/modelo'),
}

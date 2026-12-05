// RNF0044 — Integração com a IA generativa escolhida: Google Gemini.
// Justificativa (documentada no README): SDK Node oficial simples (@google/genai),
// tier gratuito no Google AI Studio, boa qualidade conversacional em pt-BR e
// continuidade com o protótipo (que já citava o Gemini).
//
// Esta camada faz APENAS a conversa (a redação da resposta). As recomendações em si
// vêm do modelo treinado localmente (recomendadorService). Se a chave não estiver
// configurada, ou a rede/modelo falhar, retorna null e o chatService usa o fallback
// local — assim a apresentação ao vivo nunca depende de ajuste externo.
import { GoogleGenAI } from '@google/genai'

let _ai
let _inicializado = false

// Inicialização preguiçosa: garante que o dotenv do server.js já carregou a chave.
function cliente() {
  if (_inicializado) return _ai
  _inicializado = true
  const apiKey = process.env.GEMINI_API_KEY
  _ai = apiKey ? new GoogleGenAI({ apiKey }) : null
  return _ai
}

function comTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error('gemini-timeout')), ms)),
  ])
}

export const geminiClient = {
  modelo: () => process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  disponivel: () => !!cliente(),

  // Retorna o texto gerado, ou null em qualquer falha (chave ausente, rede, timeout).
  // `contents` pode ser uma string (1 turno) ou um array de turnos multi-turno
  // ([{ role: 'user'|'model', parts: [{ text }] }]) para manter o fio da conversa.
  // Faz até `tentativas` chamadas: absorve timeouts/503 transitórios do Gemini antes
  // de cair no fallback local (que não "raciocina" sobre a pergunta).
  async conversar({ system, contents, timeoutMs = 8000, tentativas = 2 }) {
    const ai = cliente()
    if (!ai) return null
    for (let i = 0; i < tentativas; i++) {
      try {
        const resp = await comTimeout(
          ai.models.generateContent({
            model: this.modelo(),
            contents,
            config: { systemInstruction: system, temperature: 0.85, maxOutputTokens: 500 },
          }),
          timeoutMs,
        )
        const texto = (resp?.text || '').trim()
        if (texto) return texto
      } catch {
        // tenta novamente; se esgotar, retorna null e o chatService usa o fallback
      }
    }
    return null
  },
}

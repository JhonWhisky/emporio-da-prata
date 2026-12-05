import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { chatApi } from '../api/chat'
import { brl } from '../utils/format'

// ChatBot de Recomendação com IA (RNF0044) — perfil cliente.
// A conversa é redigida pela IA generativa (Google Gemini, no backend); as
// recomendações vêm do modelo treinado com vendas + feedback. Cada resposta pode
// ser avaliada (útil / não útil), alimentando o treino contínuo do modelo.
const SAUDACAO = {
  from: 'bot',
  text: 'Olá! Sou a Prata, assistente do Empório da Prata 💎. Posso recomendar joias em prata 925 pelo seu histórico e preferências. Como posso ajudar?',
}
const SUGESTOES = ['Quero um presente', 'Colares até R$ 160', 'Algo para casamento', 'Me ajuda a escolher']

const CHAVE_MSGS = 'emporio_chat_msgs'
const CHAVE_ABERTO = 'emporio_chat_aberto'
const CHAVE_PEND = 'emporio_chat_pendente'

export default function ChatBot() {
  const { usuario } = useStore()
  const [aberto, setAberto] = useState(() => {
    if (new URLSearchParams(window.location.search).get('chat') === '1') return true
    try { return localStorage.getItem(CHAVE_ABERTO) === '1' } catch { return false }
  })
  // Conversa PERSISTIDA (sobrevive ao login e ao reload da página).
  const [msgs, setMsgs] = useState(() => {
    try { const s = JSON.parse(localStorage.getItem(CHAVE_MSGS)); if (Array.isArray(s) && s.length) return s } catch { /* ignore */ }
    return [SAUDACAO]
  })
  const [texto, setTexto] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [modelo, setModelo] = useState(null)
  // Pergunta feita ANTES do login — respondida automaticamente após entrar.
  const [pendente, setPendente] = useState(() => { try { return localStorage.getItem(CHAVE_PEND) || null } catch { return null } })
  const bodyRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => { try { localStorage.setItem(CHAVE_MSGS, JSON.stringify(msgs.slice(-40))) } catch { /* ignore */ } }, [msgs])
  useEffect(() => { try { localStorage.setItem(CHAVE_ABERTO, aberto ? '1' : '0') } catch { /* ignore */ } }, [aberto])
  useEffect(() => { try { pendente ? localStorage.setItem(CHAVE_PEND, pendente) : localStorage.removeItem(CHAVE_PEND) } catch { /* ignore */ } }, [pendente])

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [msgs, aberto, carregando])

  // Carrega os metadados do modelo treinado (para evidenciar o treino — item 8).
  useEffect(() => {
    if (!aberto || modelo) return
    chatApi.modelo().then(setModelo).catch(() => {})
  }, [aberto, modelo])

  // Histórico (sem saudação/vazias) para dar contexto à IA.
  const historicoDe = (lista) => lista.filter((m) => m.text && (m.from === 'user' || m.from === 'bot')).map((m) => ({ from: m.from, text: m.text }))

  async function pedirResposta(conteudo, historico) {
    setCarregando(true)
    try {
      const r = await chatApi.mensagem(usuario.id, conteudo, historico)
      setMsgs((m) => [...m, { from: 'bot', text: r.resposta, produtos: r.produtos, feedbackId: r.feedbackId, fonte: r.fonte, avaliacao: null }])
    } catch {
      setMsgs((m) => [...m, { from: 'bot', text: 'Tive um problema para responder agora. Pode tentar novamente?' }])
    } finally {
      setCarregando(false)
    }
  }

  function enviar(valor) {
    const conteudo = (valor ?? texto).trim()
    if (!conteudo || carregando) return
    setTexto('')
    if (!usuario) {
      // Guarda a pergunta e responde sozinho assim que o cliente logar.
      setMsgs((m) => [...m, { from: 'user', text: conteudo }, { from: 'bot', text: 'Para uma resposta personalizada, faça login na sua conta 😊. Assim que você entrar, eu respondo essa pergunta.' }])
      setPendente(conteudo)
      return
    }
    const historico = historicoDe(msgs)
    setMsgs((m) => [...m, { from: 'user', text: conteudo }])
    pedirResposta(conteudo, historico)
  }

  // Após o login, responde automaticamente a pergunta feita antes de entrar.
  useEffect(() => {
    if (!usuario || !pendente || carregando) return
    const q = pendente
    setPendente(null)
    setAberto(true)
    pedirResposta(q, historicoDe(msgs))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario, pendente])

  function limparConversa() {
    setMsgs([SAUDACAO]); setPendente(null)
  }

  // Trocar de cliente OU deslogar → nova conversa (não dispara no login a partir de
  // deslogado, pois aí a referência era null — preservando a pergunta pendente).
  const usuarioIdRef = useRef(usuario?.id ?? null)
  useEffect(() => {
    const novo = usuario?.id ?? null
    if (usuarioIdRef.current !== null && novo !== usuarioIdRef.current) setMsgs([SAUDACAO])
    usuarioIdRef.current = novo
  }, [usuario])

  async function avaliar(idx, util) {
    const msg = msgs[idx]
    if (!msg?.feedbackId || msg.avaliacao != null) return
    setMsgs((m) => m.map((x, i) => (i === idx ? { ...x, avaliacao: util } : x)))
    try { await chatApi.avaliar(msg.feedbackId, util) } catch { /* mantém marcação otimista */ }
  }

  return (
    <>
      <button className="chat-fab" data-testid="chat-fab" onClick={() => setAberto((a) => !a)} title="Assistente Prata">
        {aberto ? '✕' : '💬'}
      </button>

      {aberto && (
        <div className="chat-panel" data-testid="chat-panel">
          <div className="chat-head">
            <button
              data-testid="chat-limpar"
              onClick={limparConversa}
              title="Limpar conversa"
              style={{ position: 'absolute', top: 8, right: 10, background: 'transparent', border: 'none', color: '#fff', opacity: 0.8, cursor: 'pointer', fontSize: 12 }}
            >Limpar</button>
            <strong>Assistente Prata</strong>
            <small style={{ display: 'block' }}>Recomendação com IA · prata 925</small>
            {modelo && (
              <small data-testid="chat-modelo" style={{ display: 'block', opacity: 0.85 }}>
                🧠 modelo treinado · {modelo.nExemplos} vendas · {modelo.nFeedbacks} feedbacks
              </small>
            )}
          </div>

          <div className="chat-body" ref={bodyRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`msg ${m.from}`} data-testid={`chat-msg-${m.from}`}>
                <div>{m.text}</div>

                {m.produtos && m.produtos.length > 0 && (
                  <div data-testid="chat-produtos" style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {m.produtos.map((p) => (
                      <button
                        key={p.id}
                        data-testid="chat-produto"
                        data-categoria={p.categoria}
                        data-nome={p.nome}
                        onClick={() => { navigate(`/produto/${p.id}`); setAberto(false) }}
                        style={{ textAlign: 'left', border: '1px solid #dce2e9', borderRadius: 8, padding: 8, background: '#fafbfc', cursor: 'pointer' }}
                      >
                        <strong style={{ fontSize: 13 }}>{p.nome}</strong>
                        <div style={{ fontSize: 12, color: '#2c333d' }}>{p.categoria} · {brl(p.preco)}</div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Avaliação da resposta (RNF0044 d) */}
                {m.from === 'bot' && m.feedbackId && (
                  <div className="chat-feedback" style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    {m.avaliacao == null ? (
                      <>
                        <span style={{ opacity: 0.7 }}>Esta resposta foi útil?</span>
                        <button data-testid="chat-util" title="Útil" onClick={() => avaliar(i, true)}
                          style={{ cursor: 'pointer', border: '1px solid #cdd5de', borderRadius: 6, background: '#fff', padding: '2px 8px' }}>👍</button>
                        <button data-testid="chat-nao-util" title="Não útil" onClick={() => avaliar(i, false)}
                          style={{ cursor: 'pointer', border: '1px solid #cdd5de', borderRadius: 6, background: '#fff', padding: '2px 8px' }}>👎</button>
                      </>
                    ) : (
                      <span data-testid="chat-feedback-ok" style={{ color: '#2e7d32' }}>
                        ✓ Feedback registrado ({m.avaliacao ? 'útil' : 'não útil'}). Obrigada!
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}

            {carregando && <div className="msg bot" data-testid="chat-carregando"><em>Prata está digitando…</em></div>}
          </div>

          <div className="chat-suggest">
            {SUGESTOES.map((s) => (
              <button key={s} onClick={() => enviar(s)}>{s}</button>
            ))}
          </div>

          <div className="chat-input">
            <input
              data-testid="chat-input"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && enviar()}
              placeholder="Digite sua mensagem…"
            />
            <button data-testid="chat-send" onClick={() => enviar()}>➤</button>
          </div>
        </div>
      )}
    </>
  )
}

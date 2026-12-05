import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { CUPONS, STATUS_PEDIDO, STATUS_TROCA, CATEGORIAS } from '../data/mock'
import { chatApi } from '../api/chat'
import { brl, dataBR } from '../utils/format'
import StatusBadge from '../components/StatusBadge.jsx'
import Modal from '../components/Modal.jsx'

// RNF0044 (critério e) — ocasiões usadas como preferência para a recomendação com IA.
const OCASIOES = ['Uso diário', 'Presente', 'Casamento', 'Trabalho', 'Festa']

export default function Account() {
  const {
    usuario, logout, pedidos,
    cancelarPedido, confirmarRecebimento, solicitarTroca, informarDespacho,
  } = useStore()
  const navigate = useNavigate()
  const [aba, setAba] = useState(() => new URLSearchParams(window.location.search).get('aba') || 'pedidos')
  const [trocaAlvo, setTrocaAlvo] = useState(null) // { pedidoId, itemIdx, nome }
  const [motivo, setMotivo] = useState('')

  // ---------- Preferências da recomendação com IA (RNF0044 e) ----------
  const [prefs, setPrefs] = useState({ categorias: [], faixaPrecoMin: '', faixaPrecoMax: '', ocasioes: [] })
  const [prefSalvo, setPrefSalvo] = useState(false)
  useEffect(() => {
    if (!usuario) return
    chatApi.preferencias(usuario.id)
      .then((p) => setPrefs({
        categorias: p.categorias || [],
        faixaPrecoMin: p.faixaPrecoMin ?? '',
        faixaPrecoMax: p.faixaPrecoMax ?? '',
        ocasioes: p.ocasioes || [],
      }))
      .catch(() => {})
  }, [usuario])

  const alternar = (lista, valor) =>
    lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor]

  async function salvarPrefs() {
    setPrefSalvo(false)
    await chatApi.salvarPreferencias({ clienteId: usuario.id, ...prefs })
    setPrefSalvo(true)
  }

  const meusPedidos = useMemo(
    () => (usuario ? pedidos.filter((p) => p.clienteId === usuario.id) : []),
    [pedidos, usuario]
  )
  const meusCupons = useMemo(
    () => (usuario ? CUPONS.filter((c) => c.clienteId === usuario.id || c.clienteId === null) : []),
    [usuario]
  )

  if (!usuario) {
    return (
      <div className="center" style={{ padding: 60 }}>
        <h2>Você não está logado</h2>
        <Link to="/login" className="btn btn-primary">Entrar</Link>
      </div>
    )
  }

  function abrirTroca(pedidoId, itemIdx, nome) {
    setTrocaAlvo({ pedidoId, itemIdx, nome }); setMotivo('')
  }
  function confirmarTroca() {
    solicitarTroca(trocaAlvo.pedidoId, trocaAlvo.itemIdx, motivo || 'Não informado')
    setTrocaAlvo(null)
  }

  const abas = [
    ['pedidos', 'Meus pedidos'], ['cupons', 'Meus cupons'],
    ['dados', 'Meus dados'], ['enderecos', 'Endereços'], ['cartoes', 'Cartões'],
    ['preferencias', 'Minhas preferências'],
  ]

  return (
    <div>
      <div className="between">
        <h1>Minha conta</h1>
        <button className="btn btn-outline btn-sm" onClick={() => { logout(); navigate('/') }}>Sair</button>
      </div>

      <div className="chips" style={{ marginBottom: 18 }}>
        {abas.map(([k, label]) => (
          <button key={k} className={`chip ${aba === k ? 'active' : ''}`} onClick={() => setAba(k)}>{label}</button>
        ))}
      </div>

      {/* ---------- PEDIDOS ---------- */}
      {aba === 'pedidos' && (
        <div className="cart-list">
          {meusPedidos.length === 0 && <p className="muted">Você ainda não fez pedidos.</p>}
          {meusPedidos.map((p) => (
            <div key={p.id} className="card card-pad">
              <div className="between">
                <div>
                  <strong>Pedido #{p.id}</strong>
                  <span className="muted" style={{ marginLeft: 10 }}>{dataBR(p.data)}</span>
                </div>
                <StatusBadge status={p.status} />
              </div>
              <p className="muted" style={{ margin: '6px 0 10px', fontSize: 13 }}>Entrega: {p.endereco}</p>

              {p.itens.map((it, idx) => (
                <div key={idx} className="pedido-item">
                  <span>{it.nome} <span className="muted">x{it.qtd}</span></span>
                  <div className="pedido-acoes">
                    <span>{brl(it.preco * it.qtd)}</span>
                    {/* Troca do item */}
                    {it.troca && <StatusBadge status={it.troca.status} />}
                    {p.status === STATUS_PEDIDO.ENTREGUE && !it.troca && (
                      <button className="btn btn-outline btn-sm" onClick={() => abrirTroca(p.id, idx, it.nome)}>Solicitar troca</button>
                    )}
                    {it.troca?.status === STATUS_TROCA.ACEITA && (
                      <button className="btn btn-primary btn-sm" onClick={() => informarDespacho(p.id, idx)}>Informar despacho</button>
                    )}
                  </div>
                </div>
              ))}

              <div className="pedido-footer">
                <div className="muted" style={{ fontSize: 13 }}>
                  Pagamento: {p.pagamentos.map((pg) => `${pg.ref} (${brl(pg.valor)})`).join(' + ')}
                </div>
                <div className="pedido-acoes">
                  <strong style={{ alignSelf: 'center' }}>{brl(p.total)}</strong>
                  {p.status === STATUS_PEDIDO.TRANSITO && (
                    <button className="btn btn-primary btn-sm" onClick={() => confirmarRecebimento(p.id)}>Confirmar recebimento</button>
                  )}
                  {[STATUS_PEDIDO.ABERTO, STATUS_PEDIDO.PROCESSAMENTO, STATUS_PEDIDO.PAGO].includes(p.status) && (
                    <button className="btn btn-danger btn-sm" onClick={() => cancelarPedido(p.id)}>Cancelar pedido</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---------- CUPONS ---------- */}
      {aba === 'cupons' && (
        <div className="grid">
          {meusCupons.length === 0 && <p className="muted">Nenhum cupom disponível.</p>}
          {meusCupons.map((c) => (
            <div key={c.codigo} className="card card-pad">
              <div className="between">
                <strong>🎟 {c.codigo}</strong>
                <span className={`tag ${c.tipo === 'Troca' ? 'tag-esgotado' : 'tag-inativo'}`}>{c.tipo}</span>
              </div>
              <div className="preco-big" style={{ fontSize: 24, margin: '8px 0' }}>
                {c.percentual ? `${c.valor}%` : brl(c.valor)}
              </div>
              <p className="muted" style={{ margin: 0, fontSize: 13 }}>Válido até {dataBR(c.validade)}</p>
            </div>
          ))}
        </div>
      )}

      {/* ---------- DADOS ---------- */}
      {aba === 'dados' && (
        <div className="card card-pad" style={{ maxWidth: 620 }}>
          <h3>Dados pessoais</h3>
          <p><strong>Nome:</strong> {usuario.nome}</p>
          <p><strong>E-mail:</strong> {usuario.email}</p>
          <p><strong>CPF:</strong> {usuario.cpf}</p>
          <p><strong>Telefone:</strong> {usuario.telefone}</p>
          <p><strong>Ranking de cliente:</strong> {'★'.repeat(usuario.ranking)}{'☆'.repeat(5 - usuario.ranking)}</p>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn btn-outline btn-sm">Editar dados</button>
            <button className="btn btn-ghost btn-sm">Alterar apenas a senha</button>
          </div>
        </div>
      )}

      {/* ---------- ENDEREÇOS ---------- */}
      {aba === 'enderecos' && (
        <div>
          <div className="grid">
            {usuario.enderecos.map((e) => (
              <div key={e.id} className="card card-pad">
                <div className="between"><strong>{e.nome}</strong><span className="tag tag-inativo">{e.tipo}</span></div>
                <p className="muted" style={{ margin: '8px 0 0' }}>{e.logradouro}, {e.numero}<br />{e.bairro} — {e.cidade}/{e.estado}<br />CEP {e.cep}</p>
              </div>
            ))}
          </div>
          <button className="btn btn-outline" style={{ marginTop: 16 }}>+ Adicionar endereço</button>
        </div>
      )}

      {/* ---------- CARTÕES ---------- */}
      {aba === 'cartoes' && (
        <div>
          <div className="grid">
            {usuario.cartoes.length === 0 && <p className="muted">Nenhum cartão cadastrado.</p>}
            {usuario.cartoes.map((c) => (
              <div key={c.id} className="card card-pad">
                <div className="between"><strong>{c.bandeira}</strong>{c.preferencial && <span className="tag tag-inativo">preferencial</span>}</div>
                <p style={{ letterSpacing: 2, marginTop: 10 }}>{c.numero}</p>
                <p className="muted" style={{ margin: 0 }}>{c.nome}</p>
              </div>
            ))}
          </div>
          <button className="btn btn-outline" style={{ marginTop: 16 }}>+ Adicionar cartão</button>
        </div>
      )}

      {/* ---------- PREFERÊNCIAS (recomendação com IA — RNF0044 e) ---------- */}
      {aba === 'preferencias' && (
        <div className="card card-pad" style={{ maxWidth: 620 }} data-testid="pref-painel">
          <h3>Minhas preferências</h3>
          <p className="muted" style={{ marginTop: 0, fontSize: 13 }}>
            Usadas pelo assistente Prata para recomendar joias no chat, junto com o seu histórico de compras.
          </p>

          <div className="field">
            <label>Categorias favoritas</label>
            <div className="chips">
              {CATEGORIAS.map((c) => (
                <button
                  key={c}
                  type="button"
                  data-testid={`pref-cat-${c}`}
                  className={`chip ${prefs.categorias.includes(c) ? 'active' : ''}`}
                  onClick={() => { setPrefSalvo(false); setPrefs((p) => ({ ...p, categorias: alternar(p.categorias, c) })) }}
                >{c}</button>
              ))}
            </div>
          </div>

          <div className="row" style={{ gap: 12 }}>
            <div className="field" style={{ flex: 1 }}>
              <label>Preço mínimo (R$)</label>
              <input type="number" min="0" data-testid="pref-preco-min" value={prefs.faixaPrecoMin}
                onChange={(e) => { setPrefSalvo(false); setPrefs((p) => ({ ...p, faixaPrecoMin: e.target.value })) }} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Preço máximo (R$)</label>
              <input type="number" min="0" data-testid="pref-preco-max" value={prefs.faixaPrecoMax}
                onChange={(e) => { setPrefSalvo(false); setPrefs((p) => ({ ...p, faixaPrecoMax: e.target.value })) }} />
            </div>
          </div>

          <div className="field">
            <label>Ocasiões</label>
            <div className="chips">
              {OCASIOES.map((o) => (
                <button
                  key={o}
                  type="button"
                  data-testid={`pref-ocasiao-${o}`}
                  className={`chip ${prefs.ocasioes.includes(o) ? 'active' : ''}`}
                  onClick={() => { setPrefSalvo(false); setPrefs((p) => ({ ...p, ocasioes: alternar(p.ocasioes, o) })) }}
                >{o}</button>
              ))}
            </div>
          </div>

          <div className="row" style={{ marginTop: 10, alignItems: 'center', gap: 12 }}>
            <button className="btn btn-primary" data-testid="pref-salvar" onClick={salvarPrefs}>Salvar preferências</button>
            {prefSalvo && <span data-testid="pref-ok" style={{ color: '#2e7d32' }}>✓ Preferências salvas!</span>}
          </div>
        </div>
      )}

      {trocaAlvo && (
        <Modal
          title={`Solicitar troca — ${trocaAlvo.nome}`}
          onClose={() => setTrocaAlvo(null)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setTrocaAlvo(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={confirmarTroca}>Solicitar troca</button>
          </>}
        >
          <div className="field">
            <label>Motivo da troca</label>
            <textarea rows="3" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Descreva o motivo (defeito, tamanho, etc.)" />
          </div>
          <p className="muted" style={{ fontSize: 13 }}>O pedido de troca ficará com status <strong>TROCA SOLICITADA</strong> e será avaliado pela loja.</p>
        </Modal>
      )}
    </div>
  )
}

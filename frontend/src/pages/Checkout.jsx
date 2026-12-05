import { useEffect, useMemo, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { pedidosApi } from '../api/pedidos.js'
import { brl } from '../utils/format'

// Checkout da loja — ligado à API (RF0033..RF0038), cliente logado.
const BANDEIRAS = ['Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard']
const novoEnderecoVazio = () => ({ tipo: 'entrega', identificacao: '', tipoResidencia: 'Própria', tipoLogradouro: 'Rua', logradouro: '', numero: '', bairro: '', cep: '', cidade: '', estado: '', pais: 'Brasil' })
const novoCartaoVazio = () => ({ numero: '', nomeImpresso: '', bandeira: 'Visa', codSeguranca: '' })

export default function Checkout() {
  const { itensCarrinho, usuario, criarPedido, limparCarrinho,
    revalidarEstoque, alertaEstoque, limparAlertaEstoque } = useStore()
  const [endModo, setEndModo] = useState('existente')
  const [endId, setEndId] = useState(null)
  const [novoEnd, setNovoEnd] = useState(novoEnderecoVazio())
  const [incorporarEnd, setIncorporarEnd] = useState(false)
  const [cupons, setCupons] = useState([])
  const [cupomCod, setCupomCod] = useState('')
  const [linhasCartao, setLinhasCartao] = useState([])
  const [resumo, setResumo] = useState({ valorItens: 0, valorFrete: 0, valorTotal: 0 })
  const [pedido, setPedido] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const aviso = (tipo, texto) => {
    setToast({ tipo, texto })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 5000)
  }

  // Inicializa seleção com os dados do perfil do cliente logado.
  useEffect(() => {
    if (usuario?.enderecos?.length) setEndId(usuario.enderecos[0].id)
    if (usuario?.cartoes?.length) setLinhasCartao([{ modo: 'existente', cartaoId: usuario.cartoes[0].id, novo: novoCartaoVazio(), incorporar: false, valor: '' }])
  }, [usuario])

  // RN0032 — ao entrar na finalização, revalida o estoque (ajusta/remova + alerta).
  const revalidadoRef = useRef(false)
  useEffect(() => {
    if (revalidadoRef.current) return
    revalidadoRef.current = true
    revalidarEstoque()
  }, [revalidarEstoque])

  const estadoEntrega = endModo === 'existente'
    ? (usuario?.enderecos?.find((e) => e.id === Number(endId))?.estado || 'SP')
    : (novoEnd.estado || '')

  // Prévia de subtotal/frete/total (RF0034) via API.
  useEffect(() => {
    (async () => {
      if (!itensCarrinho.length) { setResumo({ valorItens: 0, valorFrete: 0, valorTotal: 0 }); return }
      try {
        setResumo(await pedidosApi.resumo({ itens: itensCarrinho.map((i) => ({ produtoId: i.id, quantidade: i.qtd })), estado: estadoEntrega }))
      } catch { /* ignore */ }
    })()
  }, [itensCarrinho, estadoEntrega])

  // ---------- Cupons (RF0037, RN0033) ----------
  function addCupom() {
    const cod = cupomCod.trim().toUpperCase()
    if (!cod) return
    if (cupons.includes(cod)) { aviso('erro', 'Cupom já adicionado.'); return }
    setCupons((cs) => [...cs, cod]); setCupomCod('')
  }
  const removeCupom = (cod) => setCupons((cs) => cs.filter((c) => c !== cod))

  // ---------- Cartões (RF0036, RN0024/25, RN0034/35) ----------
  const addLinhaCartao = () => setLinhasCartao((ls) => [...ls, { modo: 'existente', cartaoId: usuario?.cartoes?.[0]?.id ?? null, novo: novoCartaoVazio(), incorporar: false, valor: '' }])
  const removeLinhaCartao = (i) => setLinhasCartao((ls) => ls.filter((_, idx) => idx !== i))
  const setLinha = (i, patch) => setLinhasCartao((ls) => ls.map((l, idx) => idx === i ? { ...l, ...patch } : l))
  const setNovoCart = (i, k, v) => setLinhasCartao((ls) => ls.map((l, idx) => idx === i ? { ...l, novo: { ...l.novo, [k]: v } } : l))
  const totalAlocado = useMemo(() => linhasCartao.reduce((s, l) => s + (Number(l.valor) || 0), 0), [linhasCartao])

  async function finalizar() {
    setPedido(null)
    // RN0032 — revalida uma última vez; se o estoque mudou, alerta e aborta para revisão.
    const rev = await revalidarEstoque()
    if (rev.houveMudanca) { aviso('erro', 'O estoque mudou desde que você montou o carrinho. Revise os itens destacados e finalize novamente.'); return }
    const payload = {
      clienteId: usuario.id,
      itens: itensCarrinho.map((i) => ({ produtoId: i.id, quantidade: i.qtd })),
      endereco: endModo === 'existente'
        ? { modo: 'existente', enderecoId: Number(endId) }
        : { modo: 'novo', dados: novoEnd, incorporar: incorporarEnd },
      cupons,
      cartoes: linhasCartao.filter((l) => Number(l.valor) > 0).map((l) => l.modo === 'existente'
        ? { modo: 'existente', cartaoId: Number(l.cartaoId), valor: Number(l.valor) }
        : { modo: 'novo', dados: l.novo, incorporar: l.incorporar, valor: Number(l.valor) }),
    }
    try {
      const res = await criarPedido(payload)
      setPedido(res)
      aviso('ok', `Pedido #${res.id} criado com status ${res.status}.`)
      limparCarrinho()
      limparAlertaEstoque()
    } catch (e) {
      const campo = e.campos && Object.values(e.campos)[0]
      aviso('erro', campo || e.message)
    }
  }

  // RN0032 — alerta de ajuste de estoque (quantidades atualizadas / itens removidos).
  const alertaBanner = alertaEstoque.length > 0 && (
    <div id="alerta-estoque" className="card card-pad" style={{ marginBottom: 14, borderLeft: '4px solid #C0392B' }}>
      <strong>⚠ O estoque mudou desde que você montou o carrinho (RN0032)</strong>
      <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
        {alertaEstoque.map((a) => (
          <li key={a.produtoId} data-testid={`ajuste-${a.produtoId}`}>
            {a.status === 'removido'
              ? `${a.nome}: esgotado — removido do carrinho.`
              : `${a.nome}: quantidade ajustada de ${a.quantidadeSolicitada} para ${a.quantidadeFinal} (disponível: ${a.estoque}).`}
          </li>
        ))}
      </ul>
    </div>
  )

  if (!usuario) {
    return (
      <div className="card card-pad" style={{ maxWidth: 480, margin: '30px auto', textAlign: 'center' }}>
        <h2>Entre para finalizar a compra</h2>
        <p className="muted">É necessário estar logado para concluir o pedido.</p>
        <Link id="ir-login" to="/login" className="btn btn-primary">Entrar</Link>
      </div>
    )
  }
  if (!pedido && itensCarrinho.length === 0) {
    return (
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        {alertaBanner}
        <div className="center" style={{ padding: '40px 0' }}>
          <h2 id="checkout-vazio">Seu carrinho está vazio</h2>
          <Link to="/" className="btn btn-primary">Ver produtos</Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <h1>Finalizar compra</h1>
      <p className="muted">Cliente: <strong>{usuario.nome}</strong></p>

      {alertaBanner}

      {toast && (
        <div id="toast" data-tipo={toast.tipo} className="card card-pad" style={{
          marginBottom: 14, borderLeft: `4px solid ${toast.tipo === 'ok' ? '#1E8449' : '#C0392B'}`,
        }}>{toast.texto}</div>
      )}

      {!pedido && (
        <>
          {/* Itens */}
          <div className="card card-pad" style={{ marginBottom: 14 }}>
            <h3>Itens do pedido</h3>
            <table className="tabela" id="tabela-itens">
              <tbody>
                {itensCarrinho.map((i) => (
                  <tr key={i.id} data-testid={`item-${i.id}`}><td>{i.nome}</td><td>{i.qtd} ×</td><td>{brl(i.preco)}</td><td>{brl(i.subtotal)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Endereço (RF0035, RN0023) */}
          <div className="card card-pad" style={{ marginBottom: 14 }}>
            <h3>Endereço de entrega</h3>
            <select id="end-modo" value={endModo} onChange={(e) => setEndModo(e.target.value)}>
              <option value="existente">Usar endereço cadastrado</option>
              <option value="novo">Cadastrar novo endereço</option>
            </select>
            {endModo === 'existente' && (
              <select id="end-existente" value={endId || ''} onChange={(e) => setEndId(e.target.value)} style={{ marginLeft: 8 }}>
                {usuario.enderecos?.map((e) => <option key={e.id} value={e.id}>{e.identificacao} — {e.cidade}/{e.estado}</option>)}
              </select>
            )}
            {endModo === 'novo' && (
              <div className="form-grid" style={{ marginTop: 10 }}>
                {[['identificacao', 'Identificação'], ['tipoResidencia', 'Tipo residência'], ['tipoLogradouro', 'Tipo logradouro'],
                  ['logradouro', 'Logradouro'], ['numero', 'Número'], ['bairro', 'Bairro'], ['cep', 'CEP'],
                  ['cidade', 'Cidade'], ['estado', 'Estado'], ['pais', 'País']].map(([k, label]) => (
                  <div className="field" key={k}><label>{label} *</label>
                    <input className={`nend-${k}`} value={novoEnd[k]} onChange={(ev) => setNovoEnd({ ...novoEnd, [k]: ev.target.value })} /></div>
                ))}
                <div className="field full"><label><input id="end-incorporar" type="checkbox" checked={incorporarEnd}
                  onChange={(e) => setIncorporarEnd(e.target.checked)} /> Incorporar este endereço ao perfil</label></div>
              </div>
            )}
          </div>

          {/* Pagamento */}
          <div className="card card-pad" style={{ marginBottom: 14 }}>
            <h3>Pagamento</h3>
            <div style={{ marginBottom: 10 }}>
              <strong>Cupons</strong> (RN0033: um promocional por compra)
              <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                <input id="cupom-codigo" value={cupomCod} onChange={(e) => setCupomCod(e.target.value)} placeholder="Ex.: PROMO10, TROCA50" />
                <button id="cupom-add" className="btn btn-sm btn-outline" onClick={addCupom}>Aplicar cupom</button>
              </div>
              <div style={{ marginTop: 6 }}>
                {cupons.map((cod) => (
                  <span key={cod} data-testid={`cupom-${cod}`} className="badge b-aprov" style={{ marginRight: 6 }}>
                    {cod} <button className="cupom-remove" onClick={() => removeCupom(cod)} style={{ border: 0, background: 'none', cursor: 'pointer' }}>✕</button>
                  </span>
                ))}
              </div>
            </div>

            <strong>Cartões de crédito</strong> (RN0034: mín. R$ 10,00/cartão; RN0035: cartão &lt; R$ 10 só com cupons)
            {linhasCartao.map((l, i) => (
              <div key={i} data-testid={`cartao-${i}`} className="card card-pad" style={{ marginTop: 8 }}>
                <select className="cart-modo" value={l.modo} onChange={(e) => setLinha(i, { modo: e.target.value })}>
                  <option value="existente">Cartão cadastrado</option>
                  <option value="novo">Novo cartão</option>
                </select>
                {l.modo === 'existente' && (
                  <select className="cart-existente" value={l.cartaoId || ''} onChange={(e) => setLinha(i, { cartaoId: e.target.value })} style={{ marginLeft: 8 }}>
                    {usuario.cartoes?.map((c) => <option key={c.id} value={c.id}>{c.bandeira} final {String(c.numero).slice(-4)}</option>)}
                  </select>
                )}
                {l.modo === 'novo' && (
                  <div className="form-grid" style={{ marginTop: 8 }}>
                    <div className="field"><label>Número *</label><input className="ncart-numero" value={l.novo.numero} onChange={(e) => setNovoCart(i, 'numero', e.target.value)} /></div>
                    <div className="field"><label>Nome impresso *</label><input className="ncart-nomeImpresso" value={l.novo.nomeImpresso} onChange={(e) => setNovoCart(i, 'nomeImpresso', e.target.value)} /></div>
                    <div className="field"><label>Bandeira *</label>
                      <select className="ncart-bandeira" value={l.novo.bandeira} onChange={(e) => setNovoCart(i, 'bandeira', e.target.value)}>
                        {BANDEIRAS.map((b) => <option key={b}>{b}</option>)}</select></div>
                    <div className="field"><label>Cód. segurança *</label><input className="ncart-codSeguranca" value={l.novo.codSeguranca} onChange={(e) => setNovoCart(i, 'codSeguranca', e.target.value)} /></div>
                    <div className="field full"><label><input className="cart-incorporar" type="checkbox" checked={l.incorporar} onChange={(e) => setLinha(i, { incorporar: e.target.checked })} /> Incorporar este cartão ao perfil</label></div>
                  </div>
                )}
                <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <label>Valor (R$):</label>
                  <input className="cart-valor" type="number" min="0" step="0.01" value={l.valor} onChange={(e) => setLinha(i, { valor: e.target.value })} style={{ width: 100 }} />
                  <button className="btn btn-ghost btn-sm cart-linha-remove" onClick={() => removeLinhaCartao(i)}>Remover cartão</button>
                </div>
              </div>
            ))}
            <button id="add-cartao-linha" className="btn btn-sm btn-outline" style={{ marginTop: 8 }} onClick={addLinhaCartao}>+ Adicionar cartão</button>
          </div>

          {/* Resumo */}
          <div className="card card-pad" style={{ marginBottom: 14 }}>
            <h3>Resumo</h3>
            <div>Subtotal: <span id="resumo-subtotal">{brl(resumo.valorItens)}</span></div>
            <div>Frete: <span id="resumo-frete">{brl(resumo.valorFrete)}</span></div>
            <div><strong>Total: <span id="resumo-total">{brl(resumo.valorTotal)}</span></strong></div>
            <div className="muted" style={{ marginTop: 4 }}>Alocado em cartões: <span id="resumo-alocado">{brl(totalAlocado)}</span></div>
            <button id="btn-finalizar" className="btn btn-primary" style={{ marginTop: 12 }} onClick={finalizar}>Finalizar compra</button>
          </div>
        </>
      )}

      {pedido && (
        <div className="card card-pad" id="pedido-resultado" style={{ borderLeft: '4px solid #1E8449' }}>
          <h3>Pedido criado com sucesso 🎉</h3>
          <div>Número: <span id="pedido-id">#{pedido.id}</span></div>
          <div>Status: <strong id="pedido-status">{pedido.status}</strong></div>
          <div>Total: <span id="pedido-total">{brl(pedido.valorTotal)}</span></div>
          {pedido.trocoGerado > 0 && (
            <div id="pedido-troco">Cupom de troca gerado: <strong id="pedido-cupom-troca">{pedido.cupomTrocaGerado}</strong> no valor de {brl(pedido.trocoGerado)}</div>
          )}
          <Link to="/" className="btn btn-outline" style={{ marginTop: 10 }}>Voltar à loja</Link>
        </div>
      )}
    </div>
  )
}

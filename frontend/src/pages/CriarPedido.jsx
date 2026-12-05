import { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import { produtosApi, pedidosApi, clientesApiMin } from '../api/pedidos.js'
import { brl } from '../utils/format'

// Criação de Pedido (RF0031..RF0038) — ligada à API (MVC). Cliente fixo: Ana (id 1).
const BANDEIRAS = ['Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard']
const CLIENTE_ID = 1
const novoEnderecoVazio = () => ({ tipo: 'entrega', identificacao: '', tipoResidencia: 'Própria', tipoLogradouro: 'Rua', logradouro: '', numero: '', bairro: '', cep: '', cidade: '', estado: '', pais: 'Brasil' })
const novoCartaoVazio = () => ({ numero: '', nomeImpresso: '', bandeira: 'Visa', codSeguranca: '' })
const money = (v) => (typeof brl === 'function' ? brl(v) : `R$ ${Number(v).toFixed(2)}`)

export default function CriarPedido() {
  const [produtos, setProdutos] = useState([])
  const [cliente, setCliente] = useState(null)
  const [carrinho, setCarrinho] = useState([]) // {produtoId, nome, preco, estoque, qtd}
  const [endModo, setEndModo] = useState('existente')
  const [endId, setEndId] = useState(null)
  const [novoEnd, setNovoEnd] = useState(novoEnderecoVazio())
  const [incorporarEnd, setIncorporarEnd] = useState(false)
  const [cupons, setCupons] = useState([])
  const [cupomCod, setCupomCod] = useState('')
  const [linhasCartao, setLinhasCartao] = useState([]) // {modo, cartaoId, novo, incorporar, valor}
  const [resumo, setResumo] = useState({ valorItens: 0, valorFrete: 0, valorTotal: 0 })
  const [pedido, setPedido] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const aviso = (tipo, texto) => {
    setToast({ tipo, texto })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 5000)
  }

  const carregar = useCallback(async () => {
    try {
      setProdutos(await produtosApi.listar())
      const c = await clientesApiMin.obter(CLIENTE_ID)
      setCliente(c)
      if (c.enderecos?.length) setEndId(c.enderecos[0].id)
      if (c.cartoes?.length) setLinhasCartao([{ modo: 'existente', cartaoId: c.cartoes[0].id, novo: novoCartaoVazio(), incorporar: false, valor: '' }])
    } catch { aviso('erro', 'Falha ao carregar dados. A API está no ar?') }
  }, [])
  useEffect(() => { carregar() }, [carregar])

  const estadoEntrega = endModo === 'existente'
    ? (cliente?.enderecos?.find((e) => e.id === Number(endId))?.estado || 'SP')
    : (novoEnd.estado || '')

  // Prévia de subtotal/frete/total (RF0034) via API.
  useEffect(() => {
    (async () => {
      if (!carrinho.length) { setResumo({ valorItens: 0, valorFrete: 0, valorTotal: 0 }); return }
      try {
        setResumo(await pedidosApi.resumo({ itens: carrinho.map((c) => ({ produtoId: c.produtoId, quantidade: c.qtd })), estado: estadoEntrega }))
      } catch { /* ignore */ }
    })()
  }, [carrinho, estadoEntrega])

  // ---------- Carrinho (RF0031, RF0032, RN0031) ----------
  function addProduto(p, qtd) {
    qtd = Number(qtd) || 1
    const existe = carrinho.find((c) => c.produtoId === p.id)
    const noCarrinho = existe ? existe.qtd : 0
    if (p.estoque <= 0) { aviso('erro', `"${p.nome}" está indisponível (sem estoque).`); return } // RN0031
    if (noCarrinho + qtd > p.estoque) { aviso('erro', `Estoque insuficiente para "${p.nome}" (disponível: ${p.estoque}).`); return }
    setCarrinho((cs) => existe
      ? cs.map((c) => c.produtoId === p.id ? { ...c, qtd: c.qtd + qtd } : c)
      : [...cs, { produtoId: p.id, nome: p.nome, preco: p.preco, estoque: p.estoque, qtd }])
  }
  function setQtd(produtoId, qtd) {
    qtd = Number(qtd)
    const p = produtos.find((x) => x.id === produtoId)
    if (qtd > (p?.estoque ?? 0)) { aviso('erro', `Estoque insuficiente (disponível: ${p?.estoque}).`); return }
    setCarrinho((cs) => qtd <= 0 ? cs.filter((c) => c.produtoId !== produtoId) : cs.map((c) => c.produtoId === produtoId ? { ...c, qtd } : c))
  }
  const removeItem = (produtoId) => setCarrinho((cs) => cs.filter((c) => c.produtoId !== produtoId))

  // ---------- Cupons (RF0037, RN0033) ----------
  function addCupom() {
    const cod = cupomCod.trim().toUpperCase()
    if (!cod) return
    if (cupons.includes(cod)) { aviso('erro', 'Cupom já adicionado.'); return }
    setCupons((cs) => [...cs, cod]); setCupomCod('')
  }
  const removeCupom = (cod) => setCupons((cs) => cs.filter((c) => c !== cod))

  // ---------- Cartões (RF0036, RN0024, RN0025, RN0034, RN0035) ----------
  const addLinhaCartao = () => setLinhasCartao((ls) => [...ls, { modo: 'existente', cartaoId: cliente?.cartoes?.[0]?.id ?? null, novo: novoCartaoVazio(), incorporar: false, valor: '' }])
  const removeLinhaCartao = (i) => setLinhasCartao((ls) => ls.filter((_, idx) => idx !== i))
  const setLinha = (i, patch) => setLinhasCartao((ls) => ls.map((l, idx) => idx === i ? { ...l, ...patch } : l))
  const setNovoCart = (i, k, v) => setLinhasCartao((ls) => ls.map((l, idx) => idx === i ? { ...l, novo: { ...l.novo, [k]: v } } : l))

  const totalAlocado = useMemo(() => linhasCartao.reduce((s, l) => s + (Number(l.valor) || 0), 0), [linhasCartao])

  async function finalizar() {
    setPedido(null)
    const payload = {
      clienteId: CLIENTE_ID,
      itens: carrinho.map((c) => ({ produtoId: c.produtoId, quantidade: c.qtd })),
      endereco: endModo === 'existente'
        ? { modo: 'existente', enderecoId: Number(endId) }
        : { modo: 'novo', dados: novoEnd, incorporar: incorporarEnd },
      cupons,
      cartoes: linhasCartao
        .filter((l) => Number(l.valor) > 0)
        .map((l) => l.modo === 'existente'
          ? { modo: 'existente', cartaoId: Number(l.cartaoId), valor: Number(l.valor) }
          : { modo: 'novo', dados: l.novo, incorporar: l.incorporar, valor: Number(l.valor) }),
    }
    try {
      const res = await pedidosApi.criar(payload)
      setPedido(res)
      aviso('ok', `Pedido #${res.id} criado com status ${res.status}.`)
    } catch (e) {
      const campo = e.campos && Object.values(e.campos)[0]
      aviso('erro', campo || e.message)
    }
  }

  return (
    <div className="page" style={{ maxWidth: 1100, margin: '0 auto' }}>
      <h1>Criar Pedido</h1>
      <p className="muted">Cliente: <strong>{cliente?.nome || '—'}</strong> · fluxo de criação de pedido (API + PostgreSQL).</p>

      {toast && (
        <div id="toast" data-tipo={toast.tipo} className="card card-pad" style={{
          marginBottom: 14, borderLeft: `4px solid ${toast.tipo === 'ok' ? '#1E8449' : '#C0392B'}`,
        }}>{toast.texto}</div>
      )}

      {/* PRODUTOS */}
      <div className="card card-pad" style={{ marginBottom: 14 }}>
        <h3>Produtos (catálogo)</h3>
        <table className="tabela" id="tabela-produtos">
          <thead><tr><th>Produto</th><th>Preço</th><th>Estoque</th><th>Qtd</th><th></th></tr></thead>
          <tbody>
            {produtos.map((p) => (
              <tr key={p.id} data-testid={`prod-${p.id}`} data-nome={p.nome}>
                <td>{p.nome}</td><td>{money(p.preco)}</td><td className="prod-estoque">{p.estoque}</td>
                <td><input className="prod-qtd" type="number" min="1" defaultValue="1" style={{ width: 60 }} /></td>
                <td><button className="btn btn-sm btn-primary prod-add"
                  onClick={(e) => addProduto(p, e.target.closest('tr').querySelector('.prod-qtd').value)}>Adicionar</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CARRINHO */}
      <div className="card card-pad" style={{ marginBottom: 14 }}>
        <h3>Carrinho</h3>
        <table className="tabela" id="tabela-carrinho">
          <thead><tr><th>Item</th><th>Preço un.</th><th>Qtd</th><th>Subtotal</th><th></th></tr></thead>
          <tbody>
            {carrinho.length === 0 && <tr><td colSpan="5" className="muted" id="carrinho-vazio">Carrinho vazio.</td></tr>}
            {carrinho.map((c) => (
              <tr key={c.produtoId} data-testid={`cart-${c.produtoId}`}>
                <td>{c.nome}</td><td>{money(c.preco)}</td>
                <td><input className="cart-qtd" type="number" min="1" value={c.qtd} style={{ width: 60 }}
                  onChange={(e) => setQtd(c.produtoId, e.target.value)} /></td>
                <td className="cart-subtotal">{money(c.preco * c.qtd)}</td>
                <td><button className="btn btn-ghost btn-sm cart-remove" onClick={() => removeItem(c.produtoId)}>🗑</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ENDEREÇO (RF0035, RN0023) */}
      <div className="card card-pad" style={{ marginBottom: 14 }}>
        <h3>Endereço de entrega</h3>
        <select id="end-modo" value={endModo} onChange={(e) => setEndModo(e.target.value)}>
          <option value="existente">Usar endereço cadastrado</option>
          <option value="novo">Cadastrar novo endereço</option>
        </select>
        {endModo === 'existente' && (
          <select id="end-existente" value={endId || ''} onChange={(e) => setEndId(e.target.value)} style={{ marginLeft: 8 }}>
            {cliente?.enderecos?.map((e) => <option key={e.id} value={e.id}>{e.identificacao} — {e.cidade}/{e.estado}</option>)}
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

      {/* PAGAMENTO (RF0036, RF0037, RN0024, RN0025, RN0033, RN0034, RN0035) */}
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
                {cliente?.cartoes?.map((c) => <option key={c.id} value={c.id}>{c.bandeira} final {String(c.numero).slice(-4)}</option>)}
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

      {/* RESUMO + FINALIZAR */}
      <div className="card card-pad" style={{ marginBottom: 14 }}>
        <h3>Resumo</h3>
        <div>Subtotal: <span id="resumo-subtotal">{money(resumo.valorItens)}</span></div>
        <div>Frete: <span id="resumo-frete">{money(resumo.valorFrete)}</span></div>
        <div><strong>Total: <span id="resumo-total">{money(resumo.valorTotal)}</span></strong></div>
        <div className="muted" style={{ marginTop: 4 }}>Alocado em cartões: <span id="resumo-alocado">{money(totalAlocado)}</span></div>
        <button id="btn-finalizar" className="btn btn-primary" style={{ marginTop: 12 }} onClick={finalizar}>Finalizar compra</button>
      </div>

      {/* RESULTADO */}
      {pedido && (
        <div className="card card-pad" id="pedido-resultado" style={{ borderLeft: '4px solid #1E8449' }}>
          <h3>Pedido criado</h3>
          <div>Número: <span id="pedido-id">#{pedido.id}</span></div>
          <div>Status: <strong id="pedido-status">{pedido.status}</strong></div>
          <div>Total: <span id="pedido-total">{money(pedido.valorTotal)}</span></div>
          {pedido.trocoGerado > 0 && (
            <div id="pedido-troco">Cupom de troca gerado: <strong id="pedido-cupom-troca">{pedido.cupomTrocaGerado}</strong> no valor de {money(pedido.trocoGerado)}</div>
          )}
        </div>
      )}
    </div>
  )
}

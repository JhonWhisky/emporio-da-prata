import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { brl } from '../utils/format'

export default function Cart() {
  const { itensCarrinho, totalCarrinho, setQtd, removerDoCarrinho,
    itensRemovidos, expirarCarrinho, readicionar } = useStore()
  const navigate = useNavigate()
  const temItens = itensCarrinho.length > 0
  const temRemovidos = itensRemovidos.length > 0

  if (!temItens && !temRemovidos) {
    return (
      <div className="center" style={{ padding: '60px 0' }}>
        <div style={{ fontSize: 60 }}>🛒</div>
        <h2>Seu carrinho está vazio</h2>
        <p className="muted">Explore nossa coleção de joias em prata 925.</p>
        <Link to="/" className="btn btn-primary">Ver produtos</Link>
      </div>
    )
  }

  return (
    <div>
      <h1>Carrinho de compra</h1>

      {/* RNF0042 — itens removidos por expiração do bloqueio, compra desabilitada */}
      {temRemovidos && (
        <div className="card card-pad" id="itens-removidos" style={{ borderLeft: '4px solid var(--erro, #C0392B)', marginBottom: 14 }}>
          <strong>Itens removidos por expiração do prazo de bloqueio</strong>
          <p className="muted" style={{ fontSize: 13, margin: '4px 0 8px' }}>O prazo de reserva expirou; a compra ficou desabilitada. Você pode adicioná-los novamente.</p>
          {itensRemovidos.map((i) => (
            <div key={i.id} data-testid={`removido-${i.id}`} className="between" style={{ marginTop: 6 }}>
              <span>{i.nome} — <em>compra indisponível</em></span>
              <button className="btn btn-sm btn-outline act-readicionar" onClick={() => readicionar(i.id)}>Adicionar novamente</button>
            </div>
          ))}
        </div>
      )}

      {temItens ? (
        <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="cart-list" style={{ flex: '1 1 520px' }}>
            {itensCarrinho.map((i) => (
              <div key={i.id} className="cart-item card" data-testid={`cart-${i.id}`} data-nome={i.nome}>
                <img src={i.img} alt={i.nome} className="cart-item-img" />
                <div className="cart-item-info">
                  <strong>{i.nome}</strong>
                  <div className="muted" style={{ fontSize: 12 }}>{i.categoria}</div>
                  <div className="muted" style={{ fontSize: 13 }}>{brl(i.preco)} / un.</div>
                </div>
                <div className="cart-item-qtd">
                  <label className="hint">Qtd</label>
                  <input className="cart-qtd" type="number" min="1" max={i.estoque} value={i.qtd}
                    onChange={(e) => setQtd(i.id, Math.min(i.estoque, Number(e.target.value)))} />
                </div>
                <div className="cart-item-subtotal">
                  <span className="hint">Subtotal</span>
                  <strong className="cart-subtotal">{brl(i.subtotal)}</strong>
                </div>
                <button className="btn btn-ghost btn-sm cart-item-del" onClick={() => removerDoCarrinho(i.id)} aria-label="Remover">🗑</button>
              </div>
            ))}
          </div>

          <div className="card card-pad resumo" style={{ flex: '1 1 280px' }}>
            <h3>Resumo</h3>
            <div className="linha"><span>Itens</span><span>{itensCarrinho.reduce((s, i) => s + i.qtd, 0)}</span></div>
            <div className="linha"><span>Subtotal</span><span>{brl(totalCarrinho)}</span></div>
            <div className="linha muted"><span>Frete</span><span>calculado no checkout</span></div>
            <div className="linha total"><span>Total</span><span>{brl(totalCarrinho)}</span></div>
            <button id="btn-checkout" className="btn btn-primary" style={{ width: '100%', marginTop: 14 }} onClick={() => navigate('/checkout')}>
              Finalizar compra
            </button>
            <button id="btn-expirar" className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }} onClick={expirarCarrinho}>
              Simular expiração do bloqueio (demo)
            </button>
            <Link to="/" className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }}>Continuar comprando</Link>
          </div>
        </div>
      ) : (
        <div className="card card-pad">
          <p className="muted">Nenhum item disponível para compra — a finalização está desabilitada (RNF0042).</p>
          <button id="btn-checkout" className="btn btn-primary" disabled>Finalizar compra</button>
          <Link to="/" className="btn btn-ghost" style={{ marginLeft: 8 }}>Continuar comprando</Link>
        </div>
      )}
    </div>
  )
}

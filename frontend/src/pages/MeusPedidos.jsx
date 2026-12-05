import { useEffect, useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { pedidosApi } from '../api/pedidos.js'
import { brl } from '../utils/format'

// Meus Pedidos (cliente): status, solicitar troca (RF0041), notificação (RN0046), cupons (RF0045).
export default function MeusPedidos() {
  const { usuario } = useStore()
  const [pedidos, setPedidos] = useState([])
  const [cupons, setCupons] = useState([])
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const aviso = (tipo, texto) => {
    setToast({ tipo, texto })
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 5000)
  }
  const carregar = useCallback(async () => {
    if (!usuario) return
    try {
      setPedidos(await pedidosApi.listar(usuario.id))
      setCupons(await pedidosApi.cupons(usuario.id))
    } catch { aviso('erro', 'Falha ao carregar seus pedidos.') }
  }, [usuario])
  useEffect(() => { carregar() }, [carregar])

  async function trocar(id, escopo, itemId) {
    try {
      await pedidosApi.solicitarTroca(id, { escopo, itemId })
      aviso('ok', `Solicitação de troca registrada para o pedido #${id}.`)
      await carregar()
    } catch (e) { aviso('erro', e.message) }
  }

  if (!usuario) {
    return (
      <div className="card card-pad" style={{ maxWidth: 480, margin: '30px auto', textAlign: 'center' }}>
        <h2>Entre para ver seus pedidos</h2>
        <Link to="/login" className="btn btn-primary">Entrar</Link>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h1>Meus pedidos</h1>
      <p className="muted">Cliente: <strong>{usuario.nome}</strong></p>
      {toast && (
        <div id="toast" data-tipo={toast.tipo} className="card card-pad" style={{ marginBottom: 14, borderLeft: `4px solid ${toast.tipo === 'ok' ? '#1E8449' : '#C0392B'}` }}>{toast.texto}</div>
      )}

      {pedidos.map((p) => (
        <div key={p.id} className="card card-pad" data-testid={`meu-pedido-${p.id}`} style={{ marginBottom: 12 }}>
          <div className="between">
            <strong>Pedido #{p.id}</strong>
            <span className="badge" data-testid={`meu-status-${p.id}`}>{p.status}</span>
          </div>
          <div className="muted" style={{ fontSize: 13 }}>{p.itens.map((i) => `${i.quantidade}× ${i.nome}`).join(', ')} — {brl(p.valorTotal)}</div>
          {p.notificadoTroca && p.status === 'TROCA AUTORIZADA' && (
            <div data-testid={`notif-${p.id}`} className="badge b-aprov" style={{ marginTop: 6 }}>🔔 Sua troca foi autorizada!</div>
          )}
          {p.status === 'ENTREGUE' && (
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button className="btn btn-sm btn-outline act-trocar-item" onClick={() => trocar(p.id, 'item', p.itens[0]?.id)}>Trocar 1º item</button>
              <button className="btn btn-sm btn-outline act-trocar-compra" onClick={() => trocar(p.id, 'compra')}>Trocar compra inteira</button>
            </div>
          )}
          {p.trocaDescricao && <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>Troca: {p.trocaDescricao}</div>}
        </div>
      ))}
      {pedidos.length === 0 && <p className="muted">Você ainda não tem pedidos.</p>}

      <h2 style={{ marginTop: 20 }}>Meus cupons</h2>
      <div className="card card-pad" id="meus-cupons">
        {cupons.length === 0 && <span className="muted">Nenhum cupom.</span>}
        {cupons.map((c) => (
          <span key={c.codigo} data-testid={`cupom-${c.codigo}`} className={`badge ${c.usado ? 'b-reprov' : 'b-aprov'}`} style={{ marginRight: 8 }}>
            {c.codigo} · {brl(c.valor)} · {c.tipo}{c.usado ? ' (usado)' : ''}
          </span>
        ))}
      </div>
    </div>
  )
}

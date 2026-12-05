import { useEffect, useState, useCallback, useRef } from 'react'
import { pedidosApi } from '../../api/pedidos.js'
import { brl } from '../../utils/format'

// Administração de Pedidos — ciclo de status e trocas (API).
// APROVADA→EM TRANSPORTE (RF0039) · EM TRANSPORTE→ENTREGUE (RF0040)
// EM TROCA→TROCA AUTORIZADA (RF0042) · TROCA AUTORIZADA→TROCADO (RF0044) + cupom (RF0045)
export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState([])
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const aviso = (tipo, texto) => {
    setToast({ tipo, texto })
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 4000)
  }
  const carregar = useCallback(async () => {
    try { setPedidos(await pedidosApi.listar()) } catch { aviso('erro', 'Falha ao carregar pedidos.') }
  }, [])
  useEffect(() => { carregar() }, [carregar])

  async function acao(fn, id, msg) {
    try { await fn(id); aviso('ok', msg); await carregar() }
    catch (e) { aviso('erro', e.message) }
  }

  const botaoDe = (p) => {
    if (p.status === 'APROVADA') return <button className="btn btn-sm btn-primary act-despachar" onClick={() => acao(pedidosApi.despachar, p.id, `Pedido #${p.id} despachado.`)}>Despachar</button>
    if (p.status === 'EM TRANSPORTE') return <button className="btn btn-sm btn-primary act-entregar" onClick={() => acao(pedidosApi.entregar, p.id, `Pedido #${p.id} entregue.`)}>Confirmar entrega</button>
    if (p.status === 'EM TROCA') return <button className="btn btn-sm btn-primary act-autorizar" onClick={() => acao(pedidosApi.autorizarTroca, p.id, `Troca do pedido #${p.id} autorizada.`)}>Autorizar troca</button>
    if (p.status === 'TROCA AUTORIZADA') return <button className="btn btn-sm btn-primary act-receber" onClick={() => acao(pedidosApi.receberTroca, p.id, `Recebimento da troca #${p.id} confirmado.`)}>Confirmar recebimento</button>
    return <span className="muted">—</span>
  }

  return (
    <div>
      <div className="admin-head"><h1>Pedidos</h1><p className="muted">Ciclo de status e trocas (API + PostgreSQL).</p></div>
      {toast && (
        <div id="toast" data-tipo={toast.tipo} className="card card-pad" style={{ marginBottom: 14, borderLeft: `4px solid ${toast.tipo === 'ok' ? '#1E8449' : '#C0392B'}` }}>{toast.texto}</div>
      )}
      <div className="card">
        <table className="tabela" id="tabela-pedidos">
          <thead><tr><th>#</th><th>Cliente</th><th>Itens</th><th>Total</th><th>Status</th><th>Troca</th><th className="right">Ação</th></tr></thead>
          <tbody>
            {pedidos.length === 0 && <tr><td colSpan="7" className="muted">Nenhum pedido.</td></tr>}
            {pedidos.map((p) => (
              <tr key={p.id} data-testid={`pedido-${p.id}`}>
                <td>#{p.id}</td>
                <td>{p.cliente}</td>
                <td>{p.itens.map((i) => `${i.quantidade}× ${i.nome}`).join(', ')}</td>
                <td>{brl(p.valorTotal)}</td>
                <td><span className="badge" data-testid={`status-${p.id}`}>{p.status}</span></td>
                <td>{p.trocaDescricao || '—'}{p.notificadoTroca ? ' 🔔' : ''}</td>
                <td className="right">{botaoDe(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import { STATUS_PEDIDO } from '../../data/mock'
import { brl, dataBR } from '../../utils/format'
import StatusBadge from '../../components/StatusBadge.jsx'

export default function Dashboard() {
  const { produtos, clientes, pedidos } = useStore()
  const faturamento = pedidos
    .filter((v) => [STATUS_PEDIDO.PAGO, STATUS_PEDIDO.TRANSITO, STATUS_PEDIDO.ENTREGUE].includes(v.status))
    .reduce((s, v) => s + v.total, 0)
  const semEstoque = produtos.filter((p) => p.estoque <= 0).length

  const cards = [
    { k: 'Faturamento (pago+)', v: brl(faturamento) },
    { k: 'Produtos ativos', v: produtos.filter((p) => p.ativo).length },
    { k: 'Clientes', v: clientes.length },
    { k: 'Produtos sem estoque', v: semEstoque },
  ]

  return (
    <div>
      <div className="admin-head">
        <h1>Dashboard</h1>
        <p className="muted">Visão geral do Empório da Prata.</p>
      </div>

      <div className="stats">
        {cards.map((c) => (
          <div key={c.k} className="card stat">
            <div className="k">{c.k}</div>
            <div className="v">{c.v}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-pad between">
          <h3 style={{ margin: 0 }}>Últimos pedidos</h3>
          <Link to="/admin/pedidos" className="btn btn-outline btn-sm">Ver todos</Link>
        </div>
        <table className="tabela">
          <thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {pedidos.map((v) => (
              <tr key={v.id}>
                <td>#{v.id}</td><td>{v.cliente}</td><td>{dataBR(v.data)}</td><td>{brl(v.total)}</td>
                <td><StatusBadge status={v.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

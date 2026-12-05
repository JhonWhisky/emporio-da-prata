import { useState } from 'react'
import { useStore } from '../../context/StoreContext.jsx'
import { brl } from '../../utils/format'

// Controle de estoque (RF0051) — entrada de itens com dados obrigatórios (RN0050).
const hoje = () => new Date().toISOString().slice(0, 10) // 'AAAA-MM-DD'

export default function Estoque() {
  const { produtos, entradaEstoque } = useStore()
  const [form, setForm] = useState({ produtoId: '', qtd: '', custo: '', fornecedor: '', data: hoje() })
  const [historico, setHistorico] = useState([])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  function registrar(e) {
    e.preventDefault()
    const qtd = Number(form.qtd)
    if (!form.produtoId) return alert('Selecione o produto.')
    if (qtd <= 0) return alert('A quantidade deve ser maior que zero (RN0061).')
    if (Number(form.custo) <= 0) return alert('Informe o valor de custo (RN0062).')
    if (!form.data) return alert('Informe a data de entrada (RN0064).')
    if (!form.fornecedor.trim()) return alert('Informe o fornecedor (RN0050).')

    const produto = produtos.find((p) => p.id === Number(form.produtoId))
    entradaEstoque(Number(form.produtoId), qtd)
    setHistorico((h) => [{ ...form, qtd, nome: produto.nome, id: Date.now() }, ...h])
    setForm({ produtoId: '', qtd: '', custo: '', fornecedor: '', data: form.data })
  }

  return (
    <div>
      <div className="admin-head">
        <h1>Controle de estoque</h1>
        <p className="muted">Entrada de itens em estoque.</p>
      </div>

      <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <form className="card card-pad" style={{ flex: '1 1 360px' }} onSubmit={registrar}>
          <h3>Nova entrada</h3>
          <div className="field" style={{ marginBottom: 12 }}>
            <label>Produto *</label>
            <select value={form.produtoId} onChange={set('produtoId')}>
              <option value="">Selecione…</option>
              {produtos.map((p) => <option key={p.id} value={p.id}>{p.sku} — {p.nome} (estoque: {p.estoque})</option>)}
            </select>
          </div>
          <div className="form-grid">
            <div className="field"><label>Quantidade *</label><input type="number" min="1" value={form.qtd} onChange={set('qtd')} /></div>
            <div className="field"><label>Valor de custo (R$) *</label><input type="number" step="0.01" value={form.custo} onChange={set('custo')} /></div>
            <div className="field"><label>Fornecedor *</label><input value={form.fornecedor} onChange={set('fornecedor')} /></div>
            <div className="field"><label>Data de entrada *</label><input type="date" value={form.data} onChange={set('data')} /></div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 14, width: '100%' }}>Registrar entrada</button>
        </form>

        <div className="card" style={{ flex: '1 1 380px' }}>
          <div className="card-pad"><h3 style={{ margin: 0 }}>Estoque atual</h3></div>
          <table className="tabela">
            <thead><tr><th>Produto</th><th>Categoria</th><th className="right">Estoque</th></tr></thead>
            <tbody>
              {produtos.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td><td>{p.categoria}</td>
                  <td className="right">{p.estoque <= 0 ? <span className="tag tag-esgotado">0</span> : p.estoque}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {historico.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-pad"><h3 style={{ margin: 0 }}>Entradas registradas nesta sessão</h3></div>
          <table className="tabela">
            <thead><tr><th>Produto</th><th>Qtd</th><th>Custo</th><th>Fornecedor</th><th>Data</th></tr></thead>
            <tbody>
              {historico.map((h) => (
                <tr key={h.id}><td>{h.nome}</td><td>{h.qtd}</td><td>{brl(Number(h.custo))}</td><td>{h.fornecedor}</td><td>{h.data}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

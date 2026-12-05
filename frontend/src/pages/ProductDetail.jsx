import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { brl } from '../utils/format'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { produtos, addAoCarrinho } = useStore()
  const [qtd, setQtd] = useState(1)

  const produto = produtos.find((p) => p.id === Number(id))
  if (!produto) return <p>Produto não encontrado. <Link to="/">Voltar</Link></p>

  const esgotado = produto.estoque <= 0

  return (
    <div>
      <Link to="/" className="muted">← Voltar à loja</Link>
      <div className="detalhe" style={{ marginTop: 16 }}>
        <img src={produto.img} alt={produto.nome} />
        <div>
          <span className="cat" style={{ color: 'var(--prata-4)', letterSpacing: 1, textTransform: 'uppercase', fontSize: 12 }}>{produto.categoria}</span>
          <h1 style={{ marginTop: 6 }}>{produto.nome}</h1>
          <p className="muted">SKU: {produto.sku}</p>
          <p>{produto.descricao}</p>
          <div className="preco-big">{brl(produto.preco)}</div>
          <p className={esgotado ? '' : 'muted'} style={{ color: esgotado ? 'var(--erro)' : undefined }}>
            {esgotado ? 'Produto esgotado' : `${produto.estoque} unidades em estoque`}
          </p>

          {!esgotado && (
            <div className="row" style={{ alignItems: 'center', marginTop: 12 }}>
              <div className="field" style={{ maxWidth: 120 }}>
                <label>Quantidade</label>
                <input type="number" min="1" max={produto.estoque} value={qtd}
                  onChange={(e) => setQtd(Math.max(1, Math.min(produto.estoque, Number(e.target.value))))} />
              </div>
            </div>
          )}

          <div className="row" style={{ marginTop: 18 }}>
            <button className="btn btn-primary" disabled={esgotado} onClick={() => addAoCarrinho(produto, qtd)}>
              Adicionar ao carrinho
            </button>
            <button className="btn btn-outline" disabled={esgotado}
              onClick={() => { addAoCarrinho(produto, qtd); navigate('/carrinho') }}>
              Comprar agora
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

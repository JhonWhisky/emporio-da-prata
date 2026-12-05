import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { brl } from '../utils/format'

export default function ProductCard({ produto }) {
  const { addAoCarrinho } = useStore()
  const esgotado = produto.estoque <= 0
  return (
    <div className="produto card" data-testid={`produto-${produto.id}`} data-nome={produto.nome}>
      <Link to={`/produto/${produto.id}`}>
        <img src={produto.img} alt={produto.nome} />
      </Link>
      <div className="info">
        <span className="cat">{produto.categoria}</span>
        <Link to={`/produto/${produto.id}`} className="nome">{produto.nome}</Link>
        <div className="between">
          <span className="preco">{brl(produto.preco)}</span>
          {esgotado && <span className="tag tag-esgotado">Esgotado</span>}
        </div>
        <div className="acoes">
          <button
            className="btn btn-primary btn-sm prod-add"
            disabled={esgotado}
            onClick={() => addAoCarrinho(produto, 1)}
          >
            {esgotado ? 'Indisponível' : 'Adicionar'}
          </button>
          <Link to={`/produto/${produto.id}`} className="btn btn-outline btn-sm">Ver</Link>
        </div>
      </div>
    </div>
  )
}

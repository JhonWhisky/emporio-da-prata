import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import { CATEGORIAS } from '../data/mock'
import ProductCard from '../components/ProductCard.jsx'

export default function Home() {
  const { produtos } = useStore()
  const { categoria } = useParams()
  const [busca, setBusca] = useState('')

  const lista = useMemo(() => {
    return produtos
      .filter((p) => p.ativo) // vitrine só mostra ativos
      .filter((p) => (categoria ? p.categoria === categoria : true))
      .filter((p) => p.nome.toLowerCase().includes(busca.toLowerCase()))
  }, [produtos, categoria, busca])

  return (
    <div>
      {!categoria && (
        <section className="hero">
          <div>
            <h1>Brilho que combina com você</h1>
            <p>Joias e semijoias em prata 925 — brincos, colares, pulseiras, anéis, pingentes e tornozeleiras. Qualidade e elegância em cada detalhe.</p>
            <Link to="/categoria/Colares" className="btn btn-outline" style={{ marginTop: 8 }}>Ver coleção</Link>
          </div>
          <div style={{ fontSize: 90 }}>💍</div>
        </section>
      )}

      <div className="between" style={{ marginBottom: 18 }}>
        <h2 style={{ margin: 0 }}>{categoria || 'Todos os produtos'}</h2>
        <input
          className="field"
          style={{ padding: '10px 14px', border: '1px solid var(--prata-3)', borderRadius: 9, minWidth: 240 }}
          placeholder="Buscar joia…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      <div className="chips" style={{ marginBottom: 18 }}>
        <Link to="/" className={`chip ${!categoria ? 'active' : ''}`}>Todas</Link>
        {CATEGORIAS.map((c) => (
          <Link key={c} to={`/categoria/${c}`} className={`chip ${categoria === c ? 'active' : ''}`}>{c}</Link>
        ))}
      </div>

      {lista.length === 0 ? (
        <p className="muted">Nenhum produto encontrado.</p>
      ) : (
        <div className="grid">
          {lista.map((p) => (
            <ProductCard key={p.id} produto={p} />
          ))}
        </div>
      )}
    </div>
  )
}

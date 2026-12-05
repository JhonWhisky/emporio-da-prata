import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'
import Gem from './Gem.jsx'

export default function Navbar() {
  const { qtdCarrinho, usuario } = useStore()
  const [aberto, setAberto] = useState(false)
  const fechar = () => setAberto(false)

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand" onClick={fechar}>
          <Gem />
          <span>
            Empório da Prata
            <small>Joias em Prata 925</small>
          </span>
        </Link>

        <button
          className="nav-toggle"
          aria-label="Abrir menu"
          aria-expanded={aberto}
          onClick={() => setAberto((a) => !a)}
        >
          {aberto ? '✕' : '☰'}
        </button>

        <nav className={`nav-links ${aberto ? 'open' : ''}`}>
          <NavLink to="/" end onClick={fechar}>Início</NavLink>
          <NavLink to="/categoria/Brincos" onClick={fechar}>Brincos</NavLink>
          <NavLink to="/categoria/Colares" onClick={fechar}>Colares</NavLink>
          <NavLink to="/categoria/Pulseiras" onClick={fechar}>Pulseiras</NavLink>
          <NavLink to="/categoria/Anéis" onClick={fechar}>Anéis</NavLink>
          <NavLink to="/categoria/Pingentes" onClick={fechar}>Pingentes</NavLink>
          <NavLink to="/categoria/Tornozeleiras" onClick={fechar}>Tornozeleiras</NavLink>
        </nav>

        <div className={`nav-actions ${aberto ? 'open' : ''}`}>
          <Link to="/admin" className="btn btn-outline btn-sm" onClick={fechar}>Admin</Link>
          {usuario ? (
            <>
              <Link to="/meus-pedidos" id="nav-meus-pedidos" onClick={fechar}>Meus pedidos</Link>
              <Link to="/conta" onClick={fechar}>Olá, {usuario.nome.split(' ')[0]}</Link>
            </>
          ) : (
            <Link to="/login" onClick={fechar}>Entrar</Link>
          )}
          <Link to="/carrinho" className="cart-pill" onClick={fechar}>
            🛒
            {qtdCarrinho > 0 && <span className="cart-badge">{qtdCarrinho}</span>}
          </Link>
        </div>
      </div>
    </header>
  )
}

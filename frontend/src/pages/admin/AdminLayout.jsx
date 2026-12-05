import { NavLink, Link, Outlet } from 'react-router-dom'
import Gem from '../../components/Gem.jsx'

export default function AdminLayout() {
  const link = ({ isActive }) => (isActive ? 'active' : '')
  return (
    <div className="admin">
      <aside className="sidebar">
        <div className="logo"><Gem /> Empório · Admin</div>
        <nav>
          <NavLink to="/admin" end className={link}>📊 Dashboard</NavLink>
          <NavLink to="/admin/clientes" className={link}>👥 Clientes</NavLink>
          <NavLink to="/admin/produtos" className={link}>💍 Produtos</NavLink>
          <NavLink to="/admin/estoque" className={link}>📦 Estoque</NavLink>
          <NavLink to="/admin/pedidos" className={link}>🚚 Vendas & Trocas</NavLink>
          <NavLink to="/admin/analise" className={link}>📈 Análise</NavLink>
        </nav>
        <div className="voltar">
          <Link to="/" className="btn btn-outline btn-sm" style={{ width: '100%' }}>← Voltar à loja</Link>
        </div>
      </aside>
      <section className="admin-main">
        <Outlet />
      </section>
    </div>
  )
}

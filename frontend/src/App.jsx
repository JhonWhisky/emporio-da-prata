import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import ChatBot from './components/ChatBot.jsx'
import Home from './pages/Home.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Account from './pages/Account.jsx'
import CriarPedido from './pages/CriarPedido.jsx'
import MeusPedidos from './pages/MeusPedidos.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import AdminPedidos from './pages/admin/AdminPedidos.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import AdminClientes from './pages/admin/Clientes.jsx'
import AdminProdutos from './pages/admin/Produtos.jsx'
import AdminEstoque from './pages/admin/Estoque.jsx'
import AdminAnalise from './pages/admin/Analise.jsx'

function LojaLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="page">{children}</main>
      <Footer />
      <ChatBot />
    </>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Loja (cliente) */}
      <Route path="/" element={<LojaLayout><Home /></LojaLayout>} />
      <Route path="/categoria/:categoria" element={<LojaLayout><Home /></LojaLayout>} />
      <Route path="/produto/:id" element={<LojaLayout><ProductDetail /></LojaLayout>} />
      <Route path="/carrinho" element={<LojaLayout><Cart /></LojaLayout>} />
      <Route path="/checkout" element={<LojaLayout><Checkout /></LojaLayout>} />
      <Route path="/login" element={<LojaLayout><Login /></LojaLayout>} />
      <Route path="/cadastro" element={<LojaLayout><Register /></LojaLayout>} />
      <Route path="/conta" element={<LojaLayout><Account /></LojaLayout>} />
      <Route path="/meus-pedidos" element={<LojaLayout><MeusPedidos /></LojaLayout>} />
      <Route path="/pedido" element={<CriarPedido />} />

      {/* Painel administrativo */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="clientes" element={<AdminClientes />} />
        <Route path="produtos" element={<AdminProdutos />} />
        <Route path="estoque" element={<AdminEstoque />} />
        <Route path="pedidos" element={<AdminPedidos />} />
        {/* /admin/vendas (mock) aposentada; redireciona ao oficial */}
        <Route path="vendas" element={<Navigate to="/admin/pedidos" replace />} />
        <Route path="analise" element={<AdminAnalise />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

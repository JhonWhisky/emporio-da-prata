import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'

export default function Login() {
  const { login } = useStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('ana@teste.com')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  async function entrar(e) {
    e.preventDefault()
    setErro('')
    try {
      const u = await login(email, senha)   // autentica na API (RNF0033)
      navigate(u?.perfil === 'admin' ? '/admin/analise' : '/') // admin vai direto ao painel
    } catch (err) {
      setErro(err.message || 'Falha no login')
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: '20px auto' }}>
      <div className="card card-pad">
        <h1>Entrar</h1>
        <p className="muted">Acesse sua conta do Empório da Prata.</p>
        {erro && <div id="login-erro" className="card card-pad" style={{ marginBottom: 12, borderLeft: '4px solid var(--erro, #C0392B)' }}>{erro}</div>}
        <form onSubmit={entrar}>
          <div className="field" style={{ marginBottom: 14 }}>
            <label>E-mail</label>
            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field" style={{ marginBottom: 14 }}>
            <label>Senha</label>
            <input id="login-senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="••••••••" />
          </div>
          <button id="btn-login" className="btn btn-primary" style={{ width: '100%' }}>Entrar</button>
        </form>
        <p className="muted" style={{ marginTop: 14, fontSize: 13 }}>
          Conta de exemplo: <strong>ana@teste.com</strong> · senha <strong>Senha@123</strong>.
        </p>
        <p style={{ marginTop: 8 }}>Não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
      </div>
    </div>
  )
}

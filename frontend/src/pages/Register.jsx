import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext.jsx'

// Cadastro de cliente (RF0021) com dados obrigatórios (RN0026),
// senha forte (RNF0031) e confirmação de senha (RNF0032).
const vazio = {
  genero: '', nome: '', nascimento: '', cpf: '', telefone: '', email: '',
  senha: '', senha2: '',
  cep: '', logradouro: '', numero: '', bairro: '', cidade: '', estado: '',
}

function senhaForte(s) {
  return s.length >= 8 && /[A-Z]/.test(s) && /[a-z]/.test(s) && /[^A-Za-z0-9]/.test(s)
}

export default function Register() {
  const { salvarCliente, login } = useStore()
  const navigate = useNavigate()
  const [f, setF] = useState(vazio)
  const [erros, setErros] = useState({})

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  function validar() {
    const er = {}
    for (const campo of ['genero', 'nome', 'nascimento', 'cpf', 'telefone', 'email', 'logradouro', 'numero', 'bairro', 'cidade', 'estado', 'cep']) {
      if (!f[campo]) er[campo] = 'Obrigatório'
    }
    if (!senhaForte(f.senha)) er.senha = 'Mín. 8 caracteres, maiúscula, minúscula e caractere especial.'
    if (f.senha !== f.senha2) er.senha2 = 'As senhas não conferem.'
    setErros(er)
    return Object.keys(er).length === 0
  }

  function submit(e) {
    e.preventDefault()
    if (!validar()) return
    const cliente = {
      nome: f.nome, genero: f.genero, nascimento: f.nascimento, cpf: f.cpf,
      email: f.email, telefone: f.telefone, ranking: 1, ativo: true,
      enderecos: [{ id: Date.now(), nome: 'Principal', tipo: 'Entrega', logradouro: f.logradouro, numero: f.numero, bairro: f.bairro, cidade: f.cidade, estado: f.estado, cep: f.cep, pais: 'Brasil' }],
      cartoes: [],
    }
    salvarCliente(cliente)
    login(f.email)
    alert('Cadastro realizado com sucesso!')
    navigate('/conta')
  }

  const err = (k) => erros[k] && <span className="hint" style={{ color: 'var(--erro)' }}>{erros[k]}</span>

  return (
    <div style={{ maxWidth: 720, margin: '10px auto' }}>
      <div className="card card-pad">
        <h1>Criar conta</h1>
        <form onSubmit={submit}>
          <h3>Dados pessoais</h3>
          <div className="form-grid">
            <div className="field"><label>Nome completo *</label><input value={f.nome} onChange={set('nome')} />{err('nome')}</div>
            <div className="field"><label>Gênero *</label>
              <select value={f.genero} onChange={set('genero')}>
                <option value="">Selecione…</option>
                <option>Feminino</option><option>Masculino</option><option>Outro</option>
              </select>{err('genero')}
            </div>
            <div className="field"><label>Data de nascimento *</label><input type="date" value={f.nascimento} onChange={set('nascimento')} />{err('nascimento')}</div>
            <div className="field"><label>CPF *</label><input value={f.cpf} onChange={set('cpf')} placeholder="000.000.000-00" />{err('cpf')}</div>
            <div className="field"><label>Telefone *</label><input value={f.telefone} onChange={set('telefone')} placeholder="(00) 00000-0000" />{err('telefone')}</div>
            <div className="field"><label>E-mail *</label><input type="email" value={f.email} onChange={set('email')} />{err('email')}</div>
          </div>

          <h3 style={{ marginTop: 20 }}>Endereço residencial</h3>
          <div className="form-grid">
            <div className="field"><label>CEP *</label><input value={f.cep} onChange={set('cep')} />{err('cep')}</div>
            <div className="field"><label>Logradouro *</label><input value={f.logradouro} onChange={set('logradouro')} />{err('logradouro')}</div>
            <div className="field"><label>Número *</label><input value={f.numero} onChange={set('numero')} />{err('numero')}</div>
            <div className="field"><label>Bairro *</label><input value={f.bairro} onChange={set('bairro')} />{err('bairro')}</div>
            <div className="field"><label>Cidade *</label><input value={f.cidade} onChange={set('cidade')} />{err('cidade')}</div>
            <div className="field"><label>Estado *</label><input value={f.estado} onChange={set('estado')} />{err('estado')}</div>
          </div>

          <h3 style={{ marginTop: 20 }}>Senha</h3>
          <div className="form-grid">
            <div className="field"><label>Senha *</label><input type="password" value={f.senha} onChange={set('senha')} />
              <span className="hint">Mín. 8 caracteres, com maiúscula, minúscula e caractere especial.</span>{err('senha')}</div>
            <div className="field"><label>Confirmar senha *</label><input type="password" value={f.senha2} onChange={set('senha2')} />{err('senha2')}</div>
          </div>

          <button className="btn btn-primary" style={{ marginTop: 20, width: '100%' }}>Cadastrar</button>
        </form>
        <p style={{ marginTop: 12 }}>Já tem conta? <Link to="/login">Entrar</Link></p>
      </div>
    </div>
  )
}

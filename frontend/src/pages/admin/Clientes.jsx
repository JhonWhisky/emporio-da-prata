import { useEffect, useState, useCallback, useRef } from 'react'
import Modal from '../../components/Modal.jsx'
import { dataBR } from '../../utils/format'
import { clientesApi } from '../../api/clientes.js'

// CRUD de clientes — CRUD principal do sistema, ligado à API REST (MVC).
// RF0021 cadastrar · RF0022 alterar · RF0024 consultar · RF0023 inativar (≠ excluir)
// RF0026 endereços · RF0027 cartões · RF0028 alterar senha
const BANDEIRAS = ['Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard']
const vazio = { nome: '', genero: 'Feminino', nascimento: '', cpf: '', email: '', telefone: '', ranking: 1, enderecos: [], cartoes: [] }
const enderecoVazio = () => ({ tipo: 'ambos', identificacao: '', tipoResidencia: 'Própria', tipoLogradouro: 'Rua', logradouro: '', numero: '', bairro: '', cep: '', cidade: '', estado: '', pais: 'Brasil', observacoes: '' })
const cartaoVazio = () => ({ numero: '', nomeImpresso: '', bandeira: 'Visa', codSeguranca: '', preferencial: false })

export default function Clientes() {
  const [lista, setLista] = useState([])
  const [busca, setBusca] = useState('')
  const [aberto, setAberto] = useState(false)
  const [form, setForm] = useState(vazio)
  const [erros, setErros] = useState({})
  const [confirmar, setConfirmar] = useState(null)
  const [senhaAlvo, setSenhaAlvo] = useState(null) // cliente p/ alterar senha (RF0028)
  const [senhaForm, setSenhaForm] = useState({ senha: '', senha2: '' })
  const [errosSenha, setErrosSenha] = useState({})
  const [toast, setToast] = useState(null)

  const editando = Boolean(form.id)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const toastTimer = useRef(null)
  const aviso = (tipo, texto) => {
    setToast({ tipo, texto })
    if (toastTimer.current) clearTimeout(toastTimer.current) // evita timer antigo apagar toast novo
    toastTimer.current = setTimeout(() => setToast(null), 4000)
  }

  const carregar = useCallback(async (termo = '') => {
    try { setLista(await clientesApi.listar(termo)) }
    catch { aviso('erro', 'Falha ao carregar clientes. A API está no ar?') }
  }, [])

  useEffect(() => { carregar(busca) }, [busca, carregar])

  function novo() {
    setForm({ ...vazio, enderecos: [enderecoVazio()], cartoes: [] })
    setErros({}); setAberto(true)
  }
  async function editar(c) {
    try {
      const full = await clientesApi.obter(c.id) // traz endereços e cartões
      setForm({
        id: full.id, nome: full.nome, genero: full.genero, nascimento: full.nascimento,
        cpf: full.cpf, email: full.email, telefone: full.telefone, ranking: full.ranking,
        enderecos: (full.enderecos || []).map((e) => ({ ...e })),
        cartoes: (full.cartoes || []).map((c) => ({ ...c })),
      })
      setErros({}); setAberto(true)
    } catch (e) { aviso('erro', e.message) }
  }

  // --- Endereços (RF0026) ---
  const addEndereco = () => setForm((f) => ({ ...f, enderecos: [...f.enderecos, enderecoVazio()] }))
  const rmEndereco = (i) => setForm((f) => ({ ...f, enderecos: f.enderecos.filter((_, idx) => idx !== i) }))
  const setEnd = (i, k) => (e) => setForm((f) => ({
    ...f, enderecos: f.enderecos.map((en, idx) => idx === i ? { ...en, [k]: e.target.value } : en),
  }))

  // --- Cartões (RF0027) ---
  const addCartao = () => setForm((f) => ({ ...f, cartoes: [...f.cartoes, cartaoVazio()] }))
  const rmCartao = (i) => setForm((f) => ({ ...f, cartoes: f.cartoes.filter((_, idx) => idx !== i) }))
  const setCart = (i, k) => (e) => setForm((f) => ({
    ...f, cartoes: f.cartoes.map((c, idx) => idx === i ? { ...c, [k]: e.target.value } : c),
  }))
  const setPreferencial = (i) => setForm((f) => ({
    ...f, cartoes: f.cartoes.map((c, idx) => ({ ...c, preferencial: idx === i })),
  }))

  async function salvar() {
    setErros({})
    try {
      if (editando) { await clientesApi.atualizar(form.id, form); aviso('ok', 'Cliente alterado com sucesso.') }
      else { await clientesApi.criar(form); aviso('ok', 'Cliente cadastrado com sucesso.') }
      setAberto(false)
      await carregar(busca)
    } catch (e) {
      setErros(e.campos || {})
      if (!e.campos || !Object.keys(e.campos).length) aviso('erro', e.message)
      else aviso('erro', e.message)
    }
  }

  async function salvarSenha() {
    setErrosSenha({})
    try {
      await clientesApi.alterarSenha(senhaAlvo.id, senhaForm.senha, senhaForm.senha2) // RF0028
      aviso('ok', `Senha de "${senhaAlvo.nome}" alterada.`)
      setSenhaAlvo(null); setSenhaForm({ senha: '', senha2: '' })
    } catch (e) { setErrosSenha(e.campos || {}); if (!e.campos) aviso('erro', e.message) }
  }

  async function alternarAtivo(c) {
    try {
      if (c.ativo) { await clientesApi.inativar(c.id); aviso('ok', `Cliente "${c.nome}" inativado.`) }
      else { await clientesApi.reativar(c.id); aviso('ok', `Cliente "${c.nome}" reativado.`) }
      await carregar(busca)
    } catch (e) { aviso('erro', e.message) }
  }

  async function excluir(c) {
    try {
      await clientesApi.excluir(c.id)
      aviso('ok', `Cliente "${c.nome}" excluído definitivamente.`)
      setConfirmar(null); await carregar(busca)
    } catch (e) { setConfirmar(null); aviso('erro', e.message) }
  }

  const err = (k) => erros[k] && <span className="hint" data-testid={`erro-${k}`} style={{ color: 'var(--erro)' }}>{erros[k]}</span>

  return (
    <div>
      <div className="admin-head between">
        <div>
          <h1>Clientes</h1>
          <p className="muted">Cadastro, consulta, alteração e inativação de clientes (API + PostgreSQL).</p>
        </div>
        <button id="btn-novo" className="btn btn-primary" onClick={novo}>+ Novo cliente</button>
      </div>

      {toast && (
        <div id="toast" data-tipo={toast.tipo} className="card card-pad" style={{
          marginBottom: 16, borderLeft: `4px solid ${toast.tipo === 'ok' ? 'var(--sucesso, #1E8449)' : 'var(--erro, #C0392B)'}`,
        }}>{toast.texto}</div>
      )}

      <div className="card card-pad" style={{ marginBottom: 16 }}>
        <input id="busca" placeholder="🔎 Buscar por nome, e-mail, CPF ou código…" value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{ width: '100%', padding: '10px 12px', border: '1px solid var(--prata-3)', borderRadius: 9 }} />
      </div>

      <div className="card">
        <table className="tabela" id="tabela-clientes">
          <thead>
            <tr><th>Código</th><th>Nome</th><th>E-mail</th><th>CPF</th><th>Nasc.</th><th>Ranking</th><th>Status</th><th className="right">Ações</th></tr>
          </thead>
          <tbody>
            {lista.length === 0 && <tr><td colSpan="8" className="muted" id="vazio">Nenhum cliente encontrado.</td></tr>}
            {lista.map((c) => (
              <tr key={c.id} data-testid={`cliente-${c.id}`} data-nome={c.nome} data-cpf={c.cpf}>
                <td>{c.codigo}</td>
                <td><strong className="cli-nome">{c.nome}</strong></td>
                <td className="cli-email">{c.email}</td>
                <td>{c.cpf}</td>
                <td>{dataBR(c.nascimento)}</td>
                <td>{'★'.repeat(c.ranking)}</td>
                <td><span className={`badge ${c.ativo ? 'b-aprov' : 'b-reprov'}`} data-testid={`status-${c.id}`}>
                  {c.ativo ? 'Ativo' : 'Inativo'}</span></td>
                <td className="right" style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn btn-ghost btn-sm act-editar" title="Editar" onClick={() => editar(c)}>✏️</button>
                  <button className="btn btn-ghost btn-sm act-senha" title="Alterar senha" onClick={() => { setSenhaAlvo(c); setSenhaForm({ senha: '', senha2: '' }); setErrosSenha({}) }}>🔑</button>
                  <button className="btn btn-ghost btn-sm act-ativo" title={c.ativo ? 'Inativar' : 'Reativar'} onClick={() => alternarAtivo(c)}>{c.ativo ? '🚫' : '✅'}</button>
                  <button className="btn btn-ghost btn-sm act-excluir" title="Excluir" onClick={() => setConfirmar(c)}>🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {aberto && (
        <Modal
          className="modal-wide"
          title={editando ? `Editar cliente — ${form.nome}` : 'Novo cliente'}
          onClose={() => setAberto(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setAberto(false)}>Cancelar</button>
            <button id="btn-salvar" className="btn btn-primary" onClick={salvar}>Salvar</button>
          </>}
        >
          <div className="form-grid">
            <div className="field full"><label>Nome completo *</label><input id="f-nome" value={form.nome} onChange={set('nome')} />{err('nome')}</div>
            <div className="field"><label>Gênero *</label>
              <select id="f-genero" value={form.genero} onChange={set('genero')}><option>Feminino</option><option>Masculino</option><option>Outro</option></select>{err('genero')}
            </div>
            <div className="field"><label>Data de nascimento *</label><input id="f-nascimento" type="date" value={form.nascimento} onChange={set('nascimento')} />{err('nascimento')}</div>
            <div className="field"><label>CPF *</label><input id="f-cpf" value={form.cpf} onChange={set('cpf')} placeholder="somente números" />{err('cpf')}</div>
            <div className="field"><label>Telefone *</label><input id="f-telefone" value={form.telefone} onChange={set('telefone')} placeholder="(00) 00000-0000" />{err('telefone')}</div>
            <div className="field full"><label>E-mail *</label><input id="f-email" type="email" value={form.email} onChange={set('email')} />{err('email')}</div>
            {!editando && (
              <>
                <div className="field"><label>Senha *</label><input id="f-senha" type="password" value={form.senha || ''} onChange={set('senha')} />{err('senha')}</div>
                <div className="field"><label>Confirmar senha *</label><input id="f-senha2" type="password" value={form.senha2 || ''} onChange={set('senha2')} />{err('senha2')}</div>
              </>
            )}
          </div>

          {/* Endereços — RN0021/0022/0023 */}
          <div className="between" style={{ marginTop: 18, marginBottom: 6 }}>
            <strong>Endereços *</strong>
            <button id="add-endereco" type="button" className="btn btn-outline btn-sm" onClick={addEndereco}>+ Endereço</button>
          </div>
          {err('enderecos')}
          {form.enderecos.map((en, i) => (
            <div key={i} data-testid={`end-${i}`} className="card card-pad" style={{ marginBottom: 10 }}>
              <div className="form-grid">
                <div className="field"><label>Tipo *</label>
                  <select className="end-tipo" value={en.tipo} onChange={setEnd(i, 'tipo')}>
                    <option value="ambos">Entrega e cobrança</option>
                    <option value="entrega">Entrega</option>
                    <option value="cobranca">Cobrança</option>
                  </select>
                </div>
                <div className="field"><label>Identificação *</label><input className="end-identificacao" value={en.identificacao} onChange={setEnd(i, 'identificacao')} placeholder="Casa, Trabalho…" /></div>
                <div className="field"><label>Tipo residência *</label><input className="end-tipoResidencia" value={en.tipoResidencia} onChange={setEnd(i, 'tipoResidencia')} /></div>
                <div className="field"><label>Tipo logradouro *</label><input className="end-tipoLogradouro" value={en.tipoLogradouro} onChange={setEnd(i, 'tipoLogradouro')} /></div>
                <div className="field full"><label>Logradouro *</label><input className="end-logradouro" value={en.logradouro} onChange={setEnd(i, 'logradouro')} /></div>
                <div className="field"><label>Número *</label><input className="end-numero" value={en.numero} onChange={setEnd(i, 'numero')} /></div>
                <div className="field"><label>Bairro *</label><input className="end-bairro" value={en.bairro} onChange={setEnd(i, 'bairro')} /></div>
                <div className="field"><label>CEP *</label><input className="end-cep" value={en.cep} onChange={setEnd(i, 'cep')} /></div>
                <div className="field"><label>Cidade *</label><input className="end-cidade" value={en.cidade} onChange={setEnd(i, 'cidade')} /></div>
                <div className="field"><label>Estado *</label><input className="end-estado" value={en.estado} onChange={setEnd(i, 'estado')} placeholder="UF" /></div>
                <div className="field"><label>País *</label><input className="end-pais" value={en.pais} onChange={setEnd(i, 'pais')} /></div>
                <div className="field full"><label>Observações</label><input className="end-observacoes" value={en.observacoes || ''} onChange={setEnd(i, 'observacoes')} /></div>
              </div>
              <div className="right" style={{ marginTop: 6 }}>
                <button type="button" className="btn btn-ghost btn-sm rm-endereco" onClick={() => rmEndereco(i)}>Remover endereço</button>
              </div>
            </div>
          ))}

          {/* Cartões — RN0024/0025, RF0027 */}
          <div className="between" style={{ marginTop: 14, marginBottom: 6 }}>
            <strong>Cartões de crédito</strong>
            <button id="add-cartao" type="button" className="btn btn-outline btn-sm" onClick={addCartao}>+ Cartão</button>
          </div>
          {err('cartoes')}
          {form.cartoes.map((c, i) => (
            <div key={i} data-testid={`cart-${i}`} className="card card-pad" style={{ marginBottom: 10 }}>
              <div className="form-grid">
                <div className="field"><label>Número *</label><input className="cart-numero" value={c.numero} onChange={setCart(i, 'numero')} /></div>
                <div className="field"><label>Nome impresso *</label><input className="cart-nomeImpresso" value={c.nomeImpresso} onChange={setCart(i, 'nomeImpresso')} /></div>
                <div className="field"><label>Bandeira *</label>
                  <select className="cart-bandeira" value={c.bandeira} onChange={setCart(i, 'bandeira')}>
                    {BANDEIRAS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div className="field"><label>Cód. segurança *</label><input className="cart-codSeguranca" value={c.codSeguranca} onChange={setCart(i, 'codSeguranca')} /></div>
                <div className="field full">
                  <label><input type="radio" className="cart-preferencial" name="preferencial" checked={!!c.preferencial} onChange={() => setPreferencial(i)} /> Cartão preferencial</label>
                </div>
              </div>
              <div className="right" style={{ marginTop: 6 }}>
                <button type="button" className="btn btn-ghost btn-sm rm-cartao" onClick={() => rmCartao(i)}>Remover cartão</button>
              </div>
            </div>
          ))}
        </Modal>
      )}

      {/* Alterar senha — RF0028 */}
      {senhaAlvo && (
        <Modal
          title={`Alterar senha — ${senhaAlvo.nome}`}
          onClose={() => setSenhaAlvo(null)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setSenhaAlvo(null)}>Cancelar</button>
            <button id="btn-salvar-senha" className="btn btn-primary" onClick={salvarSenha}>Salvar senha</button>
          </>}
        >
          <div className="form-grid">
            <div className="field full"><label>Nova senha *</label><input id="s-senha" type="password" value={senhaForm.senha} onChange={(e) => setSenhaForm({ ...senhaForm, senha: e.target.value })} />
              {errosSenha.senha && <span className="hint" data-testid="erro-s-senha" style={{ color: 'var(--erro)' }}>{errosSenha.senha}</span>}</div>
            <div className="field full"><label>Confirmar nova senha *</label><input id="s-senha2" type="password" value={senhaForm.senha2} onChange={(e) => setSenhaForm({ ...senhaForm, senha2: e.target.value })} />
              {errosSenha.senha2 && <span className="hint" data-testid="erro-s-senha2" style={{ color: 'var(--erro)' }}>{errosSenha.senha2}</span>}</div>
          </div>
        </Modal>
      )}

      {confirmar && (
        <Modal
          title="Excluir cliente (definitivo)"
          onClose={() => setConfirmar(null)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setConfirmar(null)}>Cancelar</button>
            <button id="btn-confirmar-excluir" className="btn btn-danger" onClick={() => excluir(confirmar)}>Excluir definitivamente</button>
          </>}
        >
          A <strong>exclusão é definitiva</strong> e só é permitida para clientes já <strong>inativos</strong>
          {' '}(a inativação preserva o histórico). Excluir <strong>{confirmar.nome}</strong>?
        </Modal>
      )}
    </div>
  )
}

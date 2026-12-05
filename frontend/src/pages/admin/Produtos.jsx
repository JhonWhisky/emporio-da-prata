import { useEffect, useMemo, useRef, useState } from 'react'
import { produtosApi } from '../../api/produtos'
import Modal from '../../components/Modal.jsx'
import { brl } from '../../utils/format'

// CRUD de produtos/joias (RF0011–RF0016) ligado à API real (MVC).
// Regras: RNF0021 código único (gerado no backend), RN0011 obrigatórios, RN0012 múltiplas
// categorias, RN0013/14 preço pela margem do grupo, RN0015/16/17 motivos, RF0013 inativação
// automática (FORA DE MERCADO).
const CAT_INATIVACAO = ['FORA DE MERCADO', 'SEM GIRO', 'DESCONTINUADO', 'DEFEITO DE FABRICAÇÃO']
const CAT_ATIVACAO = ['RETORNO DE LINHA', 'REPOSIÇÃO', 'NOVA COLEÇÃO']
const vazio = { nome: '', categoria: '', categorias: [], custo: 0, grupoPrecificacaoId: '', estoque: 0, preco: '' }

export default function Produtos() {
  const [produtos, setProdutos] = useState([])
  const [grupos, setGrupos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [busca, setBusca] = useState('')
  const [filtroCat, setFiltroCat] = useState('')
  const [aberto, setAberto] = useState(false)
  const [form, setForm] = useState(vazio)
  const [erros, setErros] = useState({})
  const [toast, setToast] = useState(null)
  const [motivoAlvo, setMotivoAlvo] = useState(null) // { produto, acao: 'inativar'|'ativar' }
  const [motivo, setMotivo] = useState('')
  const [motivoCat, setMotivoCat] = useState('')
  const toastTimer = useRef(null)

  const aviso = (tipo, texto) => {
    setToast({ tipo, texto })
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 4000)
  }

  async function carregar() {
    try { setProdutos(await produtosApi.listarAdmin()) }
    catch { aviso('erro', 'Falha ao carregar produtos. A API está no ar?') }
  }
  useEffect(() => {
    produtosApi.dominios().then((d) => { setGrupos(d.grupos); setCategorias(d.categorias) }).catch(() => {})
    carregar()
  }, [])

  const editando = Boolean(form.id)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const grupo = grupos.find((g) => g.id === Number(form.grupoPrecificacaoId))
  const precoMin = grupo ? Number(form.custo) * (1 + grupo.margem / 100) : 0

  const lista = useMemo(() => {
    const t = busca.toLowerCase()
    return produtos
      .filter((p) => (filtroCat ? (p.categoria === filtroCat || p.categorias.includes(filtroCat)) : true))
      .filter((p) => p.nome.toLowerCase().includes(t) || p.codigo.toLowerCase().includes(t))
  }, [produtos, busca, filtroCat])

  function novo() {
    setErros({})
    setForm({ ...vazio, categoria: categorias[0] || 'Brincos', categorias: [categorias[0] || 'Brincos'], grupoPrecificacaoId: grupos[0]?.id || '' })
    setAberto(true)
  }
  function editar(p) {
    setErros({})
    setForm({ id: p.id, nome: p.nome, categoria: p.categoria, categorias: p.categorias.length ? p.categorias : [p.categoria],
      custo: p.custo, grupoPrecificacaoId: p.grupoPrecificacaoId || grupos[0]?.id || '', estoque: p.estoque, preco: p.preco })
    setAberto(true)
  }
  function toggleCategoria(c) {
    setForm((f) => {
      const tem = f.categorias.includes(c)
      const categorias = tem ? f.categorias.filter((x) => x !== c) : [...f.categorias, c]
      const categoria = categorias.includes(f.categoria) ? f.categoria : (categorias[0] || '')
      return { ...f, categorias, categoria }
    })
  }

  async function salvar() {
    setErros({})
    const payload = {
      nome: form.nome, categoria: form.categoria, categorias: form.categorias,
      custo: Number(form.custo), estoque: Number(form.estoque),
      grupoPrecificacaoId: Number(form.grupoPrecificacaoId),
      preco: form.preco === '' ? undefined : Number(form.preco),
    }
    try {
      if (editando) { await produtosApi.atualizar(form.id, payload); aviso('ok', 'Produto alterado com sucesso.') }
      else { await produtosApi.criar(payload); aviso('ok', 'Produto cadastrado com sucesso.') }
      setAberto(false); await carregar()
    } catch (e) {
      setErros(e.campos || {})
      if (!e.campos || !Object.keys(e.campos).length) aviso('erro', e.message)
    }
  }

  function abrirMotivo(produto, acao) {
    setMotivo(''); setMotivoCat(acao === 'inativar' ? CAT_INATIVACAO[0] : CAT_ATIVACAO[0])
    setMotivoAlvo({ produto, acao })
  }
  async function confirmarMotivo() {
    const { produto, acao } = motivoAlvo
    try {
      if (acao === 'inativar') await produtosApi.inativar(produto.id, motivo, motivoCat)
      else await produtosApi.ativar(produto.id, motivo, motivoCat)
      aviso('ok', acao === 'inativar' ? 'Produto inativado.' : 'Produto ativado.')
      setMotivoAlvo(null); await carregar()
    } catch (e) { aviso('erro', e.message) }
  }
  async function inativarAutomatico() {
    try {
      const r = await produtosApi.inativarAutomatico()
      aviso('ok', `Inativação automática: ${r.total} produto(s) marcados como FORA DE MERCADO.`)
      await carregar()
    } catch (e) { aviso('erro', e.message) }
  }

  const errCampo = (k) => erros[k] ? <span className="hint" data-testid={`prod-erro-${k}`} style={{ color: '#c0392b' }}>{erros[k]}</span> : null

  return (
    <div>
      {toast && <div id="toast" className={`toast toast-${toast.tipo}`} style={{ position: 'fixed', top: 16, right: 16, zIndex: 50, padding: '10px 14px', borderRadius: 8, background: toast.tipo === 'ok' ? '#1e8e3e' : '#c0392b', color: '#fff' }}>{toast.texto}</div>}
      <div className="admin-head between">
        <div>
          <h1>Produtos</h1>
          <p className="muted">Cadastro de joias com precificação por grupo (RF0011–RF0016).</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button id="prod-inativar-auto" className="btn btn-outline" onClick={inativarAutomatico}>Inativação automática</button>
          <button id="prod-novo" className="btn btn-primary" onClick={novo}>+ Nova joia</button>
        </div>
      </div>

      <div className="card card-pad between" style={{ marginBottom: 16 }}>
        <input id="prod-busca" placeholder="🔎 Buscar por nome ou código…" value={busca} onChange={(e) => setBusca(e.target.value)}
          style={{ flex: 1, padding: '10px 12px', border: '1px solid var(--prata-3)', borderRadius: 9, minWidth: 200 }} />
        <select id="prod-filtro-cat" value={filtroCat} onChange={(e) => setFiltroCat(e.target.value)}
          style={{ padding: '10px 12px', border: '1px solid var(--prata-3)', borderRadius: 9 }}>
          <option value="">Todas categorias</option>
          {categorias.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="card">
        <table className="tabela">
          <thead>
            <tr><th>Código</th><th>Produto</th><th>Categorias</th><th>Custo</th><th>Preço venda</th><th>Estoque</th><th>Status</th><th className="right">Ações</th></tr>
          </thead>
          <tbody>
            {lista.map((p) => (
              <tr key={p.id} data-codigo={p.codigo}>
                <td>{p.codigo}</td>
                <td><strong>{p.nome}</strong></td>
                <td>{(p.categorias.length ? p.categorias : [p.categoria]).join(', ')}</td>
                <td>{brl(p.custo)}</td>
                <td><strong>{brl(p.preco)}</strong></td>
                <td>{p.estoque <= 0 ? <span className="tag tag-esgotado">0</span> : p.estoque}</td>
                <td data-testid="prod-status">
                  {p.ativo ? <span className="badge b-aprov">Ativo</span>
                    : p.foraDeMercado ? <span className="badge b-reprov">Fora de mercado</span>
                    : <span className="badge b-reprov">Inativo</span>}
                </td>
                <td className="right" style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn btn-ghost btn-sm prod-editar" onClick={() => editar(p)}>✏️</button>
                  {p.ativo
                    ? <button className="btn btn-ghost btn-sm prod-inativar" onClick={() => abrirMotivo(p, 'inativar')}>🚫</button>
                    : <button className="btn btn-ghost btn-sm prod-ativar" onClick={() => abrirMotivo(p, 'ativar')}>✅</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {aberto && (
        <Modal
          title={editando ? `Editar — ${form.nome}` : 'Nova joia'}
          onClose={() => setAberto(false)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setAberto(false)}>Cancelar</button>
            <button id="prod-salvar" className="btn btn-primary" onClick={salvar}>Salvar</button>
          </>}
        >
          <div className="form-grid">
            <div className="field full"><label>Nome *</label><input id="prod-nome" value={form.nome} onChange={set('nome')} />{errCampo('nome')}</div>
            <div className="field"><label>Categoria principal</label>
              <select id="prod-categoria" value={form.categoria} onChange={set('categoria')}>{form.categorias.map((c) => <option key={c}>{c}</option>)}</select>
            </div>
            <div className="field"><label>Grupo de precificação *</label>
              <select id="prod-grupo" value={form.grupoPrecificacaoId} onChange={set('grupoPrecificacaoId')}>
                <option value="">— selecione —</option>
                {grupos.map((g) => <option key={g.id} value={g.id}>{g.nome} (+{g.margem}%)</option>)}
              </select>{errCampo('grupoPrecificacaoId')}
            </div>
            <div className="field full"><label>Categorias (uma ou mais — RN0012)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {categorias.map((c) => (
                  <label key={c} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <input type="checkbox" data-testid={`prod-cat-${c}`} checked={form.categorias.includes(c)} onChange={() => toggleCategoria(c)} /> {c}
                  </label>
                ))}
              </div>{errCampo('categorias')}
            </div>
            <div className="field"><label>Valor de custo (R$) *</label><input id="prod-custo" type="number" step="0.01" value={form.custo} onChange={set('custo')} />{errCampo('custo')}</div>
            <div className="field"><label>Estoque *</label><input id="prod-estoque" type="number" value={form.estoque} onChange={set('estoque')} />{errCampo('estoque')}</div>
            <div className="field"><label>Preço de venda (R$)</label>
              <input id="prod-preco" type="number" step="0.01" value={form.preco} onChange={set('preco')} placeholder={precoMin ? precoMin.toFixed(2) : ''} />
              <span className="hint">Mínimo {grupo ? brl(precoMin) : '—'} (custo + margem do grupo — RN0014). Vazio = usa o mínimo.</span>
              {errCampo('preco')}
            </div>
          </div>
        </Modal>
      )}

      {motivoAlvo && (
        <Modal
          title={motivoAlvo.acao === 'inativar' ? `Inativar — ${motivoAlvo.produto.nome}` : `Ativar — ${motivoAlvo.produto.nome}`}
          onClose={() => setMotivoAlvo(null)}
          footer={<>
            <button className="btn btn-ghost" onClick={() => setMotivoAlvo(null)}>Cancelar</button>
            <button id="prod-motivo-confirmar" className="btn btn-primary" onClick={confirmarMotivo}>Confirmar</button>
          </>}
        >
          <div className="form-grid">
            <div className="field"><label>Categoria do motivo *</label>
              <select id="prod-motivo-cat" value={motivoCat} onChange={(e) => setMotivoCat(e.target.value)}>
                {(motivoAlvo.acao === 'inativar' ? CAT_INATIVACAO : CAT_ATIVACAO).map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="field full"><label>Justificativa * ({motivoAlvo.acao === 'inativar' ? 'RN0015' : 'RN0017'})</label>
              <input id="prod-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

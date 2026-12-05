import { createContext, useContext, useMemo, useState, useCallback, useEffect, useRef } from 'react'
import { PRODUTOS, CLIENTES, PEDIDOS, STATUS_PEDIDO, STATUS_TROCA, FLUXO_PEDIDO, joiaImg } from '../data/mock'

const StoreContext = createContext(null)

const API = import.meta.env.VITE_API_URL || 'http://localhost:3333/api'
const CORES = { Brincos: '#b7c3d0', Colares: '#c9b7d0', Pulseiras: '#b7d0c6', 'Anéis': '#d0c7b7', Pingentes: '#c0c7d0', Tornozeleiras: '#d0b7c0' }

export function StoreProvider({ children }) {
  const [produtos, setProdutos] = useState([])

  // Catálogo vem da API (backend real); a imagem é gerada por categoria.
  useEffect(() => {
    fetch(`${API}/produtos`)
      .then((r) => r.json())
      .then((lista) => setProdutos(lista.map((p) => ({ ...p, img: joiaImg(p.categoria, p.nome) }))))
      .catch(() => setProdutos(PRODUTOS)) // fallback ao mock se a API estiver fora
  }, [])
  const [clientes, setClientes] = useState(CLIENTES)
  const [pedidos, setPedidos] = useState(PEDIDOS)
  const [carrinho, setCarrinho] = useState([]) // { produtoId, qtd }
  // Sessão persistida (sobrevive ao reload): necessária para o acesso do admin
  // à Análise de Vendas, cujo perfil é verificado no front e no back (RF0055).
  const [usuario, setUsuario] = useState(() => {
    try { return JSON.parse(localStorage.getItem('emporio_usuario') || 'null') } catch { return null }
  })
  const [admin, setAdmin] = useState(false)
  useEffect(() => {
    try {
      if (usuario) localStorage.setItem('emporio_usuario', JSON.stringify(usuario))
      else localStorage.removeItem('emporio_usuario')
    } catch { /* ignore */ }
  }, [usuario])

  // ---------- Carrinho (RF0031, RF0032, RN0031) ----------
  const [itensRemovidos, setItensRemovidos] = useState([]) // RNF0042 — removidos por expiração
  const [alertaEstoque, setAlertaEstoque] = useState([]) // RN0032 — ajustes de estoque na finalização
  const usuarioRef = useRef(null)
  const itensRef = useRef([])
  useEffect(() => { usuarioRef.current = usuario }, [usuario])

  const addAoCarrinho = useCallback((produto, qtd = 1) => {
    setCarrinho((c) => {
      const existe = c.find((i) => i.produtoId === produto.id)
      const noCarrinho = existe ? existe.qtd : 0
      if (noCarrinho + qtd > produto.estoque) {
        // RN0031: não permite adicionar acima do estoque disponível
        alert(`Estoque insuficiente. Disponível: ${produto.estoque} un.`)
        return c
      }
      // RN0044 — bloqueia temporariamente o item (reserva de estoque) ao adicionar.
      const u = usuarioRef.current
      if (u) fetch(`${API}/carrinho/reservar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clienteId: u.id, produtoId: produto.id, quantidade: qtd }) }).catch(() => {})
      if (existe) {
        return c.map((i) => (i.produtoId === produto.id ? { ...i, qtd: i.qtd + qtd } : i))
      }
      return [...c, { produtoId: produto.id, qtd }]
    })
  }, [])

  // RNF0042/RN0045 — gatilho de expiração: desbloqueia, remove os itens do carrinho
  // e os apresenta como removidos (com a compra desabilitada).
  const expirarCarrinho = useCallback(async () => {
    const u = usuarioRef.current
    const removidos = (itensRef.current || []).map((i) => ({ id: i.id, nome: i.nome, img: i.img, categoria: i.categoria, preco: i.preco, estoque: i.estoque }))
    try { if (u) await fetch(`${API}/carrinho/expirar?clienteId=${u.id}&forcar=1`, { method: 'POST' }) } catch { /* ignore */ }
    setItensRemovidos(removidos)
    setCarrinho([])
  }, [])

  const readicionar = useCallback((produtoId) => {
    setItensRemovidos((rem) => {
      const it = rem.find((x) => x.id === produtoId)
      if (it) setCarrinho((c) => (c.find((i) => i.produtoId === produtoId) ? c : [...c, { produtoId, qtd: 1 }]))
      return rem.filter((x) => x.id !== produtoId)
    })
  }, [])
  const limparRemovidos = useCallback(() => setItensRemovidos([]), [])

  // RN0032 — revalida o estoque entre o carrinho e a finalização: ajusta as
  // quantidades ao disponível, remove os indisponíveis e guarda os ajustes p/ alerta.
  const revalidarEstoque = useCallback(async () => {
    const atual = itensRef.current || []
    if (!atual.length) { setAlertaEstoque([]); return { houveMudanca: false, ajustes: [] } }
    try {
      const res = await fetch(`${API}/carrinho/revalidar`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itens: atual.map((i) => ({ produtoId: i.id, quantidade: i.qtd })) }),
      }).then((r) => r.json())
      // atualiza o estoque conhecido dos produtos afetados
      setProdutos((ps) => ps.map((p) => { const r = res.itens.find((x) => x.produtoId === p.id); return r ? { ...p, estoque: r.estoque } : p }))
      // aplica as quantidades finais e remove os itens esgotados
      setCarrinho(res.itens.filter((x) => x.quantidadeFinal > 0).map((x) => ({ produtoId: x.produtoId, qtd: x.quantidadeFinal })))
      setAlertaEstoque(res.ajustes)
      return res
    } catch { return { houveMudanca: false, ajustes: [] } }
  }, [])
  const limparAlertaEstoque = useCallback(() => setAlertaEstoque([]), [])

  const setQtd = useCallback((produtoId, qtd) => {
    setCarrinho((c) =>
      qtd <= 0
        ? c.filter((i) => i.produtoId !== produtoId)
        : c.map((i) => (i.produtoId === produtoId ? { ...i, qtd } : i))
    )
  }, [])

  const removerDoCarrinho = useCallback((produtoId) => {
    setCarrinho((c) => c.filter((i) => i.produtoId !== produtoId))
  }, [])

  const limparCarrinho = useCallback(() => setCarrinho([]), [])

  const itensCarrinho = useMemo(
    () =>
      carrinho
        .map((i) => {
          const p = produtos.find((x) => x.id === i.produtoId)
          return p ? { ...p, qtd: i.qtd, subtotal: p.preco * i.qtd } : null
        })
        .filter(Boolean),
    [carrinho, produtos]
  )
  useEffect(() => { itensRef.current = itensCarrinho }, [itensCarrinho])

  const totalCarrinho = useMemo(
    () => itensCarrinho.reduce((s, i) => s + i.subtotal, 0),
    [itensCarrinho]
  )

  const qtdCarrinho = useMemo(
    () => carrinho.reduce((s, i) => s + i.qtd, 0),
    [carrinho]
  )

  // ---------- Auth (API real) ----------
  const login = useCallback(async (email, senha) => {
    const resp = await fetch(`${API}/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha }),
    })
    const corpo = await resp.json().catch(() => null)
    if (!resp.ok) throw new Error(corpo?.mensagem || 'Falha no login')
    setUsuario(corpo)
    return corpo
  }, [])

  const logout = useCallback(() => setUsuario(null), [])

  // ---------- Criar pedido (API real — RF0033..RF0038) ----------
  const criarPedido = useCallback(async (payload) => {
    const resp = await fetch(`${API}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Usuario': usuario?.email || 'cliente' }, // RNF0012
      body: JSON.stringify(payload),
    })
    const corpo = await resp.json().catch(() => null)
    if (!resp.ok) { const e = new Error(corpo?.mensagem || 'Falha ao criar pedido'); e.campos = corpo?.campos; throw e }
    return corpo
  }, [usuario])

  // ---------- CRUD produtos (RF001x) ----------
  const salvarProduto = useCallback((produto) => {
    setProdutos((ps) => {
      if (produto.id) return ps.map((p) => (p.id === produto.id ? { ...p, ...produto } : p))
      const id = Math.max(0, ...ps.map((p) => p.id)) + 1
      return [...ps, { ...produto, id }]
    })
  }, [])

  const toggleAtivoProduto = useCallback((id) => {
    setProdutos((ps) => ps.map((p) => (p.id === id ? { ...p, ativo: !p.ativo } : p)))
  }, [])

  const entradaEstoque = useCallback((produtoId, qtd) => {
    setProdutos((ps) => ps.map((p) => (p.id === produtoId ? { ...p, estoque: p.estoque + qtd } : p)))
  }, [])

  // ---------- CRUD clientes (RF002x — CRUD principal) ----------
  const salvarCliente = useCallback((cliente) => {
    setClientes((cs) => {
      if (cliente.id) return cs.map((c) => (c.id === cliente.id ? { ...c, ...cliente } : c))
      const id = Math.max(0, ...cs.map((c) => c.id)) + 1
      return [...cs, { ...cliente, id, enderecos: cliente.enderecos || [], cartoes: cliente.cartoes || [] }]
    })
  }, [])

  const toggleAtivoCliente = useCallback((id) => {
    setClientes((cs) => cs.map((c) => (c.id === id ? { ...c, ativo: !c.ativo } : c)))
  }, [])

  const excluirCliente = useCallback((id) => {
    setClientes((cs) => cs.filter((c) => c.id !== id))
  }, [])

  // ---------- Pedidos (fluxo de status) ----------
  const patchPedido = useCallback((id, fn) => {
    setPedidos((ps) => ps.map((p) => (p.id === id ? fn(p) : p)))
  }, [])

  // Admin: avança 1 passo no fluxo principal
  const avancarStatus = useCallback((id) => {
    patchPedido(id, (p) => {
      const i = FLUXO_PEDIDO.indexOf(p.status)
      if (i < 0 || i >= FLUXO_PEDIDO.length - 1) return p
      return { ...p, status: FLUXO_PEDIDO[i + 1] }
    })
  }, [patchPedido])

  const setStatusPedido = useCallback((id, status) => patchPedido(id, (p) => ({ ...p, status })), [patchPedido])

  // Cliente: cancelar pedido (só antes do transporte)
  const cancelarPedido = useCallback((id) => {
    patchPedido(id, (p) =>
      [STATUS_PEDIDO.ABERTO, STATUS_PEDIDO.PROCESSAMENTO, STATUS_PEDIDO.PAGO].includes(p.status)
        ? { ...p, status: STATUS_PEDIDO.CANCELADO }
        : p
    )
  }, [patchPedido])

  // Cliente: confirmar recebimento
  const confirmarRecebimento = useCallback((id) => {
    patchPedido(id, (p) => (p.status === STATUS_PEDIDO.TRANSITO ? { ...p, status: STATUS_PEDIDO.ENTREGUE } : p))
  }, [patchPedido])

  // Troca por item (índice do item no pedido)
  const setTrocaItem = useCallback((pedidoId, itemIdx, troca) => {
    patchPedido(pedidoId, (p) => ({
      ...p,
      itens: p.itens.map((it, idx) => (idx === itemIdx ? { ...it, troca } : it)),
    }))
  }, [patchPedido])

  // Cliente: solicitar troca de um item (pedido ENTREGUE)
  const solicitarTroca = useCallback((pedidoId, itemIdx, motivo) => {
    setTrocaItem(pedidoId, itemIdx, { status: STATUS_TROCA.SOLICITADA, motivo })
  }, [setTrocaItem])

  // Cliente: informar despacho do item devolvido (após TROCA ACEITA)
  const informarDespacho = useCallback((pedidoId, itemIdx) => {
    patchPedido(pedidoId, (p) => ({
      ...p,
      itens: p.itens.map((it, idx) =>
        idx === itemIdx && it.troca?.status === STATUS_TROCA.ACEITA
          ? { ...it, troca: { ...it.troca, status: STATUS_TROCA.ITEM_ENVIADO } }
          : it),
    }))
  }, [patchPedido])

  // Admin: transições de troca
  const definirTroca = useCallback((pedidoId, itemIdx, status) => {
    patchPedido(pedidoId, (p) => ({
      ...p,
      itens: p.itens.map((it, idx) => (idx === itemIdx && it.troca ? { ...it, troca: { ...it.troca, status } } : it)),
    }))
  }, [patchPedido])

  // ---------- Seed de demonstração (para capturas de tela) ----------
  // Ativa com ?demo=cliente: loga um cliente e popula o carrinho.
  const seedRef = useRef(false)
  useEffect(() => {
    if (seedRef.current) return
    seedRef.current = true
    const demo = new URLSearchParams(window.location.search).get('demo')
    if (demo === 'cliente') {
      setUsuario(CLIENTES[0])
      setCarrinho([{ produtoId: 3, qtd: 1 }, { produtoId: 7, qtd: 2 }])
    }
  }, [])

  const value = {
    produtos, clientes, pedidos, carrinho, usuario, admin, setAdmin,
    itensCarrinho, totalCarrinho, qtdCarrinho, itensRemovidos, alertaEstoque,
    addAoCarrinho, setQtd, removerDoCarrinho, limparCarrinho, expirarCarrinho, readicionar, limparRemovidos,
    revalidarEstoque, limparAlertaEstoque,
    login, logout,
    salvarProduto, toggleAtivoProduto, entradaEstoque,
    salvarCliente, toggleAtivoCliente, excluirCliente,
    criarPedido, avancarStatus, setStatusPedido, cancelarPedido, confirmarRecebimento,
    solicitarTroca, informarDespacho, definirTroca,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore deve ser usado dentro de StoreProvider')
  return ctx
}

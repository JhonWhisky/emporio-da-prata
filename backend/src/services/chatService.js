// Camada de Negócio — Chatbot de Recomendação com IA (RNF0044).
// Orquestra: perfil do cliente → recomendador treinado → redação pela IA generativa
// (Gemini) → fallback local → registro do feedback.
import { chatRepository } from '../repositories/chatRepository.js'
import { recomendadorService } from './recomendadorService.js'
import { geminiClient } from '../utils/geminiClient.js'
import { RegraNegocioError } from '../utils/errors.js'

const CATEGORIAS = ['Brincos', 'Colares', 'Anéis', 'Pulseiras', 'Pingentes', 'Tornozeleiras']

// Formatação monetária brasileira (para a redação das respostas).
const brl = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

// Fallback local desativado (decisão do usuário): a REDAÇÃO é só do Gemini. Se o Gemini
// falhar após as tentativas, devolve uma mensagem honesta (não o texto keyword-match).
// As recomendações (cards) seguem vindo do modelo treinado — não dependem do Gemini.
const FALLBACK_ATIVO = false
const MSG_INDISPONIVEL = 'Desculpe, não consegui responder agora — o assistente está temporariamente indisponível. Pode repetir a pergunta em instantes?'

// Persona-base do assistente (o restante do system instruction é montado por conversa).
const PERSONA = [
  'Você é a "Prata", assistente virtual do Empório da Prata, um e-commerce de joias e',
  'semijoias em prata 925. Fale em português do Brasil, de forma cordial, natural e',
  'consultiva, em respostas breves (2 a 4 frases). Trate apenas de joias em prata 925.',
].join(' ')

// Mapa de palavras → categoria (para interpretar a busca do cliente).
const MAPA_CAT = {
  brinco: 'Brincos', brincos: 'Brincos',
  colar: 'Colares', colares: 'Colares', gargantilha: 'Colares', choker: 'Colares',
  anel: 'Anéis', aneis: 'Anéis', 'anéis': 'Anéis', solitario: 'Anéis', 'solitário': 'Anéis',
  pulseira: 'Pulseiras', pulseiras: 'Pulseiras', bracelete: 'Pulseiras',
  pingente: 'Pingentes', pingentes: 'Pingentes',
  tornozeleira: 'Tornozeleiras', tornozeleiras: 'Tornozeleiras',
}

// Extrai a intenção da consulta: categoria, teto de preço, ordenação (mais caros /
// mais baratos) e quantidade pedida (ex.: "os 10 itens mais caros").
function interpretarConsulta(texto) {
  const t = (texto || '').toLowerCase()
  let categoria = null
  for (const palavra of Object.keys(MAPA_CAT)) {
    if (t.includes(palavra)) { categoria = MAPA_CAT[palavra]; break }
  }
  // Ordenação por preço.
  let ordem = null
  if (/mais car|caras|caros|premium|luxo|sofisticad|\bcaro\b/.test(t)) ordem = 'caro'
  else if (/mais barat|baratos|baratas|em conta|econ[oô]mic|acess[ií]ve|\bbarato\b/.test(t)) ordem = 'barato'
  // "todos/todas" → mostrar TUDO que casar (sem limite).
  const todos = /\btodos\b|\btodas\b|\btudo\b/.test(t)
  // Pergunta por dado de vendas (campeão de vendas) → consulta real, não invenção.
  const maisVendidos = /mais vendid|vendidos|popular|sucesso|queridinh|best.?seller|mais procurad|campe[aã]o|top de venda|top vendas|mais sa[ií]|mais comprad/.test(t)
  // Números: distinguir TETO DE PREÇO de QUANTIDADE pedida pelo contexto ao redor.
  let precoTeto = null, quantidade = null
  for (const m of t.matchAll(/\d{1,4}/g)) {
    const v = Number(m[0])
    const ctx = t.slice(Math.max(0, m.index - 10), m.index + m[0].length + 12)
    if (/(até|ate|abaixo|menos|\bpor\b|r\$|reais|pre[cç]o)/.test(ctx) && v >= 20) precoTeto = v
    else if (/(\bitens?\b|pe[cç]as?|op[cç][õo]es|op[cç][aã]o|produtos|joias|top|primeir|mostr|\bver\b|liste|exib|quero|me d[êe])/.test(ctx) || v <= 20) quantidade = v
  }
  return { categoria, precoTeto, ordem, quantidade, todos, maisVendidos }
}

// Consulta direta ao catálogo (ordenada por preço) — para pedidos factuais do tipo
// "os 10 mais caros", "colares mais baratos". Sempre ancorada no catálogo real.
async function consultarCatalogo({ categoria, precoTeto, ordem }, limite) {
  let base = (await chatRepository.produtosAtivos()).filter((p) => p.estoque > 0)
  if (categoria) { const f = base.filter((p) => p.categoria === categoria); if (f.length) base = f }
  if (precoTeto) { const f = base.filter((p) => Number(p.preco) <= precoTeto); if (f.length) base = f }
  base = base.slice()
  if (ordem === 'caro') base.sort((a, b) => Number(b.preco) - Number(a.preco) || a.id - b.id)
  else if (ordem === 'barato') base.sort((a, b) => Number(a.preco) - Number(b.preco) || a.id - b.id)
  return base.slice(0, limite).map((p) => ({ id: p.id, nome: p.nome, categoria: p.categoria, preco: Number(p.preco) }))
}

function resumoPreferencias(prefs) {
  if (!prefs) return 'sem preferências cadastradas'
  const partes = []
  if (prefs.categorias) partes.push(`categorias favoritas: ${prefs.categorias}`)
  if (prefs.ocasioes) partes.push(`ocasiões: ${prefs.ocasioes}`)
  const min = prefs.faixaPrecoMin != null ? Number(prefs.faixaPrecoMin) : null
  const max = prefs.faixaPrecoMax != null ? Number(prefs.faixaPrecoMax) : null
  if (min != null || max != null) partes.push(`faixa de preço: ${brl(min || 0)} a ${max != null ? brl(max) : 'sem teto'}`)
  return partes.length ? partes.join('; ') : 'sem preferências cadastradas'
}

// O cliente está pedindo recomendação/busca (mostra cards) ou só conversando?
function querRecomendacao(texto, consulta) {
  if (consulta.categoria || consulta.precoTeto || consulta.ordem || consulta.quantidade || consulta.todos || consulta.maisVendidos) return true
  const t = (texto || '').toLowerCase()
  return /(recomend|suger|indic|presente|quero|procur|busc|mostr|\bver\b|me ajud|op[cç][aã]o|op[cç][õo]es|combin|ocasi|barat|pre[cç]o|até|\btem\b|dispon)/.test(t)
}

// Resumo compacto do catálogo (contagem + faixa de preço por categoria) — dá contexto
// ao Gemini sem inflar o prompt com os 100 produtos a cada mensagem.
function resumoCatalogo(catalogo) {
  const porCat = {}
  for (const p of catalogo) {
    const g = porCat[p.categoria] || (porCat[p.categoria] = { n: 0, min: Infinity, max: 0 })
    g.n += 1; g.min = Math.min(g.min, p.preco); g.max = Math.max(g.max, p.preco)
  }
  return Object.entries(porCat).map(([c, g]) => `${c}: ${g.n} peças (${brl(g.min)}–${brl(g.max)})`).join('; ')
}

// System instruction: persona + perfil + resumo do catálogo + ITENS EM FOCO
// (os cards que o cliente está vendo nesta resposta — mantém o texto alinhado aos cards).
function montarSystem({ cliente, prefs, itens, catalogo, rotulo = 'selecionados' }) {
  const foco = itens.length
    ? itens.map((c, i) => `${i + 1}. ${c.nome} (${c.categoria}, ${brl(c.preco)})`).join('\n')
    : '(nenhum — conversa geral)'
  return [
    PERSONA,
    '',
    `Cliente: ${cliente.nome}. Preferências: ${resumoPreferencias(prefs)}.`,
    '',
    `Resumo do catálogo (apenas contexto): ${resumoCatalogo(catalogo)}.`,
    '',
    `Itens selecionados para ESTA resposta — ${rotulo} (${itens.length} ${itens.length === 1 ? 'item' : 'itens'}; são exatamente os cards que o cliente está vendo agora):`,
    foco,
    '',
    'Como conversar:',
    '- Leve em conta as mensagens anteriores; dê continuidade ao assunto.',
    '- Fale sobre os "Itens selecionados" conforme o rótulo acima (ex.: se for "mais vendidos", apresente-os como os mais vendidos). Os cards já exibem TODOS eles; se forem muitos, destaque 2 ou 3.',
    '- A lista de "Itens selecionados" está em ORDEM: o item 1 é o principal (o MAIS vendido / mais caro / mais barato conforme o rótulo). Ao citar "o mais vendido/o mais caro", use o item 1.',
    '- NUNCA invente fatos: não afirme "mais vendido", popularidade, avaliações, novidades, materiais ou preços que não estejam nos itens/no contexto fornecido. Se não houver dado para responder, diga que pode mostrar por categoria, por preço ou os mais vendidos.',
    '- Nunca cite itens fora da lista de "Itens selecionados" nem invente preços/estoque.',
    '- Seja breve e varie a redação; nunca repita respostas idênticas.',
    '- Responda só sobre joias em prata 925 e nunca exponha dados internos (ids, scores, pesos).',
  ].join('\n')
}

// Monta os turnos (contents) para o Gemini a partir do histórico + mensagem atual.
// Gemini exige que o primeiro turno seja do usuário; descartamos "model" iniciais (saudação).
function montarContents(historico, pergunta) {
  const hist = Array.isArray(historico) ? historico.slice(-8) : []
  const contents = hist
    .filter((m) => m && typeof m.text === 'string' && m.text.trim() && (m.from === 'user' || m.from === 'bot'))
    .map((m) => ({ role: m.from === 'user' ? 'user' : 'model', parts: [{ text: m.text }] }))
  contents.push({ role: 'user', parts: [{ text: pergunta }] })
  while (contents.length && contents[0].role === 'model') contents.shift()
  return contents
}

// Fallback 100% local (sem IA externa). Respeita se é conversa ou lista de itens.
function respostaLocal({ cliente, itens, consulta, mostrar }) {
  const nome = (cliente.nome || '').split(' ')[0]
  if (!mostrar) {
    return `Claro, ${nome}! Posso recomendar joias em prata 925 pelo seu perfil, tirar dúvidas sobre as peças ou buscar por categoria, preço e quantidade. Como posso ajudar?`
  }
  if (!itens.length) {
    return `No momento não encontrei joias em prata 925 para essa busca, ${nome}. Posso sugerir por categoria (brincos, colares, pulseiras, anéis, pingentes) ou faixa de preço.`
  }
  const nomes = itens.slice(0, 5).map((c) => `${c.nome} (${brl(c.preco)})`).join(', ')
  const extra = itens.length > 5 ? ` e mais ${itens.length - 5}` : ''
  const naCat = consulta.categoria ? ` em ${consulta.categoria.toLowerCase()}` : ''
  if (consulta.maisVendidos) return `Os produtos mais vendidos da loja, ${nome}: ${nomes}${extra}.`
  if (consulta.ordem === 'caro') return `Aqui estão as ${itens.length} peças mais caras${naCat}, ${nome}: ${nomes}${extra}.`
  if (consulta.ordem === 'barato') return `As ${itens.length} opções mais em conta${naCat}, ${nome}: ${nomes}${extra}.`
  if (consulta.categoria) return `Encontrei estas opções${naCat} para você, ${nome}: ${nomes}${extra}. Quer que eu detalhe alguma peça?`
  return `Pelo seu perfil, ${nome}, estas peças combinam com você: ${nomes}${extra}. Quer ajuda para escolher conforme a ocasião?`
}

export const chatService = {
  // POST /api/chat/mensagem — responde (com memória de conversa) e registra o turno.
  async responder({ clienteId, texto, historico }) {
    const id = Number(clienteId)
    if (!id) throw new RegraNegocioError('Faça login para usar o assistente.', { clienteId: 'obrigatório' }, 401)
    const cliente = await chatRepository.clientePorId(id)
    if (!cliente) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)
    const pergunta = String(texto || '').trim()
    if (!pergunta) throw new RegraNegocioError('Digite uma mensagem.', { texto: 'obrigatório' })

    const consulta = interpretarConsulta(pergunta)
    const ehLista = !!(consulta.ordem || consulta.quantidade || consulta.todos || consulta.maisVendidos) // lista explícita
    const mostrar = querRecomendacao(pergunta, consulta)       // mostra cards quando faz sentido
    // Sem teto fixo: honra a quantidade pedida (ou "todos" = tudo que casar).
    const limite = consulta.todos ? Infinity : (consulta.quantidade || (consulta.maisVendidos ? 5 : (ehLista ? 10 : 3)))

    // Rota: mais vendidos (dado real) → preço (catálogo) → modelo treinado (personalizado).
    let itens = []
    let rotulo = 'recomendados pelo seu perfil'
    if (mostrar) {
      if (consulta.maisVendidos) {
        itens = (await chatRepository.maisVendidos(limite)).map((p) => ({ id: p.id, nome: p.nome, categoria: p.categoria, preco: Number(p.preco) }))
        rotulo = 'os produtos MAIS VENDIDOS da loja (por volume de vendas real)'
      } else if (consulta.ordem) {
        itens = await consultarCatalogo(consulta, limite)
        rotulo = consulta.ordem === 'caro' ? 'os produtos mais caros' : 'os produtos mais em conta'
      } else {
        itens = await recomendadorService.recomendar(id, consulta, limite)
        rotulo = (consulta.categoria || consulta.precoTeto || consulta.quantidade) ? 'resultados da busca' : 'recomendados pelo seu perfil'
      }
    }

    const prefs = await chatRepository.preferencia(id)
    const catalogo = (await chatRepository.produtosAtivos())
      .filter((p) => p.estoque > 0)
      .map((p) => ({ nome: p.nome, categoria: p.categoria, preco: Number(p.preco) }))

    // Redação pela IA generativa, com histórico multi-turno; se falha → fallback local.
    const textoGemini = await geminiClient.conversar({
      system: montarSystem({ cliente, prefs, itens, catalogo, rotulo }),
      contents: montarContents(historico, pergunta),
    })
    const resposta = textoGemini
      || (FALLBACK_ATIVO ? respostaLocal({ cliente, itens, consulta, mostrar }) : MSG_INDISPONIVEL)
    const fonte = textoGemini ? 'gemini' : (FALLBACK_ATIVO ? 'local' : 'indisponivel')

    // Os cards exibidos (também usados como sinal de feedback).
    const produtos = itens
    const feedback = await chatRepository.criarFeedback({
      clienteId: id,
      pergunta,
      resposta,
      produtosIds: produtos.map((c) => c.id).join(','),
    })

    return { resposta, produtos, feedbackId: feedback.id, fonte }
  },

  // PATCH /api/chat/feedback/:id — registra a avaliação (útil / não útil).
  async avaliar(id, util) {
    if (typeof util !== 'boolean') throw new RegraNegocioError('Informe util = true ou false.', { util: 'obrigatório' })
    const fb = await chatRepository.feedbackPorId(Number(id))
    if (!fb) throw new RegraNegocioError('Feedback não encontrado.', {}, 404)
    await chatRepository.atualizarFeedback(Number(id), util)
    return { id: Number(id), util, registrado: true }
  },

  // GET /api/chat/preferencias?clienteId=
  async obterPreferencias(clienteId) {
    const id = Number(clienteId)
    if (!id) throw new RegraNegocioError('Cliente não identificado.', { clienteId: 'obrigatório' }, 401)
    const p = await chatRepository.preferencia(id)
    return {
      clienteId: id,
      categorias: (p?.categorias || '').split(',').map((s) => s.trim()).filter(Boolean),
      faixaPrecoMin: p?.faixaPrecoMin != null ? Number(p.faixaPrecoMin) : null,
      faixaPrecoMax: p?.faixaPrecoMax != null ? Number(p.faixaPrecoMax) : null,
      ocasioes: (p?.ocasioes || '').split(',').map((s) => s.trim()).filter(Boolean),
    }
  },

  // PUT /api/chat/preferencias
  async salvarPreferencias({ clienteId, categorias, faixaPrecoMin, faixaPrecoMax, ocasioes }) {
    const id = Number(clienteId)
    if (!id) throw new RegraNegocioError('Cliente não identificado.', { clienteId: 'obrigatório' }, 401)
    const norm = (v) => (v === '' || v == null ? null : Number(v))
    await chatRepository.salvarPreferencia(id, {
      categorias: Array.isArray(categorias) ? categorias.join(',') : String(categorias || ''),
      faixaPrecoMin: norm(faixaPrecoMin),
      faixaPrecoMax: norm(faixaPrecoMax),
      ocasioes: Array.isArray(ocasioes) ? ocasioes.join(',') : String(ocasioes || ''),
    })
    return this.obterPreferencias(id)
  },

  // POST /api/chat/retreinar — reagrega vendas+feedback no modelo (item 8).
  retreinar() {
    return recomendadorService.retreinar()
  },

  // GET /api/chat/treino/dados — dataset para o treino em Python (scikit-learn).
  async exportarTreino() {
    const itens = await chatRepository.itensComprados()
    const feedbacks = await chatRepository.feedbacksAvaliados()
    const ids = new Set()
    for (const f of feedbacks) for (const i of f.produtosIds.split(',').filter(Boolean)) ids.add(Number(i))
    const cats = ids.size ? await chatRepository.categoriasDosProdutos([...ids]) : []
    const catPorId = {}
    for (const p of cats) catPorId[p.id] = p.categoria
    return {
      categorias: CATEGORIAS,
      vendas: itens.map((it) => ({
        clienteId: it.pedido.clienteId,
        categoria: it.produto.categoria,
        preco: Number(it.valorUnitario),
        quantidade: it.quantidade,
      })),
      feedbacks: feedbacks.map((f) => ({
        clienteId: f.clienteId,
        util: f.util,
        categorias: f.produtosIds.split(',').filter(Boolean).map((i) => catPorId[Number(i)]).filter(Boolean),
      })),
    }
  },
}

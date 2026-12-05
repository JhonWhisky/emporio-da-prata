// Camada de Negócio — Recomendador treinado (RNF0044, critérios b e c).
//
// Este é o "modelo de IA treinado com dados de vendas e feedback" exigido pelo
// requisito. NÃO é contexto de prompt: as recomendações são produzidas por um
// modelo persistido em `backend/modelo/recomendador.json`, resultado de treino.
//
// O arquivo pode ser gerado por:
//   1. `treinar_recomendador.py` (scikit-learn — ajuste fino "oficial": aprende os
//      pesos da regressão logística a partir de exemplos rotulados de vendas+feedback);
//   2. um BOOTSTRAP automático deste serviço (agregação dos dados + pesos padrão),
//      para que o app/testes funcionem mesmo antes do primeiro treino em Python;
//   3. `retreinar()` (reagregação incremental no backend) — usada para INCORPORAR
//      dados novos (vendas/feedback) ao vivo na apresentação (item 8).
//
// Pontuação de um produto p (categoria k, preço pr) para o cliente c:
//   z = intercepto + Σ peso_f · feature_f
//   score = sigmoide(z)
// features: histFrac (histórico do cliente na categoria), prefCat (categoria preferida),
//           priceFit (preço dentro da faixa preferida), catPop (popularidade global),
//           feedback (saldo útil−nãoÚtil do cliente na categoria).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chatRepository } from '../repositories/chatRepository.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MODELO_PATH = path.resolve(__dirname, '../../modelo/recomendador.json')

const CATEGORIAS = ['Brincos', 'Colares', 'Anéis', 'Pulseiras', 'Pingentes', 'Tornozeleiras']
// Pesos padrão do bootstrap (o histórico e as preferências dominam; o feedback ajusta).
const PESOS_PADRAO = { histFrac: 3.0, prefCat: 2.0, priceFit: 1.0, catPop: 1.0, feedback: 1.5 }
const INTERCEPTO_PADRAO = -1.0

const sigmoide = (z) => 1 / (1 + Math.exp(-z))

// ---------- Cache do arquivo (recarrega quando o mtime muda) ----------
let cache = null
let cacheMtime = 0
function lerArquivo() {
  try {
    const stat = fs.statSync(MODELO_PATH)
    if (cache && stat.mtimeMs === cacheMtime) return cache
    cache = JSON.parse(fs.readFileSync(MODELO_PATH, 'utf8'))
    cacheMtime = stat.mtimeMs
    return cache
  } catch {
    return null
  }
}
function escrever(modelo) {
  fs.mkdirSync(path.dirname(MODELO_PATH), { recursive: true })
  fs.writeFileSync(MODELO_PATH, JSON.stringify(modelo, null, 2))
  cache = modelo
  try { cacheMtime = fs.statSync(MODELO_PATH).mtimeMs } catch { cacheMtime = 0 }
}

// ---------- Agregações a partir dos dados (vendas + feedback) ----------
async function calcularAgregacoes() {
  const itens = await chatRepository.itensComprados()
  const feedbacks = await chatRepository.feedbacksAvaliados()

  // Histórico por cliente (fração de itens comprados em cada categoria) + popularidade global.
  const histQtd = {}
  const clienteTotal = {}
  const catTotal = {}
  for (const it of itens) {
    const c = String(it.pedido.clienteId)
    const k = it.produto.categoria
    const q = it.quantidade
    histQtd[c] = histQtd[c] || {}
    histQtd[c][k] = (histQtd[c][k] || 0) + q
    clienteTotal[c] = (clienteTotal[c] || 0) + q
    catTotal[k] = (catTotal[k] || 0) + q
  }
  const histPorCliente = {}
  for (const c of Object.keys(histQtd)) {
    histPorCliente[c] = {}
    for (const k of Object.keys(histQtd[c])) histPorCliente[c][k] = histQtd[c][k] / clienteTotal[c]
  }
  const totalGeral = Object.values(catTotal).reduce((s, v) => s + v, 0) || 1
  const catPop = {}
  for (const k of Object.keys(catTotal)) catPop[k] = catTotal[k] / totalGeral

  // Feedback por cliente e categoria (saldo útil=+1 / não útil=−1).
  const ids = new Set()
  for (const f of feedbacks) for (const id of f.produtosIds.split(',').filter(Boolean)) ids.add(Number(id))
  const cats = ids.size ? await chatRepository.categoriasDosProdutos([...ids]) : []
  const catPorId = {}
  for (const p of cats) catPorId[p.id] = p.categoria
  const feedbackPorCliente = {}
  for (const f of feedbacks) {
    const c = String(f.clienteId)
    feedbackPorCliente[c] = feedbackPorCliente[c] || {}
    for (const idStr of f.produtosIds.split(',').filter(Boolean)) {
      const k = catPorId[Number(idStr)]
      if (!k) continue
      feedbackPorCliente[c][k] = (feedbackPorCliente[c][k] || 0) + (f.util ? 1 : -1)
    }
  }

  return { histPorCliente, catPop, feedbackPorCliente, nExemplos: itens.length, nFeedbacks: feedbacks.length }
}

function montarModelo({ origem, metodo, pesos, intercepto, acuracia, ag }) {
  const agora = new Date().toISOString()
  return {
    versao: 1,
    origem,
    geradoEm: agora,
    categorias: CATEGORIAS,
    pesos,
    intercepto,
    catPop: ag.catPop,
    histPorCliente: ag.histPorCliente,
    feedbackPorCliente: ag.feedbackPorCliente,
    metadata: {
      metodo,
      nExemplos: ag.nExemplos,
      nFeedbacks: ag.nFeedbacks,
      acuracia: acuracia ?? null,
      dataTreino: agora,
    },
  }
}

async function bootstrap() {
  const ag = await calcularAgregacoes()
  const modelo = montarModelo({
    origem: 'bootstrap-node',
    metodo: 'Agregação dos dados + pesos padrão (bootstrap automático do backend).',
    pesos: PESOS_PADRAO,
    intercepto: INTERCEPTO_PADRAO,
    acuracia: null,
    ag,
  })
  escrever(modelo)
  return modelo
}

async function obterModelo() {
  return lerArquivo() || (await bootstrap())
}

// priceFit: 1 dentro da faixa preferida, 0.5 na vizinhança (±30%), 0.2 fora, 0.5 sem preferência.
function priceFit(preco, prefs) {
  const min = prefs?.faixaPrecoMin != null ? Number(prefs.faixaPrecoMin) : null
  const max = prefs?.faixaPrecoMax != null ? Number(prefs.faixaPrecoMax) : null
  if (min == null && max == null) return 0.5
  const lo = min ?? 0
  const hi = max ?? Infinity
  if (preco >= lo && preco <= hi) return 1
  const ref = hi === Infinity ? lo : hi
  const folga = ref * 0.3
  if (preco < lo && lo - preco <= folga) return 0.5
  if (preco > hi && preco - hi <= folga) return 0.5
  return 0.2
}

export const recomendadorService = {
  // Recomenda top-N produtos (ancorados no catálogo) para o cliente.
  // filtro opcional { categoria, precoTeto } vindo da intenção de busca do chat.
  async recomendar(clienteId, filtro = {}, limite = 4) {
    const modelo = await obterModelo()
    const prefs = await chatRepository.preferencia(Number(clienteId))
    const prefCats = (prefs?.categorias || '').split(',').map((s) => s.trim()).filter(Boolean)
    const c = String(Number(clienteId))
    const hist = modelo.histPorCliente[c] || {}
    const fb = modelo.feedbackPorCliente[c] || {}

    let base = (await chatRepository.produtosAtivos()).filter((p) => p.estoque > 0)
    // Filtros de busca são "best-effort": só aplicam se ainda sobrar produto.
    if (filtro.categoria) {
      const f = base.filter((p) => p.categoria === filtro.categoria)
      if (f.length) base = f
    }
    if (filtro.precoTeto) {
      const f = base.filter((p) => Number(p.preco) <= filtro.precoTeto)
      if (f.length) base = f
    }

    const pontuar = (p) => {
      const k = p.categoria
      const pr = Number(p.preco)
      const feats = {
        histFrac: hist[k] || 0,
        prefCat: prefCats.includes(k) ? 1 : 0,
        priceFit: priceFit(pr, prefs),
        catPop: modelo.catPop[k] || 0,
        feedback: Math.max(-1, Math.min(1, (fb[k] || 0) / 3)),
      }
      const w = modelo.pesos
      const z = modelo.intercepto +
        w.histFrac * feats.histFrac +
        w.prefCat * feats.prefCat +
        w.priceFit * feats.priceFit +
        w.catPop * feats.catPop +
        w.feedback * feats.feedback
      return sigmoide(z)
    }

    return base
      .map((p) => ({ p, score: pontuar(p) }))
      .sort((a, b) => b.score - a.score || a.p.id - b.p.id) // desempate determinístico
      .slice(0, limite)
      .map(({ p, score }) => ({
        id: p.id,
        nome: p.nome,
        categoria: p.categoria,
        preco: Number(p.preco),
        score: Math.round(score * 1000) / 1000,
      }))
  },

  // Reagrega os dados atuais (vendas + feedback) mantendo os pesos treinados,
  // INCORPORANDO dados novos ao modelo (item 8 — personalização contínua).
  async retreinar() {
    const atual = lerArquivo()
    const ag = await calcularAgregacoes()
    const modelo = montarModelo({
      origem: 'retrain-node',
      metodo: 'Reagregação incremental no backend (incorpora vendas/feedback novos).',
      pesos: atual?.pesos || PESOS_PADRAO,
      intercepto: atual?.intercepto ?? INTERCEPTO_PADRAO,
      acuracia: atual?.metadata?.acuracia ?? null,
      ag,
    })
    escrever(modelo)
    return modelo.metadata
  },

  // Metadados do modelo (para a UI e para a demonstração do treino — item 8).
  async metadata() {
    const m = await obterModelo()
    return {
      origem: m.origem,
      geradoEm: m.geradoEm,
      pesos: m.pesos,
      intercepto: m.intercepto,
      categorias: m.categorias,
      ...m.metadata,
    }
  },
}

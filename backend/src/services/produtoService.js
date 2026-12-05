// Camada de Negócio — Cadastro de Produtos (joias).
// Requisitos: RF0011/0012/0014/0015/0016 (CRUD + ativar/inativar), RF0013 (inativação
// automática), RN0011 (dados obrigatórios), RN0012 (múltiplas categorias),
// RN0013/RN0014/RN0051 (grupo de precificação e margem), RN0015/RN0016/RN0017 (motivos),
// RNF0021 (código único).
//
// Observação: o DRS descreve o catálogo em termos de livros (autor, ISBN, editora...). O
// grupo materializou a loja no domínio de joias; os "dados obrigatórios" (RN0011) foram
// adaptados aos campos aplicáveis a uma joia (nome, categoria, custo, grupo, estoque).
import { produtoRepository } from '../repositories/produtoRepository.js'
import { RegraNegocioError } from '../utils/errors.js'

const round2 = (n) => Math.round(Number(n) * 100) / 100

function toDTO(p) {
  return {
    id: p.id, codigo: p.codigo, nome: p.nome, categoria: p.categoria,
    custo: Number(p.custo), preco: Number(p.preco), estoque: p.estoque,
    ativo: p.ativo, foraDeMercado: p.foraDeMercado,
    grupoPrecificacaoId: p.grupoPrecificacaoId,
    grupo: p.grupoPrecificacao ? { id: p.grupoPrecificacao.id, nome: p.grupoPrecificacao.nome, margem: Number(p.grupoPrecificacao.margem) } : null,
    categorias: (p.categorias || []).map((c) => c.nome),
    motivoInativacao: p.motivoInativacao, categoriaInativacao: p.categoriaInativacao,
    motivoAtivacao: p.motivoAtivacao, categoriaAtivacao: p.categoriaAtivacao,
  }
}

// RNF0021 — gera o próximo código único (JOIA####).
async function proximoCodigo() {
  const ultimo = await produtoRepository.ultimoCodigo()
  const n = ultimo ? Number(ultimo.replace(/\D/g, '')) : 0
  return 'JOIA' + String(n + 1).padStart(3, '0')
}

// RN0013/RN0014 — preço mínimo = custo + margem do grupo.
function precoMinimo(custo, margem) {
  return round2(Number(custo) * (1 + Number(margem) / 100))
}

// Valida e normaliza categorias (RN0012 — uma ou mais). A principal deve estar na lista.
async function resolverCategorias(categorias, categoriaPrincipal) {
  const nomes = [...new Set((categorias && categorias.length ? categorias : [categoriaPrincipal]).filter(Boolean))]
  if (!nomes.length) throw new RegraNegocioError('Informe ao menos uma categoria.', { categorias: 'Obrigatório (RN0012).' })
  const existentes = await produtoRepository.categoriasPorNomes(nomes)
  if (existentes.length !== nomes.length) {
    const faltando = nomes.filter((n) => !existentes.some((c) => c.nome === n))
    throw new RegraNegocioError(`Categoria(s) inexistente(s): ${faltando.join(', ')}.`, { categorias: 'Categoria inválida.' })
  }
  const principal = categoriaPrincipal && nomes.includes(categoriaPrincipal) ? categoriaPrincipal : nomes[0]
  return { nomes, principal, ids: existentes.map((c) => ({ id: c.id })) }
}

export const produtoService = {
  // Loja (só ativos).
  async listar() {
    return (await produtoRepository.listar()).map(toDTO)
  },
  // Admin (todos).
  async listarAdmin() {
    return (await produtoRepository.listarTodos()).map(toDTO)
  },
  async buscarPorId(id) {
    const p = await produtoRepository.buscarPorId(id)
    if (!p) throw new RegraNegocioError('Produto não encontrado.', {}, 404)
    return toDTO(p)
  },
  // Domínios para os formulários (RNF0013).
  async dominios() {
    const [grupos, categorias] = await Promise.all([produtoRepository.grupos(), produtoRepository.categorias()])
    return {
      grupos: grupos.map((g) => ({ id: g.id, nome: g.nome, margem: Number(g.margem) })),
      categorias: categorias.map((c) => c.nome),
    }
  },

  // RF0011 — Cadastrar produto.
  async cadastrar(dados) {
    const nome = (dados.nome || '').trim()
    const custo = Number(dados.custo)
    const estoque = Number(dados.estoque)
    const grupoId = Number(dados.grupoPrecificacaoId)

    // RN0011 — dados obrigatórios.
    const erros = {}
    if (!nome) erros.nome = 'Nome é obrigatório.'
    if (!(custo > 0)) erros.custo = 'Custo deve ser maior que zero.'
    if (!Number.isInteger(estoque) || estoque < 0) erros.estoque = 'Estoque deve ser inteiro ≥ 0.'
    if (!grupoId) erros.grupoPrecificacaoId = 'Grupo de precificação é obrigatório.'
    if (Object.keys(erros).length) throw new RegraNegocioError('Dados obrigatórios do produto (RN0011).', erros)

    const grupo = await produtoRepository.grupoPorId(grupoId)
    if (!grupo) throw new RegraNegocioError('Grupo de precificação inválido.', { grupoPrecificacaoId: 'Grupo inexistente.' })

    const { principal, ids } = await resolverCategorias(dados.categorias, dados.categoria)

    // RN0013/RN0014 — preço a partir do custo + margem; não pode ficar abaixo da margem.
    const minimo = precoMinimo(custo, grupo.margem)
    const preco = dados.preco != null && dados.preco !== '' ? round2(dados.preco) : minimo
    if (preco < minimo) {
      throw new RegraNegocioError(
        `O preço (R$ ${preco.toFixed(2)}) fica abaixo da margem do grupo ${grupo.nome} (mínimo R$ ${minimo.toFixed(2)}) — RN0014.`,
        { preco: `Mínimo R$ ${minimo.toFixed(2)} (margem ${Number(grupo.margem)}%).` })
    }

    const codigo = await proximoCodigo() // RNF0021
    const criado = await produtoRepository.criar({
      codigo, nome, categoria: principal, custo: round2(custo), preco, estoque,
      ativo: true, foraDeMercado: false,
      grupoPrecificacaoId: grupo.id,
      categorias: { connect: ids },
    })
    return toDTO(criado)
  },

  // RF0014 — Alterar produto (inclui revalidação da margem — RN0014).
  async alterar(id, dados) {
    const atual = await produtoRepository.buscarPorId(id)
    if (!atual) throw new RegraNegocioError('Produto não encontrado.', {}, 404)

    const nome = dados.nome != null ? String(dados.nome).trim() : atual.nome
    if (!nome) throw new RegraNegocioError('Nome é obrigatório (RN0011).', { nome: 'Obrigatório.' })
    const custo = dados.custo != null && dados.custo !== '' ? Number(dados.custo) : Number(atual.custo)
    if (!(custo > 0)) throw new RegraNegocioError('Custo deve ser maior que zero (RN0011).', { custo: 'Inválido.' })
    const estoque = dados.estoque != null && dados.estoque !== '' ? Number(dados.estoque) : atual.estoque
    if (!Number.isInteger(estoque) || estoque < 0) throw new RegraNegocioError('Estoque inválido (RN0011).', { estoque: 'Inteiro ≥ 0.' })

    const grupoId = dados.grupoPrecificacaoId != null ? Number(dados.grupoPrecificacaoId) : atual.grupoPrecificacaoId
    const grupo = await produtoRepository.grupoPorId(grupoId)
    if (!grupo) throw new RegraNegocioError('Grupo de precificação inválido.', { grupoPrecificacaoId: 'Grupo inexistente.' })

    const { principal, ids } = await resolverCategorias(
      dados.categorias != null ? dados.categorias : (atual.categorias || []).map((c) => c.nome),
      dados.categoria != null ? dados.categoria : atual.categoria)

    // RN0014 — ao alterar o valor, ele deve respeitar a margem do grupo.
    const minimo = precoMinimo(custo, grupo.margem)
    const preco = dados.preco != null && dados.preco !== '' ? round2(dados.preco) : Number(atual.preco)
    if (preco < minimo) {
      throw new RegraNegocioError(
        `O preço (R$ ${preco.toFixed(2)}) fica abaixo da margem do grupo ${grupo.nome} (mínimo R$ ${minimo.toFixed(2)}) — RN0014.`,
        { preco: `Mínimo R$ ${minimo.toFixed(2)} (margem ${Number(grupo.margem)}%).` })
    }

    const atualizado = await produtoRepository.atualizar(id, {
      nome, categoria: principal, custo: round2(custo), preco, estoque,
      grupoPrecificacaoId: grupo.id,
      categorias: { set: ids }, // RN0012 — redefine as categorias associadas
    })
    return toDTO(atualizado)
  },

  // RF0016 — Inativar (manual). RN0015 — exige justificativa + categoria de motivo.
  async inativar(id, { motivo, categoriaMotivo } = {}) {
    const p = await produtoRepository.buscarPorId(id)
    if (!p) throw new RegraNegocioError('Produto não encontrado.', {}, 404)
    if (!p.ativo) throw new RegraNegocioError('Produto já está inativo.', {}, 409)
    const erros = {}
    if (!(motivo || '').trim()) erros.motivo = 'Justificativa obrigatória (RN0015).'
    if (!(categoriaMotivo || '').trim()) erros.categoriaMotivo = 'Categoria de inativação obrigatória (RN0015).'
    if (Object.keys(erros).length) throw new RegraNegocioError('Inativação exige justificativa e categoria (RN0015).', erros)
    return toDTO(await produtoRepository.atualizar(id, {
      ativo: false, foraDeMercado: false,
      motivoInativacao: motivo.trim(), categoriaInativacao: categoriaMotivo.trim(),
    }))
  },

  // RF0015/0016 — Ativar. RN0017 — exige justificativa + categoria de motivo.
  async ativar(id, { motivo, categoriaMotivo } = {}) {
    const p = await produtoRepository.buscarPorId(id)
    if (!p) throw new RegraNegocioError('Produto não encontrado.', {}, 404)
    if (p.ativo) throw new RegraNegocioError('Produto já está ativo.', {}, 409)
    const erros = {}
    if (!(motivo || '').trim()) erros.motivo = 'Justificativa obrigatória (RN0017).'
    if (!(categoriaMotivo || '').trim()) erros.categoriaMotivo = 'Categoria de ativação obrigatória (RN0017).'
    if (Object.keys(erros).length) throw new RegraNegocioError('Ativação exige justificativa e categoria (RN0017).', erros)
    return toDTO(await produtoRepository.atualizar(id, {
      ativo: true, foraDeMercado: false,
      motivoAtivacao: motivo.trim(), categoriaAtivacao: categoriaMotivo.trim(),
    }))
  },

  // RF0013 / RN0016 — Inativação automática: produtos sem estoque e sem vendas são
  // inativados e categorizados como FORA DE MERCADO. O parâmetro valorMinimo permite
  // restringir aos de valor até o limite informado ("valor inferior a parâmetro").
  async inativarAutomatico({ valorMinimo } = {}) {
    const limite = valorMinimo != null && valorMinimo !== '' ? Number(valorMinimo) : null
    const candidatos = await produtoRepository.semEstoqueAtivos()
    const inativados = []
    for (const p of candidatos) {
      const semVendas = !p.itens || p.itens.length === 0
      const abaixoDoLimite = limite == null || Number(p.preco) <= limite
      if (semVendas && abaixoDoLimite) {
        const u = await produtoRepository.atualizar(p.id, {
          ativo: false, foraDeMercado: true,
          motivoInativacao: 'Inativação automática: sem estoque e sem vendas.',
          categoriaInativacao: 'FORA DE MERCADO',
        })
        inativados.push(toDTO(u))
      }
    }
    return { total: inativados.length, produtos: inativados }
  },
}

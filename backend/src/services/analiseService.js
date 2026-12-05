// Camada de Negócio — Análise de histórico de vendas por categoria.
// Atende RF0055 (consulta por período comparando categorias), RNF0043 (série para
// o gráfico de linhas) e RNF0011 (consulta enxuta, filtrada no banco → resposta < 1s).
//
// Critérios desta análise:
//  - comparação entre CATEGORIAS de produtos;
//  - filtro de período por DIA (data de início e de fim, AAAA-MM-DD);
//  - eixo horizontal agrupa as vendas por mês (mês/ano);
//  - RN0074 — somente compras com status APROVADA, EM TRANSPORTE ou ENTREGUE entram no
//    cálculo (REPROVADA/canceladas ficam de fora);
//  - RN0072 — o período informado deve ter de 1 a 24 meses;
//  - a medida é o VALOR das vendas em reais (soma de valorUnitário × quantidade dos
//    itens da categoria; o frete não é atribuído a nenhuma categoria e fica de fora);
//  - acesso restrito ao perfil administrador.
import { analiseRepository } from '../repositories/analiseRepository.js'
import { RegraNegocioError } from '../utils/errors.js'

const round2 = (v) => Math.round((Number(v) + Number.EPSILON) * 100) / 100
const RE_DATA = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
const RE_MES = /^\d{4}-(0[1-9]|1[0-2])$/
// Aceita a data completa (AAAA-MM-DD) ou, por tolerância, o mês (AAAA-MM = mês inteiro).
const ehPeriodo = (s) => RE_DATA.test(String(s)) || RE_MES.test(String(s))
// 'AAAA-MM-DD'/'AAAA-MM' → 'AAAA-MM' (prefixo do mês, para listar/agrupar).
const mesPrefixo = (s) => String(s).slice(0, 7)

// Limite INFERIOR do período (UTC, inclusive): 00:00 do dia (data) ou 1º do mês.
function limiteInicio(s) {
  const [a, m, d] = String(s).split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, d || 1))
}
// Limite SUPERIOR do período (UTC, exclusivo): dia seguinte (data) ou 1º do mês seguinte.
function limiteFim(s) {
  const [a, m, d] = String(s).split('-').map(Number)
  return d ? new Date(Date.UTC(a, m - 1, d + 1)) : new Date(Date.UTC(a, m, 1))
}
// Date → 'YYYY-MM' (UTC), para agrupar a venda no mês correto.
function mesDe(data) {
  const d = new Date(data)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}
// Lista contínua de meses no intervalo [inicio, fim] (inclusive).
function listaDeMeses(inicioYm, fimYm) {
  const meses = []
  let [a, m] = inicioYm.split('-').map(Number)
  const [af, mf] = fimYm.split('-').map(Number)
  while (a < af || (a === af && m <= mf)) {
    meses.push(`${a}-${String(m).padStart(2, '0')}`)
    m += 1
    if (m > 12) { m = 1; a += 1 }
  }
  return meses
}

export const analiseService = {
  async categorias() {
    return analiseRepository.categorias()
  },

  async historicoVendas({ usuarioId, inicio, fim, categorias }) {
    // ---------- Restrição de acesso (só administrador) ----------
    const user = usuarioId ? await analiseRepository.clientePorId(Number(usuarioId)) : null
    if (!user || user.perfil !== 'admin') {
      throw new RegraNegocioError('Acesso restrito ao administrador.', {}, 403)
    }

    // ---------- Validação do período (RF0055) ----------
    if (!ehPeriodo(inicio) || !ehPeriodo(fim)) {
      throw new RegraNegocioError('Informe a data de início e de fim no formato AAAA-MM-DD.',
        { periodo: 'Período inválido.' })
    }
    if (limiteInicio(fim).getTime() < limiteInicio(inicio).getTime()) {
      throw new RegraNegocioError('A data de fim não pode ser anterior à data de início.',
        { periodo: 'A data de fim não pode ser anterior à de início.' })
    }
    // RN0072 — período de no mínimo 1 e no máximo 24 meses.
    const qtdMeses = listaDeMeses(mesPrefixo(inicio), mesPrefixo(fim)).length
    if (qtdMeses < 1 || qtdMeses > 24) {
      throw new RegraNegocioError('O período deve ter de 1 a 24 meses (RN0072).',
        { periodo: `Período de ${qtdMeses} meses — permitido de 1 a 24.` })
    }

    // ---------- Categorias a comparar ----------
    const selecionadas = Array.isArray(categorias)
      ? categorias.map((c) => String(c).trim()).filter(Boolean)
      : String(categorias || '').split(',').map((c) => c.trim()).filter(Boolean)
    if (selecionadas.length === 0) {
      throw new RegraNegocioError('Selecione ao menos uma categoria para comparar.',
        { categorias: 'Selecione ao menos uma categoria.' })
    }
    const conjunto = new Set(selecionadas)

    // ---------- Consulta (somente ENTREGUE no período) ----------
    // Filtro por dia no banco (RNF0011); o eixo X continua agrupado por mês/ano.
    const meses = listaDeMeses(mesPrefixo(inicio), mesPrefixo(fim))
    const pedidos = await analiseRepository.vendasContabilizadas(limiteInicio(inicio), limiteFim(fim))

    // Acumulador: mes → { categoria → valor }
    const acc = {}
    for (const mes of meses) {
      acc[mes] = {}
      for (const c of selecionadas) acc[mes][c] = 0
    }
    for (const p of pedidos) {
      const mes = mesDe(p.data)
      if (!acc[mes]) continue // fora do intervalo listado (segurança)
      for (const it of p.itens) {
        const cat = it.produto?.categoria
        if (!conjunto.has(cat)) continue // somente categorias selecionadas
        acc[mes][cat] = round2(acc[mes][cat] + Number(it.valorUnitario) * it.quantidade)
      }
    }

    // ---------- Série para o gráfico de linhas ----------
    const series = meses.map((mes) => ({ mes, ...acc[mes] }))
    const totalPorCategoria = {}
    for (const c of selecionadas) {
      totalPorCategoria[c] = round2(series.reduce((s, linha) => s + (linha[c] || 0), 0))
    }
    const totalGeral = round2(Object.values(totalPorCategoria).reduce((s, v) => s + v, 0))

    return { inicio, fim, categorias: selecionadas, series, totalPorCategoria, totalGeral }
  },
}

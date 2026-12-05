import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext.jsx'
import LineChart from '../../components/LineChart.jsx'
import { brl, mesLabel } from '../../utils/format'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3333/api'

// Período padrão: janela móvel dos últimos 24 meses até hoje (AAAA-MM-DD).
const _hoje = new Date()
const INICIO_PADRAO = new Date(Date.UTC(_hoje.getUTCFullYear(), _hoje.getUTCMonth() - 23, 1)).toISOString().slice(0, 10)
const FIM_PADRAO = new Date(Date.UTC(_hoje.getUTCFullYear(), _hoje.getUTCMonth(), _hoje.getUTCDate())).toISOString().slice(0, 10)

// Análise de histórico de vendas por categoria (RF0055 / RNF0043 / RNF0011).
// Critérios: comparação entre CATEGORIAS; filtro de período por DIA (data de
// início e de fim); eixo X agrupado por mês/ano; apenas compras ENTREGUE;
// medida = valor das vendas em R$; acesso restrito ao administrador.
export default function Analise() {
  const { usuario } = useStore()
  const ehAdmin = usuario?.perfil === 'admin'

  const [inicio, setInicio] = useState(INICIO_PADRAO)
  const [fim, setFim] = useState(FIM_PADRAO)
  const [categoriasDisp, setCategoriasDisp] = useState([])
  const [cats, setCats] = useState(['Brincos', 'Colares'])
  const [dados, setDados] = useState(null)   // { series, categorias, totalPorCategoria, totalGeral }
  const [erro, setErro] = useState('')
  const [ms, setMs] = useState(null)         // tempo da última consulta (RNF0011)

  function toggleCat(c) {
    setCats((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]))
  }

  // Carrega as categorias disponíveis para comparação (do catálogo).
  useEffect(() => {
    if (!ehAdmin) return
    fetch(`${API}/analise/categorias`).then((r) => r.json()).then(setCategoriasDisp).catch(() => {})
  }, [ehAdmin])

  // Consulta o histórico sempre que o período ou as categorias mudam (RF0055).
  const consultar = useCallback(async () => {
    if (!ehAdmin || !cats.length) { setDados(null); return }
    const url = `${API}/analise/vendas?usuarioId=${usuario.id}&inicio=${inicio}&fim=${fim}&categorias=${encodeURIComponent(cats.join(','))}`
    const t0 = performance.now()
    try {
      const resp = await fetch(url)
      const corpo = await resp.json().catch(() => null)
      setMs(Math.round(performance.now() - t0)) // RNF0011 — tempo de resposta da consulta
      if (!resp.ok) { setErro(corpo?.mensagem || 'Falha na consulta'); setDados(null); return }
      setErro('')
      setDados(corpo)
    } catch {
      setErro('Não foi possível consultar o histórico de vendas.'); setDados(null)
    }
  }, [ehAdmin, usuario, inicio, fim, cats])

  useEffect(() => { consultar() }, [consultar])

  // RF0058 — exporta os dados do gráfico (período, categoria e valor) em planilha (CSV).
  function montarCSV() {
    const linhas = [['Periodo', 'Categoria', 'Valor']]
    for (const linha of (dados?.series || [])) {
      for (const c of (dados?.categorias || [])) {
        linhas.push([linha.mes, c, String(linha[c] ?? 0)])
      }
    }
    return linhas.map((l) => l.join(';')).join('\n')
  }
  function exportarCSV() {
    const csv = montarCSV()
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analise-vendas_${inicio}_a_${fim}.csv`
    document.body.appendChild(a); a.click(); a.remove()
    URL.revokeObjectURL(url)
  }

  // ---------- Acesso restrito ao administrador (critério b/e) ----------
  if (!ehAdmin) {
    return (
      <div>
        <div className="admin-head"><h1>Análise de vendas</h1></div>
        <div id="analise-restrito" className="card card-pad alert alert-warn">
          <strong>Acesso restrito.</strong> A análise de vendas é exclusiva do perfil administrador.
          {' '}<Link to="/login">Entrar como administrador</Link>.
        </div>
      </div>
    )
  }

  const series = dados?.series || []

  return (
    <div>
      <div className="admin-head">
        <h1>Análise de vendas</h1>
        <p className="muted">Histórico do valor de vendas por categoria — compras APROVADA, EM TRANSPORTE ou ENTREGUE (RN0074), agrupadas por mês.</p>
      </div>

      <div className="card card-pad" style={{ marginBottom: 18 }}>
        <div className="row" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="field"><label>Início</label><input id="analise-inicio" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} /></div>
          <div className="field"><label>Fim</label><input id="analise-fim" type="date" value={fim} onChange={(e) => setFim(e.target.value)} /></div>
          <div style={{ flex: 1 }}>
            <label className="field" style={{ marginBottom: 6 }}><span style={{ fontWeight: 600, fontSize: 13 }}>Categorias a comparar</span></label>
            <div className="chips" style={{ margin: 0 }}>
              {categoriasDisp.map((c) => (
                <button key={c} data-testid={`cat-${c}`} className={`chip ${cats.includes(c) ? 'active' : ''}`} onClick={() => toggleCat(c)}>{c}</button>
              ))}
            </div>
          </div>
        </div>
        {erro && <div id="analise-erro" className="alert alert-warn" style={{ marginTop: 12, marginBottom: 0 }}>{erro}</div>}
      </div>

      <div className="stats">
        <div className="card stat"><div className="k">Total no período</div><div className="v" id="analise-total">{brl(dados?.totalGeral || 0)}</div></div>
        <div className="card stat"><div className="k">Meses analisados</div><div className="v">{series.length}</div></div>
        <div className="card stat"><div className="k">Categorias comparadas</div><div className="v">{cats.length}</div></div>
        <div className="card stat"><div className="k">Tempo de resposta</div><div className="v" id="analise-tempo">{ms == null ? '—' : `${ms} ms`}</div></div>
      </div>

      <div className="card card-pad" id="grafico-vendas">
        <div className="between" style={{ alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Evolução do valor de vendas por categoria (R$)</h3>
          <button id="analise-exportar" className="btn btn-outline btn-sm" disabled={!series.length} onClick={exportarCSV}>⬇️ Exportar CSV</button>
        </div>
        {/* conteúdo do CSV exposto para conferência/automação (RF0058) */}
        <textarea id="analise-csv" readOnly aria-hidden="true" tabIndex={-1} value={series.length ? montarCSV() : ''}
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }} />
        <LineChart dados={series} categorias={cats} />
      </div>

      {/* Conferência dos valores do gráfico (mesma fonte de dados, não é exportação). */}
      {!!series.length && !!cats.length && (
        <div className="card card-pad" style={{ marginTop: 18 }}>
          <h3>Valores por mês (R$)</h3>
          <div style={{ overflowX: 'auto' }}>
          <table className="tabela" id="tabela-analise" style={{ minWidth: 520, whiteSpace: 'nowrap' }}>
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--prata-1)' }}>Categoria</th>
                {series.map((d) => <th key={d.mes}>{mesLabel(d.mes)}</th>)}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c} data-testid={`linha-${c}`}>
                  <td style={{ position: 'sticky', left: 0, zIndex: 1, background: '#fff', fontWeight: 600 }}>{c}</td>
                  {series.map((d) => (
                    <td key={d.mes} data-testid={`valor-${c}-${d.mes}`} data-valor={d[c] || 0}>{brl(d[c] || 0)}</td>
                  ))}
                  <td data-testid={`total-${c}`} data-valor={dados?.totalPorCategoria?.[c] || 0}><strong>{brl(dados?.totalPorCategoria?.[c] || 0)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  )
}

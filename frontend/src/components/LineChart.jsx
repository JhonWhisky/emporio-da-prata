import { useState, useRef, useEffect } from 'react'
import { brl, mesLabel } from '../utils/format'

// Gráfico de linhas em SVG puro (sem dependências).
// Atende RNF0043 (linhas por categoria), RNF0044 (formato R$), RNF0045 (legenda) e RNF0046 (tooltip).
// O eixo Y (legendas em R$) fica num painel FIXO à esquerda; apenas os meses e os
// dados rolam na horizontal quando o período é longo.
const CORES = ['#3d6cdf', '#c0392b', '#2f9e6b', '#8e44ad', '#c98a1b', '#16a2a2', '#d35400', '#7f8c8d']

export default function LineChart({ dados, categorias }) {
  const [hover, setHover] = useState(null) // { i, mes, valores }
  const scrollRef = useRef(null)
  const [viewW, setViewW] = useState(760)  // largura da área de plotagem (medida)

  // Mede a área visível de plotagem para a série nunca ficar menor que ela.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const medir = () => setViewW(el.clientWidth || 760)
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const H = 360
  const AXIS_W = 74            // painel fixo do eixo Y (legendas em R$)
  const padTop = 24, padBottom = 40
  const plotLeft = 18, plotRight = 24
  const ih = H - padTop - padBottom

  if (!dados.length || !categorias.length) {
    return <p className="muted">Selecione ao menos uma categoria e um período válido.</p>
  }

  // A largura da plotagem cresce ~100px por mês; se couber na viewport, preenche-a.
  const plotW = Math.max(viewW, 100 * dados.length)
  const iw = plotW - plotLeft - plotRight

  const maxV = Math.max(1, ...dados.flatMap((d) => categorias.map((c) => d[c] || 0)))
  const step = Math.pow(10, Math.floor(Math.log10(maxV)))
  const top = Math.ceil(maxV / step) * step

  const x = (i) => plotLeft + (dados.length === 1 ? iw / 2 : (i * iw) / (dados.length - 1))
  const y = (v) => padTop + ih - (v / top) * ih

  const ticks = 5
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => (top / ticks) * i)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        {/* Eixo Y FIXO (legendas em R$) — não rola */}
        <svg width={AXIS_W} height={H} viewBox={`0 0 ${AXIS_W} ${H}`} style={{ flexShrink: 0 }}>
          {yTicks.map((v, i) => (
            <text key={i} x={AXIS_W - 10} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#9aa6b3">
              {brl(v)}
            </text>
          ))}
          <line x1={AXIS_W - 1} y1={padTop} x2={AXIS_W - 1} y2={padTop + ih} stroke="#e4e8ee" />
        </svg>

        {/* Área de plotagem: SÓ os meses e os dados rolam na horizontal */}
        <div ref={scrollRef} style={{ overflowX: 'auto', flex: 1 }}>
          <svg width={plotW} height={H} viewBox={`0 0 ${plotW} ${H}`} style={{ display: 'block' }}>
            {/* grade (linhas horizontais, alinhadas ao eixo fixo) */}
            {yTicks.map((v, i) => (
              <line key={i} x1={0} y1={y(v)} x2={plotW} y2={y(v)} stroke="#eef1f5" />
            ))}

            {/* eixo X (períodos mês/ano) */}
            {dados.map((d, i) => (
              <text key={i} x={x(i)} y={H - padBottom + 20} textAnchor="middle" fontSize="11" fill="#9aa6b3">
                {mesLabel(d.mes)}
              </text>
            ))}

            {/* linhas por categoria */}
            {categorias.map((cat, ci) => {
              const cor = CORES[ci % CORES.length]
              const pts = dados.map((d, i) => `${x(i)},${y(d[cat] || 0)}`).join(' ')
              return (
                <g key={cat}>
                  <polyline data-testid={`serie-${cat}`} points={pts} fill="none" stroke={cor} strokeWidth="2.5" />
                  {dados.map((d, i) => (
                    <circle key={i} cx={x(i)} cy={y(d[cat] || 0)} r="3.5" fill={cor} />
                  ))}
                </g>
              )
            })}

            {/* camada de hover para tooltip (RNF0046) */}
            {dados.map((d, i) => (
              <rect
                key={i}
                x={x(i) - iw / (dados.length * 2 || 1)}
                y={padTop}
                width={iw / (dados.length || 1)}
                height={ih}
                fill="transparent"
                onMouseEnter={() =>
                  setHover({ i, mes: d.mes, valores: categorias.map((c) => ({ c, v: d[c] || 0 })) })
                }
                onMouseLeave={() => setHover(null)}
              />
            ))}

            {hover && (
              <line x1={x(hover.i)} y1={padTop} x2={x(hover.i)} y2={padTop + ih} stroke="#c8d0da" strokeDasharray="4 4" />
            )}
          </svg>
        </div>
      </div>

      {/* legenda (RNF0045) — fixa, fora da área de rolagem */}
      <div className="chips" style={{ marginTop: 8 }}>
        {categorias.map((cat, ci) => (
          <span key={cat} className="chip" style={{ cursor: 'default' }}>
            <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 2, background: CORES[ci % CORES.length], marginRight: 6 }} />
            {cat}
          </span>
        ))}
      </div>

      {/* tooltip textual do período em foco */}
      {hover && (
        <div className="card card-pad" style={{ marginTop: 12 }}>
          <strong>{mesLabel(hover.mes)}</strong>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 6 }}>
            {hover.valores.map(({ c, v }, ci) => (
              <span key={c} style={{ fontSize: 13 }}>
                <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 2, background: CORES[ci % CORES.length], marginRight: 5 }} />
                {c}: <strong>{brl(v)}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

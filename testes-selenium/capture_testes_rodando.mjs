// Captura um print por cenário do analise_vendas.test.mjs (Roteiro 1–9) "rodando",
// para montar os slides de evidência no fim da apresentação.
// Saída: ../prototipos_vendas/teste_0N_*.png. Requer stack no ar + seed aplicado.
import { novoDriver, TIMEOUT, espera, esperaVisivel, preencher, clicar } from './helpers.mjs'
import { By } from 'selenium-webdriver'
import { writeFileSync } from 'node:fs'

const OUT = '../prototipos_vendas'
const BASE = 'http://localhost:5173'
const API = 'http://localhost:3333/api'
const d = await novoDriver()
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const shot = async (nome) => { await pause(900); writeFileSync(`${OUT}/${nome}.png`, await d.takeScreenshot(), 'base64'); console.log('salvo', nome) }

const apiPost = (p, b) => fetch(`${API}${p}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.json().then((j) => ({ status: r.status, body: j })))
const apiPatch = (p) => fetch(`${API}${p}`, { method: 'PATCH' }).then((r) => r.json())

async function logar(email, senha = 'Senha@123') {
  await d.get(`${BASE}/login`)
  await esperaVisivel(d, By.css('#login-email'))
  await preencher(d, '#login-email', email)
  await preencher(d, '#login-senha', senha)
  await clicar(d, '#btn-login')
  await d.wait(async () => {
    const u = await d.executeScript("return localStorage.getItem('emporio_usuario')")
    return !!u && u.includes(email)
  }, TIMEOUT, 'login não persistiu')
}
async function irAnalise() {
  await d.get(`${BASE}/admin/analise`)
  await esperaVisivel(d, By.css('#analise-inicio'))
  await espera(d, By.css('[data-testid^="cat-"]'))
}
async function periodo(ini, fim) { await preencher(d, '#analise-inicio', ini); await preencher(d, '#analise-fim', fim) }
async function selecionarCats(desejadas) {
  const chips = await d.findElements(By.css('[data-testid^="cat-"]'))
  for (const chip of chips) {
    const cat = (await chip.getAttribute('data-testid')).slice(4)
    const ativo = (await chip.getAttribute('class')).includes('active')
    if (ativo !== desejadas.includes(cat)) await d.executeScript('arguments[0].click()', chip)
  }
}
const esperarValor = (cat, mes, esp) => d.wait(async () => {
  const els = await d.findElements(By.css(`[data-testid="valor-${cat}-${mes}"]`))
  return els.length ? Number(await els[0].getAttribute('data-valor')) === esp : false
}, TIMEOUT, `esperava ${cat}/${mes}=${esp}`)
const esperarTotal = (cat, esp) => d.wait(async () => {
  const els = await d.findElements(By.css(`[data-testid="total-${cat}"]`))
  return els.length ? Number(await els[0].getAttribute('data-valor')) === esp : false
}, TIMEOUT, `esperava total ${cat}=${esp}`)

try {
  await d.manage().window().setRect({ width: 1366, height: 1500 })

  // Roteiro 1 — uma categoria no período (valores mensais = soma ENTREGUE)
  await logar('admin@teste.com'); await irAnalise()
  await selecionarCats(['Brincos']); await periodo('2026-01-01', '2026-04-30')
  await esperarTotal('Brincos', 1400)
  await shot('teste_01_uma_categoria')

  // Roteiro 2 — comparação entre várias categorias
  await selecionarCats(['Brincos', 'Colares', 'Anéis']); await periodo('2026-01-01', '2026-04-30')
  await esperarValor('Colares', '2026-03', 600)
  await shot('teste_02_comparar_categorias')

  // Roteiro 3 — gráfico de linhas, valores em R$ por mês
  await selecionarCats(['Brincos', 'Colares']); await periodo('2026-01-01', '2026-04-30')
  await esperarValor('Colares', '2026-02', 450)
  await shot('teste_03_grafico_linhas')

  // Roteiro 4 — alterar data de início muda o resultado
  await selecionarCats(['Brincos']); await periodo('2026-01-01', '2026-04-30')
  await esperarTotal('Brincos', 1400)
  await preencher(d, '#analise-inicio', '2026-03-01')
  await esperarTotal('Brincos', 900)
  await shot('teste_04_alterar_periodo')

  // Roteiro 5 — compra com status != ENTREGUE não conta (há ruído APROVADA/EM TRANSPORTE)
  await selecionarCats(['Brincos', 'Colares']); await periodo('2026-01-01', '2026-02-28')
  await esperarValor('Brincos', '2026-02', 300); await esperarValor('Colares', '2026-01', 300)
  await shot('teste_05_status_diferente_entregue')

  // Roteiro 6 — compra que passa a ENTREGUE é refletida na consulta seguinte
  const resumo = (await apiPost('/pedidos/resumo', { itens: [{ produtoId: 1, quantidade: 2 }], estado: 'SP' })).body
  const novo = (await apiPost('/pedidos', { clienteId: 1, itens: [{ produtoId: 1, quantidade: 2 }], endereco: { modo: 'existente', enderecoId: 1 }, cupons: [], cartoes: [{ modo: 'existente', cartaoId: 1, valor: resumo.valorTotal }] })).body
  const ym = String(novo.data).slice(0, 7); const ymd = String(novo.data).slice(0, 10)
  await apiPatch(`/pedidos/${novo.id}/despachar`); await apiPatch(`/pedidos/${novo.id}/entregar`)
  await irAnalise(); await selecionarCats(['Brincos']); await periodo(ymd, ymd)
  await esperarValor('Brincos', ym, 100)
  await shot('teste_06_passa_a_entregue')

  // Roteiro 7 — acesso negado a perfil não-admin
  await logar('ana@teste.com'); await d.get(`${BASE}/admin/analise`)
  await esperaVisivel(d, By.css('#analise-restrito'))
  await shot('teste_07_acesso_negado')

  // Roteiro 8 — tempo de resposta da consulta (card "Tempo de resposta")
  await logar('admin@teste.com'); await irAnalise()
  await selecionarCats(['Brincos', 'Colares', 'Anéis', 'Pulseiras']); await periodo('2026-01-01', '2026-04-30')
  await esperarTotal('Brincos', 1400)
  await shot('teste_08_tempo_resposta')

  // Roteiro 9 — filtro por DIA (recorte 16–31 exclui a venda do dia 15 → janeiro zera)
  await selecionarCats(['Brincos']); await periodo('2026-01-16', '2026-01-31')
  await esperarValor('Brincos', '2026-01', 0)
  await shot('teste_09_filtro_por_dia')

  console.log('prints dos testes salvos em', OUT)
} finally {
  await d.quit()
}

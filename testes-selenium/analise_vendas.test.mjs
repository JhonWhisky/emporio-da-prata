// ============================================================================
//  Testes funcionais (Selenium) — Análise de Vendas: gráfico de linhas por categoria
//  Empório da Prata · RF0055 (histórico por período/categoria), RNF0043 (gráfico de
//  linhas) e RNF0011 (resposta ≤ 1s). Cobre o roteiro mínimo de demonstração (1–8).
//
//  Obs.: toda venda do seed é gravada no DIA 15 do mês (o filtro de período agora
//  é por dia, AAAA-MM-DD; o eixo X continua agrupado por mês/ano).
//  RN0074 — contam APROVADA, EM TRANSPORTE e ENTREGUE; EM PROCESSAMENTO/REPROVADA não.
//  Massa de dados (seed) — vendas ENTREGUE por categoria/mês (valor em R$):
//    Brincos   01=200 02=300 03=400 04=500   (total 1400)
//    Colares   01=300 02=450 03=600 04=300   (total 1650)
//    Anéis     01=300 02=200 03=500 04=400   (total 1400)
//    Pulseiras 01=200 02=400 03=200 04=600   (total 1400)
//  Ruído jan–abr (NÃO conta, RN0074): Colares/01 REPROVADA, Brincos/02 EM PROCESSAMENTO,
//    Anéis/03 EM PROCESSAMENTO, Pulseiras/04 REPROVADA.
// ============================================================================
import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { By } from 'selenium-webdriver'
import { novoDriver, TIMEOUT, espera, esperaVisivel, preencher, clicar } from './helpers.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE = 'http://localhost:5173'
const API = 'http://localhost:3333/api'
let driver

before(async () => {
  execSync('npm run seed', { cwd: resolve(__dirname, '../backend'), stdio: 'ignore' })
  driver = await novoDriver()
})
after(async () => { if (driver) await driver.quit() })

// ---- helpers de API ----
const apiPost = (path, body) => fetch(`${API}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json().then((j) => ({ status: r.status, body: j })))
const apiPatch = (path) => fetch(`${API}${path}`, { method: 'PATCH' }).then((r) => r.json())

// ---- helpers de UI ----
async function logar(email, senha = 'Senha@123') {
  await driver.get(`${BASE}/login`)
  await esperaVisivel(driver, By.css('#login-email'))
  await preencher(driver, '#login-email', email)
  await preencher(driver, '#login-senha', senha)
  await clicar(driver, '#btn-login')
  // aguarda a sessão ser persistida (independe da página de destino)
  await driver.wait(async () => {
    const u = await driver.executeScript("return localStorage.getItem('emporio_usuario')")
    return !!u && u.includes(email)
  }, TIMEOUT, 'login não persistiu a sessão')
}
async function irAnalise() {
  await driver.get(`${BASE}/admin/analise`)
  await esperaVisivel(driver, By.css('#analise-inicio'))
  await espera(driver, By.css('[data-testid^="cat-"]'))
}
async function periodo(ini, fim) {
  await preencher(driver, '#analise-inicio', ini)
  await preencher(driver, '#analise-fim', fim)
}
// Ajusta a seleção de categorias para EXATAMENTE `desejadas`.
async function selecionarCats(desejadas) {
  const chips = await driver.findElements(By.css('[data-testid^="cat-"]'))
  for (const chip of chips) {
    const cat = (await chip.getAttribute('data-testid')).slice(4)
    const ativo = (await chip.getAttribute('class')).includes('active')
    if (ativo !== desejadas.includes(cat)) await driver.executeScript('arguments[0].click()', chip)
  }
}
// Alterna uma categoria não selecionada para forçar uma nova consulta (sem mudar o resultado final).
async function forcarReconsulta() {
  const chip = await espera(driver, By.css('[data-testid="cat-Pulseiras"]'))
  await driver.executeScript('arguments[0].click()', chip)
  await driver.executeScript('arguments[0].click()', chip)
}
async function esperarValor(cat, mes, esperado) {
  await driver.wait(async () => {
    const els = await driver.findElements(By.css(`[data-testid="valor-${cat}-${mes}"]`))
    if (!els.length) return false
    return Number(await els[0].getAttribute('data-valor').catch(() => NaN)) === esperado
  }, TIMEOUT, `esperava ${cat}/${mes} = ${esperado}`)
}
async function esperarTotal(cat, esperado) {
  await driver.wait(async () => {
    const els = await driver.findElements(By.css(`[data-testid="total-${cat}"]`))
    if (!els.length) return false
    return Number(await els[0].getAttribute('data-valor').catch(() => NaN)) === esperado
  }, TIMEOUT, `esperava total ${cat} = ${esperado}`)
}
const lerValor = async (cat, mes) => Number(await (await esperaVisivel(driver, By.css(`[data-testid="valor-${cat}-${mes}"]`))).getAttribute('data-valor'))
const ausente = async (css) => (await driver.findElements(By.css(css))).length === 0

// ---------------------------------------------------------------------------
test('Roteiro 1 — consulta de UMA categoria no período: valores mensais = soma das vendas ENTREGUE (RF0055)', async () => {
  await logar('admin@teste.com'); await irAnalise()
  await selecionarCats(['Brincos'])
  await periodo('2026-01-01', '2026-04-30')
  // valores mensais iguais à soma das vendas ENTREGUE registradas na base
  await esperarValor('Brincos', '2026-01', 200)
  await esperarValor('Brincos', '2026-02', 300)
  await esperarValor('Brincos', '2026-03', 400)
  await esperarValor('Brincos', '2026-04', 500)
  await esperarTotal('Brincos', 1400)
})

// ---------------------------------------------------------------------------
test('Roteiro 2 — comparação entre duas ou mais categorias no período (RF0055)', async () => {
  await irAnalise()
  await selecionarCats(['Brincos', 'Colares', 'Anéis'])
  await periodo('2026-01-01', '2026-04-30')
  await esperarValor('Colares', '2026-03', 600)
  await esperarValor('Anéis', '2026-03', 500)
  await esperarValor('Brincos', '2026-03', 400)
  // três categorias presentes na comparação
  for (const c of ['Brincos', 'Colares', 'Anéis']) {
    assert.equal((await driver.findElements(By.css(`[data-testid="linha-${c}"]`))).length, 1, `faltou a linha de ${c}`)
  }
})

// ---------------------------------------------------------------------------
test('Roteiro 3 — resultado em gráfico de LINHAS, valores em R$ agrupados por mês (RNF0043)', async () => {
  await irAnalise()
  await selecionarCats(['Brincos', 'Colares'])
  await periodo('2026-01-01', '2026-04-30')
  await esperarValor('Colares', '2026-02', 450)
  // existe um SVG com uma polilinha por categoria (gráfico de linhas)
  assert.ok((await driver.findElements(By.css('#grafico-vendas svg'))).length, 'o gráfico (SVG) deveria existir')
  assert.equal((await driver.findElements(By.css('#grafico-vendas polyline'))).length, 2, 'uma linha por categoria')
  assert.ok((await driver.findElements(By.css('[data-testid="serie-Brincos"]'))).length)
  assert.ok((await driver.findElements(By.css('[data-testid="serie-Colares"]'))).length)
  // eixo horizontal agrupado por mês/ano: 4 colunas de mês na tabela de valores
  const ths = await driver.findElements(By.css('#tabela-analise thead th'))
  assert.equal(ths.length, 4 + 2, 'cabeçalho: Categoria + 4 meses + Total')
  // valores em reais
  const cell = await esperaVisivel(driver, By.css('[data-testid="valor-Brincos-2026-01"]'))
  assert.match(await cell.getText(), /R\$/)
})

// ---------------------------------------------------------------------------
test('Roteiro 4 — alterar a data de início muda o resultado do gráfico (RF0055)', async () => {
  await irAnalise()
  await selecionarCats(['Brincos'])
  await periodo('2026-01-01', '2026-04-30')
  await esperarTotal('Brincos', 1400)            // jan..abr
  await preencher(driver, '#analise-inicio', '2026-03-01') // novo período: mar..abr
  await esperarTotal('Brincos', 900)             // 400 + 500
  assert.ok(await ausente('[data-testid="valor-Brincos-2026-01"]'), 'janeiro não deve mais aparecer')
})

// ---------------------------------------------------------------------------
test('Roteiro 5 — RN0074: status não contabilizados (EM PROCESSAMENTO/REPROVADA) NÃO entram no cálculo', async () => {
  await irAnalise()
  await selecionarCats(['Brincos', 'Colares'])
  await periodo('2026-01-01', '2026-02-28')
  // Brincos/02 tem ruído EM PROCESSAMENTO → deve mostrar só os 300 contabilizados
  await esperarValor('Brincos', '2026-02', 300)
  // Colares/01 tem ruído REPROVADA → deve mostrar só os 300 contabilizados
  await esperarValor('Colares', '2026-01', 300)
})

// ---------------------------------------------------------------------------
test('Roteiro 6 — RN0074: compra APROVADA já é contabilizada e segue contando após ENTREGUE (RF0040)', async () => {
  // cria uma compra APROVADA de Brincos (2 × R$50 = R$100)
  const resumo = (await apiPost('/pedidos/resumo', { itens: [{ produtoId: 1, quantidade: 2 }], estado: 'SP' })).body
  const novo = (await apiPost('/pedidos', { clienteId: 1, itens: [{ produtoId: 1, quantidade: 2 }], endereco: { modo: 'existente', enderecoId: 1 }, cupons: [], cartoes: [{ modo: 'existente', cartaoId: 1, valor: resumo.valorTotal }] })).body
  assert.equal(novo.status, 'APROVADA')
  const ym = String(novo.data).slice(0, 7)   // mês da venda (eixo X do gráfico)
  const ymd = String(novo.data).slice(0, 10) // dia da venda (filtro de período)

  await logar('admin@teste.com'); await irAnalise()
  await selecionarCats(['Brincos'])
  await periodo(ymd, ymd)
  // RN0074 — a APROVADA já conta (sem precisar estar ENTREGUE): valor do dia inclui os R$100
  const comAprovada = await lerValor('Brincos', ym)
  assert.ok(comAprovada >= 100, `APROVADA deveria ser contabilizada (RN0074); valor=${comAprovada}`)
  // administrador despacha e entrega → segue contabilizada (não muda o valor)
  await apiPatch(`/pedidos/${novo.id}/despachar`)
  await apiPatch(`/pedidos/${novo.id}/entregar`)
  await forcarReconsulta()
  await esperarValor('Brincos', ym, comAprovada)
})

// ---------------------------------------------------------------------------
test('Roteiro 7 — acesso ao gráfico permitido ao admin e NEGADO a outros perfis (critério b/e)', async () => {
  // cliente comum → acesso negado
  await logar('ana@teste.com')
  await driver.get(`${BASE}/admin/analise`)
  await esperaVisivel(driver, By.css('#analise-restrito'))
  assert.ok(await ausente('#analise-inicio'), 'cliente não deve ver os filtros da análise')
  assert.ok(await ausente('#grafico-vendas'), 'cliente não deve ver o gráfico')
  // administrador → acesso permitido
  await logar('admin@teste.com')
  await driver.get(`${BASE}/admin/analise`)
  await esperaVisivel(driver, By.css('#analise-inicio'))
  assert.ok(await ausente('#analise-restrito'), 'admin não deve ver o aviso de acesso restrito')
})

// ---------------------------------------------------------------------------
test('Roteiro 8 — tempo de resposta da consulta ≤ 1 segundo (RNF0011)', async () => {
  const admin = (await apiPost('/auth/login', { email: 'admin@teste.com', senha: 'Senha@123' })).body
  const t0 = Date.now()
  const resp = await fetch(`${API}/analise/vendas?usuarioId=${admin.id}&inicio=2026-01-01&fim=2026-04-30&categorias=${encodeURIComponent('Brincos,Colares,Anéis,Pulseiras')}`)
  const corpo = await resp.json()
  const ms = Date.now() - t0
  assert.equal(resp.status, 200)
  assert.equal(corpo.series.length, 4, 'quatro meses na série')
  assert.ok(ms <= 1000, `consulta deveria responder em ≤ 1000ms (levou ${ms}ms)`)
})

// ---------------------------------------------------------------------------
test('Roteiro 9 — filtro por DIA: recorte dentro do mês inclui/exclui a venda (RF0055)', async () => {
  // As vendas do seed são no dia 15 de cada mês. Brincos/jan = R$ 200.
  await irAnalise()
  await selecionarCats(['Brincos'])
  // 01 a 15: a venda do dia 15 ENTRA no período
  await periodo('2026-01-01', '2026-01-15')
  await esperarValor('Brincos', '2026-01', 200)
  // 16 a 31: a venda do dia 15 fica FORA → janeiro zera
  await periodo('2026-01-16', '2026-01-31')
  await esperarValor('Brincos', '2026-01', 0)
})

// ---------------------------------------------------------------------------
test('Roteiro 10 — RN0072: período acima de 24 meses é recusado; 24 meses é aceito', async () => {
  const admin = (await apiPost('/auth/login', { email: 'admin@teste.com', senha: 'Senha@123' })).body
  // 25 meses (jan/2025 a jan/2027) → recusado
  const r25 = await fetch(`${API}/analise/vendas?usuarioId=${admin.id}&inicio=2025-01-01&fim=2027-01-31&categorias=Brincos`)
  assert.equal(r25.status, 400)
  const corpo = await r25.json()
  assert.match(String(corpo.mensagem), /24 meses|RN0072/)
  // 24 meses exatos (fev/2025 a jan/2027) → aceito
  const r24 = await fetch(`${API}/analise/vendas?usuarioId=${admin.id}&inicio=2025-02-01&fim=2027-01-31&categorias=Brincos`)
  assert.equal(r24.status, 200)
})

// ---------------------------------------------------------------------------
test('Roteiro 11 — RF0058: exportação dos dados do gráfico em planilha (CSV)', async () => {
  await logar('admin@teste.com'); await irAnalise()
  await selecionarCats(['Brincos'])
  await periodo('2026-01-01', '2026-04-30')
  await esperarValor('Brincos', '2026-01', 200) // garante os dados carregados
  // o conteúdo da planilha é exposto para conferência (RF0058)
  const csvEl = await espera(driver, By.css('#analise-csv'))
  const csv = await csvEl.getAttribute('value')
  assert.match(csv, /Periodo;Categoria;Valor/, 'cabeçalho da planilha')
  assert.match(csv, /2026-01;Brincos;200/, 'linha período;categoria;valor')
  // o botão de exportar está disponível
  const btn = await driver.findElement(By.css('#analise-exportar'))
  assert.equal(await btn.getAttribute('disabled'), null, 'botão exportar deveria estar habilitado')
})

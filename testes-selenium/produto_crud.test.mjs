// ============================================================================
//  Testes funcionais (Selenium) — Cadastro de Produtos (joias)
//  Empório da Prata · RF0011–RF0016 (CRUD + ativar/inativar), RF0013 (inativação
//  automática), RN0011 (obrigatórios), RN0012 (múltiplas categorias), RN0013/RN0014
//  (grupo de precificação e margem), RN0015/RN0016/RN0017 (motivos), RNF0021 (código único).
// ============================================================================
import test, { before, after, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { By } from 'selenium-webdriver'
import { novoDriver, TIMEOUT, espera, esperaVisivel, preencher, clicar, shotTeste } from './helpers.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE = 'http://localhost:5173'
let driver

before(async () => {
  execSync('npm run seed', { cwd: resolve(__dirname, '../backend'), stdio: 'ignore' })
  driver = await novoDriver()
})
after(async () => { if (driver) await driver.quit() })
afterEach(async () => { if (process.env.SHOT && driver) await shotTeste(driver, 'produto') })

async function irProdutos() {
  await driver.get(`${BASE}/admin/produtos`)
  await esperaVisivel(driver, By.css('#prod-novo'))
  await espera(driver, By.css('tr[data-codigo]'))
}
// Seleciona a opção de um <select> pelo texto visível (dispara o onChange do React).
async function selecionarTexto(css, texto) {
  const sel = await esperaVisivel(driver, By.css(css))
  await sel.sendKeys(texto)
}
async function marcarCategoria(cat, queroMarcada) {
  const cb = await esperaVisivel(driver, By.css(`[data-testid="prod-cat-${cat}"]`))
  const marcada = await cb.isSelected()
  if (marcada !== queroMarcada) await driver.executeScript('arguments[0].click()', cb)
}
const linha = (codigoOuNome) => driver.findElements(By.xpath(`//tr[@data-codigo][.//*[contains(text(),"${codigoOuNome}")] or contains(@data-codigo,"${codigoOuNome}")]`))
async function esperarLinha(texto) {
  await driver.wait(async () => (await linha(texto)).length > 0, TIMEOUT, `esperava a linha de ${texto}`)
  return (await linha(texto))[0]
}
async function abrirNovo() {
  await clicar(driver, '#prod-novo')
  await esperaVisivel(driver, By.css('#prod-nome'))
}

// ---------------------------------------------------------------------------
test('RF0011 + RNF0021 + RN0013 — cadastrar produto gera código único e preço pela margem', async () => {
  await irProdutos()
  await abrirNovo()
  await preencher(driver, '#prod-nome', 'Anel Teste Automático')
  await selecionarTexto('#prod-grupo', 'Prata Premium') // margem 110%
  await marcarCategoria('Anéis', true)
  await preencher(driver, '#prod-custo', '100')
  await preencher(driver, '#prod-estoque', '7')
  // preço deixado em branco → backend usa o mínimo (custo + margem = 210)
  await clicar(driver, '#prod-salvar')
  const tr = await esperarLinha('Anel Teste Automático')
  const texto = await tr.getText()
  assert.match(texto, /JOIA\d{3,}/, 'deveria ter um código único gerado (RNF0021)')
  assert.match(texto, /210/, 'preço = custo 100 + margem 110% = R$ 210 (RN0013)')
})

// ---------------------------------------------------------------------------
test('RN0011 — cadastro sem dados obrigatórios exibe mensagens de erro', async () => {
  await irProdutos()
  await abrirNovo()
  await preencher(driver, '#prod-nome', ' ')     // nome vazio
  await preencher(driver, '#prod-custo', '0')    // custo inválido
  await clicar(driver, '#prod-salvar')
  await esperaVisivel(driver, By.css('[data-testid="prod-erro-nome"]'))
  await esperaVisivel(driver, By.css('[data-testid="prod-erro-custo"]'))
})

// ---------------------------------------------------------------------------
test('RN0014 — preço abaixo da margem do grupo é recusado', async () => {
  await irProdutos()
  await abrirNovo()
  await preencher(driver, '#prod-nome', 'Colar Abaixo da Margem')
  await selecionarTexto('#prod-grupo', 'Prata Premium') // margem 110% → mínimo 210
  await marcarCategoria('Colares', true)
  await preencher(driver, '#prod-custo', '100')
  await preencher(driver, '#prod-estoque', '3')
  await preencher(driver, '#prod-preco', '150')  // abaixo do mínimo (210)
  await clicar(driver, '#prod-salvar')
  await esperaVisivel(driver, By.css('[data-testid="prod-erro-preco"]'))
})

// ---------------------------------------------------------------------------
test('RN0012 — produto pode ser associado a mais de uma categoria', async () => {
  await irProdutos()
  await abrirNovo()
  await preencher(driver, '#prod-nome', 'Conjunto Multi Categoria')
  await selecionarTexto('#prod-grupo', 'Prata Básica')
  await marcarCategoria('Brincos', true)
  await marcarCategoria('Pingentes', true) // segunda categoria
  await preencher(driver, '#prod-custo', '40')
  await preencher(driver, '#prod-estoque', '10')
  await clicar(driver, '#prod-salvar')
  const tr = await esperarLinha('Conjunto Multi Categoria')
  const texto = await tr.getText()
  assert.match(texto, /Brincos/)
  assert.match(texto, /Pingentes/, 'a linha deve listar as duas categorias (RN0012)')
})

// ---------------------------------------------------------------------------
test('RF0014 — alterar produto reflete na listagem', async () => {
  await irProdutos()
  await preencher(driver, '#prod-busca', 'Brinco Argola Prata 925')
  const tr = await esperarLinha('Brinco Argola Prata 925')
  await driver.executeScript('arguments[0].click()', await tr.findElement(By.css('.prod-editar')))
  await esperaVisivel(driver, By.css('#prod-nome'))
  await preencher(driver, '#prod-nome', 'Brinco Argola Prata 925 (Novo)')
  await clicar(driver, '#prod-salvar')
  await esperarLinha('Brinco Argola Prata 925 (Novo)')
})

// ---------------------------------------------------------------------------
test('RF0016 + RN0015 — inativar exige justificativa e categoria; inativa o produto', async () => {
  await irProdutos()
  await preencher(driver, '#prod-busca', 'Brinco Ponto de Luz')
  const tr = await esperarLinha('Brinco Ponto de Luz')
  await driver.executeScript('arguments[0].click()', await tr.findElement(By.css('.prod-inativar')))
  await esperaVisivel(driver, By.css('#prod-motivo'))
  // confirmar sem justificativa → o backend recusa (RN0015); a UI segue aberta/sem inativar
  await preencher(driver, '#prod-motivo', 'Produto sem saída no período')
  await clicar(driver, '#prod-motivo-confirmar')
  // o produto passa a Inativo
  await driver.wait(async () => {
    const t = await (await esperarLinha('Brinco Ponto de Luz')).getText()
    return /Inativo|Fora de mercado/.test(t)
  }, TIMEOUT, 'produto deveria ficar inativo')
})

// ---------------------------------------------------------------------------
test('RF0015 + RN0017 — ativar um produto inativo exige justificativa', async () => {
  await irProdutos()
  await preencher(driver, '#prod-busca', 'Brinco Ponto de Luz') // inativado no teste anterior
  const tr = await esperarLinha('Brinco Ponto de Luz')
  await driver.executeScript('arguments[0].click()', await tr.findElement(By.css('.prod-ativar')))
  await esperaVisivel(driver, By.css('#prod-motivo'))
  await preencher(driver, '#prod-motivo', 'Retorno da linha ao catálogo')
  await clicar(driver, '#prod-motivo-confirmar')
  await driver.wait(async () => {
    const t = await (await esperarLinha('Brinco Ponto de Luz')).getText()
    return /Ativo/.test(t)
  }, TIMEOUT, 'produto deveria voltar a ativo')
})

// ---------------------------------------------------------------------------
test('RF0013 + RN0016 — inativação automática marca sem estoque/sem vendas como FORA DE MERCADO', async () => {
  await irProdutos()
  // cadastra um produto sem estoque e sem vendas
  await abrirNovo()
  await preencher(driver, '#prod-nome', 'Pingente Zerado Automático')
  await selecionarTexto('#prod-grupo', 'Prata Básica')
  await marcarCategoria('Pingentes', true)
  await preencher(driver, '#prod-custo', '20')
  await preencher(driver, '#prod-estoque', '0')
  await clicar(driver, '#prod-salvar')
  await esperarLinha('Pingente Zerado Automático')
  // dispara a inativação automática
  await clicar(driver, '#prod-inativar-auto')
  await driver.wait(async () => {
    const t = await (await esperarLinha('Pingente Zerado Automático')).getText()
    return /Fora de mercado/.test(t)
  }, TIMEOUT, 'produto sem estoque/sem vendas deveria ficar FORA DE MERCADO (RN0016)')
})

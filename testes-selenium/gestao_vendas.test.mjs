// ============================================================================
//  Testes funcionais (Selenium) — Gestão de Vendas: ciclo de status e troca
//  Empório da Prata · cobre o roteiro: REPROVADA, fluxo do admin, troca completa,
//  bloqueio de troca indevida e uso do cupom de troca em nova compra.
// ============================================================================
import test, { before, after, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { By } from 'selenium-webdriver'
import { novoDriver, TIMEOUT, espera, esperaVisivel, preencher, clicar, esperarToast, shotTeste } from './helpers.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE = 'http://localhost:5173'
const API = 'http://localhost:3333/api'
let driver

before(async () => {
  execSync('npm run seed', { cwd: resolve(__dirname, '../backend'), stdio: 'ignore' })
  driver = await novoDriver()
})
after(async () => { if (driver) await driver.quit() })
afterEach(async () => { if (process.env.SHOT && driver) await shotTeste(driver, 'vendas') })

const parseMoney = (s) => Number(String(s).replace('R$', '').trim().replace(/\./g, '').replace(',', '.'))

// ---- setup via API ----
const apiPost = (path, body) => fetch(`${API}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json().then((j) => ({ status: r.status, body: j })))
const apiPatch = (path) => fetch(`${API}${path}`, { method: 'PATCH' }).then((r) => r.json())
const apiGet = (path) => fetch(`${API}${path}`).then((r) => r.json())
const pedidoAprovado = async () => (await apiPost('/pedidos', { clienteId: 1, itens: [{ produtoId: 1, quantidade: 1 }], endereco: { modo: 'existente', enderecoId: 1 }, cupons: [], cartoes: [{ modo: 'existente', cartaoId: 1, valor: 67 }] })).body
async function pedidoEntregue() {
  const p = await pedidoAprovado()
  await apiPatch(`/pedidos/${p.id}/despachar`); await apiPatch(`/pedidos/${p.id}/entregar`)
  return p.id
}
const estoque = async (id) => (await apiGet('/produtos')).find((p) => p.id === id).estoque

// ---- fluxo da loja (UI) ----
async function entrarLoja() {
  await driver.get(`${BASE}/login`)
  await esperaVisivel(driver, By.css('#login-email'))
  await preencher(driver, '#login-email', 'ana@teste.com')
  await preencher(driver, '#login-senha', 'Senha@123')
  await clicar(driver, '#btn-login')
  await espera(driver, By.css('[data-testid^="produto-"]'))
}
async function comprar(nome, cfg = (async () => {})) {
  await driver.executeScript('arguments[0].click()', await espera(driver, By.css(`[data-nome="${nome}"] .prod-add`)))
  await clicar(driver, '.cart-pill'); await espera(driver, By.css('#btn-checkout'))
  await clicar(driver, '#btn-checkout'); await esperaVisivel(driver, By.css('#btn-finalizar'))
  await cfg()
  await clicar(driver, '#btn-finalizar')
}
const statusPedido = async () => (await esperaVisivel(driver, By.css('#pedido-status'))).getText()
async function irAdmin() { await driver.get(`${BASE}/admin/pedidos`); await espera(driver, By.css('#tabela-pedidos tbody tr')) }
async function statusAdmin(id) { return (await esperaVisivel(driver, By.css(`[data-testid="status-${id}"]`))).getText() }
async function acaoAdmin(id, classe) {
  const row = await espera(driver, By.css(`[data-testid="pedido-${id}"]`))
  await driver.executeScript('arguments[0].click()', await row.findElement(By.css('.' + classe)))
}
async function irMeusPedidos() { await clicar(driver, '#nav-meus-pedidos'); await esperaVisivel(driver, By.css('#meus-cupons')) }
const statusMeu = async (id) => (await esperaVisivel(driver, By.css(`[data-testid="meu-status-${id}"]`))).getText()

// ---------------------------------------------------------------------------
test('Roteiro 5 — compra REPROVADA (cartão recusado): sem baixa e itens desbloqueados (RN0038, RN0028, RF0053)', async () => {
  const antes = await estoque(1)
  await entrarLoja()
  await comprar('Brinco Argola Prata 925', async () => {
    const total = await driver.findElement(By.css('#resumo-total')).getText()
    await preencher(driver, '[data-testid="cartao-0"] .cart-modo', 'novo')
    await esperaVisivel(driver, By.css('[data-testid="cartao-0"] .ncart-numero'))
    await preencher(driver, '[data-testid="cartao-0"] .ncart-numero', '4000000000000002') // cartão recusado
    await preencher(driver, '[data-testid="cartao-0"] .ncart-nomeImpresso', 'ANA')
    await preencher(driver, '[data-testid="cartao-0"] .ncart-codSeguranca', '123')
    await preencher(driver, '[data-testid="cartao-0"] .cart-valor', String(parseMoney(total)))
  })
  assert.equal(await statusPedido(), 'REPROVADA')
  assert.equal(await estoque(1), antes, 'estoque não deve ter baixa em compra reprovada')
  // RN0028 — itens de compra não aprovada devem ser desbloqueados (reserva liberada)
  const reservas = await apiGet('/carrinho/reservas?clienteId=1')
  assert.equal(reservas.length, 0, 'reservas devem ser liberadas após a reprovação (RN0028)')
})

// ---------------------------------------------------------------------------
test('Roteiro 6 — expiração do bloqueio do carrinho remove itens e desabilita a compra (RN0044, RNF0042)', async () => {
  await entrarLoja()
  await driver.executeScript('arguments[0].click()', await espera(driver, By.css('[data-nome="Brinco Argola Prata 925"] .prod-add')))
  await clicar(driver, '.cart-pill')
  await esperaVisivel(driver, By.css('#btn-expirar'))
  await clicar(driver, '#btn-expirar')                 // gatilho de expiração
  await esperaVisivel(driver, By.css('[data-testid="removido-1"]')) // item removido (RNF0042)
  const checkout = await esperaVisivel(driver, By.css('#btn-checkout'))
  await driver.wait(async () => !(await checkout.isEnabled()), TIMEOUT, 'finalizar deveria ficar desabilitado')
})

// ---------------------------------------------------------------------------
test('Roteiro 7 — fluxo do administrador: APROVADA → EM TRANSPORTE → ENTREGUE (RF0039, RF0040)', async () => {
  const p = await pedidoAprovado()
  await irAdmin()
  assert.equal(await statusAdmin(p.id), 'APROVADA')
  await acaoAdmin(p.id, 'act-despachar')
  await driver.wait(async () => (await statusAdmin(p.id)) === 'EM TRANSPORTE', TIMEOUT)
  await acaoAdmin(p.id, 'act-entregar')
  await driver.wait(async () => (await statusAdmin(p.id)) === 'ENTREGUE', TIMEOUT)
})

// ---------------------------------------------------------------------------
test('Roteiro 8 — solicitar troca de pedido não ENTREGUE é bloqueada (RN0043)', async () => {
  const p = await pedidoAprovado() // status APROVADA (não ENTREGUE)
  const r = await apiPost(`/pedidos/${p.id}/troca`, { escopo: 'compra' })
  assert.equal(r.status, 409, 'troca em pedido não-ENTREGUE deve ser bloqueada')
  assert.match(r.body.mensagem, /ENTREGUE/i)
})

// ---------------------------------------------------------------------------
test('Roteiro 9 — troca de um item e troca da compra inteira (RF0041, RN0041)', async () => {
  const id1 = await pedidoEntregue()
  const id2 = await pedidoEntregue()
  await entrarLoja(); await irMeusPedidos()
  // troca de item
  const row1 = await espera(driver, By.css(`[data-testid="meu-pedido-${id1}"]`))
  await driver.executeScript('arguments[0].click()', await row1.findElement(By.css('.act-trocar-item')))
  await driver.wait(async () => (await statusMeu(id1)) === 'EM TROCA', TIMEOUT)
  // troca da compra inteira
  const row2 = await espera(driver, By.css(`[data-testid="meu-pedido-${id2}"]`))
  await driver.executeScript('arguments[0].click()', await row2.findElement(By.css('.act-trocar-compra')))
  await driver.wait(async () => (await statusMeu(id2)) === 'EM TROCA', TIMEOUT)
})

// ---------------------------------------------------------------------------
test('Roteiro 10 — fluxo da troca: solicita → autoriza+notifica → recebe → cupom + reentrada (RF0041..45, RF0054, RN0046)', async () => {
  const id = await pedidoEntregue()
  const estAntes = await estoque(1)
  // cliente solicita a troca
  await entrarLoja(); await irMeusPedidos()
  const row = await espera(driver, By.css(`[data-testid="meu-pedido-${id}"]`))
  await driver.executeScript('arguments[0].click()', await row.findElement(By.css('.act-trocar-compra')))
  await driver.wait(async () => (await statusMeu(id)) === 'EM TROCA', TIMEOUT)
  // admin autoriza (notifica) e confirma o recebimento
  await irAdmin()
  await acaoAdmin(id, 'act-autorizar')
  await driver.wait(async () => (await statusAdmin(id)) === 'TROCA AUTORIZADA', TIMEOUT)
  // cliente recebe a notificação
  await entrarLoja(); await irMeusPedidos()
  await esperaVisivel(driver, By.css(`[data-testid="notif-${id}"]`))
  // admin confirma recebimento → TROCADO + cupom + reentrada
  await irAdmin()
  await acaoAdmin(id, 'act-receber')
  await driver.wait(async () => (await statusAdmin(id)) === 'TROCADO', TIMEOUT)
  assert.equal(await estoque(1), estAntes + 1, 'item trocado deve retornar ao estoque (RF0054)')
})

// ---------------------------------------------------------------------------
test('Roteiro 11 — usar o cupom de troca gerado em uma nova compra (RF0045, RF0037)', async () => {
  // gera um cupom de troca concluindo um ciclo de troca
  const id = await pedidoEntregue()
  await apiPost(`/pedidos/${id}/troca`, { escopo: 'compra' })
  await apiPatch(`/pedidos/${id}/troca/autorizar`)
  const trocado = await apiPatch(`/pedidos/${id}/troca/receber`)
  const cupom = trocado.cupomTrocaFinal
  assert.ok(cupom, 'deveria ter gerado cupom de troca')
  // nova compra usando o cupom
  await entrarLoja()
  await comprar('Brinco Argola Prata 925', async () => {
    await preencher(driver, '#cupom-codigo', cupom); await clicar(driver, '#cupom-add')
    await esperaVisivel(driver, By.css(`[data-testid="cupom-${cupom}"]`))
    // cupom (R$50) cobre o total (R$67)? não — resto no cartão
    const total = parseMoney(await driver.findElement(By.css('#resumo-total')).getText())
    await preencher(driver, '[data-testid="cartao-0"] .cart-valor', String(Math.max(0, Math.round((total - 50) * 100) / 100)))
  })
  assert.equal(await statusPedido(), 'APROVADA')
})

// ---------------------------------------------------------------------------
test('Roteiro 12 — revalidação de estoque entre carrinho e checkout: ajusta qtd + alerta (RN0032)', async () => {
  await entrarLoja()
  // cliente coloca 3 unidades do mesmo produto no carrinho
  const addBtn = await espera(driver, By.css('[data-nome="Brinco Argola Prata 925"] .prod-add'))
  for (let k = 0; k < 3; k++) await driver.executeScript('arguments[0].click()', addBtn)
  // estoque do produto 1 cai para 1 por uma compra concorrente (via API)
  const antes = await estoque(1)
  const comprar = antes - 1
  if (comprar >= 1) {
    const ana = (await apiPost('/auth/login', { email: 'ana@teste.com', senha: 'Senha@123' })).body
    const estado = ana.enderecos[0].estado
    const resumo = (await apiPost('/pedidos/resumo', { itens: [{ produtoId: 1, quantidade: comprar }], estado })).body
    await apiPost('/pedidos', { clienteId: 1, itens: [{ produtoId: 1, quantidade: comprar }], endereco: { modo: 'existente', enderecoId: 1 }, cupons: [], cartoes: [{ modo: 'existente', cartaoId: 1, valor: resumo.valorTotal }] })
  }
  assert.equal(await estoque(1), 1, 'compra concorrente deve deixar o estoque em 1')
  // cliente vai ao checkout → RN0032 revalida o estoque
  await clicar(driver, '.cart-pill'); await espera(driver, By.css('#btn-checkout'))
  await clicar(driver, '#btn-checkout')
  // alerta de ajuste + quantidade reduzida de 3 para 1
  await esperaVisivel(driver, By.css('#alerta-estoque'))
  const ajuste = await esperaVisivel(driver, By.css('[data-testid="ajuste-1"]'))
  assert.match(await ajuste.getText(), /ajustada de 3 para 1/i)
  const linha = await esperaVisivel(driver, By.css('[data-testid="item-1"]'))
  assert.match(await linha.getText(), /\b1 ×/)
})

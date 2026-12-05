// ============================================================================
//  Testes funcionais (Selenium) — Criação de Pedido pelo FLUXO DA LOJA
//  Empório da Prata · entrar → logar → catálogo → carrinho → checkout.
//  Navegação via cliques (SPA) para preservar login e carrinho.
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
afterEach(async () => { if (process.env.SHOT && driver) await shotTeste(driver, 'pedido') })

const parseMoney = (s) => Number(String(s).replace('R$', '').trim().replace(/\./g, '').replace(',', '.'))

// --- Fluxo da loja (navegação SPA via cliques) ---
async function entrarLoja() {
  await driver.get(`${BASE}/login`)                 // único reload: estado limpo
  await esperaVisivel(driver, By.css('#login-email'))
  await preencher(driver, '#login-email', 'ana@teste.com')
  await preencher(driver, '#login-senha', 'Senha@123')
  await clicar(driver, '#btn-login')                // → navega para a home (SPA)
  await espera(driver, By.css('[data-testid^="produto-"]'))
}
async function adicionar(nome) {
  const el = await espera(driver, By.css(`[data-nome="${nome}"] .prod-add`))
  await driver.executeScript('arguments[0].click()', el)
}
async function irAoCarrinho() {
  await clicar(driver, '.cart-pill')
  await espera(driver, By.css('#btn-checkout'))
}
async function irAoCheckout() {
  await clicar(driver, '#btn-checkout')
  await esperaVisivel(driver, By.css('#btn-finalizar'))
}
async function totalAtual() {
  await driver.wait(async () => parseMoney(await driver.findElement(By.css('#resumo-total')).getText()) > 0, TIMEOUT, 'total não carregou')
  return parseMoney(await driver.findElement(By.css('#resumo-total')).getText())
}
const setValorCartao = (i, v) => preencher(driver, `[data-testid="cartao-${i}"] .cart-valor`, String(v))
async function aplicarCupom(cod) { await preencher(driver, '#cupom-codigo', cod); await clicar(driver, '#cupom-add') }
async function finalizar() { await clicar(driver, '#btn-finalizar') }
async function statusPedido() { return (await esperaVisivel(driver, By.css('#pedido-status'))).getText() }
async function perfilAna() { return (await fetch(`${API}/clientes/1`)).json() }

// ---------------------------------------------------------------------------
test('Apoio (carrinho) — inclui 2 produtos no carrinho e altera a quantidade (RF0031/32)', async () => {
  await entrarLoja()
  await adicionar('Brinco Argola Prata 925')
  await adicionar('Anel Solitário Zircônia')
  await irAoCarrinho()
  await esperaVisivel(driver, By.css('[data-testid="cart-1"]'))
  await esperaVisivel(driver, By.css('[data-testid="cart-6"]'))
  await preencher(driver, '[data-testid="cart-1"] .cart-qtd', '2')
  await driver.wait(async () => parseMoney(await driver.findElement(By.css('[data-testid="cart-1"] .cart-subtotal')).getText()) === 100, TIMEOUT)
  assert.equal((await driver.findElements(By.css('.cart-item'))).length, 2)
})

// ---------------------------------------------------------------------------
test('Apoio (negativo) — produto esgotado não pode ser adicionado; carrinho limita ao estoque (RN0031)', async () => {
  await entrarLoja()
  // esgotado: botão desabilitado
  const addEsgotado = await espera(driver, By.css('[data-nome="Colar Choker Coração"] .prod-add'))
  assert.equal(await addEsgotado.isEnabled(), false, 'produto esgotado deveria ter o botão desabilitado')
  // limite de estoque no carrinho (Pulseira Riviera, estoque 2)
  await adicionar('Pulseira Riviera Zircônias')
  await irAoCarrinho()
  await preencher(driver, '[data-testid="cart-5"] .cart-qtd', '5')
  await driver.wait(async () => (await driver.findElement(By.css('[data-testid="cart-5"] .cart-qtd')).getAttribute('value')) === '2', TIMEOUT, 'quantidade deveria ser limitada a 2')
})

// ---------------------------------------------------------------------------
test('Roteiro 1 — compra aprovada com um cartão (RF0036, RF0038)', async () => {
  await entrarLoja()
  await adicionar('Brinco Argola Prata 925')
  await irAoCarrinho(); await irAoCheckout()
  const total = await totalAtual()
  await setValorCartao(0, total)
  await finalizar()
  assert.equal(await statusPedido(), 'APROVADA')
  assert.equal(parseMoney(await driver.findElement(By.css('#pedido-total')).getText()), total)
})

// ---------------------------------------------------------------------------
test('Apoio (cadastro) — novo endereço e novo cartão incorporados ao perfil (RF0035/36, RN0023/24/25)', async () => {
  const antes = await perfilAna()
  await entrarLoja()
  await adicionar('Brinco Argola Prata 925')
  await irAoCarrinho(); await irAoCheckout()
  await preencher(driver, '#end-modo', 'novo')
  await esperaVisivel(driver, By.css('.nend-logradouro'))
  for (const [k, v] of Object.entries({ identificacao: 'Trabalho', tipoResidencia: 'Comercial', tipoLogradouro: 'Avenida',
    logradouro: 'Paulista', numero: '1000', bairro: 'Bela Vista', cep: '01310100', cidade: 'São Paulo', estado: 'SP', pais: 'Brasil' })) {
    await preencher(driver, `.nend-${k}`, v)
  }
  await clicar(driver, '#end-incorporar')
  await preencher(driver, '[data-testid="cartao-0"] .cart-modo', 'novo')
  await esperaVisivel(driver, By.css('[data-testid="cartao-0"] .ncart-numero'))
  await preencher(driver, '[data-testid="cartao-0"] .ncart-numero', '5555444433332222')
  await preencher(driver, '[data-testid="cartao-0"] .ncart-nomeImpresso', 'ANA B SOUZA')
  await preencher(driver, '[data-testid="cartao-0"] .ncart-bandeira', 'Mastercard')
  await preencher(driver, '[data-testid="cartao-0"] .ncart-codSeguranca', '321')
  await clicar(driver, '[data-testid="cartao-0"] .cart-incorporar')
  const total = await totalAtual()
  await setValorCartao(0, total)
  await finalizar()
  assert.equal(await statusPedido(), 'APROVADA')
  const depois = await perfilAna()
  assert.equal(depois.enderecos.length, antes.enderecos.length + 1)
  assert.equal(depois.cartoes.length, antes.cartoes.length + 1)
})

// ---------------------------------------------------------------------------
test('Roteiro 2 — pagamento com dois cartões respeitando o mínimo de R$ 10 por cartão (RN0034)', async () => {
  await entrarLoja()
  await adicionar('Brinco Argola Prata 925')
  await irAoCarrinho(); await irAoCheckout()
  const total = await totalAtual()
  await setValorCartao(0, 10)
  await clicar(driver, '#add-cartao-linha')
  await esperaVisivel(driver, By.css('[data-testid="cartao-1"]'))
  await setValorCartao(1, total - 10)
  await finalizar()
  assert.equal(await statusPedido(), 'APROVADA')
})

// ---------------------------------------------------------------------------
test('Roteiro 2 (negativo) — cartão abaixo de R$ 10 sem cupons é bloqueado (RN0034)', async () => {
  await entrarLoja()
  await adicionar('Brinco Argola Prata 925')
  await irAoCarrinho(); await irAoCheckout()
  const total = await totalAtual()
  await setValorCartao(0, total - 5)
  await clicar(driver, '#add-cartao-linha')
  await esperaVisivel(driver, By.css('[data-testid="cartao-1"]'))
  await setValorCartao(1, 5)
  await finalizar()
  await esperarToast(driver, /m[ií]nimo de R\$ ?10|RN0034/i)
})

// ---------------------------------------------------------------------------
test('Roteiro 3 — cupom promocional e cartão, com valor < R$ 10 no cartão (RN0035)', async () => {
  await entrarLoja()
  await adicionar('Brinco Argola Prata 925') // total 67
  await irAoCarrinho(); await irAoCheckout()
  await aplicarCupom('TROCA50'); await aplicarCupom('PROMO10')
  await esperaVisivel(driver, By.css('[data-testid="cupom-TROCA50"]'))
  const total = await totalAtual()
  const noCartao = Math.round((total - 60) * 100) / 100
  assert.ok(noCartao > 0 && noCartao < 10, `cenário exige cartão < R$10 (calculado: ${noCartao})`)
  await setValorCartao(0, noCartao)
  await finalizar()
  assert.equal(await statusPedido(), 'APROVADA')
})

// ---------------------------------------------------------------------------
test('Roteiro 4 — cupons que superam a compra geram cupom da diferença (RN0036)', async () => {
  await entrarLoja()
  await adicionar('Brinco Argola Prata 925') // total 67
  await irAoCarrinho(); await irAoCheckout()
  await aplicarCupom('TROCA40'); await aplicarCupom('TROCA35')
  await esperaVisivel(driver, By.css('[data-testid="cupom-TROCA35"]'))
  await finalizar()
  assert.equal(await statusPedido(), 'APROVADA')
  assert.match(await (await esperaVisivel(driver, By.css('#pedido-cupom-troca'))).getText(), /^TROCA/)
})

// ---------------------------------------------------------------------------
test('Apoio (finalização) — pedido registrado com status APROVADA (RF0038)', async () => {
  await entrarLoja()
  await adicionar('Anel Solitário Zircônia')
  await irAoCarrinho(); await irAoCheckout()
  await setValorCartao(0, await totalAtual())
  await finalizar()
  assert.equal(await statusPedido(), 'APROVADA')
})

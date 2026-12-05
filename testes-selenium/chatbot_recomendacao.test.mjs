// ============================================================================
//  Testes funcionais (Selenium) — Chatbot de Recomendação com IA
//  Empório da Prata · RNF0044 (recomendação personalizada com IA generativa).
//
//  Cobre o roteiro de demonstração (perfil CLIENTE):
//    (2) recomendação personalizada coerente com o histórico/preferências;
//    (3) recomendações DIFERENTES para dois clientes com históricos distintos;
//    (4) ajuda na busca por joias pelo chat;
//    (7) avaliação de uma resposta (útil / não útil) com feedback registrado;
//    (e) as preferências do cliente influenciam a recomendação.
//
//  As asserções recaem sobre o RECOMENDADOR (determinístico, ancorado no catálogo),
//  não sobre a prosa do Gemini — assim o teste é estável mesmo sem chave de IA
//  (o chat responde pelo fallback local, com as mesmas recomendações).
//
//  Massa (seed): Carlos (id 2) — forte em Brincos/Anéis (prefere Brincos,Anéis);
//                Beatriz (id 5) — forte em Colares/Pingentes (prefere Colares,Pingentes).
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
const API = 'http://localhost:3333/api'
let driver

before(async () => {
  execSync('npm run seed', { cwd: resolve(__dirname, '../backend'), stdio: 'ignore' })
  // Reagrega o modelo a partir do banco recém-populado (determinístico).
  await fetch(`${API}/chat/retreinar`, { method: 'POST' }).catch(() => {})
  driver = await novoDriver()
})
after(async () => { if (driver) await driver.quit() })
afterEach(async () => { if (process.env.SHOT && driver) await shotTeste(driver, 'chat') })

// ---- helpers de API ----
const modelo = () => fetch(`${API}/chat/modelo`).then((r) => r.json())
const retreinar = () => fetch(`${API}/chat/retreinar`, { method: 'POST' }).then((r) => r.json())

// ---- helpers de UI ----
async function logar(email, senha = 'Senha@123') {
  await driver.get(`${BASE}/login`)
  await esperaVisivel(driver, By.css('#login-email'))
  await preencher(driver, '#login-email', email)
  await preencher(driver, '#login-senha', senha)
  await clicar(driver, '#btn-login')
  await driver.wait(async () => {
    const u = await driver.executeScript("return localStorage.getItem('emporio_usuario')")
    return !!u && u.includes(email)
  }, TIMEOUT, 'login não persistiu a sessão')
}

async function abrirChat() {
  await esperaVisivel(driver, By.css('[data-testid="chat-fab"]'))
  const aberto = await driver.findElements(By.css('[data-testid="chat-panel"]'))
  if (!aberto.length) await clicar(driver, '[data-testid="chat-fab"]')
  await esperaVisivel(driver, By.css('[data-testid="chat-input"]'))
}

// Envia uma mensagem e aguarda a resposta do bot (nova mensagem + fim do "digitando").
async function enviarChat(texto) {
  const antes = await driver.executeScript("return document.querySelectorAll('[data-testid=\"chat-msg-bot\"]').length")
  await preencher(driver, '[data-testid="chat-input"]', texto)
  await clicar(driver, '[data-testid="chat-send"]')
  await driver.wait(async () => {
    const depois = await driver.executeScript("return document.querySelectorAll('[data-testid=\"chat-msg-bot\"]').length")
    const digitando = await driver.findElements(By.css('[data-testid="chat-carregando"]'))
    return depois > antes && digitando.length === 0
  }, TIMEOUT, 'resposta do chatbot não chegou')
}

// Categorias recomendadas no ÚLTIMO grupo de produtos exibido.
function categoriasRecomendadas() {
  return driver.executeScript(`
    const grupos = document.querySelectorAll('[data-testid="chat-produtos"]');
    const ultimo = grupos[grupos.length - 1];
    if (!ultimo) return [];
    return [...ultimo.querySelectorAll('[data-testid="chat-produto"]')].map(b => b.getAttribute('data-categoria'));
  `)
}

// ----------------------------------------------------------------------------
test('(2) Carlos recebe recomendação coerente com seu perfil (Brincos/Anéis)', async () => {
  await logar('carlos@teste.com')
  await driver.get(`${BASE}/`)
  await abrirChat()
  await enviarChat('o que você recomenda para mim?')
  const cats = await categoriasRecomendadas()
  assert.ok(cats.length > 0, 'nenhuma recomendação exibida')
  assert.ok(cats.some((c) => c === 'Brincos' || c === 'Anéis'),
    `esperava Brincos/Anéis para o Carlos, veio: ${cats.join(', ')}`)
})

test('(3) Beatriz recebe recomendação DISTINTA do Carlos (Colares/Pingentes)', async () => {
  // Recomendação do Carlos (referência).
  await logar('carlos@teste.com')
  await driver.get(`${BASE}/`)
  await abrirChat()
  await enviarChat('o que você recomenda para mim?')
  const catsCarlos = (await categoriasRecomendadas()).join(',')

  // Recomendação da Beatriz (histórico distinto).
  await logar('beatriz@teste.com')
  await driver.get(`${BASE}/`)
  await abrirChat()
  await enviarChat('o que você recomenda para mim?')
  const catsBeatriz = await categoriasRecomendadas()

  assert.ok(catsBeatriz.some((c) => c === 'Colares' || c === 'Pingentes'),
    `esperava Colares/Pingentes para a Beatriz, veio: ${catsBeatriz.join(', ')}`)
  assert.notEqual(catsBeatriz.join(','), catsCarlos,
    'as recomendações dos dois clientes deveriam ser diferentes')
})

test('(4) Ajuda na busca: "colares até R$ 160" retorna apenas Colares', async () => {
  await logar('carlos@teste.com')
  await driver.get(`${BASE}/`)
  await abrirChat()
  await enviarChat('me mostra colares até R$ 160')
  const cats = await categoriasRecomendadas()
  assert.ok(cats.length > 0, 'nenhuma recomendação na busca')
  assert.ok(cats.every((c) => c === 'Colares'),
    `a busca por colares trouxe outras categorias: ${cats.join(', ')}`)
})

test('(7) Avaliar resposta como útil registra o feedback', async () => {
  const base = (await retreinar()).nFeedbacks // feedbacks avaliados antes
  await logar('carlos@teste.com')
  await driver.get(`${BASE}/`)
  await abrirChat()
  await enviarChat('quero um presente especial')

  await esperaVisivel(driver, By.css('[data-testid="chat-util"]'))
  await clicar(driver, '[data-testid="chat-util"]')
  const ok = await esperaVisivel(driver, By.css('[data-testid="chat-feedback-ok"]'))
  assert.match(await ok.getText(), /Feedback registrado/i)

  // Persistência: após retreinar, o nº de feedbacks avaliados aumentou.
  const depois = (await retreinar()).nFeedbacks
  assert.equal(depois, base + 1, 'o feedback útil deveria ter sido persistido')
})

test('(e) As preferências do cliente influenciam a recomendação', async () => {
  await logar('carlos@teste.com')

  // Antes: Carlos (prefere Brincos/Anéis) não recebe Colares.
  await driver.get(`${BASE}/`)
  await abrirChat()
  await enviarChat('o que você recomenda?')
  const antes = await categoriasRecomendadas()
  assert.ok(!antes.includes('Colares'), `Carlos não deveria receber Colares de início: ${antes.join(', ')}`)

  // Altera as preferências para Colares.
  await driver.get(`${BASE}/conta?aba=preferencias`)
  await esperaVisivel(driver, By.css('[data-testid="pref-painel"]'))
  // desmarca categorias já ativas e marca só Colares
  for (const cat of ['Brincos', 'Anéis', 'Colares', 'Pulseiras', 'Pingentes', 'Tornozeleiras']) {
    const chip = await espera(driver, By.css(`[data-testid="pref-cat-${cat}"]`))
    const ativo = (await chip.getAttribute('class')).includes('active')
    const querer = cat === 'Colares'
    if (ativo !== querer) await driver.executeScript('arguments[0].click()', chip)
  }
  await clicar(driver, '[data-testid="pref-salvar"]')
  await esperaVisivel(driver, By.css('[data-testid="pref-ok"]'))

  // Depois: a recomendação passa a incluir Colares.
  await abrirChat()
  await enviarChat('o que você recomenda agora?')
  const depois = await categoriasRecomendadas()
  assert.ok(depois.includes('Colares'),
    `após preferir Colares, a recomendação deveria incluí-los: ${depois.join(', ')}`)
})

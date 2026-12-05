// Captura screenshots do Chatbot de Recomendação com IA para o PPT (RNF0044).
// Requer backend (:3333) e frontend (:5173) no ar e o banco populado.
//   node capturar_prints_chatbot.mjs
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { By } from 'selenium-webdriver'
import { novoDriver, TIMEOUT, espera, esperaVisivel, preencher, clicar } from './helpers.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE = 'http://localhost:5173'
const OUT = resolve(__dirname, '../prototipos_vendas')

async function logar(driver, email) {
  await driver.get(`${BASE}/login`)
  await esperaVisivel(driver, By.css('#login-email'))
  await preencher(driver, '#login-email', email)
  await preencher(driver, '#login-senha', 'Senha@123')
  await clicar(driver, '#btn-login')
  await driver.wait(async () => {
    const u = await driver.executeScript("return localStorage.getItem('emporio_usuario')")
    return !!u && u.includes(email)
  }, TIMEOUT)
}

async function salvarEl(driver, css, nome) {
  const el = await esperaVisivel(driver, By.css(css))
  const png = await el.takeScreenshot()
  fs.writeFileSync(resolve(OUT, nome), png, 'base64')
  console.log('salvo:', nome)
}

async function enviar(driver, texto) {
  const antes = await driver.executeScript("return document.querySelectorAll('[data-testid=\"chat-msg-bot\"]').length")
  await preencher(driver, '[data-testid="chat-input"]', texto)
  await clicar(driver, '[data-testid="chat-send"]')
  await driver.wait(async () => {
    const depois = await driver.executeScript("return document.querySelectorAll('[data-testid=\"chat-msg-bot\"]').length")
    const dig = await driver.findElements(By.css('[data-testid="chat-carregando"]'))
    return depois > antes && dig.length === 0
  }, TIMEOUT)
  await driver.sleep(300)
}

const driver = await novoDriver()
try {
  // 1) Chat da Beatriz com recomendação
  await logar(driver, 'beatriz@teste.com')
  await driver.get(`${BASE}/?chat=1`)
  await esperaVisivel(driver, By.css('[data-testid="chat-panel"]'))
  await enviar(driver, 'algo elegante para um casamento')
  await salvarEl(driver, '[data-testid="chat-panel"]', '21_chatbot_beatriz.png')

  // 2) Mesma conversa após avaliar a resposta (feedback registrado)
  await clicar(driver, '[data-testid="chat-util"]')
  await esperaVisivel(driver, By.css('[data-testid="chat-feedback-ok"]'))
  await driver.sleep(200)
  await salvarEl(driver, '[data-testid="chat-panel"]', '23_chatbot_feedback.png')

  // 3) Chat do Carlos (recomendação distinta)
  await logar(driver, 'carlos@teste.com')
  await driver.get(`${BASE}/?chat=1`)
  await esperaVisivel(driver, By.css('[data-testid="chat-panel"]'))
  await enviar(driver, 'o que você recomenda para mim?')
  await salvarEl(driver, '[data-testid="chat-panel"]', '24_chatbot_carlos.png')

  // 4) Preferências do cliente
  await driver.get(`${BASE}/conta?aba=preferencias`)
  await salvarEl(driver, '[data-testid="pref-painel"]', '22_chatbot_preferencias.png')
} finally {
  await driver.quit()
}

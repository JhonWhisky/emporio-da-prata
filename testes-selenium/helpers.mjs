// Utilitários para os testes Selenium do CRUD de Cliente.
import { Builder, By, until } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

// Captura a tela ao final de cada teste (para a evidência no PPT) — só com SHOT=1.
// Salva em prototipos_vendas/t_<prefix>_NN.png na ordem dos testes.
const _OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../prototipos_vendas')
const _cont = {}
export async function shotTeste(driver, prefix) {
  _cont[prefix] = (_cont[prefix] || 0) + 1
  const n = String(_cont[prefix]).padStart(2, '0')
  try { fs.writeFileSync(resolve(_OUT, `t_${prefix}_${n}.png`), await driver.takeScreenshot(), 'base64') } catch { /* ignore */ }
}

export const BASE = process.env.APP_URL || 'http://localhost:5173/admin/clientes'
export const TIMEOUT = 12000
// Câmera lenta (ms) para acompanhar os testes no navegador: SLOW=350 npm test
const SLOW = Number(process.env.SLOW || 0)
const pace = (driver) => (SLOW ? driver.sleep(SLOW) : Promise.resolve())

export async function novoDriver() {
  const options = new chrome.Options()
  if (process.env.HEADED !== '1') options.addArguments('--headless=new')
  options.addArguments('--window-size=1280,1000', '--no-sandbox', '--disable-gpu', '--lang=pt-BR')
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build()
  await driver.manage().setTimeouts({ implicit: 0 })
  return driver
}

export const espera = (driver, locator) =>
  driver.wait(until.elementLocated(locator), TIMEOUT)

export async function esperaVisivel(driver, locator) {
  const el = await espera(driver, locator)
  await driver.wait(until.elementIsVisible(el), TIMEOUT)
  return el
}

// Preenche um input/select controlado pelo React de forma robusta
// (usa o setter nativo + dispara os eventos que o React escuta).
export async function preencher(driver, css, valor) {
  const el = await espera(driver, By.css(css))
  await driver.executeScript(`
    const el = arguments[0], val = arguments[1];
    const proto = el.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  `, el, valor)
  await pace(driver)
}

export const clicar = async (driver, css) => {
  const el = await esperaVisivel(driver, By.css(css))
  await driver.wait(until.elementIsEnabled(el), TIMEOUT)
  // Clique via JS no próprio elemento: evita resvalar em overlays/backdrop
  // (o Modal fecha ao clicar no fundo) e é determinístico.
  await driver.executeScript('arguments[0].click()', el)
  await pace(driver)
}

// Retorna o <tr> de um cliente pelo nome (atributo data-nome).
export function linhaPorNome(driver, nome) {
  return espera(driver, By.css(`#tabela-clientes tbody tr[data-nome="${nome}"]`))
}

export async function existeLinha(driver, nome) {
  const els = await driver.findElements(By.css(`#tabela-clientes tbody tr[data-nome="${nome}"]`))
  return els.length > 0
}

// Texto do toast de feedback (aguarda aparecer).
export async function textoToast(driver) {
  const el = await esperaVisivel(driver, By.css('#toast'))
  return el.getText()
}

// Aguarda um toast cujo texto corresponda ao padrão (evita ler um toast antigo).
export async function esperarToast(driver, regex) {
  await driver.wait(async () => {
    const els = await driver.findElements(By.css('#toast'))
    if (!els.length) return false
    const txt = await els[0].getText().catch(() => '')
    return regex.test(txt)
  }, TIMEOUT, `toast esperado (${regex}) não apareceu`)
}

// Clica em um WebElement já localizado (via JS, determinístico).
export const clicarEl = async (driver, el) => {
  await driver.wait(until.elementIsEnabled(el), TIMEOUT)
  await driver.executeScript('arguments[0].click()', el)
  await pace(driver)
}

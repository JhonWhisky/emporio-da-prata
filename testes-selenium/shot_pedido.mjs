import { novoDriver } from './helpers.mjs'
import { By, until } from 'selenium-webdriver'
import { writeFileSync } from 'node:fs'
const d = await novoDriver()
try {
  await d.manage().window().setRect({ width: 1200, height: 1700 })
  await d.get('http://localhost:5173/pedido')
  await d.wait(until.elementLocated(By.css('#tabela-produtos')), 10000)
  await new Promise(r=>setTimeout(r,1200))
  writeFileSync('../prototipos_vendas/06_criar_pedido.png', await d.takeScreenshot(), 'base64')
  const nProd = (await d.findElements(By.css('#tabela-produtos tbody tr'))).length
  const cli = await d.findElement(By.css('.muted')).getText().catch(()=> '')
  console.log('render OK | produtos:', nProd, '| info:', cli.slice(0,50))
} catch(e){ console.log('ERRO:', e.message) } finally { await d.quit() }

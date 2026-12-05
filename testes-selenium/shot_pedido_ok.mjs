import { novoDriver, preencher, clicar, espera, esperaVisivel } from './helpers.mjs'
import { By } from 'selenium-webdriver'
import { writeFileSync } from 'node:fs'
const d = await novoDriver()
try {
  await d.manage().window().setRect({ width: 1200, height: 1700 })
  await d.get('http://localhost:5173/pedido')
  await espera(d, By.css('#tabela-produtos tbody tr'))
  // adiciona 2 itens
  for (const nome of ['Brinco Argola Prata 925','Anel Solitário Prata 925']) {
    const row = await d.findElement(By.css(`tr[data-nome="${nome}"]`))
    await d.executeScript('arguments[0].click()', await row.findElement(By.css('.prod-add')))
  }
  await esperaVisivel(d, By.css('[data-testid="cart-1"]'))
  await new Promise(r=>setTimeout(r,500))
  const total = Number((await d.findElement(By.css('#resumo-total')).getText()).replace('R$','').trim().replace(/\./g,'').replace(',','.'))
  await preencher(d, '[data-testid="cartao-0"] .cart-valor', String(total))
  await new Promise(r=>setTimeout(r,300))
  writeFileSync('../prototipos_vendas/07_pedido_preenchido.png', await d.takeScreenshot(), 'base64')
  await clicar(d, '#btn-finalizar')
  await esperaVisivel(d, By.css('#pedido-status'))
  await new Promise(r=>setTimeout(r,500))
  // rola até o resultado
  await d.executeScript("document.querySelector('#pedido-resultado').scrollIntoView()")
  await new Promise(r=>setTimeout(r,400))
  writeFileSync('../prototipos_vendas/08_pedido_criado.png', await d.takeScreenshot(), 'base64')
  const st = await d.findElement(By.css('#pedido-status')).getText()
  console.log('pedido criado, status:', st)
} catch(e){ console.log('ERRO:', e.message) } finally { await d.quit() }

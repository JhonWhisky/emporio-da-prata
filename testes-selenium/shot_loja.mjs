import { novoDriver, espera, esperaVisivel, preencher, clicar } from './helpers.mjs'
import { By } from 'selenium-webdriver'
import { writeFileSync } from 'node:fs'
const BASE='http://localhost:5173', OUT='../prototipos_vendas'
const d = await novoDriver()
const shot=async(n,ms=700)=>{await new Promise(r=>setTimeout(r,ms));writeFileSync(`${OUT}/${n}.png`, await d.takeScreenshot(),'base64')}
try {
  await d.manage().window().setRect({width:1280,height:1400})
  // login
  await d.get(`${BASE}/login`); await esperaVisivel(d,By.css('#login-email'))
  await preencher(d,'#login-email','ana@teste.com'); await preencher(d,'#login-senha','Senha@123')
  await clicar(d,'#btn-login'); await espera(d,By.css('[data-testid^="produto-"]'))
  await shot('09_loja_catalogo')
  // add 2 produtos
  for(const nome of ['Brinco Argola Prata 925','Anel Solitário Zircônia']){
    await d.executeScript('arguments[0].click()', await d.findElement(By.css(`[data-nome="${nome}"] .prod-add`)))
  }
  await clicar(d,'.cart-pill'); await espera(d,By.css('#btn-checkout'))
  await shot('10_loja_carrinho')
  await clicar(d,'#btn-checkout'); await esperaVisivel(d,By.css('#btn-finalizar'))
  await new Promise(r=>setTimeout(r,600))
  const total=Number((await d.findElement(By.css('#resumo-total')).getText()).replace('R$','').trim().replace(/\./g,'').replace(',','.'))
  await preencher(d,'[data-testid="cartao-0"] .cart-valor',String(total))
  await clicar(d,'#btn-finalizar'); await esperaVisivel(d,By.css('#pedido-status'))
  await new Promise(r=>setTimeout(r,500))
  await d.executeScript("document.querySelector('#pedido-resultado').scrollIntoView()")
  await shot('11_loja_pedido_criado')
  console.log('status:', await d.findElement(By.css('#pedido-status')).getText())
} catch(e){console.log('ERRO:',e.message)} finally{await d.quit()}

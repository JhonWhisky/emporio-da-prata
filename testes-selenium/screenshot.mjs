import { novoDriver, BASE, espera, esperaVisivel, preencher } from './helpers.mjs'
import { By } from 'selenium-webdriver'
import { writeFileSync } from 'node:fs'
const OUT = '../apresentacao_prints/crud'
const d = await novoDriver()
const shot = async (nome) => { writeFileSync(`${OUT}/${nome}.png`, await d.takeScreenshot(), 'base64') }
try {
  await d.get(BASE)
  await espera(d, By.css('#tabela-clientes tbody tr'))
  await new Promise(r => setTimeout(r, 700))
  await shot('01_lista_clientes')

  // Formulário de cadastro com endereço e cartão
  await d.findElement(By.css('#btn-novo')).click()
  await esperaVisivel(d, By.css('#f-nome'))
  await preencher(d, '#f-nome', 'Maria Exemplo')
  await preencher(d, '#f-cpf', '12345678909')
  await preencher(d, '#f-email', 'maria@exemplo.com')
  await preencher(d, '#f-telefone', '(11) 90000-0000')
  await preencher(d, '[data-testid="end-0"] .end-identificacao', 'Casa')
  await preencher(d, '[data-testid="end-0"] .end-logradouro', 'das Flores')
  await new Promise(r => setTimeout(r, 300))
  await shot('02_form_endereco_cartao')
  console.log('screenshots salvos em', OUT)
} finally { await d.quit() }

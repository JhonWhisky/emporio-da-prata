// Captura telas representativas das suítes (CRUD, Pedido, Vendas) para o PPT.
// Requer backend (:3333) + frontend (:5173) no ar e banco populado.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { By, until } from 'selenium-webdriver'
import { novoDriver, TIMEOUT, espera, esperaVisivel, preencher, clicar } from './helpers.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE = 'http://localhost:5173'
const OUT = resolve(__dirname, '../prototipos_vendas')
const d = await novoDriver()
const shot = async (nome) => { fs.writeFileSync(resolve(OUT, nome), await d.takeScreenshot(), 'base64'); console.log('salvo:', nome) }
const parseMoney = (s) => Number(String(s).replace('R$', '').trim().replace(/\./g, '').replace(',', '.'))
const limpar = async () => { await d.get(BASE); await d.executeScript('localStorage.clear()') }

async function login(email) {
  await d.get(`${BASE}/login`)
  await esperaVisivel(d, By.css('#login-email'))
  await preencher(d, '#login-email', email)
  await preencher(d, '#login-senha', 'Senha@123')
  await clicar(d, '#btn-login')
  await d.wait(async () => { const u = await d.executeScript("return localStorage.getItem('emporio_usuario')"); return !!u && u.includes(email) }, TIMEOUT)
}

try {
  // ===================== CRUD de Clientes =====================
  await limpar()
  await d.get(`${BASE}/admin/clientes`)
  await espera(d, By.css('#tabela-clientes tbody tr'))
  await d.sleep(400)
  await shot('30_crud_lista.png')

  // Validação (campos obrigatórios / senha / CPF)
  await clicar(d, '#btn-novo')
  await esperaVisivel(d, By.css('#f-nome'))
  await clicar(d, '#btn-salvar')
  await esperaVisivel(d, By.css('[data-testid="erro-nome"]'))
  await d.sleep(300)
  await shot('32_crud_validacao.png')

  // Cadastro preenchido
  await preencher(d, '#f-nome', 'João da Silva Teste')
  await preencher(d, '#f-genero', 'Masculino')
  await preencher(d, '#f-nascimento', '1992-05-20')
  await preencher(d, '#f-cpf', '529.982.247-25')
  await preencher(d, '#f-telefone', '(11) 91234-5678')
  await preencher(d, '#f-email', 'joao.teste@email.com')
  await preencher(d, '#f-senha', 'Senha@123')
  await preencher(d, '#f-senha2', 'Senha@123')
  await d.sleep(300)
  await shot('31_crud_cadastro.png')

  // ===================== Criação de Pedido =====================
  await limpar()
  await login('ana@teste.com')
  await espera(d, By.css('[data-testid^="produto-"]'))
  for (const nome of ['Brinco Argola Prata 925', 'Anel Solitário Zircônia']) {
    const el = await espera(d, By.css(`[data-nome="${nome}"] .prod-add`))
    await d.executeScript('arguments[0].click()', el)
  }
  await clicar(d, '.cart-pill')
  await espera(d, By.css('#btn-checkout'))
  await d.sleep(400)
  await shot('33_pedido_carrinho.png')

  await clicar(d, '#btn-checkout')
  await esperaVisivel(d, By.css('#btn-finalizar'))
  await d.wait(async () => parseMoney(await d.findElement(By.css('#resumo-total')).getText()) > 0, TIMEOUT)
  const total = parseMoney(await d.findElement(By.css('#resumo-total')).getText())
  await preencher(d, '[data-testid="cartao-0"] .cart-valor', String(total))
  await d.sleep(300)
  await shot('34_pedido_checkout.png')

  await clicar(d, '#btn-finalizar')
  await esperaVisivel(d, By.css('#pedido-status'))
  await d.sleep(400)
  await shot('35_pedido_criado.png')

  // ===================== Gestão de Vendas =====================
  await d.get(`${BASE}/admin/pedidos`)
  await espera(d, By.css('#tabela-pedidos tbody tr'))
  await d.sleep(400)
  await shot('36_vendas_admin.png')

  // Visão do cliente: Meus pedidos (status + solicitar troca)
  await login('carlos@teste.com')
  await d.get(`${BASE}/conta?aba=pedidos`)
  await esperaVisivel(d, By.css('.cart-list, .card'))
  await d.sleep(500)
  await shot('37_vendas_meus_pedidos.png')
} finally {
  await d.quit()
}

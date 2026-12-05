// Captura a TELA-CHAVE de cada teste do CRUD de Cliente (modais com erros, lista,
// inativação, exclusão) — prints distintos para a evidência no PPT.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { execSync } from 'node:child_process'
import { By } from 'selenium-webdriver'
import { novoDriver, TIMEOUT, espera, esperaVisivel, preencher, clicar, clicarEl, linhaPorNome } from './helpers.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(__dirname, '../prototipos_vendas')
const BASE = 'http://localhost:5173/admin/clientes'
const ENDERECO = { identificacao: 'Casa', tipoResidencia: 'Própria', tipoLogradouro: 'Rua', logradouro: 'das Flores', numero: '123', bairro: 'Centro', cep: '01000000', cidade: 'São Paulo', estado: 'SP', pais: 'Brasil' }
const CARTAO = { numero: '4111111111111111', nomeImpresso: 'JOAO TESTE', codSeguranca: '123' }

execSync('npm run seed', { cwd: resolve(__dirname, '../backend'), stdio: 'ignore' })
const d = await novoDriver()
const shot = async (n) => { await d.sleep(250); fs.writeFileSync(resolve(OUT, `t_crud_${String(n).padStart(2, '0')}.png`), await d.takeScreenshot(), 'base64'); console.log('t_crud_%s', String(n).padStart(2, '0')) }

async function abrir() { await clicar(d, '#btn-novo'); await esperaVisivel(d, By.css('#f-nome')) }
async function fill(o) { const m = { nome: '#f-nome', genero: '#f-genero', nascimento: '#f-nascimento', cpf: '#f-cpf', telefone: '#f-telefone', email: '#f-email', senha: '#f-senha', senha2: '#f-senha2' }; for (const [k, css] of Object.entries(m)) if (o[k] !== undefined) await preencher(d, css, o[k]) }
async function endereco() { for (const [k, v] of Object.entries(ENDERECO)) await preencher(d, `[data-testid="end-0"] .end-${k}`, v) }
async function salvar() { await clicar(d, '#btn-salvar') }
async function fechar() { const b = await d.findElements(By.xpath("//button[normalize-space()='Cancelar']")); if (b.length) await clicarEl(d, b[0]); await d.sleep(200) }

try {
  await d.get(BASE); await espera(d, By.css('#tabela-clientes tbody tr'))
  await shot(1)                                                         // 1. Listagem

  await preencher(d, '#busca', 'carlos'); await d.sleep(400); await shot(2); await preencher(d, '#busca', '') // 2. Consulta com filtro

  await abrir(); await salvar(); await esperaVisivel(d, By.css('[data-testid="erro-nome"]')); await shot(3); await fechar() // 3. Obrigatórios

  await abrir(); await fill({ nome: 'Teste Senha', genero: 'Masculino', nascimento: '2000-01-01', cpf: '12345678909', telefone: '(11) 90000-0000', email: 's@t.com', senha: '123', senha2: '456' }); await salvar(); await esperaVisivel(d, By.css('[data-testid="erro-senha"]')); await shot(4); await fechar() // 4. Senha fraca/divergente

  await abrir(); await fill({ nome: 'Teste CPF', genero: 'Feminino', nascimento: '2000-01-01', cpf: '11122233300', telefone: '(11) 90000-0000', email: 'c@t.com', senha: 'Senha@123', senha2: 'Senha@123' }); await salvar(); await esperaVisivel(d, By.css('[data-testid="erro-cpf"]')); await shot(5); await fechar() // 5. CPF inválido

  await abrir(); await fill({ nome: 'Teste Endereço', genero: 'Masculino', nascimento: '2000-01-01', cpf: '39053344705', telefone: '(11) 90000-0000', email: 'e@t.com', senha: 'Senha@123', senha2: 'Senha@123' }); await salvar(); await esperaVisivel(d, By.css('[data-testid="erro-enderecos"]')); await shot(6); await fechar() // 6. Endereço obrigatório

  await abrir(); await fill({ nome: 'Teste Cartão', genero: 'Feminino', nascimento: '2000-01-01', cpf: '64082739556', telefone: '(11) 90000-0000', email: 'ca@t.com', senha: 'Senha@123', senha2: 'Senha@123' }); await endereco(); await clicar(d, '#add-cartao'); await esperaVisivel(d, By.css('[data-testid="cart-0"]')); await preencher(d, '[data-testid="cart-0"] .cart-numero', '4111'); await salvar(); await esperaVisivel(d, By.css('[data-testid="erro-cartoes"]')); await shot(7); await fechar() // 7. Cartão incompleto

  await abrir(); await fill({ nome: 'João Selenium Teste', genero: 'Masculino', nascimento: '1999-09-09', cpf: '12345678909', telefone: '(11) 91234-5678', email: 'joao.selenium@teste.com', senha: 'Senha@123', senha2: 'Senha@123' }); await endereco(); await clicar(d, '#add-cartao'); await esperaVisivel(d, By.css('[data-testid="cart-0"]')); for (const [k, v] of Object.entries(CARTAO)) await preencher(d, `[data-testid="cart-0"] .cart-${k}`, v); await d.executeScript('document.querySelector("#f-nome").scrollIntoView()'); await shot(8); await fechar() // 8. Cadastro válido (formulário completo)

  await abrir(); await fill({ nome: 'Ana Clone', genero: 'Feminino', nascimento: '1990-01-01', cpf: '52998224725', telefone: '(11) 90000-0000', email: 'ana.clone@teste.com', senha: 'Senha@123', senha2: 'Senha@123' }); await endereco(); await salvar(); await esperaVisivel(d, By.css('[data-testid="erro-cpf"]')); await shot(9); await fechar() // 9. CPF duplicado

  { const l = await linhaPorNome(d, 'Carlos Eduardo Lima'); await clicarEl(d, await l.findElement(By.css('.act-editar'))); await esperaVisivel(d, By.css('#f-nome')); await preencher(d, '#f-nome', 'Carlos Eduardo Lima Jr'); await shot(10); await fechar() } // 10. Alteração (edição)

  { const l = await linhaPorNome(d, 'Carlos Eduardo Lima'); await clicarEl(d, await l.findElement(By.css('.act-senha'))); await esperaVisivel(d, By.css('#s-senha')); await preencher(d, '#s-senha', '123'); await preencher(d, '#s-senha2', '123'); await clicar(d, '#btn-salvar-senha'); await esperaVisivel(d, By.css('[data-testid="erro-s-senha"]')); await shot(11); await fechar() } // 11. Alterar apenas a senha

  { const l = await linhaPorNome(d, 'Carlos Eduardo Lima'); await clicarEl(d, await l.findElement(By.css('.act-ativo'))); await d.sleep(500); await shot(12) } // 12. inativação → status Inativo (sem excluir)

  { const l = await linhaPorNome(d, 'Ana Beatriz Souza'); await clicarEl(d, await l.findElement(By.css('.act-excluir'))); await esperaVisivel(d, By.css('#btn-confirmar-excluir')); await shot(13); const b = await d.findElements(By.xpath("//button[normalize-space()='Cancelar']")); if (b.length) await clicarEl(d, b[0]) } // 13. Inativar × excluir (confirmação)
} finally {
  await d.quit()
}

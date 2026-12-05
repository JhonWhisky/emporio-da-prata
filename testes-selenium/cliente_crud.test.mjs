// ============================================================================
//  Testes automatizados de interface (Selenium) — CRUD de Cliente
//  Empório da Prata · Cada teste indica o RF/RN/RNF que valida.
// ============================================================================
import test, { before, after, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { By } from 'selenium-webdriver'
import {
  novoDriver, BASE, TIMEOUT, espera, esperaVisivel, preencher, clicar,
  linhaPorNome, existeLinha, esperarToast, clicarEl, shotTeste,
} from './helpers.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
let driver

// Endereço/cartão de exemplo (completos).
const ENDERECO = {
  identificacao: 'Casa', tipoResidencia: 'Própria', tipoLogradouro: 'Rua',
  logradouro: 'das Flores', numero: '123', bairro: 'Centro', cep: '01000000',
  cidade: 'São Paulo', estado: 'SP', pais: 'Brasil',
}
const CARTAO = { numero: '4111111111111111', nomeImpresso: 'JOAO TESTE', codSeguranca: '123' }

before(async () => {
  execSync('npm run seed', { cwd: resolve(__dirname, '../backend'), stdio: 'ignore' })
  driver = await novoDriver()
  await driver.get(BASE)
  await espera(driver, By.css('#tabela-clientes tbody tr'))
})

after(async () => { if (driver) await driver.quit() })
afterEach(async () => { if (process.env.SHOT && driver) await shotTeste(driver, 'crud') })

async function abrirNovoEPreencher(dados) {
  await clicar(driver, '#btn-novo')
  await esperaVisivel(driver, By.css('#f-nome'))
  const map = { nome: '#f-nome', genero: '#f-genero', nascimento: '#f-nascimento',
    cpf: '#f-cpf', telefone: '#f-telefone', email: '#f-email', senha: '#f-senha', senha2: '#f-senha2' }
  for (const [k, css] of Object.entries(map)) {
    if (dados[k] !== undefined) await preencher(driver, css, dados[k])
  }
}

async function preencherEndereco(i, d, tipo) {
  const base = `[data-testid="end-${i}"] `
  if (tipo) await preencher(driver, base + '.end-tipo', tipo)
  for (const [k, v] of Object.entries(d)) await preencher(driver, base + '.end-' + k, v)
}

async function preencherCartao(i, d) {
  const base = `[data-testid="cart-${i}"] `
  for (const [k, v] of Object.entries(d)) await preencher(driver, base + '.cart-' + k, v)
}

async function fecharModalSeAberto() {
  const modais = await driver.findElements(By.css('#f-nome, #s-senha'))
  if (modais.length) {
    const btns = await driver.findElements(By.xpath("//button[normalize-space()='Cancelar']"))
    if (btns.length) await btns[btns.length - 1].click()
  }
}

// ---------------------------------------------------------------------------
test('RF0024 — a listagem carrega os clientes vindos da API', async () => {
  await driver.get(BASE)
  await espera(driver, By.css('#tabela-clientes tbody tr'))
  assert.ok(await existeLinha(driver, 'Ana Beatriz Souza'))
  assert.ok(await existeLinha(driver, 'Carlos Eduardo Lima'))
})

// ---------------------------------------------------------------------------
test('RF0024 — a consulta com filtro (busca) retorna apenas o correspondente', async () => {
  await preencher(driver, '#busca', 'carlos')
  await driver.wait(async () => (await driver.findElements(By.css('#tabela-clientes tbody tr'))).length === 1, TIMEOUT)
  assert.ok(await existeLinha(driver, 'Carlos Eduardo Lima'))
  assert.ok(!(await existeLinha(driver, 'Ana Beatriz Souza')))
  await preencher(driver, '#busca', '')
  await driver.wait(async () => (await driver.findElements(By.css('#tabela-clientes tbody tr'))).length >= 3, TIMEOUT)
})

// ---------------------------------------------------------------------------
test('RF0021 + RN0026 — cadastro sem dados obrigatórios exibe mensagens de erro', async () => {
  await abrirNovoEPreencher({})
  await clicar(driver, '#btn-salvar')
  await esperaVisivel(driver, By.css('[data-testid="erro-nome"]'))
  assert.match(await driver.findElement(By.css('[data-testid="erro-nome"]')).getText(), /Informe o nome/i)
  await fecharModalSeAberto()
})

// ---------------------------------------------------------------------------
test('RNF0031/RNF0032 — senha fraca e confirmação divergente são rejeitadas', async () => {
  await abrirNovoEPreencher({
    nome: 'Teste Senha', genero: 'Outro', nascimento: '2001-05-05',
    cpf: '12345678909', telefone: '(11) 90000-0000', email: 'senha@teste.com', senha: '123', senha2: '456',
  })
  await clicar(driver, '#btn-salvar')
  await esperaVisivel(driver, By.css('[data-testid="erro-senha"]'))
  assert.match(await driver.findElement(By.css('[data-testid="erro-senha"]')).getText(), /Senha fraca/i)
  assert.ok((await driver.findElements(By.css('[data-testid="erro-senha2"]'))).length > 0)
  await fecharModalSeAberto()
})

// ---------------------------------------------------------------------------
test('Validação de formato — CPF inválido é rejeitado', async () => {
  await abrirNovoEPreencher({
    nome: 'Cpf Ruim', genero: 'Outro', nascimento: '2001-05-05',
    cpf: '11111111111', telefone: '(11) 90000-0000', email: 'cpfruim@teste.com', senha: 'Senha@123', senha2: 'Senha@123',
  })
  await clicar(driver, '#btn-salvar')
  await esperaVisivel(driver, By.css('[data-testid="erro-cpf"]'))
  assert.match(await driver.findElement(By.css('[data-testid="erro-cpf"]')).getText(), /CPF inválido/i)
  await fecharModalSeAberto()
})

// ---------------------------------------------------------------------------
test('RN0021/RN0022 — exige endereço de entrega e de cobrança', async () => {
  await abrirNovoEPreencher({
    nome: 'Sem Cobranca', genero: 'Outro', nascimento: '2001-05-05',
    cpf: '12345678909', telefone: '(11) 90000-0000', email: 'semcob@teste.com', senha: 'Senha@123', senha2: 'Senha@123',
  })
  await preencherEndereco(0, ENDERECO, 'entrega') // só entrega → falta cobrança
  await clicar(driver, '#btn-salvar')
  await esperaVisivel(driver, By.css('[data-testid="erro-enderecos"]'))
  assert.match(await driver.findElement(By.css('[data-testid="erro-enderecos"]')).getText(), /entrega e (um de )?cobran/i)
  await fecharModalSeAberto()
})

// ---------------------------------------------------------------------------
test('RN0024 — cartão com dados incompletos é rejeitado', async () => {
  await abrirNovoEPreencher({
    nome: 'Cartao Ruim', genero: 'Outro', nascimento: '2001-05-05',
    cpf: '12345678909', telefone: '(11) 90000-0000', email: 'cartaoruim@teste.com', senha: 'Senha@123', senha2: 'Senha@123',
  })
  await preencherEndereco(0, ENDERECO) // endereço ok (tipo 'ambos' por padrão)
  await clicar(driver, '#add-cartao')
  await esperaVisivel(driver, By.css('[data-testid="cart-0"]'))
  await preencherCartao(0, { numero: '4111', nomeImpresso: '', codSeguranca: '' }) // incompleto
  await clicar(driver, '#btn-salvar')
  await esperaVisivel(driver, By.css('[data-testid="erro-cartoes"]'))
  assert.match(await driver.findElement(By.css('[data-testid="erro-cartoes"]')).getText(), /cart/i)
  await fecharModalSeAberto()
})

// ---------------------------------------------------------------------------
test('RF0021 + RF0026 + RF0027 — cadastro válido com endereço e cartão inclui na listagem', async () => {
  await abrirNovoEPreencher({
    nome: 'João Selenium Teste', genero: 'Masculino', nascimento: '1999-09-09',
    cpf: '12345678909', telefone: '(11) 91234-5678', email: 'joao.selenium@teste.com', senha: 'Senha@123', senha2: 'Senha@123',
  })
  await preencherEndereco(0, ENDERECO) // tipo 'ambos' cobre entrega+cobrança
  await clicar(driver, '#add-cartao')
  await esperaVisivel(driver, By.css('[data-testid="cart-0"]'))
  await preencherCartao(0, CARTAO) // bandeira 'Visa' (padrão, RN0025)
  await clicar(driver, '#btn-salvar')
  await esperarToast(driver, /cadastrado com sucesso/i)
  await driver.wait(() => existeLinha(driver, 'João Selenium Teste'), TIMEOUT)
})

// ---------------------------------------------------------------------------
test('Cadastro único — CPF já cadastrado é rejeitado', async () => {
  await abrirNovoEPreencher({
    nome: 'Ana Clone', genero: 'Feminino', nascimento: '1990-01-01',
    cpf: '52998224725', telefone: '(11) 90000-0000', email: 'ana.clone@teste.com', senha: 'Senha@123', senha2: 'Senha@123',
  })
  await preencherEndereco(0, ENDERECO) // endereço válido p/ chegar à checagem de unicidade
  await clicar(driver, '#btn-salvar')
  await esperaVisivel(driver, By.css('[data-testid="erro-cpf"]'))
  assert.match(await driver.findElement(By.css('[data-testid="erro-cpf"]')).getText(), /já cadastrado/i)
  await fecharModalSeAberto()
})

// ---------------------------------------------------------------------------
test('RF0022 — alteração de cliente reflete na listagem', async () => {
  const linha = await linhaPorNome(driver, 'Carlos Eduardo Lima')
  await clicarEl(driver, await linha.findElement(By.css('.act-editar')))
  await esperaVisivel(driver, By.css('#f-nome'))
  await preencher(driver, '#f-nome', 'Carlos Eduardo Lima Jr')
  await clicar(driver, '#btn-salvar')
  await esperarToast(driver, /alterado com sucesso/i)
  await driver.wait(() => existeLinha(driver, 'Carlos Eduardo Lima Jr'), TIMEOUT)
})

// ---------------------------------------------------------------------------
test('RF0028 — alteração apenas de senha (senha fraca rejeitada, depois válida)', async () => {
  const linha = await linhaPorNome(driver, 'Carlos Eduardo Lima Jr')
  await clicarEl(driver, await linha.findElement(By.css('.act-senha')))
  await esperaVisivel(driver, By.css('#s-senha'))
  await preencher(driver, '#s-senha', '123')
  await preencher(driver, '#s-senha2', '123')
  await clicar(driver, '#btn-salvar-senha')
  await esperaVisivel(driver, By.css('[data-testid="erro-s-senha"]'))
  // agora senha válida (aguarda o React recompor antes do submit)
  await preencher(driver, '#s-senha', 'NovaSenha@123')
  await preencher(driver, '#s-senha2', 'NovaSenha@123')
  await driver.sleep(250)
  await clicar(driver, '#btn-salvar-senha')
  await esperarToast(driver, /senha .* alterada/i)
})

// ---------------------------------------------------------------------------
test('RF0023 — inativação altera o status para Inativo (sem excluir)', async () => {
  const linha = await linhaPorNome(driver, 'João Selenium Teste')
  const id = (await linha.getAttribute('data-testid')).replace('cliente-', '')
  await clicarEl(driver, await linha.findElement(By.css('.act-ativo')))
  await driver.wait(async () => {
    const badge = await driver.findElements(By.css(`[data-testid="status-${id}"]`))
    return badge.length && (await badge[0].getText()) === 'Inativo'
  }, TIMEOUT)
  assert.ok(await existeLinha(driver, 'João Selenium Teste'))
})

// ---------------------------------------------------------------------------
test('Distinção inativar × excluir — não exclui cliente ativo; exclui após inativar', async () => {
  const linhaAtiva = await linhaPorNome(driver, 'Ana Beatriz Souza')
  await clicarEl(driver, await linhaAtiva.findElement(By.css('.act-excluir')))
  await clicar(driver, '#btn-confirmar-excluir')
  await esperarToast(driver, /não é possível excluir um cliente ativo/i)
  assert.ok(await existeLinha(driver, 'Ana Beatriz Souza'))

  const linha2 = await linhaPorNome(driver, 'Ana Beatriz Souza')
  await clicarEl(driver, await linha2.findElement(By.css('.act-ativo')))
  await driver.wait(async () => {
    const l = await driver.findElements(By.css('tr[data-nome="Ana Beatriz Souza"] [data-testid^="status-"]'))
    return l.length && (await l[0].getText()) === 'Inativo'
  }, TIMEOUT)

  const linha3 = await linhaPorNome(driver, 'Ana Beatriz Souza')
  await clicarEl(driver, await linha3.findElement(By.css('.act-excluir')))
  await clicar(driver, '#btn-confirmar-excluir')
  await esperarToast(driver, /excluído definitivamente/i)
  await driver.wait(async () => !(await existeLinha(driver, 'Ana Beatriz Souza')), TIMEOUT)
})

// ============================================================================
//  Regras adicionais do domínio de Clientes (verificação via API).
// ============================================================================
const API_CLI = 'http://localhost:3333/api'
const patch = (p, body) => fetch(`${API_CLI}${p}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }).then((r) => r.json().then((j) => ({ status: r.status, body: j })))
const getCli = (id) => fetch(`${API_CLI}/clientes/${id}`).then((r) => r.json())

// ---------------------------------------------------------------------------
test('RN0027 — ranking é recalculado conforme o perfil de compra do cliente', async () => {
  // Carlos (id 2) concentra o histórico de compras ENTREGUE → ranking máximo.
  const carlos = (await patch('/clientes/2/ranking')).body
  assert.ok(carlos.totalCompras > 3000, `Carlos deveria ter alto volume de compras (R$ ${carlos.totalCompras})`)
  assert.equal(carlos.ranking, 5, 'perfil de alto volume → ranking 5 (RN0027)')
  // Mariana (id 3) não possui compras → ranking mínimo.
  const mariana = (await patch('/clientes/3/ranking')).body
  assert.equal(mariana.totalCompras, 0)
  assert.equal(mariana.ranking, 1, 'sem compras → ranking 1 (RN0027)')
})

// ---------------------------------------------------------------------------
test('RNF0034 — alteração apenas dos endereços não altera os demais dados', async () => {
  const antes = await getCli(2)
  const novos = [{
    tipo: 'ambos', identificacao: 'Novo Endereço', tipoResidencia: 'Casa', tipoLogradouro: 'Avenida',
    logradouro: 'Paulista', numero: '1000', bairro: 'Bela Vista', cep: '01310-100',
    cidade: 'São Paulo', estado: 'SP', pais: 'Brasil',
  }]
  const r = await patch('/clientes/2/enderecos', { enderecos: novos })
  assert.equal(r.status, 200)
  assert.equal(r.body.nome, antes.nome, 'o nome (e demais dados) não deve mudar')
  assert.equal(r.body.cpf, antes.cpf, 'o CPF não deve mudar')
  assert.ok(r.body.enderecos.some((e) => e.logradouro === 'Paulista'), 'endereço deve ter sido atualizado')
  // endereços que não cobrem entrega+cobrança são recusados (RN0021/0022)
  const invalido = await patch('/clientes/2/enderecos', { enderecos: [{ ...novos[0], tipo: 'entrega' }] })
  assert.equal(invalido.status, 400, 'sem endereço de cobrança deve ser recusado')
})

// Captura prints atualizados da Análise de Vendas (24 meses + filtro por dia).
// Saída em ../prototipos_vendas. Requer stack no ar (back 3333 + front 5173) e seed aplicado.
import { novoDriver, TIMEOUT, espera, esperaVisivel, preencher, clicar } from './helpers.mjs'
import { By } from 'selenium-webdriver'
import { writeFileSync } from 'node:fs'

const OUT = '../prototipos_vendas'
const BASE = 'http://localhost:5173'
const d = await novoDriver()
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const shot = async (nome) => { await pause(900); writeFileSync(`${OUT}/${nome}.png`, await d.takeScreenshot(), 'base64'); console.log('salvo', nome) }
const shotEl = async (nome, css) => { await pause(600); const el = await esperaVisivel(d, By.css(css)); writeFileSync(`${OUT}/${nome}.png`, await el.takeScreenshot(), 'base64'); console.log('salvo', nome) }

async function logar(email, senha = 'Senha@123') {
  await d.get(`${BASE}/login`)
  await esperaVisivel(d, By.css('#login-email'))
  await preencher(d, '#login-email', email)
  await preencher(d, '#login-senha', senha)
  await clicar(d, '#btn-login')
  await d.wait(async () => {
    const u = await d.executeScript("return localStorage.getItem('emporio_usuario')")
    return !!u && u.includes(email)
  }, TIMEOUT, 'login não persistiu')
}

try {
  await d.manage().window().setRect({ width: 1366, height: 940 })

  // 1) Tela do administrador — período padrão (últimos 24 meses) com o gráfico cheio.
  await logar('admin@teste.com')
  await d.get(`${BASE}/admin/analise`)
  await esperaVisivel(d, By.css('#analise-inicio'))
  await espera(d, By.css('#grafico-vendas polyline'))
  await shot('21_analise_24meses')

  // 2) Gráfico isolado, rolado à direita (meses recentes) — períodos longos / legendas fixas.
  await d.executeScript(`
    const g = document.querySelector('#grafico-vendas');
    let best = null, max = 0;
    g.querySelectorAll('*').forEach(e => { if (e.scrollWidth - e.clientWidth > max) { max = e.scrollWidth - e.clientWidth; best = e; } });
    if (best) best.scrollLeft = best.scrollWidth;
  `)
  await shotEl('22_analise_grafico_scroll', '#grafico-vendas')

  // 3) Acesso restrito — cliente comum (Ana) tentando abrir a análise.
  await logar('ana@teste.com')
  await d.get(`${BASE}/admin/analise`)
  await esperaVisivel(d, By.css('#analise-restrito'))
  await shot('23_analise_restrito')

  console.log('prints da análise salvos em', OUT)
} finally {
  await d.quit()
}

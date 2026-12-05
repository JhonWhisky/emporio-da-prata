import { novoDriver, espera } from './helpers.mjs'
import { By } from 'selenium-webdriver'
const d = await novoDriver()
try {
  // cria pedido via API (fetch) e abre admin
  await fetch('http://localhost:3333/api/pedidos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({clienteId:1,itens:[{produtoId:1,quantidade:1}],endereco:{modo:'existente',enderecoId:1},cupons:[],cartoes:[{modo:'existente',cartaoId:1,valor:67}]})})
  await d.get('http://localhost:5173/admin/pedidos')
  await espera(d, By.css('#tabela-pedidos tbody tr'))
  const linhas = await d.findElements(By.css('#tabela-pedidos tbody tr[data-testid]'))
  const st = linhas.length ? await d.findElement(By.css('[data-testid^="status-"]')).getText() : 'n/a'
  console.log('admin/pedidos render OK | linhas:', linhas.length, '| status1:', st)
} catch(e){ console.log('ERRO:', e.message) } finally { await d.quit() }

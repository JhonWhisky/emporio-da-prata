// Renderiza trechos dos arquivos de teste como IMAGEM (tema escuro), para o PPT.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { By } from 'selenium-webdriver'
import { novoDriver } from './helpers.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(__dirname, '../prototipos_vendas')

const ALVOS = [
  { file: 'cliente_crud.test.mjs', start: 66, end: 100, out: '40_cod_cliente_crud.png' },
  { file: 'criacao_pedido.test.mjs', start: 59, end: 96, out: '41_cod_criacao_pedido.png' },
  { file: 'gestao_vendas.test.mjs', start: 66, end: 108, out: '42_cod_gestao_vendas.png' },
  { file: 'chatbot_recomendacao.test.mjs', start: 87, end: 128, out: '43_cod_chatbot.png' },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function html(file, linhas, start) {
  const corpo = linhas.map((ln, i) => {
    const n = start + i
    const t = ln.trimStart()
    const comentario = t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')
    const cls = comentario ? 'com' : ''
    return `<div class="row"><span class="ln">${n}</span><span class="${cls}">${esc(ln) || ' '}</span></div>`
  }).join('')
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #1e1e2e; }
    #code { display: inline-block; padding: 22px 30px 26px; background: #1e1e2e; }
    .hdr { color: #89b4fa; font: 600 15px -apple-system, system-ui, sans-serif; margin: 0 0 14px 44px; }
    .row { font: 13px/1.55 Menlo, Consolas, monospace; white-space: pre; color: #cdd6f4; }
    .ln { color: #585b70; display: inline-block; width: 30px; text-align: right; margin-right: 16px; user-select: none; }
    .com { color: #7f849c; font-style: italic; }
  </style></head><body><div id="code">
    <div class="hdr">testes-selenium/${file}</div>${corpo}
  </div></body></html>`
}

const d = await novoDriver()
try {
  for (const a of ALVOS) {
    const todas = fs.readFileSync(resolve(__dirname, a.file), 'utf8').split('\n')
    const linhas = todas.slice(a.start - 1, a.end)
    const page = html(a.file, linhas, a.start)
    const tmp = resolve('/tmp', 'code_' + a.out.replace('.png', '.html'))
    fs.writeFileSync(tmp, page)
    await d.get('file://' + tmp)
    const el = await d.findElement(By.css('#code'))
    fs.writeFileSync(resolve(OUT, a.out), await el.takeScreenshot(), 'base64')
    console.log('salvo:', a.out)
  }
} finally {
  await d.quit()
}

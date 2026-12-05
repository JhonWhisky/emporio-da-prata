import { novoDriver } from './helpers.mjs'
import { By, until } from 'selenium-webdriver'
import { writeFileSync } from 'node:fs'
const OUT = '../prototipos_vendas'
const BASE = 'http://localhost:5173'
const d = await novoDriver()
const shot = async (nome, ms=1200) => { await new Promise(r=>setTimeout(r,ms)); writeFileSync(`${OUT}/${nome}.png`, await d.takeScreenshot(), 'base64') }
try {
  await d.manage().window().setRect({ width: 1280, height: 1400 })
  await d.get(`${BASE}/carrinho?demo=cliente`); await shot('01_carrinho')
  await d.get(`${BASE}/checkout?demo=cliente&etapa=1`); await shot('02_checkout_endereco')
  await d.get(`${BASE}/checkout?demo=cliente&etapa=2&demopay=1`); await shot('03_checkout_pagamento')
  await d.get(`${BASE}/conta?demo=cliente`); await shot('04_conta_compras')
  await d.get(`${BASE}/admin/vendas`); await shot('05_admin_vendas')
  console.log('protótipos salvos em', OUT)
} finally { await d.quit() }

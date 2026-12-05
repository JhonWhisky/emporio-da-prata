// Camada de Negócio — Criação de Pedido (caminho feliz).
// Concentra RF0031..RF0038 (escopo desta fase) e as RNs de pagamento.
import { pedidoRepository } from '../repositories/pedidoRepository.js'
import { clienteService } from './clienteService.js'
import { RegraNegocioError } from '../utils/errors.js'

// RN0025 — bandeiras aceitas; RN0023/RN0024 — composições obrigatórias.
const BANDEIRAS = ['Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard']
const CAMPOS_ENDERECO = ['identificacao', 'tipoResidencia', 'tipoLogradouro',
  'logradouro', 'numero', 'bairro', 'cep', 'cidade', 'estado', 'pais']
const CAMPOS_CARTAO = ['numero', 'nomeImpresso', 'bandeira', 'codSeguranca']
const MIN_CARTAO = 10.00

const round2 = (v) => Math.round((Number(v) + Number.EPSILON) * 100) / 100
const eq = (a, b) => Math.abs(round2(a) - round2(b)) < 0.005

// RF0034 — critério de frete adotado (o DRS não define a fórmula):
//   frete grátis para subtotais >= R$ 300,00; caso contrário,
//   base por região (SP = R$ 15,00; demais = R$ 25,00) + R$ 2,00 por item.
function calcularFrete(subtotal, estado, qtdTotal) {
  if (subtotal >= 300) return 0
  const base = (String(estado).toUpperCase() === 'SP') ? 15 : 25
  return round2(base + 2 * qtdTotal)
}

function enderecoTexto(e) {
  return `${e.tipoLogradouro || ''} ${e.logradouro}, ${e.numero} - ${e.bairro}, ${e.cidade}/${e.estado}, CEP ${e.cep} (${e.identificacao})`.trim()
}

// Cartão de teste "recusado" para simular a resposta da operadora (RN0037).
const CARTAO_RECUSADO = '4000000000000002'

// RN0037 — valida validade/veracidade dos cupons e o aceite da operadora (simulado).
function validarPagamento(cupons, cartoes, cliente) {
  const agora = new Date()
  for (const c of cupons) {
    if (new Date(c.validade) < agora) return false
  }
  for (const cart of cartoes) {
    let numero
    if (cart.modo === 'existente') {
      const cc = cliente.cartoes.find((x) => x.id === Number(cart.cartaoId)); numero = cc?.numero
    } else { numero = cart?.dados?.numero }
    if (numero && String(numero).replace(/\D/g, '') === CARTAO_RECUSADO) return false
  }
  return true
}

async function exigirStatus(id, statusEsperado, msg) {
  const p = await pedidoRepository.buscarPorId(Number(id))
  if (!p) throw new RegraNegocioError('Pedido não encontrado.', {}, 404)
  if (p.status !== statusEsperado) {
    throw new RegraNegocioError(msg || `A operação exige o status ${statusEsperado} (atual: ${p.status}).`, {}, 409)
  }
  return p
}

function toPedidoDTO(p) {
  return {
    id: p.id, status: p.status, clienteId: p.clienteId, cliente: p.cliente?.nome, data: p.data,
    valorItens: Number(p.valorItens), valorFrete: Number(p.valorFrete), valorTotal: Number(p.valorTotal),
    enderecoEntrega: p.enderecoEntrega,
    itens: (p.itens || []).map((i) => ({ id: i.id, nome: i.nomeProduto, quantidade: i.quantidade, valorUnitario: Number(i.valorUnitario), emTroca: i.emTroca })),
    pagamentos: (p.pagamentos || []).map((x) => ({ tipo: x.tipo, descricao: x.descricao, valor: Number(x.valor) })),
    trocoGerado: p.valorTrocoGerado ? Number(p.valorTrocoGerado) : 0,
    cupomTrocaGerado: p.cupomTrocaGerado, trocaDescricao: p.trocaDescricao,
    notificadoTroca: p.notificadoTroca, cupomTrocaFinal: p.cupomTrocaFinal,
  }
}

export const pedidoService = {
  async criar(dados) {
    const cliente = await pedidoRepository.clienteCompleto(Number(dados.clienteId))
    if (!cliente) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)
    if (!cliente.ativo) throw new RegraNegocioError('Cliente inativo não pode comprar.', {}, 409)

    // ---------- Itens do carrinho (RF0031, RF0032, RN0031) ----------
    if (!Array.isArray(dados.itens) || dados.itens.length === 0) {
      throw new RegraNegocioError('O carrinho está vazio.', { itens: 'Adicione ao menos um item.' })
    }
    const itens = []
    let valorItens = 0, qtdTotal = 0
    for (const it of dados.itens) {
      const prod = await pedidoRepository.produtoPorId(Number(it.produtoId))
      if (!prod || !prod.ativo) throw new RegraNegocioError(`Produto indisponível.`, { itens: 'Produto indisponível.' })
      const qtd = Number(it.quantidade)
      if (!Number.isInteger(qtd) || qtd < 1) throw new RegraNegocioError('Quantidade inválida.', { itens: 'Quantidade inválida.' })
      if (qtd > prod.estoque) { // RN0031
        throw new RegraNegocioError(`Estoque insuficiente para "${prod.nome}" (disponível: ${prod.estoque}).`,
          { itens: `Estoque insuficiente para ${prod.nome}.` })
      }
      const valorUnitario = Number(prod.preco)
      valorItens += valorUnitario * qtd
      qtdTotal += qtd
      itens.push({ produtoId: prod.id, nomeProduto: prod.nome, quantidade: qtd, valorUnitario })
    }
    valorItens = round2(valorItens)

    // ---------- Endereço de entrega (RF0035, RN0023) ----------
    const end = dados.endereco || {}
    let enderecoSel = null
    if (end.modo === 'existente') {
      enderecoSel = cliente.enderecos.find((e) => e.id === Number(end.enderecoId))
      if (!enderecoSel) throw new RegraNegocioError('Endereço não encontrado no perfil.', { endereco: 'Selecione um endereço válido.' })
    } else if (end.modo === 'novo') {
      const d = end.dados || {}
      const faltando = CAMPOS_ENDERECO.some((c) => !String(d[c] ?? '').trim()) // RN0023
      if (faltando) throw new RegraNegocioError('Endereço incompleto.', { endereco: 'Preencha todos os campos obrigatórios do endereço (RN0023).' })
      enderecoSel = { ...d, tipo: d.tipo || 'entrega' }
      if (end.incorporar) { // incorporar ao perfil (RF0035)
        enderecoSel = await pedidoRepository.criarEnderecoCliente(cliente.id, {
          tipo: enderecoSel.tipo, identificacao: d.identificacao, tipoResidencia: d.tipoResidencia,
          tipoLogradouro: d.tipoLogradouro, logradouro: d.logradouro, numero: String(d.numero),
          bairro: d.bairro, cep: d.cep, cidade: d.cidade, estado: d.estado, pais: d.pais || 'Brasil',
        })
      }
    } else {
      throw new RegraNegocioError('Informe o endereço de entrega.', { endereco: 'Selecione ou cadastre um endereço.' })
    }

    // ---------- Frete (RF0034) ----------
    const valorFrete = calcularFrete(valorItens, enderecoSel.estado, qtdTotal)
    const valorTotal = round2(valorItens + valorFrete)

    // ---------- Cupons (RF0037, RN0033, RN0036) ----------
    const cuponsCodigos = Array.isArray(dados.cupons) ? dados.cupons : []
    const cupons = []
    for (const cod of cuponsCodigos) {
      const cup = await pedidoRepository.cupomPorCodigo(String(cod).trim())
      if (!cup) throw new RegraNegocioError(`Cupom "${cod}" inexistente.`, { cupons: `Cupom ${cod} inexistente.` })
      if (cup.usado) throw new RegraNegocioError(`Cupom "${cod}" já utilizado.`, { cupons: `Cupom ${cod} já utilizado.` })
      cupons.push(cup)
    }
    if (cupons.filter((c) => c.tipo === 'promocional').length > 1) { // RN0033
      throw new RegraNegocioError('Apenas um cupom promocional por compra (RN0033).', { cupons: 'Apenas um cupom promocional por compra.' })
    }
    const totalCupons = round2(cupons.reduce((s, c) => s + Number(c.valor), 0))
    // RN0036 — não permitir cupons desnecessários.
    if (totalCupons >= valorTotal) {
      const redundante = cupons.some((c) => round2(totalCupons - Number(c.valor)) >= valorTotal)
      if (redundante) throw new RegraNegocioError('Há cupom desnecessário: a soma sem um dos cupons já cobre a compra (RN0036).', { cupons: 'Remova o cupom desnecessário (RN0036).' })
    }
    const cuponsAplicados = Math.min(totalCupons, valorTotal)
    const troco = round2(Math.max(0, totalCupons - valorTotal)) // RN0036
    const restante = round2(valorTotal - cuponsAplicados)
    const temCupom = totalCupons > 0

    // ---------- Cartões (RF0036, RN0024, RN0025, RN0034, RN0035) ----------
    const cartoesEntrada = Array.isArray(dados.cartoes) ? dados.cartoes : []
    const pagamentosCartao = []
    let totalCartoes = 0
    for (const c of cartoesEntrada) {
      const valor = round2(c.valor)
      if (!(valor > 0)) throw new RegraNegocioError('Valor de cartão inválido.', { cartoes: 'Informe um valor positivo para cada cartão.' })
      // Mínimo R$ 10,00 por cartão (RN0034), exceto quando há cupons (RN0035).
      if (!temCupom && valor < MIN_CARTAO) {
        throw new RegraNegocioError(`Cada cartão deve ter no mínimo R$ 10,00 (RN0034).`, { cartoes: 'Valor mínimo de R$ 10,00 por cartão (RN0034).' })
      }
      let descricao
      if (c.modo === 'existente') {
        const cart = cliente.cartoes.find((x) => x.id === Number(c.cartaoId))
        if (!cart) throw new RegraNegocioError('Cartão não encontrado no perfil.', { cartoes: 'Selecione um cartão válido.' })
        descricao = `${cart.bandeira} final ${String(cart.numero).slice(-4)}`
      } else if (c.modo === 'novo') {
        const d = c.dados || {}
        if (CAMPOS_CARTAO.some((k) => !String(d[k] ?? '').trim())) { // RN0024
          throw new RegraNegocioError('Cartão incompleto.', { cartoes: 'Preencha número, nome, bandeira e código (RN0024).' })
        }
        if (!BANDEIRAS.includes(d.bandeira)) { // RN0025
          throw new RegraNegocioError('Bandeira não permitida (RN0025).', { cartoes: `Bandeira não permitida. Aceitas: ${BANDEIRAS.join(', ')}.` })
        }
        if (c.incorporar) {
          await pedidoRepository.criarCartaoCliente(cliente.id, {
            numero: d.numero, nomeImpresso: d.nomeImpresso, bandeira: d.bandeira,
            codSeguranca: d.codSeguranca, preferencial: false,
          })
        }
        descricao = `${d.bandeira} final ${String(d.numero).slice(-4)}`
      } else {
        throw new RegraNegocioError('Forma de pagamento inválida.', { cartoes: 'Selecione ou cadastre um cartão.' })
      }
      totalCartoes = round2(totalCartoes + valor)
      pagamentosCartao.push({ tipo: 'cartao', descricao, valor })
    }

    // ---------- Fechamento do pagamento ----------
    if (!eq(totalCartoes, restante)) {
      throw new RegraNegocioError(
        `O valor dos cartões (R$ ${totalCartoes.toFixed(2)}) deve cobrir o restante da compra (R$ ${restante.toFixed(2)}).`,
        { cartoes: `Aloque exatamente R$ ${restante.toFixed(2)} nos cartões.` })
    }

    // ---------- Persistência (RF0038 — status inicial EM PROCESSAMENTO) ----------
    const pagamentos = [
      ...cupons.map((c) => ({
        tipo: c.tipo === 'promocional' ? 'cupom_promocional' : 'cupom_troca',
        descricao: c.codigo,
        valor: Math.min(Number(c.valor), valorTotal),
      })),
      ...pagamentosCartao,
    ]
    let cupomTrocaGerado = null
    if (troco > 0) cupomTrocaGerado = `TROCA${Date.now().toString().slice(-6)}${String(Math.round(troco)).padStart(2, '0')}`

    const pedido = await pedidoRepository.criarPedido({
      clienteId: cliente.id,
      status: 'EM PROCESSAMENTO',
      valorItens, valorFrete, valorTotal,
      enderecoEntrega: enderecoTexto(enderecoSel),
      cupomTrocaGerado, valorTrocoGerado: troco > 0 ? troco : null,
      itens: { create: itens },
      pagamentos: { create: pagamentos },
    })
    for (const c of cupons) await pedidoRepository.marcarCupomUsado(c.id)
    if (troco > 0) await pedidoRepository.criarCupomTroca(cliente.id, cupomTrocaGerado, troco, new Date('2027-12-31')) // RN0036

    // ---------- Validação do pagamento (RN0037) e status (RN0038) ----------
    const aprovado = validarPagamento(cupons, cartoesEntrada, cliente)
    // RF0053, RN0028 — baixa de estoque somente na compra efetivada (status ≠ EM PROCESSAMENTO).
    if (aprovado) {
      for (const it of itens) await pedidoRepository.ajustarEstoque(it.produtoId, -it.quantidade)
    }
    const final = await pedidoRepository.atualizarPedido(pedido.id, { status: aprovado ? 'APROVADA' : 'REPROVADA' })
    // RN0028 — libera o bloqueio dos itens: comprados (APROVADA) ou desbloqueados e mantidos em estoque (REPROVADA).
    await pedidoRepository.limparReservasCliente(cliente.id)
    // RN0027 — atualiza o ranking do cliente conforme o perfil de compra (compra efetivada).
    if (aprovado) await clienteService.recalcularRanking(cliente.id)
    final.cliente = cliente
    return toPedidoDTO(final)
  },

  // RF0039, RN0039 — Administrador despacha compra APROVADA → EM TRANSPORTE.
  async despachar(id) {
    await exigirStatus(id, 'APROVADA')
    return toPedidoDTO(await pedidoRepository.atualizarPedido(id, { status: 'EM TRANSPORTE' }))
  },
  // RF0040, RN0040 — Administrador confirma entrega → ENTREGUE.
  async entregar(id) {
    await exigirStatus(id, 'EM TRANSPORTE')
    return toPedidoDTO(await pedidoRepository.atualizarPedido(id, { status: 'ENTREGUE' }))
  },
  // RF0041, RN0041, RN0043 — Cliente solicita troca (só de pedido ENTREGUE).
  async solicitarTroca(id, { escopo = 'compra', itemId } = {}) {
    const p = await exigirStatus(id, 'ENTREGUE', 'Só é possível solicitar troca de pedidos ENTREGUE (RN0043).')
    let descricao
    if (escopo === 'item') {
      const it = p.itens.find((x) => x.id === Number(itemId)) || p.itens[0]
      await pedidoRepository.marcarItemTroca(it.id, true); descricao = `Item: ${it.nomeProduto}`
    } else {
      for (const it of p.itens) await pedidoRepository.marcarItemTroca(it.id, true)
      descricao = 'Compra inteira'
    }
    return toPedidoDTO(await pedidoRepository.atualizarPedido(id, { status: 'EM TROCA', trocaDescricao: descricao, notificadoTroca: false }))
  },
  // RF0042, RN0046 — Administrador autoriza troca → TROCA AUTORIZADA + notifica cliente.
  async autorizarTroca(id) {
    await exigirStatus(id, 'EM TROCA')
    return toPedidoDTO(await pedidoRepository.atualizarPedido(id, { status: 'TROCA AUTORIZADA', notificadoTroca: true }))
  },
  // RF0044, RN0042 — Administrador confirma recebimento → TROCADO; cupom (RF0045) + reentrada (RF0054).
  async confirmarRecebimentoTroca(id) {
    const p = await exigirStatus(id, 'TROCA AUTORIZADA')
    const itensTroca = p.itens.filter((i) => i.emTroca)
    const valorTroca = round2(itensTroca.reduce((s, i) => s + Number(i.valorUnitario) * i.quantidade, 0))
    for (const i of itensTroca) await pedidoRepository.ajustarEstoque(i.produtoId, i.quantidade) // RF0054 reentrada
    const codigo = `TROCAR${id}${String(Math.round(valorTroca)).padStart(2, '0')}`
    await pedidoRepository.criarCupomTroca(p.clienteId, codigo, valorTroca, new Date('2027-12-31')) // RF0045
    return toPedidoDTO(await pedidoRepository.atualizarPedido(id, { status: 'TROCADO', cupomTrocaFinal: codigo }))
  },
  async buscarPorId(id) {
    const p = await pedidoRepository.buscarPorId(Number(id))
    if (!p) throw new RegraNegocioError('Pedido não encontrado.', {}, 404)
    return toPedidoDTO(p)
  },
  async listar(clienteId) {
    const where = clienteId ? { clienteId: Number(clienteId) } : {}
    return (await pedidoRepository.listarPedidos(where)).map(toPedidoDTO)
  },
  async cuponsCliente(clienteId) {
    return (await pedidoRepository.cuponsDoCliente(Number(clienteId)))
      .map((c) => ({ codigo: c.codigo, tipo: c.tipo, valor: Number(c.valor), usado: c.usado }))
  },

  async calcularResumo(dados) {
    // Prévia de subtotal/frete/total para a tela (não persiste).
    let valorItens = 0, qtdTotal = 0
    for (const it of dados.itens || []) {
      const prod = await pedidoRepository.produtoPorId(Number(it.produtoId))
      if (prod) { valorItens += Number(prod.preco) * Number(it.quantidade); qtdTotal += Number(it.quantidade) }
    }
    valorItens = round2(valorItens)
    const valorFrete = calcularFrete(valorItens, dados.estado || 'SP', qtdTotal)
    return { valorItens, valorFrete, valorTotal: round2(valorItens + valorFrete) }
  },
}

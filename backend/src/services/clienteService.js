// Camada de Negócio — regras de negócio do módulo de Clientes.
// Concentra RFs, RNs e RNFs; a persistência é delegada ao repository.
import bcrypt from 'bcryptjs'
import { clienteRepository } from '../repositories/clienteRepository.js'
import { RegraNegocioError } from '../utils/errors.js'
import { senhaForte, emailValido, cpfValido } from '../utils/validators.js'

const OBRIGATORIOS = {
  nome: 'Informe o nome.',
  genero: 'Informe o gênero.',
  nascimento: 'Informe a data de nascimento.',
  cpf: 'Informe o CPF.',
  telefone: 'Informe o telefone.',
  email: 'Informe o e-mail.',
}

// RN0025 — bandeiras de cartão aceitas pelo sistema.
const BANDEIRAS = ['Visa', 'Mastercard', 'Elo', 'American Express', 'Hipercard']

// RN0023 — campos obrigatórios de um endereço.
const CAMPOS_ENDERECO = ['identificacao', 'tipoResidencia', 'tipoLogradouro',
  'logradouro', 'numero', 'bairro', 'cep', 'cidade', 'estado', 'pais']

// Serializa o cliente para o formato consumido pelo front (sem expor a senha).
function toDTO(c) {
  if (!c) return c
  const { senhaHash, dataNascimento, ...resto } = c
  return { ...resto, nascimento: dataNascimento?.toISOString().slice(0, 10) }
}

// RNF0035 — gera um código único para o cliente.
async function gerarCodigo() {
  const total = await clienteRepository.contarClientes()
  let n = total + 1
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const codigo = 'CLI' + String(n).padStart(4, '0')
    const existe = await clienteRepository.listar({ codigo })
    if (existe.length === 0) return codigo
    n++
  }
}

// Valida os dados cadastrais comuns a cadastro e alteração (RN0026 + formatos).
function validarDadosCadastrais(dados, campos) {
  for (const [campo, msg] of Object.entries(OBRIGATORIOS)) {
    if (!String(dados[campo] ?? '').trim()) campos[campo] = msg
  }
  if (dados.email && !emailValido(dados.email)) campos.email = 'E-mail em formato inválido.'
  if (dados.cpf && !cpfValido(dados.cpf)) campos.cpf = 'CPF inválido.'
}

// RN0021/RN0022/RN0023 — valida os endereços do cliente.
function validarEnderecos(enderecos, campos) {
  if (!Array.isArray(enderecos) || enderecos.length === 0) {
    campos.enderecos = 'Informe ao menos um endereço de entrega e um de cobrança.'
    return
  }
  const cobreEntrega = enderecos.some((e) => e.tipo === 'entrega' || e.tipo === 'ambos') // RN0022
  const cobreCobranca = enderecos.some((e) => e.tipo === 'cobranca' || e.tipo === 'ambos') // RN0021
  if (!cobreEntrega || !cobreCobranca) {
    campos.enderecos = 'É necessário ao menos um endereço de entrega e um de cobrança (um endereço "ambos" atende os dois).'
    return
  }
  const incompleto = enderecos.some((e) => CAMPOS_ENDERECO.some((c) => !String(e[c] ?? '').trim()))
  if (incompleto) campos.enderecos = 'Preencha todos os campos obrigatórios dos endereços.' // RN0023
}

// RN0024/RN0025 — valida os cartões (opcionais nesta etapa).
function validarCartoes(cartoes, campos) {
  if (!Array.isArray(cartoes) || cartoes.length === 0) return
  const incompleto = cartoes.some((c) =>
    !String(c.numero ?? '').trim() || !String(c.nomeImpresso ?? '').trim() ||
    !String(c.bandeira ?? '').trim() || !String(c.codSeguranca ?? '').trim())
  if (incompleto) { campos.cartoes = 'Preencha todos os campos dos cartões (número, nome, bandeira e código).'; return }
  const bandeiraInvalida = cartoes.some((c) => !BANDEIRAS.includes(c.bandeira))
  if (bandeiraInvalida) campos.cartoes = `Bandeira não permitida. Aceitas: ${BANDEIRAS.join(', ')}.` // RN0025
}

function montarEndereco(e) {
  return {
    tipo: e.tipo || 'ambos',
    identificacao: e.identificacao,
    tipoResidencia: e.tipoResidencia,
    tipoLogradouro: e.tipoLogradouro,
    logradouro: e.logradouro,
    numero: String(e.numero),
    bairro: e.bairro,
    cep: e.cep,
    cidade: e.cidade,
    estado: e.estado,
    pais: e.pais || 'Brasil',
    observacoes: e.observacoes || null,
  }
}

// RF0027 — vários cartões, exatamente um marcado como preferencial.
function montarCartoes(cartoes = []) {
  if (!cartoes.length) return []
  let temPref = cartoes.some((c) => c.preferencial)
  return cartoes.map((c, i) => ({
    numero: c.numero,
    nomeImpresso: c.nomeImpresso,
    bandeira: c.bandeira,
    codSeguranca: c.codSeguranca,
    preferencial: temPref ? !!c.preferencial : i === 0, // se nenhum, o 1º vira preferencial
  }))
}

export const clienteService = {
  async consultar(query = {}) {
    // RF0024 — consulta com filtro por qualquer campo (isolado ou combinado).
    const clientes = await clienteRepository.listar()
    const termo = String(query.busca ?? '').toLowerCase().trim()
    let lista = clientes
    if (termo) {
      lista = lista.filter((c) =>
        c.nome.toLowerCase().includes(termo) ||
        c.email.toLowerCase().includes(termo) ||
        c.cpf.includes(termo) ||
        c.codigo.toLowerCase().includes(termo)
      )
    }
    if (query.ativo === 'true') lista = lista.filter((c) => c.ativo)
    if (query.ativo === 'false') lista = lista.filter((c) => !c.ativo)
    return lista.map(toDTO)
  },

  async buscarPorId(id) {
    const c = await clienteRepository.buscarPorId(id)
    if (!c) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)
    return toDTO(c)
  },

  async login(email, senha) {
    // Autenticação da loja: valida e-mail + senha (RNF0033 — senha com hash).
    const c = await clienteRepository.buscarPorEmail(String(email || '').trim())
    if (!c || !(await bcrypt.compare(String(senha || ''), c.senhaHash))) {
      throw new RegraNegocioError('E-mail ou senha inválidos.', { senha: 'E-mail ou senha inválidos.' }, 401)
    }
    if (!c.ativo) throw new RegraNegocioError('Cliente inativo.', {}, 403)
    return this.buscarPorId(c.id) // DTO completo (com endereços e cartões, sem senha)
  },

  async cadastrar(dados) {
    // RF0021 — cadastrar cliente.
    const campos = {}
    validarDadosCadastrais(dados, campos)

    // RNF0031/RNF0032 — senha forte e confirmação.
    if (!senhaForte(dados.senha)) {
      campos.senha = 'Senha fraca (mín. 8 caracteres, com maiúscula, minúscula e caractere especial).'
    }
    if (dados.senha !== dados.senha2) {
      campos.senha2 = 'As senhas não conferem.'
    }

    validarEnderecos(dados.enderecos, campos) // RN0021/0022/0023
    validarCartoes(dados.cartoes, campos)      // RN0024/0025

    if (Object.keys(campos).length) {
      throw new RegraNegocioError('Há campos inválidos no cadastro.', campos)
    }

    // Cadastro único (RN — cliente único por CPF e e-mail).
    if (await clienteRepository.buscarPorCpf(dados.cpf)) {
      throw new RegraNegocioError('Já existe um cliente com este CPF.', { cpf: 'CPF já cadastrado.' }, 409)
    }
    if (await clienteRepository.buscarPorEmail(dados.email)) {
      throw new RegraNegocioError('Já existe um cliente com este e-mail.', { email: 'E-mail já cadastrado.' }, 409)
    }

    const criado = await clienteRepository.criar({
      codigo: await gerarCodigo(),                 // RNF0035
      genero: dados.genero,
      nome: dados.nome.trim(),
      dataNascimento: new Date(dados.nascimento),
      cpf: dados.cpf,
      telefone: dados.telefone,
      email: dados.email.trim(),
      senhaHash: await bcrypt.hash(dados.senha, 10), // RNF0033
      ranking: Number(dados.ranking) || 1,           // RN0027
      ativo: true,
      enderecos: { create: (dados.enderecos || []).map(montarEndereco) },
      cartoes: { create: montarCartoes(dados.cartoes) },
    })
    return this.buscarPorId(criado.id)
  },

  async alterar(id, dados) {
    // RF0022 — alterar cliente (não altera senha aqui; ver alterarSenha).
    const atual = await clienteRepository.buscarPorId(id)
    if (!atual) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)

    const campos = {}
    validarDadosCadastrais(dados, campos)
    validarEnderecos(dados.enderecos, campos)
    validarCartoes(dados.cartoes, campos)
    if (Object.keys(campos).length) {
      throw new RegraNegocioError('Há campos inválidos na alteração.', campos)
    }

    // Unicidade considerando outros clientes.
    const porCpf = await clienteRepository.buscarPorCpf(dados.cpf)
    if (porCpf && porCpf.id !== id) {
      throw new RegraNegocioError('Já existe um cliente com este CPF.', { cpf: 'CPF já cadastrado.' }, 409)
    }
    const porEmail = await clienteRepository.buscarPorEmail(dados.email)
    if (porEmail && porEmail.id !== id) {
      throw new RegraNegocioError('Já existe um cliente com este e-mail.', { email: 'E-mail já cadastrado.' }, 409)
    }

    await clienteRepository.atualizar(id, {
      genero: dados.genero,
      nome: dados.nome.trim(),
      dataNascimento: new Date(dados.nascimento),
      cpf: dados.cpf,
      telefone: dados.telefone,
      email: dados.email.trim(),
      ranking: Number(dados.ranking) || atual.ranking,
      // Substitui as coleções de endereços e cartões.
      enderecos: { deleteMany: {}, create: (dados.enderecos || []).map(montarEndereco) },
      cartoes: { deleteMany: {}, create: montarCartoes(dados.cartoes) },
    })
    return this.buscarPorId(id)
  },

  async alterarSenha(id, senha, senha2) {
    // RF0028 — alteração apenas de senha.
    const atual = await clienteRepository.buscarPorId(id)
    if (!atual) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)
    const campos = {}
    if (!senhaForte(senha)) campos.senha = 'Senha fraca (mín. 8, com maiúscula, minúscula e especial).'
    if (senha !== senha2) campos.senha2 = 'As senhas não conferem.'
    if (Object.keys(campos).length) throw new RegraNegocioError('Senha inválida.', campos)
    await clienteRepository.atualizar(id, { senhaHash: await bcrypt.hash(senha, 10) })
    return { ok: true }
  },

  // RNF0034 — alteração APENAS dos endereços (fluxo isolado, sem mexer nos demais dados).
  async alterarEnderecos(id, enderecos) {
    const atual = await clienteRepository.buscarPorId(id)
    if (!atual) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)
    const campos = {}
    validarEnderecos(enderecos, campos) // RN0021/0022/0023
    if (Object.keys(campos).length) throw new RegraNegocioError('Endereços inválidos.', campos)
    await clienteRepository.substituirEnderecos(id, (enderecos || []).map(montarEndereco))
    return this.buscarPorId(id)
  },

  // RN0027 — recalcula o ranking (1–5) a partir do perfil de compra do cliente.
  async recalcularRanking(id) {
    const { total } = await clienteRepository.resumoCompras(id)
    let ranking = 1
    if (total > 3000) ranking = 5
    else if (total > 1500) ranking = 4
    else if (total > 500) ranking = 3
    else if (total > 0) ranking = 2
    await clienteRepository.atualizar(id, { ranking })
    return { id, ranking, totalCompras: total }
  },

  async inativar(id) {
    // RF0023 — inativação (reversível, preserva o cadastro e o histórico).
    const atual = await clienteRepository.buscarPorId(id)
    if (!atual) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)
    return toDTO(await clienteRepository.definirAtivo(id, false))
  },

  async reativar(id) {
    const atual = await clienteRepository.buscarPorId(id)
    if (!atual) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)
    return toDTO(await clienteRepository.definirAtivo(id, true))
  },

  async excluir(id) {
    // Distinção inativação × exclusão: a exclusão é DEFINITIVA e, por isso,
    // só é permitida para clientes já INATIVOS (a inativação é o passo padrão,
    // reversível, que preserva os dados). Isso evita exclusão acidental.
    const atual = await clienteRepository.buscarPorId(id)
    if (!atual) throw new RegraNegocioError('Cliente não encontrado.', {}, 404)
    if (atual.ativo) {
      throw new RegraNegocioError(
        'Não é possível excluir um cliente ativo. Inative-o primeiro (a inativação preserva o histórico; a exclusão é definitiva).',
        {}, 409,
      )
    }
    await clienteRepository.excluir(id)
    return { ok: true }
  },
}

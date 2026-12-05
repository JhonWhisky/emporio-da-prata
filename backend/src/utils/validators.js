// Validações de formato reutilizáveis (RNF — validação de formato de dados).

// Senha forte (RNF0031): mín. 8, com maiúscula, minúscula e caractere especial.
export function senhaForte(s) {
  return typeof s === 'string' &&
    s.length >= 8 &&
    /[A-Z]/.test(s) &&
    /[a-z]/.test(s) &&
    /[^A-Za-z0-9]/.test(s)
}

// E-mail em formato válido.
export function emailValido(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Só os dígitos.
export function soDigitos(v) {
  return String(v || '').replace(/\D/g, '')
}

// CPF válido (formato de 11 dígitos + dígitos verificadores).
export function cpfValido(cpf) {
  const n = soDigitos(cpf)
  if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) return false
  let soma = 0
  for (let i = 0; i < 9; i++) soma += Number(n[i]) * (10 - i)
  let d1 = 11 - (soma % 11); if (d1 >= 10) d1 = 0
  if (d1 !== Number(n[9])) return false
  soma = 0
  for (let i = 0; i < 10; i++) soma += Number(n[i]) * (11 - i)
  let d2 = 11 - (soma % 11); if (d2 >= 10) d2 = 0
  return d2 === Number(n[10])
}

# Empório da Prata — Protótipo Front-end

Protótipo do front-end (React) do e-commerce de joias e semijoias em prata 925 — projeto LES 2026 (FATEC).
Entrega de **25/08**: apresentação do protótipo implementado (front) de todo o sistema.

## Como rodar

```bash
cd frontend
npm install
npm run dev      # abre em http://localhost:5173
```

Build de produção: `npm run build` (saída em `dist/`).

## Stack

- **React 18** + **Vite** + **React Router**
- Sem backend: dados mockados em `src/data/mock.js` (arquitetura preparada para consumir a API Node/PostgreSQL depois).
- Gráfico de análise em SVG puro (sem libs de chart).

## Telas implementadas

**Loja (cliente)**
- Catálogo por categoria + busca (`/`, `/categoria/:cat`)
- Detalhe do produto (`/produto/:id`)
- Carrinho (`/carrinho`)
- Checkout em etapas: endereço → pagamento (cartão/cupom) → revisão → confirmação (`/checkout`)
- Login / Cadastro com senha forte e confirmação (`/login`, `/cadastro`)
- Conta: dados, endereços, cartões, histórico de compras (`/conta`)
- **ChatBot** de recomendação (mock do Gemini, com controle de nicho: só prata 925)

**Painel administrativo (`/admin`)**
- Dashboard com indicadores
- **CRUD de Clientes** (o principal) — cadastro, consulta, edição, ativar/inativar, excluir
- CRUD de Produtos (joias) com precificação automática por grupo
- Controle de estoque (entrada com validações)
- Vendas & Trocas — transições de status do pedido
- Análise — gráfico de linha por categoria, filtro de período e exportação CSV

## Observações

Protótipo de front apenas. Regras validadas no cliente (estoque, senha, cupom, período)
são espelho das regras que rodarão no backend Node — nenhuma regra de negócio vive no banco
e o front não acessa o banco diretamente (arquitetura MVC íntegra).

# Empório da Prata — e-commerce de joias e semijoias (LES 2026 / FATEC)

Aplicação completa de e-commerce: catálogo, carrinho, venda com pagamento combinado
(múltiplos cartões + cupom), ciclo de status do pedido, troca com geração de cupom,
gráfico de análise de vendas (admin) e **chat de recomendação com IA**.

Este README é o **guia de ambiente e deploy**: seguindo-o do zero, qualquer pessoa que
nunca viu o projeto consegue subir o sistema, popular o banco e rodar os testes.

---

## 1. Arquitetura e tecnologias

| Camada            | Tecnologia                                              |
|-------------------|---------------------------------------------------------|
| Frontend          | React 18 + Vite + React Router (SPA)                    |
| Backend           | Node.js + Express — **MVC** (routes → controllers → services → repositories) |
| ORM / Persistência| Prisma                                                  |
| Banco de dados    | PostgreSQL 16 (container Docker)                        |
| Gráfico de análise| SVG puro (sem biblioteca de chart)                     |
| IA de recomendação| Google Gemini (conversa) + recomendador treinado local (cards) |
| Testes            | Selenium WebDriver + `node:test` (Chrome)              |
| Execução          | Local (localhost) — frontend 5173, backend 3333, Postgres 5432 |

**Versões usadas no desenvolvimento** (confirmadas): Node **v22.22.3**, npm **10.9.8**,
PostgreSQL **16** (imagem `postgres:16`), Google Chrome (estável), Docker Desktop.

Estrutura de pastas relevante:

```
emporio-da-prata/
├─ backend/            API Express + Prisma (MVC)
│  ├─ prisma/
│  │  ├─ schema.prisma  modelo de dados (fonte da verdade do banco)
│  │  └─ seed.js        script de CARGA (clientes, produtos, cupons, pedidos)
│  ├─ src/              routes / controllers / services / repositories / utils
│  ├─ .env.example      modelo de configuração (copie para .env)
│  └─ modelo/           recomendador.json (pesos do modelo treinado)
├─ frontend/           React + Vite
├─ testes-selenium/    56 cenários automatizados (Selenium)
└─ documents/          documentação e artefatos da entrega
   ├─ DVP.docx · UC_Gestao_de_Vendas.docx · PlanoTestes_Grupo.docx
   ├─ Estimativa_*.xlsx · Controle_Requisitos_*.xlsx · Emporio_da_Prata_V11.pptx
   ├─ SQL/             schema.sql (DDL) + seed.sql (carga)
   └─ Diagrams/        diagramas do DVP
```

---

## 2. Pré-requisitos

Instale antes de começar:

- **Node.js 22+** e npm 10+ — https://nodejs.org
- **Docker Desktop** (para o PostgreSQL) — https://www.docker.com/products/docker-desktop
- **Google Chrome** (os testes Selenium abrem o Chrome real)
- **Chave de API do Google Gemini** (grátis) — https://aistudio.google.com/apikey
  (necessária apenas para o texto do chat; os cards de recomendação funcionam sem ela)

---

## 3. Subir o sistema do zero (passo a passo)

Execute os comandos **na ordem**.

### 3.1 Banco de dados (PostgreSQL via Docker)

```bash
# cria e sobe o container (só na primeira vez)
docker run --name emporio_pg \
  -e POSTGRES_USER=emporio \
  -e POSTGRES_PASSWORD=emporio \
  -e POSTGRES_DB=emporio_prata \
  -p 5432:5432 -d postgres:16

# nas próximas vezes, basta:
docker start emporio_pg
```

### 3.2 Backend (API)

```bash
cd backend
npm install
cp .env.example .env         # crie o .env a partir do exemplo
#  -> edite o .env e cole sua GEMINI_API_KEY (ver seção 4)

npx prisma db push           # cria as tabelas no banco (a partir do schema.prisma)
node prisma/seed.js          # popula o banco (carga da apresentação)
npm start                    # sobe a API em http://localhost:3333
```

Confirme a API: abra http://localhost:3333/api/health → deve responder `{"ok":true}`.

> **Alternativa sem Prisma:** aplique `documents/SQL/schema.sql` (tabelas) e
> `documents/SQL/seed.sql` (carga) com `psql`. Ver seção 6.

### 3.3 Frontend (loja)

Em **outro terminal**:

```bash
cd frontend
npm install
npm run dev                  # abre em http://localhost:5173
```

Acesse **http://localhost:5173**.

---

## 4. Variáveis de ambiente e chaves de API

Toda a configuração do backend fica em `backend/.env` (criado a partir de `.env.example`):

| Variável         | Para que serve                                               |
|------------------|--------------------------------------------------------------|
| `DATABASE_URL`   | Conexão com o PostgreSQL (já aponta para o container acima)   |
| `PORT`           | Porta da API (padrão 3333)                                    |
| `GEMINI_API_KEY` | Chave do Google Gemini para o texto do chat. Gere em https://aistudio.google.com/apikey |
| `GEMINI_MODEL`   | Modelo usado (padrão `gemini-3.5-flash-lite`, o mais estável) |

O frontend aceita `VITE_API_URL` (padrão `http://localhost:3333/api`); só é preciso
defini-la se publicar a API em outro endereço.

> **Segurança (obrigatório na entrega):** nunca versione o `.env` com a chave real.
> O que vai no pacote é o `.env.example`. O `.gitignore` já exclui `.env`.

---

## 5. Usuários e dados de demonstração (pós-seed)

Senha de todos: **`Senha@123`**

| E-mail                | Perfil   | Observação                                   |
|-----------------------|----------|----------------------------------------------|
| `admin@teste.com`     | admin    | Análise (`/admin/analise`), pedidos (`/admin/pedidos`), produtos (`/admin/produtos`) e clientes (`/admin/clientes`) |
| `ana@teste.com`       | cliente  | cliente padrão                               |
| `carlos@teste.com`    | cliente  | histórico de compras (base do gráfico)       |
| `beatriz@teste.com`   | cliente  | preferências/histórico distintos (chat)      |
| `mariana@teste.com`   | cliente  | **inativa** (demonstra inativação ≠ exclusão) |

Cupons de troca pré-carregados: `TROCA20`, `TROCA35`, `TROCA40`, `TROCA50`.
Cupom promocional: `PROMO10`. Produtos: `JOIA001`–`JOIA100` (8 base + 92 do catálogo).

O gráfico de análise (`/admin/analise`) já vem com vendas distribuídas ao longo de
~24 meses, cobrindo o período **10/11/2025 a 15/03/2026** pedido na apresentação.

---

## 6. Scripts de banco (entrega)

Dois caminhos equivalentes para montar o banco:

1. **Prisma (fonte da verdade):** `npx prisma db push` (cria tabelas) + `node prisma/seed.js` (carga).
2. **SQL puro** (`documents/SQL/`):
   ```bash
   psql "postgresql://emporio:emporio@localhost:5432/emporio_prata" -f documents/SQL/schema.sql  # cria as tabelas
   psql "postgresql://emporio:emporio@localhost:5432/emporio_prata" -f documents/SQL/seed.sql    # carrega os dados
   ```
   - `schema.sql` — DDL gerado a partir de `schema.prisma` (15 tabelas, chaves e índices).
   - `seed.sql` — snapshot da carga usada na apresentação (clientes, produtos, cupons e
     pedidos que geram o gráfico do período).

---

## 7. Testes automatizados (56 cenários)

Com o **banco no ar e o backend rodando** (seções 3.1–3.2):

```bash
cd testes-selenium
npm install
npm run test:all        # roda os 56 cenários (reseeda o banco antes)
```

Suítes individuais: `npm run test:cliente` (15) · `test:produto` (8) · `test:pedido` (9) · `test:vendas` (8)
· `test:analise` (11) · `test:chat` (5).

Ver o navegador operando (câmera lenta): `HEADED=1 SLOW=400 npm run test:all`.

> Os testes rodam em série (`--test-concurrency=1`) porque cada suíte dá TRUNCATE/seed no banco.

---

## 8. Build e deploy

**Frontend (estático):**
```bash
cd frontend
npm run build          # saída em frontend/dist/
npm run preview        # serve o build localmente para conferência
```
O `dist/` pode ser publicado em qualquer host estático (Vercel, Netlify, Nginx).
Defina `VITE_API_URL` apontando para a URL pública da API no build.

**Backend (Node):**
```bash
cd backend
npm install --omit=dev
npx prisma generate
npx prisma db push     # ou aplique documents/SQL/schema.sql no banco de produção
node prisma/seed.js    # opcional: carga inicial
npm start              # process manager (pm2/systemd) em produção
```
Em produção, aponte `DATABASE_URL` para o Postgres gerenciado e configure
`GEMINI_API_KEY`/`PORT` como variáveis de ambiente do host (nunca no código).

---

## 9. Solução de problemas

- **API responde 500 / `P1001`** → o Postgres caiu. `docker start emporio_pg` e tente de novo.
- **Docker Desktop fechou** → `open -a Docker`, aguarde o daemon e `docker start emporio_pg`.
- **Chat responde "indisponível"** → `GEMINI_API_KEY` ausente/inválida, ou o modelo do
  momento está sobrecarregado. Os cards de recomendação continuam funcionando.
- **Porta 3333/5432/5173 ocupada** → feche o processo (`lsof -ti:3333 | xargs kill`) ou
  troque a porta (`PORT` no `.env`, `-p` do Docker, `vite --port`).
- **Testes falham por timeout** → confirme que backend (3333) e Postgres estão no ar antes de rodar.

---

## 10. Documentação do projeto (artefatos)

Na pasta `documents/`: `DVP.docx` (Visão de Projeto), `UC_Gestao_de_Vendas.docx`
(caso de uso), `PlanoTestes_Grupo.docx` (casos de teste), `Estimativa_Emporio_da_Prata.xlsx`
(estimativa PERT), `Controle_Requisitos_LES.xlsx` (checklist de requisitos — 100%) e
`Emporio_da_Prata_V11.pptx` (apresentação). Os diagramas do DVP estão em
`documents/Diagrams/` e os scripts do banco em `documents/SQL/`.

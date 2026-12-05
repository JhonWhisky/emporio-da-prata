-- ==============================================================================
-- Empório da Prata — Script de CRIAÇÃO DO BANCO (DDL)
-- Projeto LES 2026 (FATEC) — e-commerce de joias/semijoias em prata 925
-- SGBD: PostgreSQL 16 | Gerado a partir de prisma/schema.prisma
--
-- Uso (banco 'emporio_prata' já criado e vazio):
--   psql "postgresql://emporio:emporio@localhost:5432/emporio_prata" -f sql/schema.sql
--
-- Alternativa (fonte da verdade): cd backend && npx prisma db push
-- A CARGA de dados fica em sql/seed.sql (ou: node prisma/seed.js).
-- ==============================================================================

-- CreateTable
CREATE TABLE "cliente" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "genero" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "dataNascimento" TIMESTAMP(3) NOT NULL,
    "cpf" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "perfil" TEXT NOT NULL DEFAULT 'cliente',
    "ranking" INTEGER NOT NULL DEFAULT 1,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "preferencia_cliente" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "categorias" TEXT NOT NULL DEFAULT '',
    "faixaPrecoMin" DECIMAL(10,2),
    "faixaPrecoMax" DECIMAL(10,2),
    "ocasioes" TEXT NOT NULL DEFAULT '',
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "preferencia_cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feedback_chat" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "pergunta" TEXT NOT NULL,
    "resposta" TEXT NOT NULL,
    "produtosIds" TEXT NOT NULL DEFAULT '',
    "util" BOOLEAN,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feedback_chat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "endereco" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "identificacao" TEXT NOT NULL,
    "tipoResidencia" TEXT,
    "tipoLogradouro" TEXT,
    "logradouro" TEXT NOT NULL,
    "numero" TEXT NOT NULL,
    "bairro" TEXT NOT NULL,
    "cep" TEXT NOT NULL,
    "cidade" TEXT NOT NULL,
    "estado" TEXT NOT NULL,
    "pais" TEXT NOT NULL DEFAULT 'Brasil',
    "observacoes" TEXT,

    CONSTRAINT "endereco_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cartao" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "numero" TEXT NOT NULL,
    "nomeImpresso" TEXT NOT NULL,
    "bandeira" TEXT NOT NULL,
    "codSeguranca" TEXT NOT NULL,
    "preferencial" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "cartao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "grupo_precificacao" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "margem" DECIMAL(6,2) NOT NULL,

    CONSTRAINT "grupo_precificacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categoria" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "produto" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "custo" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "preco" DECIMAL(10,2) NOT NULL,
    "estoque" INTEGER NOT NULL DEFAULT 0,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "foraDeMercado" BOOLEAN NOT NULL DEFAULT false,
    "grupoPrecificacaoId" INTEGER,
    "motivoInativacao" TEXT,
    "categoriaInativacao" TEXT,
    "motivoAtivacao" TEXT,
    "categoriaAtivacao" TEXT,

    CONSTRAINT "produto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cupom" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,
    "validade" TIMESTAMP(3) NOT NULL,
    "usado" BOOLEAN NOT NULL DEFAULT false,
    "clienteId" INTEGER,

    CONSTRAINT "cupom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedido" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'EM PROCESSAMENTO',
    "valorItens" DECIMAL(10,2) NOT NULL,
    "valorFrete" DECIMAL(10,2) NOT NULL,
    "valorTotal" DECIMAL(10,2) NOT NULL,
    "enderecoEntrega" TEXT NOT NULL,
    "cupomTrocaGerado" TEXT,
    "valorTrocoGerado" DECIMAL(10,2),
    "trocaDescricao" TEXT,
    "notificadoTroca" BOOLEAN NOT NULL DEFAULT false,
    "cupomTrocaFinal" TEXT,

    CONSTRAINT "pedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "item_pedido" (
    "id" SERIAL NOT NULL,
    "pedidoId" INTEGER NOT NULL,
    "produtoId" INTEGER NOT NULL,
    "nomeProduto" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "valorUnitario" DECIMAL(10,2) NOT NULL,
    "emTroca" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "item_pedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagamento" (
    "id" SERIAL NOT NULL,
    "pedidoId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "valor" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "pagamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reserva" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "produtoId" INTEGER NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reserva_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "log_transacao" (
    "id" SERIAL NOT NULL,
    "dataHora" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario" TEXT NOT NULL,
    "operacao" TEXT NOT NULL,
    "entidade" TEXT NOT NULL,
    "dados" TEXT NOT NULL,

    CONSTRAINT "log_transacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ProdutoCategorias" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "cliente_codigo_key" ON "cliente"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "cliente_cpf_key" ON "cliente"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "cliente_email_key" ON "cliente"("email");

-- CreateIndex
CREATE UNIQUE INDEX "preferencia_cliente_clienteId_key" ON "preferencia_cliente"("clienteId");

-- CreateIndex
CREATE UNIQUE INDEX "grupo_precificacao_nome_key" ON "grupo_precificacao"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "categoria_nome_key" ON "categoria"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "produto_codigo_key" ON "produto"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "cupom_codigo_key" ON "cupom"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "_ProdutoCategorias_AB_unique" ON "_ProdutoCategorias"("A", "B");

-- CreateIndex
CREATE INDEX "_ProdutoCategorias_B_index" ON "_ProdutoCategorias"("B");

-- AddForeignKey
ALTER TABLE "preferencia_cliente" ADD CONSTRAINT "preferencia_cliente_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback_chat" ADD CONSTRAINT "feedback_chat_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "endereco" ADD CONSTRAINT "endereco_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cartao" ADD CONSTRAINT "cartao_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "produto" ADD CONSTRAINT "produto_grupoPrecificacaoId_fkey" FOREIGN KEY ("grupoPrecificacaoId") REFERENCES "grupo_precificacao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedido" ADD CONSTRAINT "pedido_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_pedido" ADD CONSTRAINT "item_pedido_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedido"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_pedido" ADD CONSTRAINT "item_pedido_produtoId_fkey" FOREIGN KEY ("produtoId") REFERENCES "produto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagamento" ADD CONSTRAINT "pagamento_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "pedido"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProdutoCategorias" ADD CONSTRAINT "_ProdutoCategorias_A_fkey" FOREIGN KEY ("A") REFERENCES "categoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ProdutoCategorias" ADD CONSTRAINT "_ProdutoCategorias_B_fkey" FOREIGN KEY ("B") REFERENCES "produto"("id") ON DELETE CASCADE ON UPDATE CASCADE;


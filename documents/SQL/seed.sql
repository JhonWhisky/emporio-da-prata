-- ==============================================================================
-- Empório da Prata — Script de CARGA (dados da apresentação)
-- Snapshot gerado por pg_dump após node prisma/seed.js (dados determinísticos).
-- Inclui clientes, produtos (com grupos de precificação e categorias), cupons e
-- pedidos que geram o gráfico de análise (período 10/11/2025 a 15/03/2026).
-- Aplicar APÓS sql/schema.sql:
--   psql "postgresql://emporio:emporio@localhost:5432/emporio_prata" -f sql/seed.sql
-- ==============================================================================

--
-- PostgreSQL database dump
--

\restrict FstBgqXyCgFTccFMNI4xV51a6wK4OdBqqn3djalF2G4x0ORrwnO7hdPEarxt5oW

-- Dumped from database version 16.15 (Debian 16.15-1.pgdg13+2)
-- Dumped by pg_dump version 16.15 (Debian 16.15-1.pgdg13+2)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: categoria; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.categoria VALUES (1, 'Brincos');
INSERT INTO public.categoria VALUES (2, 'Colares');
INSERT INTO public.categoria VALUES (3, 'Pulseiras');
INSERT INTO public.categoria VALUES (4, 'Anéis');
INSERT INTO public.categoria VALUES (5, 'Pingentes');
INSERT INTO public.categoria VALUES (6, 'Tornozeleiras');


--
-- Data for Name: grupo_precificacao; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.grupo_precificacao VALUES (1, 'Prata Básica', 60.00);
INSERT INTO public.grupo_precificacao VALUES (2, 'Prata Premium', 110.00);
INSERT INTO public.grupo_precificacao VALUES (3, 'Linha Noiva', 150.00);


--
-- Data for Name: produto; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.produto VALUES (1, 'JOIA001', 'Brinco Argola Prata 925', 'Brincos', 50.00, 10, true, NULL, NULL, 31.25, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (2, 'JOIA002', 'Brinco Ponto de Luz Zircônia', 'Brincos', 60.00, 40, true, NULL, NULL, 37.50, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (3, 'JOIA003', 'Colar Corrente Veneziana', 'Colares', 150.00, 3, true, NULL, NULL, 71.43, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (4, 'JOIA004', 'Colar Choker Coração', 'Colares', 120.00, 0, true, NULL, NULL, 57.14, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (5, 'JOIA005', 'Pulseira Riviera Zircônias', 'Pulseiras', 200.00, 2, true, NULL, NULL, 80.00, false, 3, NULL, NULL);
INSERT INTO public.produto VALUES (6, 'JOIA006', 'Anel Solitário Zircônia', 'Anéis', 100.00, 5, true, NULL, NULL, 62.50, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (7, 'JOIA007', 'Pingente Árvore da Vida', 'Pingentes', 80.00, 30, true, NULL, NULL, 50.00, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (8, 'JOIA008', 'Tornozeleira Bolinhas', 'Tornozeleiras', 90.00, 14, true, NULL, NULL, 56.25, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (9, 'JOIA009', 'Brinco Ear Cuff Prata 925', 'Brincos', 45.00, 25, true, NULL, NULL, 28.13, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (10, 'JOIA010', 'Brinco Pérola Shell', 'Brincos', 70.00, 18, true, NULL, NULL, 43.75, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (11, 'JOIA011', 'Brinco Gota Zircônia Cristal', 'Brincos', 85.00, 12, true, NULL, NULL, 53.13, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (12, 'JOIA012', 'Brinco Coração Vazado', 'Brincos', 40.00, 30, true, NULL, NULL, 25.00, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (13, 'JOIA013', 'Brinco Argola Cravejada', 'Brincos', 110.00, 8, true, NULL, NULL, 68.75, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (14, 'JOIA014', 'Colar Ponto de Luz Zircônia', 'Colares', 130.00, 15, true, NULL, NULL, 61.90, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (15, 'JOIA015', 'Colar Mandala Vazada', 'Colares', 160.00, 10, true, NULL, NULL, 76.19, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (16, 'JOIA016', 'Colar Elos Grumet', 'Colares', 220.00, 6, true, NULL, NULL, 88.00, false, 3, NULL, NULL);
INSERT INTO public.produto VALUES (17, 'JOIA017', 'Colar Gargantilha Fina', 'Colares', 95.00, 20, true, NULL, NULL, 59.38, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (18, 'JOIA018', 'Colar Pingente Infinito', 'Colares', 140.00, 9, true, NULL, NULL, 66.67, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (19, 'JOIA019', 'Pulseira Veneziana Prata 925', 'Pulseiras', 90.00, 16, true, NULL, NULL, 56.25, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (20, 'JOIA020', 'Pulseira Berloque', 'Pulseiras', 180.00, 7, true, NULL, NULL, 85.71, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (21, 'JOIA021', 'Pulseira Elos Portuguesa', 'Pulseiras', 150.00, 11, true, NULL, NULL, 71.43, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (22, 'JOIA022', 'Pulseira Pedras Coloridas', 'Pulseiras', 120.00, 13, true, NULL, NULL, 57.14, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (23, 'JOIA023', 'Pulseira Cartier Cravejada', 'Pulseiras', 240.00, 5, true, NULL, NULL, 96.00, false, 3, NULL, NULL);
INSERT INTO public.produto VALUES (24, 'JOIA024', 'Anel Aparador Cravejado', 'Anéis', 75.00, 22, true, NULL, NULL, 46.88, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (25, 'JOIA025', 'Anel Meia Aliança Zircônia', 'Anéis', 130.00, 10, true, NULL, NULL, 61.90, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (26, 'JOIA026', 'Anel Flor Delicado', 'Anéis', 60.00, 28, true, NULL, NULL, 37.50, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (27, 'JOIA027', 'Anel Falange Liso', 'Anéis', 35.00, 40, true, NULL, NULL, 21.88, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (28, 'JOIA028', 'Anel Trançado Prata 925', 'Anéis', 90.00, 14, true, NULL, NULL, 56.25, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (29, 'JOIA029', 'Pingente Coração Liso', 'Pingentes', 50.00, 30, true, NULL, NULL, 31.25, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (30, 'JOIA030', 'Pingente Nossa Senhora', 'Pingentes', 65.00, 24, true, NULL, NULL, 40.63, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (31, 'JOIA031', 'Pingente Estrela Cadente', 'Pingentes', 55.00, 20, true, NULL, NULL, 34.38, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (32, 'JOIA032', 'Pingente Pérola Shell', 'Pingentes', 85.00, 12, true, NULL, NULL, 53.13, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (33, 'JOIA033', 'Pingente Gota Cristal', 'Pingentes', 95.00, 9, true, NULL, NULL, 59.38, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (34, 'JOIA034', 'Tornozeleira Elos Singapura', 'Tornozeleiras', 70.00, 18, true, NULL, NULL, 43.75, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (35, 'JOIA035', 'Tornozeleira Corações', 'Tornozeleiras', 80.00, 15, true, NULL, NULL, 50.00, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (36, 'JOIA036', 'Tornozeleira Estrelas', 'Tornozeleiras', 85.00, 13, true, NULL, NULL, 53.13, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (37, 'JOIA037', 'Tornozeleira Pingentes', 'Tornozeleiras', 100.00, 10, true, NULL, NULL, 62.50, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (38, 'JOIA038', 'Tornozeleira Dupla Camada', 'Tornozeleiras', 120.00, 7, true, NULL, NULL, 57.14, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (39, 'JOIA039', 'Brinco Argola Lisa Prata 925', 'Brincos', 45.00, 4, true, NULL, NULL, 28.13, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (40, 'JOIA040', 'Brinco Ear Cuff Zircônia Cristal', 'Brincos', 75.00, 17, true, NULL, NULL, 46.88, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (41, 'JOIA041', 'Brinco Gota Cristal Ródio Branco', 'Brincos', 105.00, 30, true, NULL, NULL, 65.63, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (42, 'JOIA042', 'Brinco Coração Vazado Premium', 'Brincos', 105.00, 43, true, NULL, NULL, 65.63, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (43, 'JOIA043', 'Brinco Estrela Luxo', 'Brincos', 135.00, 11, true, NULL, NULL, 64.29, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (44, 'JOIA044', 'Brinco Pérola Rosé', 'Brincos', 165.00, 24, true, NULL, NULL, 78.57, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (45, 'JOIA045', 'Brinco Ponto de Luz Pérola', 'Brincos', 45.00, 37, true, NULL, NULL, 28.13, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (46, 'JOIA046', 'Brinco Flor Diamantado', 'Brincos', 75.00, 5, true, NULL, NULL, 46.88, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (47, 'JOIA047', 'Brinco Cravejado Cristal', 'Brincos', 105.00, 18, true, NULL, NULL, 65.63, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (48, 'JOIA048', 'Brinco Pêndulo Ouro', 'Brincos', 105.00, 31, true, NULL, NULL, 65.63, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (49, 'JOIA049', 'Colar Corrente Veneziana Premium', 'Colares', 110.00, 11, true, NULL, NULL, 68.75, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (50, 'JOIA050', 'Colar Choker Luxo', 'Colares', 140.00, 24, true, NULL, NULL, 66.67, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (51, 'JOIA051', 'Colar Mandala Rosé', 'Colares', 170.00, 37, true, NULL, NULL, 80.95, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (52, 'JOIA052', 'Colar Ponto de Luz Pérola', 'Colares', 170.00, 5, true, NULL, NULL, 80.95, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (53, 'JOIA053', 'Colar Elos Grumet Diamantado', 'Colares', 200.00, 18, true, NULL, NULL, 80.00, false, 3, NULL, NULL);
INSERT INTO public.produto VALUES (54, 'JOIA054', 'Colar Gargantilha Cristal', 'Colares', 230.00, 31, true, NULL, NULL, 92.00, false, 3, NULL, NULL);
INSERT INTO public.produto VALUES (55, 'JOIA055', 'Colar Coração Ouro', 'Colares', 110.00, 44, true, NULL, NULL, 68.75, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (56, 'JOIA056', 'Colar Infinito Prata 925', 'Colares', 140.00, 12, true, NULL, NULL, 66.67, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (57, 'JOIA057', 'Colar Estrela Zircônia Cristal', 'Colares', 170.00, 25, true, NULL, NULL, 80.95, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (58, 'JOIA058', 'Colar Singapura Ródio Branco', 'Colares', 170.00, 38, true, NULL, NULL, 80.95, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (59, 'JOIA059', 'Pulseira Veneziana Pérola', 'Pulseiras', 95.00, 18, true, NULL, NULL, 59.38, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (60, 'JOIA060', 'Pulseira Berloque Diamantado', 'Pulseiras', 125.00, 31, true, NULL, NULL, 59.52, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (61, 'JOIA061', 'Pulseira Elos Portuguesa Cristal', 'Pulseiras', 155.00, 44, true, NULL, NULL, 73.81, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (62, 'JOIA062', 'Pulseira Riviera Ouro', 'Pulseiras', 155.00, 12, true, NULL, NULL, 73.81, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (63, 'JOIA063', 'Pulseira Pedras Prata 925', 'Pulseiras', 185.00, 25, true, NULL, NULL, 88.10, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (64, 'JOIA064', 'Pulseira Coração Zircônia Cristal', 'Pulseiras', 215.00, 38, true, NULL, NULL, 86.00, false, 3, NULL, NULL);
INSERT INTO public.produto VALUES (65, 'JOIA065', 'Pulseira Bolinhas Ródio Branco', 'Pulseiras', 95.00, 6, true, NULL, NULL, 59.38, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (66, 'JOIA066', 'Pulseira Pérola Premium', 'Pulseiras', 125.00, 19, true, NULL, NULL, 59.52, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (67, 'JOIA067', 'Pulseira Malha Luxo', 'Pulseiras', 155.00, 32, true, NULL, NULL, 73.81, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (68, 'JOIA068', 'Pulseira Grumet Rosé', 'Pulseiras', 155.00, 45, true, NULL, NULL, 73.81, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (69, 'JOIA069', 'Pulseira Cartier Pérola', 'Pulseiras', 185.00, 13, true, NULL, NULL, 88.10, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (70, 'JOIA070', 'Anel Solitário Ouro', 'Anéis', 60.00, 25, true, NULL, NULL, 37.50, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (71, 'JOIA071', 'Anel Aparador Prata 925', 'Anéis', 90.00, 38, true, NULL, NULL, 56.25, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (72, 'JOIA072', 'Anel Meia Aliança Zircônia Cristal', 'Anéis', 120.00, 6, true, NULL, NULL, 57.14, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (73, 'JOIA073', 'Anel Flor Ródio Branco', 'Anéis', 120.00, 19, true, NULL, NULL, 57.14, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (74, 'JOIA074', 'Anel Falange Premium', 'Anéis', 150.00, 32, true, NULL, NULL, 71.43, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (75, 'JOIA075', 'Anel Trançado Luxo', 'Anéis', 180.00, 45, true, NULL, NULL, 85.71, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (76, 'JOIA076', 'Anel Coração Rosé', 'Anéis', 60.00, 13, true, NULL, NULL, 37.50, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (77, 'JOIA077', 'Anel Pérola Pérola', 'Anéis', 90.00, 26, true, NULL, NULL, 56.25, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (78, 'JOIA078', 'Anel Infinito Diamantado', 'Anéis', 120.00, 39, true, NULL, NULL, 57.14, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (79, 'JOIA079', 'Anel Chuveiro Cristal', 'Anéis', 120.00, 7, true, NULL, NULL, 57.14, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (80, 'JOIA080', 'Anel Zircônia Ouro', 'Anéis', 150.00, 20, true, NULL, NULL, 71.43, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (81, 'JOIA081', 'Pingente Árvore da Vida Ródio Branco', 'Pingentes', 55.00, 32, true, NULL, NULL, 34.38, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (82, 'JOIA082', 'Pingente Coração Premium', 'Pingentes', 85.00, 45, true, NULL, NULL, 53.13, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (83, 'JOIA083', 'Pingente Nossa Senhora Luxo', 'Pingentes', 115.00, 13, true, NULL, NULL, 71.88, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (84, 'JOIA084', 'Pingente Estrela Rosé', 'Pingentes', 115.00, 26, true, NULL, NULL, 71.88, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (85, 'JOIA085', 'Pingente Pérola Pérola', 'Pingentes', 145.00, 39, true, NULL, NULL, 69.05, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (86, 'JOIA086', 'Pingente Gota Diamantado', 'Pingentes', 175.00, 7, true, NULL, NULL, 83.33, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (87, 'JOIA087', 'Pingente Infinito Cristal', 'Pingentes', 55.00, 20, true, NULL, NULL, 34.38, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (88, 'JOIA088', 'Pingente Mandala Ouro', 'Pingentes', 85.00, 33, true, NULL, NULL, 53.13, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (89, 'JOIA089', 'Pingente Flor Prata 925', 'Pingentes', 115.00, 46, true, NULL, NULL, 71.88, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (90, 'JOIA090', 'Pingente Cruz Zircônia Cristal', 'Pingentes', 115.00, 14, true, NULL, NULL, 71.88, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (91, 'JOIA091', 'Tornozeleira Bolinhas Rosé', 'Tornozeleiras', 70.00, 39, true, NULL, NULL, 43.75, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (92, 'JOIA092', 'Tornozeleira Corações Pérola', 'Tornozeleiras', 100.00, 7, true, NULL, NULL, 62.50, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (93, 'JOIA093', 'Tornozeleira Estrelas Diamantado', 'Tornozeleiras', 130.00, 20, true, NULL, NULL, 61.90, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (94, 'JOIA094', 'Tornozeleira Pingentes Cristal', 'Tornozeleiras', 130.00, 33, true, NULL, NULL, 61.90, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (95, 'JOIA095', 'Tornozeleira Singapura Ouro', 'Tornozeleiras', 160.00, 46, true, NULL, NULL, 76.19, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (96, 'JOIA096', 'Tornozeleira Pérola Prata 925', 'Tornozeleiras', 190.00, 14, true, NULL, NULL, 90.48, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (97, 'JOIA097', 'Tornozeleira Berloque Zircônia Cristal', 'Tornozeleiras', 70.00, 27, true, NULL, NULL, 43.75, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (98, 'JOIA098', 'Tornozeleira Flor Ródio Branco', 'Tornozeleiras', 100.00, 40, true, NULL, NULL, 62.50, false, 1, NULL, NULL);
INSERT INTO public.produto VALUES (99, 'JOIA099', 'Tornozeleira Gota Premium', 'Tornozeleiras', 130.00, 8, true, NULL, NULL, 61.90, false, 2, NULL, NULL);
INSERT INTO public.produto VALUES (100, 'JOIA100', 'Tornozeleira Malha Luxo', 'Tornozeleiras', 130.00, 21, true, NULL, NULL, 61.90, false, 2, NULL, NULL);


--
-- Data for Name: _ProdutoCategorias; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."_ProdutoCategorias" VALUES (1, 1);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 2);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 3);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 4);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 5);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 6);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 7);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 8);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 9);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 10);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 11);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 12);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 13);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 14);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 15);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 16);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 17);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 18);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 19);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 20);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 21);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 22);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 23);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 24);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 25);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 26);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 27);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 28);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 29);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 30);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 31);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 32);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 33);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 34);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 35);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 36);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 37);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 38);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 39);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 40);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 41);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 42);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 43);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 44);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 45);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 46);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 47);
INSERT INTO public."_ProdutoCategorias" VALUES (1, 48);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 49);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 50);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 51);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 52);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 53);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 54);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 55);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 56);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 57);
INSERT INTO public."_ProdutoCategorias" VALUES (2, 58);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 59);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 60);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 61);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 62);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 63);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 64);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 65);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 66);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 67);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 68);
INSERT INTO public."_ProdutoCategorias" VALUES (3, 69);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 70);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 71);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 72);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 73);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 74);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 75);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 76);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 77);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 78);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 79);
INSERT INTO public."_ProdutoCategorias" VALUES (4, 80);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 81);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 82);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 83);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 84);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 85);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 86);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 87);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 88);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 89);
INSERT INTO public."_ProdutoCategorias" VALUES (5, 90);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 91);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 92);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 93);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 94);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 95);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 96);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 97);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 98);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 99);
INSERT INTO public."_ProdutoCategorias" VALUES (6, 100);


--
-- Data for Name: cliente; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.cliente VALUES (1, 'CLI0001', 'Feminino', 'Ana Beatriz Souza', '1995-04-12 00:00:00', '52998224725', '(11) 98888-1111', 'ana@teste.com', '$2a$10$B5PnvXkQMA5.s2iero51X.s.cNjn/7NJ01ilFdrxpNhVlkygDAGCm', 'cliente', 3, true, '2026-12-05 10:27:45.296', '2026-12-05 10:27:45.296');
INSERT INTO public.cliente VALUES (2, 'CLI0002', 'Masculino', 'Carlos Eduardo Lima', '1988-11-03 00:00:00', '11144477735', '(11) 97777-2222', 'carlos@teste.com', '$2a$10$B5PnvXkQMA5.s2iero51X.s.cNjn/7NJ01ilFdrxpNhVlkygDAGCm', 'cliente', 2, true, '2026-12-05 10:27:45.301', '2026-12-05 10:27:45.301');
INSERT INTO public.cliente VALUES (3, 'CLI0003', 'Feminino', 'Mariana Prata Alves', '2000-01-27 00:00:00', '39053344705', '(21) 96666-3333', 'mariana@teste.com', '$2a$10$B5PnvXkQMA5.s2iero51X.s.cNjn/7NJ01ilFdrxpNhVlkygDAGCm', 'cliente', 1, false, '2026-12-05 10:27:45.304', '2026-12-05 10:27:45.304');
INSERT INTO public.cliente VALUES (4, 'CLI0004', 'Masculino', 'Administrador do Sistema', '1990-01-01 00:00:00', '77188899983', '(11) 90000-0000', 'admin@teste.com', '$2a$10$B5PnvXkQMA5.s2iero51X.s.cNjn/7NJ01ilFdrxpNhVlkygDAGCm', 'admin', 1, true, '2026-12-05 10:27:45.306', '2026-12-05 10:27:45.306');
INSERT INTO public.cliente VALUES (5, 'CLI0005', 'Feminino', 'Beatriz Nicolle Ramos', '1998-07-19 00:00:00', '64082739556', '(11) 95555-4444', 'beatriz@teste.com', '$2a$10$B5PnvXkQMA5.s2iero51X.s.cNjn/7NJ01ilFdrxpNhVlkygDAGCm', 'cliente', 2, true, '2026-12-05 10:27:45.555', '2026-12-05 10:27:45.555');


--
-- Data for Name: cartao; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.cartao VALUES (1, 1, '4111111111111111', 'ANA BEATRIZ SOUZA', 'Visa', '123', true);
INSERT INTO public.cartao VALUES (2, 2, '4111111111111111', 'CARLOS EDUARDO LIMA', 'Visa', '123', true);
INSERT INTO public.cartao VALUES (3, 3, '4111111111111111', 'MARIANA PRATA ALVES', 'Visa', '123', true);
INSERT INTO public.cartao VALUES (4, 4, '4111111111111111', 'ADMINISTRADOR DO SISTEMA', 'Visa', '123', true);
INSERT INTO public.cartao VALUES (5, 5, '5222222222222222', 'BEATRIZ N RAMOS', 'Mastercard', '321', true);


--
-- Data for Name: cupom; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.cupom VALUES (1, 'PROMO10', 'promocional', 10.00, '2027-12-31 00:00:00', false, NULL);
INSERT INTO public.cupom VALUES (2, 'TROCA20', 'troca', 20.00, '2027-12-31 00:00:00', false, NULL);
INSERT INTO public.cupom VALUES (3, 'TROCA35', 'troca', 35.00, '2027-12-31 00:00:00', false, NULL);
INSERT INTO public.cupom VALUES (4, 'TROCA40', 'troca', 40.00, '2027-12-31 00:00:00', false, NULL);
INSERT INTO public.cupom VALUES (5, 'TROCA50', 'troca', 50.00, '2027-12-31 00:00:00', false, NULL);


--
-- Data for Name: endereco; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.endereco VALUES (1, 1, 'ambos', 'Casa', 'Própria', 'Rua', 'das Flores', '101', 'Centro', '01000000', 'São Paulo', 'SP', 'Brasil', NULL);
INSERT INTO public.endereco VALUES (2, 2, 'ambos', 'Casa', 'Própria', 'Rua', 'das Flores', '102', 'Centro', '01000000', 'São Paulo', 'SP', 'Brasil', NULL);
INSERT INTO public.endereco VALUES (3, 3, 'ambos', 'Casa', 'Própria', 'Rua', 'das Flores', '103', 'Centro', '01000000', 'São Paulo', 'SP', 'Brasil', NULL);
INSERT INTO public.endereco VALUES (4, 4, 'ambos', 'Casa', 'Própria', 'Rua', 'das Flores', '104', 'Centro', '01000000', 'São Paulo', 'SP', 'Brasil', NULL);
INSERT INTO public.endereco VALUES (5, 5, 'ambos', 'Casa', 'Própria', 'Rua', 'das Acácias', '77', 'Jardins', '01400000', 'São Paulo', 'SP', 'Brasil', NULL);


--
-- Data for Name: feedback_chat; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.feedback_chat VALUES (1, 2, 'Quero um presente especial', 'Recomendo o Brinco Argola Prata 925.', '1', true, '2026-12-05 10:27:45.569');
INSERT INTO public.feedback_chat VALUES (2, 2, 'Algo para usar no dia a dia', 'O Anel Solitário Zircônia combina com o seu estilo.', '6', true, '2026-12-05 10:27:45.57');
INSERT INTO public.feedback_chat VALUES (3, 2, 'Tem pingente bonito?', 'Que tal o Pingente Árvore da Vida?', '7', false, '2026-12-05 10:27:45.571');
INSERT INTO public.feedback_chat VALUES (4, 5, 'Colar para casamento', 'O Colar Corrente Veneziana é elegante para a ocasião.', '3', true, '2026-12-05 10:27:45.572');
INSERT INTO public.feedback_chat VALUES (5, 5, 'Quero um pingente delicado', 'O Pingente Árvore da Vida é perfeito.', '7', true, '2026-12-05 10:27:45.572');
INSERT INTO public.feedback_chat VALUES (6, 5, 'Mostra uns brincos grandes', 'Veja o Brinco Argola Prata 925.', '1', false, '2026-12-05 10:27:45.573');


--
-- Data for Name: pedido; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.pedido VALUES (1, 2, '2026-01-15 12:00:00', 'ENTREGUE', 200.00, 0.00, 200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (2, 2, '2026-02-15 12:00:00', 'ENTREGUE', 300.00, 0.00, 300.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (3, 2, '2026-03-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (4, 2, '2026-04-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (5, 2, '2026-01-15 12:00:00', 'ENTREGUE', 300.00, 0.00, 300.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (6, 2, '2026-02-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (7, 2, '2026-03-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (8, 2, '2026-04-15 12:00:00', 'ENTREGUE', 300.00, 0.00, 300.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (9, 2, '2026-01-15 12:00:00', 'ENTREGUE', 300.00, 0.00, 300.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (10, 2, '2026-02-15 12:00:00', 'ENTREGUE', 200.00, 0.00, 200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (11, 2, '2026-03-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (12, 2, '2026-04-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (13, 2, '2026-01-15 12:00:00', 'ENTREGUE', 200.00, 0.00, 200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (14, 2, '2026-02-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (15, 2, '2026-03-15 12:00:00', 'ENTREGUE', 200.00, 0.00, 200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (16, 2, '2026-04-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (17, 2, '2026-01-15 12:00:00', 'REPROVADA', 1500.00, 0.00, 1500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (18, 2, '2026-02-15 12:00:00', 'EM PROCESSAMENTO', 1000.00, 0.00, 1000.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (19, 2, '2026-03-15 12:00:00', 'EM PROCESSAMENTO', 700.00, 0.00, 700.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (20, 2, '2026-04-15 12:00:00', 'REPROVADA', 1000.00, 0.00, 1000.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (21, 2, '2026-05-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (22, 2, '2026-06-15 12:00:00', 'ENTREGUE', 700.00, 0.00, 700.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (23, 2, '2026-07-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (24, 2, '2026-08-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (25, 2, '2026-05-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (26, 2, '2026-06-15 12:00:00', 'ENTREGUE', 750.00, 0.00, 750.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (27, 2, '2026-07-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (28, 2, '2026-08-15 12:00:00', 'ENTREGUE', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (29, 2, '2026-05-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (30, 2, '2026-06-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (31, 2, '2026-07-15 12:00:00', 'ENTREGUE', 700.00, 0.00, 700.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (32, 2, '2026-08-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (33, 2, '2026-05-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (34, 2, '2026-06-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (35, 2, '2026-07-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (36, 2, '2026-08-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (37, 2, '2026-05-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (38, 2, '2026-06-15 12:00:00', 'ENTREGUE', 480.00, 0.00, 480.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (39, 2, '2026-07-15 12:00:00', 'ENTREGUE', 560.00, 0.00, 560.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (40, 2, '2026-08-15 12:00:00', 'ENTREGUE', 320.00, 0.00, 320.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (41, 2, '2026-05-15 12:00:00', 'ENTREGUE', 270.00, 0.00, 270.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (42, 2, '2026-06-15 12:00:00', 'ENTREGUE', 360.00, 0.00, 360.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (43, 2, '2026-07-15 12:00:00', 'ENTREGUE', 180.00, 0.00, 180.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (44, 2, '2026-08-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (45, 2, '2026-05-15 12:00:00', 'REPROVADA', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (46, 2, '2026-06-15 12:00:00', 'EM PROCESSAMENTO', 640.00, 0.00, 640.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (47, 2, '2026-07-15 12:00:00', 'REPROVADA', 750.00, 0.00, 750.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (48, 2, '2026-08-15 12:00:00', 'EM PROCESSAMENTO', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (49, 2, '2026-05-15 12:00:00', 'EM TRANSPORTE', 200.00, 0.00, 200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (50, 2, '2026-05-15 12:00:00', 'EM TRANSPORTE', 300.00, 0.00, 300.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (51, 2, '2026-05-15 12:00:00', 'EM TRANSPORTE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (52, 2, '2025-01-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (53, 2, '2025-01-15 12:00:00', 'ENTREGUE', 750.00, 0.00, 750.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (54, 2, '2025-01-15 12:00:00', 'ENTREGUE', 700.00, 0.00, 700.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (55, 2, '2025-01-15 12:00:00', 'ENTREGUE', 1200.00, 0.00, 1200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (56, 2, '2025-01-15 12:00:00', 'ENTREGUE', 720.00, 0.00, 720.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (57, 2, '2025-01-15 12:00:00', 'ENTREGUE', 360.00, 0.00, 360.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (58, 2, '2025-01-15 12:00:00', 'REPROVADA', 1050.00, 0.00, 1050.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (59, 2, '2025-02-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (60, 2, '2025-02-15 12:00:00', 'ENTREGUE', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (61, 2, '2025-02-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (62, 2, '2025-02-15 12:00:00', 'ENTREGUE', 1400.00, 0.00, 1400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (63, 2, '2025-02-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (64, 2, '2025-02-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (65, 2, '2025-02-15 12:00:00', 'EM PROCESSAMENTO', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (66, 2, '2025-03-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (67, 2, '2025-03-15 12:00:00', 'ENTREGUE', 1050.00, 0.00, 1050.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (68, 2, '2025-03-15 12:00:00', 'ENTREGUE', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (69, 2, '2025-03-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (70, 2, '2025-03-15 12:00:00', 'ENTREGUE', 480.00, 0.00, 480.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (71, 2, '2025-03-15 12:00:00', 'ENTREGUE', 540.00, 0.00, 540.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (72, 2, '2025-04-15 12:00:00', 'ENTREGUE', 550.00, 0.00, 550.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (73, 2, '2025-04-15 12:00:00', 'ENTREGUE', 1200.00, 0.00, 1200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (74, 2, '2025-04-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (75, 2, '2025-04-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (76, 2, '2025-04-15 12:00:00', 'ENTREGUE', 560.00, 0.00, 560.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (77, 2, '2025-04-15 12:00:00', 'ENTREGUE', 630.00, 0.00, 630.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (78, 2, '2025-04-15 12:00:00', 'REPROVADA', 1050.00, 0.00, 1050.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (79, 2, '2025-05-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (80, 2, '2025-05-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (81, 2, '2025-05-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (82, 2, '2025-05-15 12:00:00', 'ENTREGUE', 1000.00, 0.00, 1000.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (83, 2, '2025-05-15 12:00:00', 'ENTREGUE', 640.00, 0.00, 640.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (84, 2, '2025-05-15 12:00:00', 'ENTREGUE', 720.00, 0.00, 720.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (85, 2, '2025-06-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (86, 2, '2025-06-15 12:00:00', 'ENTREGUE', 750.00, 0.00, 750.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (87, 2, '2025-06-15 12:00:00', 'ENTREGUE', 700.00, 0.00, 700.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (88, 2, '2025-06-15 12:00:00', 'ENTREGUE', 1200.00, 0.00, 1200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (89, 2, '2025-06-15 12:00:00', 'ENTREGUE', 720.00, 0.00, 720.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (90, 2, '2025-06-15 12:00:00', 'ENTREGUE', 360.00, 0.00, 360.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (91, 2, '2025-06-15 12:00:00', 'EM PROCESSAMENTO', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (92, 2, '2025-07-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (93, 2, '2025-07-15 12:00:00', 'ENTREGUE', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (94, 2, '2025-07-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (95, 2, '2025-07-15 12:00:00', 'ENTREGUE', 1400.00, 0.00, 1400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (96, 2, '2025-07-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (97, 2, '2025-07-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (98, 2, '2025-07-15 12:00:00', 'REPROVADA', 1050.00, 0.00, 1050.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (99, 2, '2025-08-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (100, 2, '2025-08-15 12:00:00', 'ENTREGUE', 1050.00, 0.00, 1050.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (101, 2, '2025-08-15 12:00:00', 'ENTREGUE', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (102, 2, '2025-08-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (103, 2, '2025-08-15 12:00:00', 'ENTREGUE', 480.00, 0.00, 480.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (104, 2, '2025-08-15 12:00:00', 'ENTREGUE', 540.00, 0.00, 540.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (105, 2, '2025-09-15 12:00:00', 'ENTREGUE', 550.00, 0.00, 550.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (106, 2, '2025-09-15 12:00:00', 'ENTREGUE', 1200.00, 0.00, 1200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (107, 2, '2025-09-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (108, 2, '2025-09-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (109, 2, '2025-09-15 12:00:00', 'ENTREGUE', 560.00, 0.00, 560.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (110, 2, '2025-09-15 12:00:00', 'ENTREGUE', 630.00, 0.00, 630.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (111, 2, '2025-10-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (112, 2, '2025-10-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (113, 2, '2025-10-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (114, 2, '2025-10-15 12:00:00', 'ENTREGUE', 1000.00, 0.00, 1000.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (115, 2, '2025-10-15 12:00:00', 'ENTREGUE', 640.00, 0.00, 640.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (116, 2, '2025-10-15 12:00:00', 'ENTREGUE', 720.00, 0.00, 720.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (117, 2, '2025-10-15 12:00:00', 'REPROVADA', 1050.00, 0.00, 1050.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (118, 2, '2025-10-15 12:00:00', 'EM PROCESSAMENTO', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (119, 2, '2025-11-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (120, 2, '2025-11-15 12:00:00', 'ENTREGUE', 750.00, 0.00, 750.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (121, 2, '2025-11-15 12:00:00', 'ENTREGUE', 700.00, 0.00, 700.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (122, 2, '2025-11-15 12:00:00', 'ENTREGUE', 1200.00, 0.00, 1200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (123, 2, '2025-11-15 12:00:00', 'ENTREGUE', 720.00, 0.00, 720.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (124, 2, '2025-11-15 12:00:00', 'ENTREGUE', 360.00, 0.00, 360.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (125, 2, '2025-12-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (126, 2, '2025-12-15 12:00:00', 'ENTREGUE', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (127, 2, '2025-12-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (128, 2, '2025-12-15 12:00:00', 'ENTREGUE', 1400.00, 0.00, 1400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (129, 2, '2025-12-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (130, 2, '2025-12-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (131, 2, '2026-09-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (132, 2, '2026-09-15 12:00:00', 'ENTREGUE', 750.00, 0.00, 750.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (133, 2, '2026-09-15 12:00:00', 'ENTREGUE', 700.00, 0.00, 700.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (134, 2, '2026-09-15 12:00:00', 'ENTREGUE', 1200.00, 0.00, 1200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (135, 2, '2026-09-15 12:00:00', 'ENTREGUE', 720.00, 0.00, 720.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (136, 2, '2026-09-15 12:00:00', 'ENTREGUE', 360.00, 0.00, 360.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (137, 2, '2026-10-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (138, 2, '2026-10-15 12:00:00', 'ENTREGUE', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (139, 2, '2026-10-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (140, 2, '2026-10-15 12:00:00', 'ENTREGUE', 1400.00, 0.00, 1400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (141, 2, '2026-10-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (142, 2, '2026-10-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (143, 2, '2026-10-15 12:00:00', 'REPROVADA', 1050.00, 0.00, 1050.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (144, 2, '2026-10-15 12:00:00', 'EM PROCESSAMENTO', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (145, 2, '2026-11-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (146, 2, '2026-11-15 12:00:00', 'ENTREGUE', 1050.00, 0.00, 1050.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (147, 2, '2026-11-15 12:00:00', 'ENTREGUE', 900.00, 0.00, 900.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (148, 2, '2026-11-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (149, 2, '2026-11-15 12:00:00', 'ENTREGUE', 480.00, 0.00, 480.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (150, 2, '2026-11-15 12:00:00', 'ENTREGUE', 540.00, 0.00, 540.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (151, 2, '2026-12-15 12:00:00', 'ENTREGUE', 550.00, 0.00, 550.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (152, 2, '2026-12-15 12:00:00', 'ENTREGUE', 1200.00, 0.00, 1200.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (153, 2, '2026-12-15 12:00:00', 'ENTREGUE', 500.00, 0.00, 500.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (154, 2, '2026-12-15 12:00:00', 'ENTREGUE', 800.00, 0.00, 800.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (155, 2, '2026-12-15 12:00:00', 'ENTREGUE', 560.00, 0.00, 560.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (156, 2, '2026-12-15 12:00:00', 'ENTREGUE', 630.00, 0.00, 630.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (157, 5, '2026-09-15 12:00:00', 'ENTREGUE', 450.00, 0.00, 450.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (158, 5, '2026-10-15 12:00:00', 'ENTREGUE', 600.00, 0.00, 600.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (159, 5, '2026-09-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (160, 5, '2026-10-15 12:00:00', 'ENTREGUE', 240.00, 0.00, 240.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);
INSERT INTO public.pedido VALUES (161, 5, '2026-10-15 12:00:00', 'ENTREGUE', 400.00, 0.00, 400.00, 'Apartamento — Av. Brasil, 102 - Centro, São Paulo/SP (histórico)', NULL, NULL, NULL, false, NULL);


--
-- Data for Name: item_pedido; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.item_pedido VALUES (1, 1, 1, 'Brinco Argola Prata 925', 4, 50.00, false);
INSERT INTO public.item_pedido VALUES (2, 2, 1, 'Brinco Argola Prata 925', 6, 50.00, false);
INSERT INTO public.item_pedido VALUES (3, 3, 1, 'Brinco Argola Prata 925', 8, 50.00, false);
INSERT INTO public.item_pedido VALUES (4, 4, 1, 'Brinco Argola Prata 925', 10, 50.00, false);
INSERT INTO public.item_pedido VALUES (5, 5, 3, 'Colar Corrente Veneziana', 2, 150.00, false);
INSERT INTO public.item_pedido VALUES (6, 6, 3, 'Colar Corrente Veneziana', 3, 150.00, false);
INSERT INTO public.item_pedido VALUES (7, 7, 3, 'Colar Corrente Veneziana', 4, 150.00, false);
INSERT INTO public.item_pedido VALUES (8, 8, 3, 'Colar Corrente Veneziana', 2, 150.00, false);
INSERT INTO public.item_pedido VALUES (9, 9, 6, 'Anel Solitário Zircônia', 3, 100.00, false);
INSERT INTO public.item_pedido VALUES (10, 10, 6, 'Anel Solitário Zircônia', 2, 100.00, false);
INSERT INTO public.item_pedido VALUES (11, 11, 6, 'Anel Solitário Zircônia', 5, 100.00, false);
INSERT INTO public.item_pedido VALUES (12, 12, 6, 'Anel Solitário Zircônia', 4, 100.00, false);
INSERT INTO public.item_pedido VALUES (13, 13, 5, 'Pulseira Riviera Zircônias', 1, 200.00, false);
INSERT INTO public.item_pedido VALUES (14, 14, 5, 'Pulseira Riviera Zircônias', 2, 200.00, false);
INSERT INTO public.item_pedido VALUES (15, 15, 5, 'Pulseira Riviera Zircônias', 1, 200.00, false);
INSERT INTO public.item_pedido VALUES (16, 16, 5, 'Pulseira Riviera Zircônias', 3, 200.00, false);
INSERT INTO public.item_pedido VALUES (17, 17, 3, 'Colar Corrente Veneziana', 10, 150.00, false);
INSERT INTO public.item_pedido VALUES (18, 18, 1, 'Brinco Argola Prata 925', 20, 50.00, false);
INSERT INTO public.item_pedido VALUES (19, 19, 6, 'Anel Solitário Zircônia', 7, 100.00, false);
INSERT INTO public.item_pedido VALUES (20, 20, 5, 'Pulseira Riviera Zircônias', 5, 200.00, false);
INSERT INTO public.item_pedido VALUES (21, 21, 1, 'Brinco Argola Prata 925', 12, 50.00, false);
INSERT INTO public.item_pedido VALUES (22, 22, 1, 'Brinco Argola Prata 925', 14, 50.00, false);
INSERT INTO public.item_pedido VALUES (23, 23, 1, 'Brinco Argola Prata 925', 10, 50.00, false);
INSERT INTO public.item_pedido VALUES (24, 24, 1, 'Brinco Argola Prata 925', 16, 50.00, false);
INSERT INTO public.item_pedido VALUES (25, 25, 3, 'Colar Corrente Veneziana', 4, 150.00, false);
INSERT INTO public.item_pedido VALUES (26, 26, 3, 'Colar Corrente Veneziana', 5, 150.00, false);
INSERT INTO public.item_pedido VALUES (27, 27, 3, 'Colar Corrente Veneziana', 3, 150.00, false);
INSERT INTO public.item_pedido VALUES (28, 28, 3, 'Colar Corrente Veneziana', 6, 150.00, false);
INSERT INTO public.item_pedido VALUES (29, 29, 6, 'Anel Solitário Zircônia', 6, 100.00, false);
INSERT INTO public.item_pedido VALUES (30, 30, 6, 'Anel Solitário Zircônia', 4, 100.00, false);
INSERT INTO public.item_pedido VALUES (31, 31, 6, 'Anel Solitário Zircônia', 7, 100.00, false);
INSERT INTO public.item_pedido VALUES (32, 32, 6, 'Anel Solitário Zircônia', 5, 100.00, false);
INSERT INTO public.item_pedido VALUES (33, 33, 5, 'Pulseira Riviera Zircônias', 2, 200.00, false);
INSERT INTO public.item_pedido VALUES (34, 34, 5, 'Pulseira Riviera Zircônias', 3, 200.00, false);
INSERT INTO public.item_pedido VALUES (35, 35, 5, 'Pulseira Riviera Zircônias', 2, 200.00, false);
INSERT INTO public.item_pedido VALUES (36, 36, 5, 'Pulseira Riviera Zircônias', 4, 200.00, false);
INSERT INTO public.item_pedido VALUES (37, 37, 7, 'Pingente Árvore da Vida', 5, 80.00, false);
INSERT INTO public.item_pedido VALUES (38, 38, 7, 'Pingente Árvore da Vida', 6, 80.00, false);
INSERT INTO public.item_pedido VALUES (39, 39, 7, 'Pingente Árvore da Vida', 7, 80.00, false);
INSERT INTO public.item_pedido VALUES (40, 40, 7, 'Pingente Árvore da Vida', 4, 80.00, false);
INSERT INTO public.item_pedido VALUES (41, 41, 8, 'Tornozeleira Bolinhas', 3, 90.00, false);
INSERT INTO public.item_pedido VALUES (42, 42, 8, 'Tornozeleira Bolinhas', 4, 90.00, false);
INSERT INTO public.item_pedido VALUES (43, 43, 8, 'Tornozeleira Bolinhas', 2, 90.00, false);
INSERT INTO public.item_pedido VALUES (44, 44, 8, 'Tornozeleira Bolinhas', 5, 90.00, false);
INSERT INTO public.item_pedido VALUES (45, 45, 5, 'Pulseira Riviera Zircônias', 4, 200.00, false);
INSERT INTO public.item_pedido VALUES (46, 46, 7, 'Pingente Árvore da Vida', 8, 80.00, false);
INSERT INTO public.item_pedido VALUES (47, 47, 3, 'Colar Corrente Veneziana', 5, 150.00, false);
INSERT INTO public.item_pedido VALUES (48, 48, 6, 'Anel Solitário Zircônia', 9, 100.00, false);
INSERT INTO public.item_pedido VALUES (49, 49, 1, 'Brinco Argola Prata 925', 4, 50.00, false);
INSERT INTO public.item_pedido VALUES (50, 50, 3, 'Colar Corrente Veneziana', 2, 150.00, false);
INSERT INTO public.item_pedido VALUES (51, 51, 7, 'Pingente Árvore da Vida', 5, 80.00, false);
INSERT INTO public.item_pedido VALUES (52, 52, 1, 'Brinco Argola Prata 925', 8, 50.00, false);
INSERT INTO public.item_pedido VALUES (53, 53, 3, 'Colar Corrente Veneziana', 5, 150.00, false);
INSERT INTO public.item_pedido VALUES (54, 54, 6, 'Anel Solitário Zircônia', 7, 100.00, false);
INSERT INTO public.item_pedido VALUES (55, 55, 5, 'Pulseira Riviera Zircônias', 6, 200.00, false);
INSERT INTO public.item_pedido VALUES (56, 56, 7, 'Pingente Árvore da Vida', 9, 80.00, false);
INSERT INTO public.item_pedido VALUES (57, 57, 8, 'Tornozeleira Bolinhas', 4, 90.00, false);
INSERT INTO public.item_pedido VALUES (58, 58, 3, 'Colar Corrente Veneziana', 7, 150.00, false);
INSERT INTO public.item_pedido VALUES (59, 59, 1, 'Brinco Argola Prata 925', 9, 50.00, false);
INSERT INTO public.item_pedido VALUES (60, 60, 3, 'Colar Corrente Veneziana', 6, 150.00, false);
INSERT INTO public.item_pedido VALUES (61, 61, 6, 'Anel Solitário Zircônia', 8, 100.00, false);
INSERT INTO public.item_pedido VALUES (62, 62, 5, 'Pulseira Riviera Zircônias', 7, 200.00, false);
INSERT INTO public.item_pedido VALUES (63, 63, 7, 'Pingente Árvore da Vida', 5, 80.00, false);
INSERT INTO public.item_pedido VALUES (64, 64, 8, 'Tornozeleira Bolinhas', 5, 90.00, false);
INSERT INTO public.item_pedido VALUES (65, 65, 1, 'Brinco Argola Prata 925', 9, 50.00, false);
INSERT INTO public.item_pedido VALUES (66, 66, 1, 'Brinco Argola Prata 925', 10, 50.00, false);
INSERT INTO public.item_pedido VALUES (67, 67, 3, 'Colar Corrente Veneziana', 7, 150.00, false);
INSERT INTO public.item_pedido VALUES (68, 68, 6, 'Anel Solitário Zircônia', 9, 100.00, false);
INSERT INTO public.item_pedido VALUES (69, 69, 5, 'Pulseira Riviera Zircônias', 3, 200.00, false);
INSERT INTO public.item_pedido VALUES (70, 70, 7, 'Pingente Árvore da Vida', 6, 80.00, false);
INSERT INTO public.item_pedido VALUES (71, 71, 8, 'Tornozeleira Bolinhas', 6, 90.00, false);
INSERT INTO public.item_pedido VALUES (72, 72, 1, 'Brinco Argola Prata 925', 11, 50.00, false);
INSERT INTO public.item_pedido VALUES (73, 73, 3, 'Colar Corrente Veneziana', 8, 150.00, false);
INSERT INTO public.item_pedido VALUES (74, 74, 6, 'Anel Solitário Zircônia', 5, 100.00, false);
INSERT INTO public.item_pedido VALUES (75, 75, 5, 'Pulseira Riviera Zircônias', 4, 200.00, false);
INSERT INTO public.item_pedido VALUES (76, 76, 7, 'Pingente Árvore da Vida', 7, 80.00, false);
INSERT INTO public.item_pedido VALUES (77, 77, 8, 'Tornozeleira Bolinhas', 7, 90.00, false);
INSERT INTO public.item_pedido VALUES (78, 78, 3, 'Colar Corrente Veneziana', 7, 150.00, false);
INSERT INTO public.item_pedido VALUES (79, 79, 1, 'Brinco Argola Prata 925', 12, 50.00, false);
INSERT INTO public.item_pedido VALUES (80, 80, 3, 'Colar Corrente Veneziana', 4, 150.00, false);
INSERT INTO public.item_pedido VALUES (81, 81, 6, 'Anel Solitário Zircônia', 6, 100.00, false);
INSERT INTO public.item_pedido VALUES (82, 82, 5, 'Pulseira Riviera Zircônias', 5, 200.00, false);
INSERT INTO public.item_pedido VALUES (83, 83, 7, 'Pingente Árvore da Vida', 8, 80.00, false);
INSERT INTO public.item_pedido VALUES (84, 84, 8, 'Tornozeleira Bolinhas', 8, 90.00, false);
INSERT INTO public.item_pedido VALUES (85, 85, 1, 'Brinco Argola Prata 925', 8, 50.00, false);
INSERT INTO public.item_pedido VALUES (86, 86, 3, 'Colar Corrente Veneziana', 5, 150.00, false);
INSERT INTO public.item_pedido VALUES (87, 87, 6, 'Anel Solitário Zircônia', 7, 100.00, false);
INSERT INTO public.item_pedido VALUES (88, 88, 5, 'Pulseira Riviera Zircônias', 6, 200.00, false);
INSERT INTO public.item_pedido VALUES (89, 89, 7, 'Pingente Árvore da Vida', 9, 80.00, false);
INSERT INTO public.item_pedido VALUES (90, 90, 8, 'Tornozeleira Bolinhas', 4, 90.00, false);
INSERT INTO public.item_pedido VALUES (91, 91, 1, 'Brinco Argola Prata 925', 9, 50.00, false);
INSERT INTO public.item_pedido VALUES (92, 92, 1, 'Brinco Argola Prata 925', 9, 50.00, false);
INSERT INTO public.item_pedido VALUES (93, 93, 3, 'Colar Corrente Veneziana', 6, 150.00, false);
INSERT INTO public.item_pedido VALUES (94, 94, 6, 'Anel Solitário Zircônia', 8, 100.00, false);
INSERT INTO public.item_pedido VALUES (95, 95, 5, 'Pulseira Riviera Zircônias', 7, 200.00, false);
INSERT INTO public.item_pedido VALUES (96, 96, 7, 'Pingente Árvore da Vida', 5, 80.00, false);
INSERT INTO public.item_pedido VALUES (97, 97, 8, 'Tornozeleira Bolinhas', 5, 90.00, false);
INSERT INTO public.item_pedido VALUES (98, 98, 3, 'Colar Corrente Veneziana', 7, 150.00, false);
INSERT INTO public.item_pedido VALUES (99, 99, 1, 'Brinco Argola Prata 925', 10, 50.00, false);
INSERT INTO public.item_pedido VALUES (100, 100, 3, 'Colar Corrente Veneziana', 7, 150.00, false);
INSERT INTO public.item_pedido VALUES (101, 101, 6, 'Anel Solitário Zircônia', 9, 100.00, false);
INSERT INTO public.item_pedido VALUES (102, 102, 5, 'Pulseira Riviera Zircônias', 3, 200.00, false);
INSERT INTO public.item_pedido VALUES (103, 103, 7, 'Pingente Árvore da Vida', 6, 80.00, false);
INSERT INTO public.item_pedido VALUES (104, 104, 8, 'Tornozeleira Bolinhas', 6, 90.00, false);
INSERT INTO public.item_pedido VALUES (105, 105, 1, 'Brinco Argola Prata 925', 11, 50.00, false);
INSERT INTO public.item_pedido VALUES (106, 106, 3, 'Colar Corrente Veneziana', 8, 150.00, false);
INSERT INTO public.item_pedido VALUES (107, 107, 6, 'Anel Solitário Zircônia', 5, 100.00, false);
INSERT INTO public.item_pedido VALUES (108, 108, 5, 'Pulseira Riviera Zircônias', 4, 200.00, false);
INSERT INTO public.item_pedido VALUES (109, 109, 7, 'Pingente Árvore da Vida', 7, 80.00, false);
INSERT INTO public.item_pedido VALUES (110, 110, 8, 'Tornozeleira Bolinhas', 7, 90.00, false);
INSERT INTO public.item_pedido VALUES (111, 111, 1, 'Brinco Argola Prata 925', 12, 50.00, false);
INSERT INTO public.item_pedido VALUES (112, 112, 3, 'Colar Corrente Veneziana', 4, 150.00, false);
INSERT INTO public.item_pedido VALUES (113, 113, 6, 'Anel Solitário Zircônia', 6, 100.00, false);
INSERT INTO public.item_pedido VALUES (114, 114, 5, 'Pulseira Riviera Zircônias', 5, 200.00, false);
INSERT INTO public.item_pedido VALUES (115, 115, 7, 'Pingente Árvore da Vida', 8, 80.00, false);
INSERT INTO public.item_pedido VALUES (116, 116, 8, 'Tornozeleira Bolinhas', 8, 90.00, false);
INSERT INTO public.item_pedido VALUES (117, 117, 3, 'Colar Corrente Veneziana', 7, 150.00, false);
INSERT INTO public.item_pedido VALUES (118, 118, 1, 'Brinco Argola Prata 925', 9, 50.00, false);
INSERT INTO public.item_pedido VALUES (119, 119, 1, 'Brinco Argola Prata 925', 8, 50.00, false);
INSERT INTO public.item_pedido VALUES (120, 120, 3, 'Colar Corrente Veneziana', 5, 150.00, false);
INSERT INTO public.item_pedido VALUES (121, 121, 6, 'Anel Solitário Zircônia', 7, 100.00, false);
INSERT INTO public.item_pedido VALUES (122, 122, 5, 'Pulseira Riviera Zircônias', 6, 200.00, false);
INSERT INTO public.item_pedido VALUES (123, 123, 7, 'Pingente Árvore da Vida', 9, 80.00, false);
INSERT INTO public.item_pedido VALUES (124, 124, 8, 'Tornozeleira Bolinhas', 4, 90.00, false);
INSERT INTO public.item_pedido VALUES (125, 125, 1, 'Brinco Argola Prata 925', 9, 50.00, false);
INSERT INTO public.item_pedido VALUES (126, 126, 3, 'Colar Corrente Veneziana', 6, 150.00, false);
INSERT INTO public.item_pedido VALUES (127, 127, 6, 'Anel Solitário Zircônia', 8, 100.00, false);
INSERT INTO public.item_pedido VALUES (128, 128, 5, 'Pulseira Riviera Zircônias', 7, 200.00, false);
INSERT INTO public.item_pedido VALUES (129, 129, 7, 'Pingente Árvore da Vida', 5, 80.00, false);
INSERT INTO public.item_pedido VALUES (130, 130, 8, 'Tornozeleira Bolinhas', 5, 90.00, false);
INSERT INTO public.item_pedido VALUES (131, 131, 1, 'Brinco Argola Prata 925', 8, 50.00, false);
INSERT INTO public.item_pedido VALUES (132, 132, 3, 'Colar Corrente Veneziana', 5, 150.00, false);
INSERT INTO public.item_pedido VALUES (133, 133, 6, 'Anel Solitário Zircônia', 7, 100.00, false);
INSERT INTO public.item_pedido VALUES (134, 134, 5, 'Pulseira Riviera Zircônias', 6, 200.00, false);
INSERT INTO public.item_pedido VALUES (135, 135, 7, 'Pingente Árvore da Vida', 9, 80.00, false);
INSERT INTO public.item_pedido VALUES (136, 136, 8, 'Tornozeleira Bolinhas', 4, 90.00, false);
INSERT INTO public.item_pedido VALUES (137, 137, 1, 'Brinco Argola Prata 925', 9, 50.00, false);
INSERT INTO public.item_pedido VALUES (138, 138, 3, 'Colar Corrente Veneziana', 6, 150.00, false);
INSERT INTO public.item_pedido VALUES (139, 139, 6, 'Anel Solitário Zircônia', 8, 100.00, false);
INSERT INTO public.item_pedido VALUES (140, 140, 5, 'Pulseira Riviera Zircônias', 7, 200.00, false);
INSERT INTO public.item_pedido VALUES (141, 141, 7, 'Pingente Árvore da Vida', 5, 80.00, false);
INSERT INTO public.item_pedido VALUES (142, 142, 8, 'Tornozeleira Bolinhas', 5, 90.00, false);
INSERT INTO public.item_pedido VALUES (143, 143, 3, 'Colar Corrente Veneziana', 7, 150.00, false);
INSERT INTO public.item_pedido VALUES (144, 144, 1, 'Brinco Argola Prata 925', 9, 50.00, false);
INSERT INTO public.item_pedido VALUES (145, 145, 1, 'Brinco Argola Prata 925', 10, 50.00, false);
INSERT INTO public.item_pedido VALUES (146, 146, 3, 'Colar Corrente Veneziana', 7, 150.00, false);
INSERT INTO public.item_pedido VALUES (147, 147, 6, 'Anel Solitário Zircônia', 9, 100.00, false);
INSERT INTO public.item_pedido VALUES (148, 148, 5, 'Pulseira Riviera Zircônias', 3, 200.00, false);
INSERT INTO public.item_pedido VALUES (149, 149, 7, 'Pingente Árvore da Vida', 6, 80.00, false);
INSERT INTO public.item_pedido VALUES (150, 150, 8, 'Tornozeleira Bolinhas', 6, 90.00, false);
INSERT INTO public.item_pedido VALUES (151, 151, 1, 'Brinco Argola Prata 925', 11, 50.00, false);
INSERT INTO public.item_pedido VALUES (152, 152, 3, 'Colar Corrente Veneziana', 8, 150.00, false);
INSERT INTO public.item_pedido VALUES (153, 153, 6, 'Anel Solitário Zircônia', 5, 100.00, false);
INSERT INTO public.item_pedido VALUES (154, 154, 5, 'Pulseira Riviera Zircônias', 4, 200.00, false);
INSERT INTO public.item_pedido VALUES (155, 155, 7, 'Pingente Árvore da Vida', 7, 80.00, false);
INSERT INTO public.item_pedido VALUES (156, 156, 8, 'Tornozeleira Bolinhas', 7, 90.00, false);
INSERT INTO public.item_pedido VALUES (157, 157, 3, 'Colar Corrente Veneziana', 3, 150.00, false);
INSERT INTO public.item_pedido VALUES (158, 158, 3, 'Colar Corrente Veneziana', 4, 150.00, false);
INSERT INTO public.item_pedido VALUES (159, 159, 7, 'Pingente Árvore da Vida', 5, 80.00, false);
INSERT INTO public.item_pedido VALUES (160, 160, 7, 'Pingente Árvore da Vida', 3, 80.00, false);
INSERT INTO public.item_pedido VALUES (161, 161, 5, 'Pulseira Riviera Zircônias', 2, 200.00, false);


--
-- Data for Name: log_transacao; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: pagamento; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: preferencia_cliente; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.preferencia_cliente VALUES (1, 2, 'Brincos,Anéis', 40.00, 120.00, 'Uso diário,Presente', '2026-12-05 10:27:45.566');
INSERT INTO public.preferencia_cliente VALUES (2, 5, 'Colares,Pingentes', 80.00, 220.00, 'Casamento,Presente', '2026-12-05 10:27:45.568');


--
-- Data for Name: reserva; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.reserva VALUES (1, 1, 2, 1, '2026-11-10 15:48:08.607', false, '2026-11-10 15:43:08.615');
INSERT INTO public.reserva VALUES (2, 1, 2, 1, '2026-11-10 15:48:08.615', false, '2026-11-10 15:43:08.617');
INSERT INTO public.reserva VALUES (3, 1, 2, 1, '2026-11-10 15:48:09.582', false, '2026-11-10 15:43:09.599');
INSERT INTO public.reserva VALUES (4, 1, 2, 1, '2026-11-10 15:48:09.628', false, '2026-11-10 15:43:09.672');
INSERT INTO public.reserva VALUES (6, 1, 2, 1, '2026-11-10 15:49:00.074', false, '2026-11-10 15:44:00.075');
INSERT INTO public.reserva VALUES (5, 1, 2, 1, '2026-11-10 15:49:00.073', false, '2026-11-10 15:44:00.074');
INSERT INTO public.reserva VALUES (7, 1, 2, 1, '2026-11-10 15:49:00.079', false, '2026-11-10 15:44:00.08');
INSERT INTO public.reserva VALUES (8, 1, 2, 1, '2026-11-10 15:49:00.08', false, '2026-11-10 15:44:00.08');
INSERT INTO public.reserva VALUES (9, 1, 2, 1, '2026-11-10 15:49:00.089', false, '2026-11-10 15:44:00.089');
INSERT INTO public.reserva VALUES (10, 1, 2, 1, '2026-11-10 15:49:00.089', false, '2026-11-10 15:44:00.09');
INSERT INTO public.reserva VALUES (11, 1, 1, 1, '2026-11-10 15:50:22.554', false, '2026-11-10 15:45:22.562');
INSERT INTO public.reserva VALUES (12, 1, 1, 1, '2026-11-10 15:50:22.57', false, '2026-11-10 15:45:22.579');
INSERT INTO public.reserva VALUES (13, 1, 6, 1, '2026-11-10 15:50:22.812', false, '2026-11-10 15:45:22.814');
INSERT INTO public.reserva VALUES (14, 1, 6, 1, '2026-11-10 15:50:22.813', false, '2026-11-10 15:45:22.815');
INSERT INTO public.reserva VALUES (15, 1, 5, 1, '2026-11-10 15:50:23.944', false, '2026-11-10 15:45:23.95');
INSERT INTO public.reserva VALUES (16, 1, 5, 1, '2026-11-10 15:50:23.942', false, '2026-11-10 15:45:23.949');
INSERT INTO public.reserva VALUES (17, 1, 1, 1, '2026-11-10 15:50:26.135', false, '2026-11-10 15:45:26.137');
INSERT INTO public.reserva VALUES (18, 1, 1, 1, '2026-11-10 15:50:26.136', false, '2026-11-10 15:45:26.139');
INSERT INTO public.reserva VALUES (19, 1, 1, 1, '2026-11-10 15:50:27.977', false, '2026-11-10 15:45:27.979');
INSERT INTO public.reserva VALUES (20, 1, 1, 1, '2026-11-10 15:50:27.979', false, '2026-11-10 15:45:27.98');
INSERT INTO public.reserva VALUES (21, 1, 1, 1, '2026-11-10 15:50:30.049', false, '2026-11-10 15:45:30.05');
INSERT INTO public.reserva VALUES (22, 1, 1, 1, '2026-11-10 15:50:30.05', false, '2026-11-10 15:45:30.051');
INSERT INTO public.reserva VALUES (23, 1, 1, 1, '2026-11-10 15:50:32.499', false, '2026-11-10 15:45:32.503');
INSERT INTO public.reserva VALUES (24, 1, 1, 1, '2026-11-10 15:50:32.5', false, '2026-11-10 15:45:32.503');
INSERT INTO public.reserva VALUES (25, 1, 1, 1, '2026-11-10 15:50:35.722', false, '2026-11-10 15:45:35.729');
INSERT INTO public.reserva VALUES (26, 1, 1, 1, '2026-11-10 15:50:35.723', false, '2026-11-10 15:45:35.729');
INSERT INTO public.reserva VALUES (27, 1, 1, 1, '2026-11-10 15:50:39.952', false, '2026-11-10 15:45:39.96');
INSERT INTO public.reserva VALUES (28, 1, 1, 1, '2026-11-10 15:50:39.964', false, '2026-11-10 15:45:39.966');
INSERT INTO public.reserva VALUES (29, 1, 6, 1, '2026-11-10 15:50:41.261', false, '2026-11-10 15:45:41.264');
INSERT INTO public.reserva VALUES (30, 1, 6, 1, '2026-11-10 15:50:41.262', false, '2026-11-10 15:45:41.264');
INSERT INTO public.reserva VALUES (31, 1, 1, 1, '2026-11-10 15:50:54.532', false, '2026-11-10 15:45:54.534');
INSERT INTO public.reserva VALUES (32, 1, 1, 1, '2026-11-10 15:50:54.534', false, '2026-11-10 15:45:54.535');
INSERT INTO public.reserva VALUES (33, 1, 1, 1, '2026-11-10 15:50:57.016', false, '2026-11-10 15:45:57.018');
INSERT INTO public.reserva VALUES (34, 1, 1, 1, '2026-11-10 15:50:57.014', false, '2026-11-10 15:45:57.018');
INSERT INTO public.reserva VALUES (35, 1, 1, 1, '2026-11-10 15:51:03.343', false, '2026-11-10 15:46:03.347');
INSERT INTO public.reserva VALUES (36, 1, 1, 1, '2026-11-10 15:51:03.347', false, '2026-11-10 15:46:03.347');
INSERT INTO public.reserva VALUES (37, 1, 1, 1, '2026-11-10 15:51:05.093', false, '2026-11-10 15:46:05.094');
INSERT INTO public.reserva VALUES (38, 1, 1, 1, '2026-11-10 15:51:05.094', false, '2026-11-10 15:46:05.095');
INSERT INTO public.reserva VALUES (39, 1, 1, 1, '2026-11-10 15:51:05.108', false, '2026-11-10 15:46:05.109');
INSERT INTO public.reserva VALUES (40, 1, 1, 1, '2026-11-10 15:51:05.106', false, '2026-11-10 15:46:05.108');
INSERT INTO public.reserva VALUES (41, 1, 1, 1, '2026-11-10 15:51:05.117', false, '2026-11-10 15:46:05.118');
INSERT INTO public.reserva VALUES (42, 1, 1, 1, '2026-11-10 15:51:05.117', false, '2026-11-10 15:46:05.118');
INSERT INTO public.reserva VALUES (43, 1, 1, 1, '2026-11-10 15:53:47.558', false, '2026-11-10 15:48:47.56');
INSERT INTO public.reserva VALUES (44, 1, 1, 1, '2026-11-10 15:53:47.561', false, '2026-11-10 15:48:47.563');
INSERT INTO public.reserva VALUES (45, 1, 6, 1, '2026-11-10 15:53:47.585', false, '2026-11-10 15:48:47.586');
INSERT INTO public.reserva VALUES (46, 1, 6, 1, '2026-11-10 15:53:47.586', false, '2026-11-10 15:48:47.587');
INSERT INTO public.reserva VALUES (47, 1, 5, 1, '2026-11-10 15:53:48.319', false, '2026-11-10 15:48:48.32');
INSERT INTO public.reserva VALUES (48, 1, 5, 1, '2026-11-10 15:53:48.319', false, '2026-11-10 15:48:48.32');
INSERT INTO public.reserva VALUES (49, 1, 1, 1, '2026-11-10 15:53:48.729', false, '2026-11-10 15:48:48.729');
INSERT INTO public.reserva VALUES (50, 1, 1, 1, '2026-11-10 15:53:48.729', false, '2026-11-10 15:48:48.73');
INSERT INTO public.reserva VALUES (51, 1, 1, 1, '2026-11-10 15:53:51.281', false, '2026-11-10 15:48:51.282');
INSERT INTO public.reserva VALUES (52, 1, 1, 1, '2026-11-10 15:53:51.281', false, '2026-11-10 15:48:51.282');
INSERT INTO public.reserva VALUES (53, 1, 1, 1, '2026-11-10 15:53:53.561', false, '2026-11-10 15:48:53.562');
INSERT INTO public.reserva VALUES (54, 1, 1, 1, '2026-11-10 15:53:53.566', false, '2026-11-10 15:48:53.569');
INSERT INTO public.reserva VALUES (55, 1, 1, 1, '2026-11-10 15:53:55.333', false, '2026-11-10 15:48:55.335');
INSERT INTO public.reserva VALUES (56, 1, 1, 1, '2026-11-10 15:53:55.334', false, '2026-11-10 15:48:55.335');
INSERT INTO public.reserva VALUES (57, 1, 1, 1, '2026-11-10 15:53:56.117', false, '2026-11-10 15:48:56.118');
INSERT INTO public.reserva VALUES (58, 1, 1, 1, '2026-11-10 15:53:56.118', false, '2026-11-10 15:48:56.118');
INSERT INTO public.reserva VALUES (59, 1, 1, 1, '2026-11-10 15:53:57.406', false, '2026-11-10 15:48:57.408');
INSERT INTO public.reserva VALUES (60, 1, 1, 1, '2026-11-10 15:53:57.406', false, '2026-11-10 15:48:57.408');
INSERT INTO public.reserva VALUES (61, 1, 6, 1, '2026-11-10 15:53:59.397', false, '2026-11-10 15:48:59.397');
INSERT INTO public.reserva VALUES (62, 1, 6, 1, '2026-11-10 15:53:59.397', false, '2026-11-10 15:48:59.398');
INSERT INTO public.reserva VALUES (63, 1, 1, 1, '2026-11-10 15:54:04.559', false, '2026-11-10 15:49:04.559');
INSERT INTO public.reserva VALUES (64, 1, 1, 1, '2026-11-10 15:54:04.559', false, '2026-11-10 15:49:04.56');
INSERT INTO public.reserva VALUES (65, 1, 1, 1, '2026-11-10 15:54:05.288', false, '2026-11-10 15:49:05.289');
INSERT INTO public.reserva VALUES (66, 1, 1, 1, '2026-11-10 15:54:05.289', false, '2026-11-10 15:49:05.29');
INSERT INTO public.reserva VALUES (67, 1, 1, 1, '2026-11-10 15:54:08.6', false, '2026-11-10 15:49:08.601');
INSERT INTO public.reserva VALUES (68, 1, 1, 1, '2026-11-10 15:54:08.599', false, '2026-11-10 15:49:08.601');
INSERT INTO public.reserva VALUES (69, 1, 1, 1, '2026-11-10 15:54:09.396', false, '2026-11-10 15:49:09.397');
INSERT INTO public.reserva VALUES (70, 1, 1, 1, '2026-11-10 15:54:09.397', false, '2026-11-10 15:49:09.398');
INSERT INTO public.reserva VALUES (71, 1, 1, 1, '2026-11-10 15:54:09.403', false, '2026-11-10 15:49:09.404');
INSERT INTO public.reserva VALUES (72, 1, 1, 1, '2026-11-10 15:54:09.404', false, '2026-11-10 15:49:09.404');
INSERT INTO public.reserva VALUES (73, 1, 1, 1, '2026-11-10 15:54:09.411', false, '2026-11-10 15:49:09.412');
INSERT INTO public.reserva VALUES (74, 1, 1, 1, '2026-11-10 15:54:09.411', false, '2026-11-10 15:49:09.412');
INSERT INTO public.reserva VALUES (75, 1, 1, 1, '2026-11-10 20:49:26.085', false, '2026-11-10 20:44:26.086');
INSERT INTO public.reserva VALUES (76, 1, 1, 1, '2026-11-10 20:49:26.086', false, '2026-11-10 20:44:26.088');
INSERT INTO public.reserva VALUES (77, 1, 6, 1, '2026-11-10 20:49:26.303', false, '2026-11-10 20:44:26.305');
INSERT INTO public.reserva VALUES (78, 1, 6, 1, '2026-11-10 20:49:26.304', false, '2026-11-10 20:44:26.305');
INSERT INTO public.reserva VALUES (79, 1, 5, 1, '2026-11-10 20:49:29.236', false, '2026-11-10 20:44:29.244');
INSERT INTO public.reserva VALUES (80, 1, 5, 1, '2026-11-10 20:49:29.238', false, '2026-11-10 20:44:29.247');
INSERT INTO public.reserva VALUES (81, 1, 1, 1, '2026-11-10 20:49:30.617', false, '2026-11-10 20:44:30.619');
INSERT INTO public.reserva VALUES (82, 1, 1, 1, '2026-11-10 20:49:30.631', false, '2026-11-10 20:44:30.641');
INSERT INTO public.reserva VALUES (83, 1, 1, 1, '2026-11-10 20:49:34.435', false, '2026-11-10 20:44:34.44');
INSERT INTO public.reserva VALUES (84, 1, 1, 1, '2026-11-10 20:49:34.439', false, '2026-11-10 20:44:34.441');
INSERT INTO public.reserva VALUES (85, 1, 1, 1, '2026-11-10 20:49:40.212', false, '2026-11-10 20:44:40.214');
INSERT INTO public.reserva VALUES (86, 1, 1, 1, '2026-11-10 20:49:40.213', false, '2026-11-10 20:44:40.214');
INSERT INTO public.reserva VALUES (87, 1, 1, 1, '2026-11-10 20:49:42.875', false, '2026-11-10 20:44:42.876');
INSERT INTO public.reserva VALUES (88, 1, 1, 1, '2026-11-10 20:49:42.874', false, '2026-11-10 20:44:42.875');
INSERT INTO public.reserva VALUES (89, 1, 1, 1, '2026-11-10 20:49:52.737', false, '2026-11-10 20:44:52.745');
INSERT INTO public.reserva VALUES (90, 1, 1, 1, '2026-11-10 20:49:52.75', false, '2026-11-10 20:44:52.76');
INSERT INTO public.reserva VALUES (91, 1, 1, 1, '2026-11-10 20:49:59.398', false, '2026-11-10 20:44:59.4');
INSERT INTO public.reserva VALUES (92, 1, 1, 1, '2026-11-10 20:49:59.397', false, '2026-11-10 20:44:59.399');
INSERT INTO public.reserva VALUES (93, 1, 6, 1, '2026-11-10 20:50:00.626', false, '2026-11-10 20:45:00.627');
INSERT INTO public.reserva VALUES (94, 1, 6, 1, '2026-11-10 20:50:00.627', false, '2026-11-10 20:45:00.627');
INSERT INTO public.reserva VALUES (95, 1, 1, 1, '2026-11-10 20:50:04.953', false, '2026-11-10 20:45:04.954');
INSERT INTO public.reserva VALUES (96, 1, 1, 1, '2026-11-10 20:50:04.955', false, '2026-11-10 20:45:04.955');
INSERT INTO public.reserva VALUES (97, 1, 1, 1, '2026-11-10 20:50:05.714', false, '2026-11-10 20:45:05.715');
INSERT INTO public.reserva VALUES (98, 1, 1, 1, '2026-11-10 20:50:05.714', false, '2026-11-10 20:45:05.717');
INSERT INTO public.reserva VALUES (99, 1, 1, 1, '2026-11-10 20:50:09.473', false, '2026-11-10 20:45:09.474');
INSERT INTO public.reserva VALUES (100, 1, 1, 1, '2026-11-10 20:50:09.473', false, '2026-11-10 20:45:09.474');
INSERT INTO public.reserva VALUES (101, 1, 1, 1, '2026-11-10 20:50:11.543', false, '2026-11-10 20:45:11.544');
INSERT INTO public.reserva VALUES (102, 1, 1, 1, '2026-11-10 20:50:11.545', false, '2026-11-10 20:45:11.546');
INSERT INTO public.reserva VALUES (103, 1, 1, 1, '2026-11-10 20:50:11.57', false, '2026-11-10 20:45:11.572');
INSERT INTO public.reserva VALUES (104, 1, 1, 1, '2026-11-10 20:50:11.572', false, '2026-11-10 20:45:11.573');
INSERT INTO public.reserva VALUES (105, 1, 1, 1, '2026-11-10 20:50:11.59', false, '2026-11-10 20:45:11.591');
INSERT INTO public.reserva VALUES (106, 1, 1, 1, '2026-11-10 20:50:11.591', false, '2026-11-10 20:45:11.592');
INSERT INTO public.reserva VALUES (107, 1, 1, 1, '2026-11-17 22:37:51.247', false, '2026-11-17 22:32:51.248');
INSERT INTO public.reserva VALUES (108, 1, 1, 1, '2026-11-17 22:37:51.247', false, '2026-11-17 22:32:51.248');
INSERT INTO public.reserva VALUES (109, 1, 6, 1, '2026-11-17 22:37:51.261', false, '2026-11-17 22:32:51.262');
INSERT INTO public.reserva VALUES (110, 1, 6, 1, '2026-11-17 22:37:51.261', false, '2026-11-17 22:32:51.262');
INSERT INTO public.reserva VALUES (112, 1, 5, 1, '2026-11-17 22:37:51.666', false, '2026-11-17 22:32:51.666');
INSERT INTO public.reserva VALUES (111, 1, 5, 1, '2026-11-17 22:37:51.666', false, '2026-11-17 22:32:51.667');
INSERT INTO public.reserva VALUES (113, 1, 1, 1, '2026-11-17 22:37:52', false, '2026-11-17 22:32:52.001');
INSERT INTO public.reserva VALUES (114, 1, 1, 1, '2026-11-17 22:37:52.001', false, '2026-11-17 22:32:52.002');
INSERT INTO public.reserva VALUES (115, 1, 1, 1, '2026-11-17 22:37:52.652', false, '2026-11-17 22:32:52.653');
INSERT INTO public.reserva VALUES (116, 1, 1, 1, '2026-11-17 22:37:52.652', false, '2026-11-17 22:32:52.653');
INSERT INTO public.reserva VALUES (117, 1, 1, 1, '2026-11-17 22:37:53.452', false, '2026-11-17 22:32:53.452');
INSERT INTO public.reserva VALUES (118, 1, 1, 1, '2026-11-17 22:37:53.452', false, '2026-11-17 22:32:53.453');
INSERT INTO public.reserva VALUES (119, 1, 1, 1, '2026-11-17 22:37:54.132', false, '2026-11-17 22:32:54.132');
INSERT INTO public.reserva VALUES (120, 1, 1, 1, '2026-11-17 22:37:54.131', false, '2026-11-17 22:32:54.132');
INSERT INTO public.reserva VALUES (121, 1, 1, 1, '2026-11-17 22:37:54.782', false, '2026-11-17 22:32:54.783');
INSERT INTO public.reserva VALUES (122, 1, 1, 1, '2026-11-17 22:37:54.783', false, '2026-11-17 22:32:54.783');
INSERT INTO public.reserva VALUES (123, 1, 1, 1, '2026-11-17 22:37:55.441', false, '2026-11-17 22:32:55.442');
INSERT INTO public.reserva VALUES (124, 1, 1, 1, '2026-11-17 22:37:55.441', false, '2026-11-17 22:32:55.442');
INSERT INTO public.reserva VALUES (125, 1, 6, 1, '2026-11-17 22:37:56.09', false, '2026-11-17 22:32:56.09');
INSERT INTO public.reserva VALUES (126, 1, 6, 1, '2026-11-17 22:37:56.09', false, '2026-11-17 22:32:56.091');
INSERT INTO public.reserva VALUES (127, 1, 1, 1, '2026-11-17 22:37:58.244', false, '2026-11-17 22:32:58.245');
INSERT INTO public.reserva VALUES (128, 1, 1, 1, '2026-11-17 22:37:58.245', false, '2026-11-17 22:32:58.245');
INSERT INTO public.reserva VALUES (129, 1, 1, 1, '2026-11-17 22:37:58.957', false, '2026-11-17 22:32:58.958');
INSERT INTO public.reserva VALUES (130, 1, 1, 1, '2026-11-17 22:37:58.958', false, '2026-11-17 22:32:58.958');
INSERT INTO public.reserva VALUES (132, 1, 1, 1, '2026-11-17 22:38:02.806', false, '2026-11-17 22:33:02.807');
INSERT INTO public.reserva VALUES (131, 1, 1, 1, '2026-11-17 22:38:02.806', false, '2026-11-17 22:33:02.807');
INSERT INTO public.reserva VALUES (133, 1, 1, 1, '2026-11-17 22:38:03.438', false, '2026-11-17 22:33:03.439');
INSERT INTO public.reserva VALUES (134, 1, 1, 1, '2026-11-17 22:38:03.439', false, '2026-11-17 22:33:03.44');
INSERT INTO public.reserva VALUES (135, 1, 1, 1, '2026-11-17 22:38:03.444', false, '2026-11-17 22:33:03.445');
INSERT INTO public.reserva VALUES (136, 1, 1, 1, '2026-11-17 22:38:03.444', false, '2026-11-17 22:33:03.445');
INSERT INTO public.reserva VALUES (137, 1, 1, 1, '2026-11-17 22:38:03.45', false, '2026-11-17 22:33:03.451');
INSERT INTO public.reserva VALUES (138, 1, 1, 1, '2026-11-17 22:38:03.45', false, '2026-11-17 22:33:03.451');
INSERT INTO public.reserva VALUES (139, 1, 1, 1, '2026-11-17 22:42:10.813', false, '2026-11-17 22:37:10.814');
INSERT INTO public.reserva VALUES (140, 1, 1, 1, '2026-11-17 22:42:10.813', false, '2026-11-17 22:37:10.814');
INSERT INTO public.reserva VALUES (141, 1, 6, 1, '2026-11-17 22:42:10.826', false, '2026-11-17 22:37:10.827');
INSERT INTO public.reserva VALUES (142, 1, 6, 1, '2026-11-17 22:42:10.827', false, '2026-11-17 22:37:10.827');
INSERT INTO public.reserva VALUES (143, 1, 5, 1, '2026-11-17 22:42:11.235', false, '2026-11-17 22:37:11.235');
INSERT INTO public.reserva VALUES (144, 1, 5, 1, '2026-11-17 22:42:11.235', false, '2026-11-17 22:37:11.236');
INSERT INTO public.reserva VALUES (145, 1, 1, 1, '2026-11-17 22:42:11.565', false, '2026-11-17 22:37:11.566');
INSERT INTO public.reserva VALUES (146, 1, 1, 1, '2026-11-17 22:42:11.566', false, '2026-11-17 22:37:11.567');
INSERT INTO public.reserva VALUES (147, 1, 1, 1, '2026-11-17 22:42:12.229', false, '2026-11-17 22:37:12.23');
INSERT INTO public.reserva VALUES (148, 1, 1, 1, '2026-11-17 22:42:12.229', false, '2026-11-17 22:37:12.23');
INSERT INTO public.reserva VALUES (150, 1, 1, 1, '2026-11-17 22:42:13.053', false, '2026-11-17 22:37:13.054');
INSERT INTO public.reserva VALUES (149, 1, 1, 1, '2026-11-17 22:42:13.053', false, '2026-11-17 22:37:13.054');
INSERT INTO public.reserva VALUES (151, 1, 1, 1, '2026-11-17 22:42:13.687', false, '2026-11-17 22:37:13.688');
INSERT INTO public.reserva VALUES (152, 1, 1, 1, '2026-11-17 22:42:13.688', false, '2026-11-17 22:37:13.688');
INSERT INTO public.reserva VALUES (153, 1, 1, 1, '2026-11-17 22:42:14.326', false, '2026-11-17 22:37:14.327');
INSERT INTO public.reserva VALUES (154, 1, 1, 1, '2026-11-17 22:42:14.326', false, '2026-11-17 22:37:14.327');
INSERT INTO public.reserva VALUES (156, 1, 1, 1, '2026-11-17 22:42:14.994', false, '2026-11-17 22:37:14.995');
INSERT INTO public.reserva VALUES (155, 1, 1, 1, '2026-11-17 22:42:14.994', false, '2026-11-17 22:37:14.995');
INSERT INTO public.reserva VALUES (157, 1, 6, 1, '2026-11-17 22:42:15.638', false, '2026-11-17 22:37:15.639');
INSERT INTO public.reserva VALUES (158, 1, 6, 1, '2026-11-17 22:42:15.638', false, '2026-11-17 22:37:15.639');
INSERT INTO public.reserva VALUES (159, 1, 1, 1, '2026-11-17 22:42:18.63', false, '2026-11-17 22:37:18.631');
INSERT INTO public.reserva VALUES (160, 1, 1, 1, '2026-11-17 22:42:18.63', false, '2026-11-17 22:37:18.631');
INSERT INTO public.reserva VALUES (161, 1, 1, 1, '2026-11-17 22:42:19.346', false, '2026-11-17 22:37:19.346');
INSERT INTO public.reserva VALUES (162, 1, 1, 1, '2026-11-17 22:42:19.346', false, '2026-11-17 22:37:19.347');
INSERT INTO public.reserva VALUES (163, 1, 1, 1, '2026-11-17 22:42:23.312', false, '2026-11-17 22:37:23.313');
INSERT INTO public.reserva VALUES (164, 1, 1, 1, '2026-11-17 22:42:23.313', false, '2026-11-17 22:37:23.313');
INSERT INTO public.reserva VALUES (165, 1, 1, 1, '2026-11-17 22:42:23.94', false, '2026-11-17 22:37:23.941');
INSERT INTO public.reserva VALUES (166, 1, 1, 1, '2026-11-17 22:42:23.94', false, '2026-11-17 22:37:23.941');
INSERT INTO public.reserva VALUES (167, 1, 1, 1, '2026-11-17 22:42:23.945', false, '2026-11-17 22:37:23.946');
INSERT INTO public.reserva VALUES (168, 1, 1, 1, '2026-11-17 22:42:23.946', false, '2026-11-17 22:37:23.946');
INSERT INTO public.reserva VALUES (169, 1, 1, 1, '2026-11-17 22:42:23.95', false, '2026-11-17 22:37:23.951');
INSERT INTO public.reserva VALUES (170, 1, 1, 1, '2026-11-17 22:42:23.951', false, '2026-11-17 22:37:23.951');
INSERT INTO public.reserva VALUES (171, 1, 1, 1, '2026-11-23 00:45:40.298', false, '2026-11-23 00:40:40.299');
INSERT INTO public.reserva VALUES (172, 1, 1, 1, '2026-11-23 00:45:40.299', false, '2026-11-23 00:40:40.3');
INSERT INTO public.reserva VALUES (173, 1, 6, 1, '2026-11-23 00:45:40.312', false, '2026-11-23 00:40:40.313');
INSERT INTO public.reserva VALUES (174, 1, 6, 1, '2026-11-23 00:45:40.312', false, '2026-11-23 00:40:40.313');
INSERT INTO public.reserva VALUES (175, 1, 5, 1, '2026-11-23 00:45:40.73', false, '2026-11-23 00:40:40.73');
INSERT INTO public.reserva VALUES (176, 1, 5, 1, '2026-11-23 00:45:40.73', false, '2026-11-23 00:40:40.731');
INSERT INTO public.reserva VALUES (177, 1, 1, 1, '2026-11-23 00:45:41.075', false, '2026-11-23 00:40:41.076');
INSERT INTO public.reserva VALUES (178, 1, 1, 1, '2026-11-23 00:45:41.076', false, '2026-11-23 00:40:41.077');
INSERT INTO public.reserva VALUES (179, 1, 1, 1, '2026-11-23 00:45:41.754', false, '2026-11-23 00:40:41.755');
INSERT INTO public.reserva VALUES (180, 1, 1, 1, '2026-11-23 00:45:41.754', false, '2026-11-23 00:40:41.754');
INSERT INTO public.reserva VALUES (181, 1, 1, 1, '2026-11-23 00:45:42.591', false, '2026-11-23 00:40:42.591');
INSERT INTO public.reserva VALUES (182, 1, 1, 1, '2026-11-23 00:45:42.59', false, '2026-11-23 00:40:42.591');
INSERT INTO public.reserva VALUES (183, 1, 1, 1, '2026-11-23 00:45:43.27', false, '2026-11-23 00:40:43.271');
INSERT INTO public.reserva VALUES (184, 1, 1, 1, '2026-11-23 00:45:43.27', false, '2026-11-23 00:40:43.271');
INSERT INTO public.reserva VALUES (186, 1, 1, 1, '2026-11-23 00:45:43.902', false, '2026-11-23 00:40:43.902');
INSERT INTO public.reserva VALUES (185, 1, 1, 1, '2026-11-23 00:45:43.901', false, '2026-11-23 00:40:43.902');
INSERT INTO public.reserva VALUES (187, 1, 1, 1, '2026-11-23 00:45:44.574', false, '2026-11-23 00:40:44.575');
INSERT INTO public.reserva VALUES (188, 1, 1, 1, '2026-11-23 00:45:44.574', false, '2026-11-23 00:40:44.575');
INSERT INTO public.reserva VALUES (189, 1, 6, 1, '2026-11-23 00:45:45.239', false, '2026-11-23 00:40:45.24');
INSERT INTO public.reserva VALUES (190, 1, 6, 1, '2026-11-23 00:45:45.238', false, '2026-11-23 00:40:45.239');
INSERT INTO public.reserva VALUES (191, 1, 1, 1, '2026-11-23 00:45:48.111', false, '2026-11-23 00:40:48.112');
INSERT INTO public.reserva VALUES (192, 1, 1, 1, '2026-11-23 00:45:48.112', false, '2026-11-23 00:40:48.113');
INSERT INTO public.reserva VALUES (193, 1, 1, 1, '2026-11-23 00:45:48.842', false, '2026-11-23 00:40:48.842');
INSERT INTO public.reserva VALUES (194, 1, 1, 1, '2026-11-23 00:45:48.842', false, '2026-11-23 00:40:48.843');
INSERT INTO public.reserva VALUES (195, 1, 1, 1, '2026-11-23 00:45:52.741', false, '2026-11-23 00:40:52.746');
INSERT INTO public.reserva VALUES (196, 1, 1, 1, '2026-11-23 00:45:52.747', false, '2026-11-23 00:40:52.748');
INSERT INTO public.reserva VALUES (197, 1, 1, 1, '2026-11-23 00:45:53.399', false, '2026-11-23 00:40:53.4');
INSERT INTO public.reserva VALUES (198, 1, 1, 1, '2026-11-23 00:45:53.399', false, '2026-11-23 00:40:53.4');
INSERT INTO public.reserva VALUES (199, 1, 1, 1, '2026-11-23 00:45:53.405', false, '2026-11-23 00:40:53.405');
INSERT INTO public.reserva VALUES (200, 1, 1, 1, '2026-11-23 00:45:53.405', false, '2026-11-23 00:40:53.406');
INSERT INTO public.reserva VALUES (201, 1, 1, 1, '2026-11-23 00:45:53.41', false, '2026-11-23 00:40:53.411');
INSERT INTO public.reserva VALUES (202, 1, 1, 1, '2026-11-23 00:45:53.411', false, '2026-11-23 00:40:53.411');
INSERT INTO public.reserva VALUES (203, 1, 1, 1, '2026-11-23 14:29:21.514', false, '2026-11-23 14:24:21.515');
INSERT INTO public.reserva VALUES (204, 1, 1, 1, '2026-11-23 14:29:21.515', false, '2026-11-23 14:24:21.515');
INSERT INTO public.reserva VALUES (205, 1, 6, 1, '2026-11-23 14:29:21.531', false, '2026-11-23 14:24:21.532');
INSERT INTO public.reserva VALUES (206, 1, 6, 1, '2026-11-23 14:29:21.532', false, '2026-11-23 14:24:21.532');
INSERT INTO public.reserva VALUES (207, 1, 5, 1, '2026-11-23 14:29:21.996', false, '2026-11-23 14:24:21.997');
INSERT INTO public.reserva VALUES (208, 1, 5, 1, '2026-11-23 14:29:21.996', false, '2026-11-23 14:24:21.997');
INSERT INTO public.reserva VALUES (209, 1, 1, 1, '2026-11-23 14:29:22.335', false, '2026-11-23 14:24:22.336');
INSERT INTO public.reserva VALUES (210, 1, 1, 1, '2026-11-23 14:29:22.335', false, '2026-11-23 14:24:22.336');
INSERT INTO public.reserva VALUES (211, 1, 1, 1, '2026-11-23 14:29:23.006', false, '2026-11-23 14:24:23.007');
INSERT INTO public.reserva VALUES (212, 1, 1, 1, '2026-11-23 14:29:23.006', false, '2026-11-23 14:24:23.007');
INSERT INTO public.reserva VALUES (213, 1, 1, 1, '2026-11-23 14:29:23.833', false, '2026-11-23 14:24:23.834');
INSERT INTO public.reserva VALUES (214, 1, 1, 1, '2026-11-23 14:29:23.832', false, '2026-11-23 14:24:23.833');
INSERT INTO public.reserva VALUES (215, 1, 1, 1, '2026-11-23 14:29:24.488', false, '2026-11-23 14:24:24.488');
INSERT INTO public.reserva VALUES (216, 1, 1, 1, '2026-11-23 14:29:24.487', false, '2026-11-23 14:24:24.488');
INSERT INTO public.reserva VALUES (225, 1, 1, 1, '2026-11-23 14:29:29.646', false, '2026-11-23 14:24:29.647');
INSERT INTO public.reserva VALUES (217, 1, 1, 1, '2026-11-23 14:29:25.127', false, '2026-11-23 14:24:25.128');
INSERT INTO public.reserva VALUES (218, 1, 1, 1, '2026-11-23 14:29:25.128', false, '2026-11-23 14:24:25.128');
INSERT INTO public.reserva VALUES (220, 1, 1, 1, '2026-11-23 14:29:25.806', false, '2026-11-23 14:24:25.807');
INSERT INTO public.reserva VALUES (222, 1, 6, 1, '2026-11-23 14:29:26.518', false, '2026-11-23 14:24:26.519');
INSERT INTO public.reserva VALUES (224, 1, 1, 1, '2026-11-23 14:29:28.917', false, '2026-11-23 14:24:28.919');
INSERT INTO public.reserva VALUES (226, 1, 1, 1, '2026-11-23 14:29:29.646', false, '2026-11-23 14:24:29.647');
INSERT INTO public.reserva VALUES (219, 1, 1, 1, '2026-11-23 14:29:25.807', false, '2026-11-23 14:24:25.807');
INSERT INTO public.reserva VALUES (221, 1, 6, 1, '2026-11-23 14:29:26.519', false, '2026-11-23 14:24:26.519');
INSERT INTO public.reserva VALUES (223, 1, 1, 1, '2026-11-23 14:29:28.916', false, '2026-11-23 14:24:28.917');
INSERT INTO public.reserva VALUES (227, 1, 1, 1, '2026-11-23 14:29:33.68', false, '2026-11-23 14:24:33.681');
INSERT INTO public.reserva VALUES (228, 1, 1, 1, '2026-11-23 14:29:33.68', false, '2026-11-23 14:24:33.681');
INSERT INTO public.reserva VALUES (229, 1, 1, 1, '2026-11-23 14:29:34.352', false, '2026-11-23 14:24:34.352');
INSERT INTO public.reserva VALUES (230, 1, 1, 1, '2026-11-23 14:29:34.351', false, '2026-11-23 14:24:34.352');
INSERT INTO public.reserva VALUES (231, 1, 1, 1, '2026-11-23 14:29:34.362', false, '2026-11-23 14:24:34.363');
INSERT INTO public.reserva VALUES (232, 1, 1, 1, '2026-11-23 14:29:34.362', false, '2026-11-23 14:24:34.363');
INSERT INTO public.reserva VALUES (234, 1, 1, 1, '2026-11-23 14:29:34.372', false, '2026-11-23 14:24:34.373');
INSERT INTO public.reserva VALUES (233, 1, 1, 1, '2026-11-23 14:29:34.373', false, '2026-11-23 14:24:34.373');
INSERT INTO public.reserva VALUES (235, 1, 1, 1, '2026-11-24 14:50:03.107', false, '2026-11-24 14:45:03.108');
INSERT INTO public.reserva VALUES (236, 1, 1, 1, '2026-11-24 14:50:03.107', false, '2026-11-24 14:45:03.108');
INSERT INTO public.reserva VALUES (237, 1, 6, 1, '2026-11-24 14:50:03.135', false, '2026-11-24 14:45:03.136');
INSERT INTO public.reserva VALUES (238, 1, 6, 1, '2026-11-24 14:50:03.135', false, '2026-11-24 14:45:03.136');
INSERT INTO public.reserva VALUES (239, 1, 5, 1, '2026-11-24 14:50:03.598', false, '2026-11-24 14:45:03.598');
INSERT INTO public.reserva VALUES (240, 1, 5, 1, '2026-11-24 14:50:03.598', false, '2026-11-24 14:45:03.598');
INSERT INTO public.reserva VALUES (241, 1, 1, 1, '2026-11-24 14:50:03.959', false, '2026-11-24 14:45:03.96');
INSERT INTO public.reserva VALUES (242, 1, 1, 1, '2026-11-24 14:50:03.96', false, '2026-11-24 14:45:03.96');
INSERT INTO public.reserva VALUES (243, 1, 1, 1, '2026-11-24 14:50:04.648', false, '2026-11-24 14:45:04.649');
INSERT INTO public.reserva VALUES (244, 1, 1, 1, '2026-11-24 14:50:04.648', false, '2026-11-24 14:45:04.648');
INSERT INTO public.reserva VALUES (245, 1, 1, 1, '2026-11-24 14:50:05.488', false, '2026-11-24 14:45:05.489');
INSERT INTO public.reserva VALUES (246, 1, 1, 1, '2026-11-24 14:50:05.488', false, '2026-11-24 14:45:05.489');
INSERT INTO public.reserva VALUES (247, 1, 1, 1, '2026-11-24 14:50:06.166', false, '2026-11-24 14:45:06.166');
INSERT INTO public.reserva VALUES (248, 1, 1, 1, '2026-11-24 14:50:06.166', false, '2026-11-24 14:45:06.167');
INSERT INTO public.reserva VALUES (249, 1, 1, 1, '2026-11-24 14:50:06.835', false, '2026-11-24 14:45:06.835');
INSERT INTO public.reserva VALUES (250, 1, 1, 1, '2026-11-24 14:50:06.835', false, '2026-11-24 14:45:06.836');
INSERT INTO public.reserva VALUES (251, 1, 1, 1, '2026-11-24 14:50:07.53', false, '2026-11-24 14:45:07.531');
INSERT INTO public.reserva VALUES (252, 1, 1, 1, '2026-11-24 14:50:07.529', false, '2026-11-24 14:45:07.53');
INSERT INTO public.reserva VALUES (253, 1, 6, 1, '2026-11-24 14:50:08.203', false, '2026-11-24 14:45:08.203');
INSERT INTO public.reserva VALUES (254, 1, 6, 1, '2026-11-24 14:50:08.203', false, '2026-11-24 14:45:08.204');
INSERT INTO public.reserva VALUES (255, 1, 1, 1, '2026-11-24 14:50:10.786', false, '2026-11-24 14:45:10.787');
INSERT INTO public.reserva VALUES (256, 1, 1, 1, '2026-11-24 14:50:10.787', false, '2026-11-24 14:45:10.787');
INSERT INTO public.reserva VALUES (257, 1, 1, 1, '2026-11-24 14:50:11.543', false, '2026-11-24 14:45:11.544');
INSERT INTO public.reserva VALUES (258, 1, 1, 1, '2026-11-24 14:50:11.543', false, '2026-11-24 14:45:11.543');
INSERT INTO public.reserva VALUES (259, 1, 1, 1, '2026-11-24 14:50:15.464', false, '2026-11-24 14:45:15.465');
INSERT INTO public.reserva VALUES (260, 1, 1, 1, '2026-11-24 14:50:15.464', false, '2026-11-24 14:45:15.465');
INSERT INTO public.reserva VALUES (261, 1, 1, 1, '2026-11-24 14:50:16.134', false, '2026-11-24 14:45:16.134');
INSERT INTO public.reserva VALUES (262, 1, 1, 1, '2026-11-24 14:50:16.134', false, '2026-11-24 14:45:16.135');
INSERT INTO public.reserva VALUES (263, 1, 1, 1, '2026-11-24 14:50:16.154', false, '2026-11-24 14:45:16.154');
INSERT INTO public.reserva VALUES (264, 1, 1, 1, '2026-11-24 14:50:16.153', false, '2026-11-24 14:45:16.154');
INSERT INTO public.reserva VALUES (265, 1, 1, 1, '2026-11-24 14:50:16.173', false, '2026-11-24 14:45:16.173');
INSERT INTO public.reserva VALUES (266, 1, 1, 1, '2026-11-24 14:50:16.172', false, '2026-11-24 14:45:16.173');
INSERT INTO public.reserva VALUES (267, 1, 1, 1, '2026-11-24 18:51:53.966', false, '2026-11-24 18:46:53.967');
INSERT INTO public.reserva VALUES (268, 1, 1, 1, '2026-11-24 18:51:53.967', false, '2026-11-24 18:46:53.968');
INSERT INTO public.reserva VALUES (269, 1, 6, 1, '2026-11-24 18:51:53.994', false, '2026-11-24 18:46:53.994');
INSERT INTO public.reserva VALUES (270, 1, 6, 1, '2026-11-24 18:51:53.994', false, '2026-11-24 18:46:53.995');
INSERT INTO public.reserva VALUES (271, 1, 1, 1, '2026-11-24 20:08:21.301', false, '2026-11-24 20:03:21.302');
INSERT INTO public.reserva VALUES (272, 1, 1, 1, '2026-11-24 20:08:21.302', false, '2026-11-24 20:03:21.302');
INSERT INTO public.reserva VALUES (273, 1, 6, 1, '2026-11-24 20:08:21.331', false, '2026-11-24 20:03:21.332');
INSERT INTO public.reserva VALUES (274, 1, 6, 1, '2026-11-24 20:08:21.332', false, '2026-11-24 20:03:21.332');
INSERT INTO public.reserva VALUES (275, 1, 5, 1, '2026-11-24 20:08:21.864', false, '2026-11-24 20:03:21.865');
INSERT INTO public.reserva VALUES (276, 1, 5, 1, '2026-11-24 20:08:21.865', false, '2026-11-24 20:03:21.866');
INSERT INTO public.reserva VALUES (277, 1, 1, 1, '2026-11-24 20:08:22.31', false, '2026-11-24 20:03:22.311');
INSERT INTO public.reserva VALUES (278, 1, 1, 1, '2026-11-24 20:08:22.31', false, '2026-11-24 20:03:22.31');
INSERT INTO public.reserva VALUES (279, 1, 1, 1, '2026-11-24 20:08:23.061', false, '2026-11-24 20:03:23.062');
INSERT INTO public.reserva VALUES (280, 1, 1, 1, '2026-11-24 20:08:23.061', false, '2026-11-24 20:03:23.061');
INSERT INTO public.reserva VALUES (281, 1, 1, 1, '2026-11-24 20:08:23.96', false, '2026-11-24 20:03:23.961');
INSERT INTO public.reserva VALUES (282, 1, 1, 1, '2026-11-24 20:08:23.961', false, '2026-11-24 20:03:23.961');
INSERT INTO public.reserva VALUES (283, 1, 1, 1, '2026-11-24 20:08:24.705', false, '2026-11-24 20:03:24.706');
INSERT INTO public.reserva VALUES (284, 1, 1, 1, '2026-11-24 20:08:24.705', false, '2026-11-24 20:03:24.705');
INSERT INTO public.reserva VALUES (285, 1, 1, 1, '2026-11-24 20:08:25.44', false, '2026-11-24 20:03:25.441');
INSERT INTO public.reserva VALUES (286, 1, 1, 1, '2026-11-24 20:08:25.44', false, '2026-11-24 20:03:25.441');
INSERT INTO public.reserva VALUES (287, 1, 1, 1, '2026-11-24 20:08:26.207', false, '2026-11-24 20:03:26.207');
INSERT INTO public.reserva VALUES (288, 1, 1, 1, '2026-11-24 20:08:26.207', false, '2026-11-24 20:03:26.208');
INSERT INTO public.reserva VALUES (289, 1, 6, 1, '2026-11-24 20:08:26.991', false, '2026-11-24 20:03:26.992');
INSERT INTO public.reserva VALUES (290, 1, 6, 1, '2026-11-24 20:08:26.991', false, '2026-11-24 20:03:26.992');
INSERT INTO public.reserva VALUES (291, 1, 1, 1, '2026-11-24 20:08:29.818', false, '2026-11-24 20:03:29.819');
INSERT INTO public.reserva VALUES (292, 1, 1, 1, '2026-11-24 20:08:29.819', false, '2026-11-24 20:03:29.82');
INSERT INTO public.reserva VALUES (293, 1, 1, 1, '2026-11-24 20:08:30.623', false, '2026-11-24 20:03:30.623');
INSERT INTO public.reserva VALUES (294, 1, 1, 1, '2026-11-24 20:08:30.622', false, '2026-11-24 20:03:30.623');
INSERT INTO public.reserva VALUES (295, 1, 1, 1, '2026-11-24 20:08:34.962', false, '2026-11-24 20:03:34.963');
INSERT INTO public.reserva VALUES (296, 1, 1, 1, '2026-11-24 20:08:34.962', false, '2026-11-24 20:03:34.963');
INSERT INTO public.reserva VALUES (297, 1, 1, 1, '2026-11-24 20:08:35.696', false, '2026-11-24 20:03:35.697');
INSERT INTO public.reserva VALUES (298, 1, 1, 1, '2026-11-24 20:08:35.697', false, '2026-11-24 20:03:35.697');
INSERT INTO public.reserva VALUES (299, 1, 1, 1, '2026-11-24 20:08:35.717', false, '2026-11-24 20:03:35.718');
INSERT INTO public.reserva VALUES (300, 1, 1, 1, '2026-11-24 20:08:35.717', false, '2026-11-24 20:03:35.718');
INSERT INTO public.reserva VALUES (301, 1, 1, 1, '2026-11-24 20:08:35.737', false, '2026-11-24 20:03:35.737');
INSERT INTO public.reserva VALUES (302, 1, 1, 1, '2026-11-24 20:08:35.737', false, '2026-11-24 20:03:35.738');
INSERT INTO public.reserva VALUES (303, 1, 1, 1, '2026-11-24 20:09:16.737', false, '2026-11-24 20:04:16.738');
INSERT INTO public.reserva VALUES (304, 1, 1, 1, '2026-11-24 20:09:16.738', false, '2026-11-24 20:04:16.738');
INSERT INTO public.reserva VALUES (306, 1, 1, 1, '2026-11-24 20:09:17.552', false, '2026-11-24 20:04:17.552');
INSERT INTO public.reserva VALUES (305, 1, 1, 1, '2026-11-24 20:09:17.552', false, '2026-11-24 20:04:17.553');
INSERT INTO public.reserva VALUES (308, 1, 1, 1, '2026-11-24 20:09:22.1', false, '2026-11-24 20:04:22.101');
INSERT INTO public.reserva VALUES (307, 1, 1, 1, '2026-11-24 20:09:22.1', false, '2026-11-24 20:04:22.1');
INSERT INTO public.reserva VALUES (310, 1, 1, 1, '2026-11-24 20:09:22.817', false, '2026-11-24 20:04:22.818');
INSERT INTO public.reserva VALUES (309, 1, 1, 1, '2026-11-24 20:09:22.817', false, '2026-11-24 20:04:22.818');
INSERT INTO public.reserva VALUES (311, 1, 1, 1, '2026-11-24 20:09:22.837', false, '2026-11-24 20:04:22.838');
INSERT INTO public.reserva VALUES (312, 1, 1, 1, '2026-11-24 20:09:22.837', false, '2026-11-24 20:04:22.838');
INSERT INTO public.reserva VALUES (314, 1, 1, 1, '2026-11-24 20:09:22.859', false, '2026-11-24 20:04:22.86');
INSERT INTO public.reserva VALUES (313, 1, 1, 1, '2026-11-24 20:09:22.859', false, '2026-11-24 20:04:22.86');
INSERT INTO public.reserva VALUES (316, 1, 1, 1, '2026-11-24 20:16:48.52', false, '2026-11-24 20:11:48.521');
INSERT INTO public.reserva VALUES (315, 1, 1, 1, '2026-11-24 20:16:48.52', false, '2026-11-24 20:11:48.52');
INSERT INTO public.reserva VALUES (317, 1, 6, 1, '2026-11-24 20:16:48.548', false, '2026-11-24 20:11:48.549');
INSERT INTO public.reserva VALUES (318, 1, 6, 1, '2026-11-24 20:16:48.549', false, '2026-11-24 20:11:48.549');
INSERT INTO public.reserva VALUES (320, 1, 5, 1, '2026-11-24 20:16:48.991', false, '2026-11-24 20:11:48.992');
INSERT INTO public.reserva VALUES (319, 1, 5, 1, '2026-11-24 20:16:48.991', false, '2026-11-24 20:11:48.992');
INSERT INTO public.reserva VALUES (321, 1, 1, 1, '2026-11-24 20:16:49.353', false, '2026-11-24 20:11:49.353');
INSERT INTO public.reserva VALUES (322, 1, 1, 1, '2026-11-24 20:16:49.353', false, '2026-11-24 20:11:49.354');
INSERT INTO public.reserva VALUES (323, 1, 1, 1, '2026-11-24 20:16:50.035', false, '2026-11-24 20:11:50.036');
INSERT INTO public.reserva VALUES (324, 1, 1, 1, '2026-11-24 20:16:50.035', false, '2026-11-24 20:11:50.036');
INSERT INTO public.reserva VALUES (325, 1, 1, 1, '2026-11-24 20:16:50.879', false, '2026-11-24 20:11:50.88');
INSERT INTO public.reserva VALUES (326, 1, 1, 1, '2026-11-24 20:16:50.88', false, '2026-11-24 20:11:50.881');
INSERT INTO public.reserva VALUES (327, 1, 1, 1, '2026-11-24 20:16:51.551', false, '2026-11-24 20:11:51.552');
INSERT INTO public.reserva VALUES (328, 1, 1, 1, '2026-11-24 20:16:51.551', false, '2026-11-24 20:11:51.551');
INSERT INTO public.reserva VALUES (329, 1, 1, 1, '2026-11-24 20:16:52.219', false, '2026-11-24 20:11:52.219');
INSERT INTO public.reserva VALUES (330, 1, 1, 1, '2026-11-24 20:16:52.219', false, '2026-11-24 20:11:52.219');
INSERT INTO public.reserva VALUES (331, 1, 1, 1, '2026-11-24 20:16:52.904', false, '2026-11-24 20:11:52.905');
INSERT INTO public.reserva VALUES (332, 1, 1, 1, '2026-11-24 20:16:52.904', false, '2026-11-24 20:11:52.905');
INSERT INTO public.reserva VALUES (333, 1, 6, 1, '2026-11-24 20:16:53.572', false, '2026-11-24 20:11:53.573');
INSERT INTO public.reserva VALUES (334, 1, 6, 1, '2026-11-24 20:16:53.573', false, '2026-11-24 20:11:53.574');
INSERT INTO public.reserva VALUES (338, 1, 1, 1, '2026-11-24 20:16:56.774', false, '2026-11-24 20:11:56.775');
INSERT INTO public.reserva VALUES (335, 1, 1, 1, '2026-11-24 20:16:56.032', false, '2026-11-24 20:11:56.033');
INSERT INTO public.reserva VALUES (337, 1, 1, 1, '2026-11-24 20:16:56.774', false, '2026-11-24 20:11:56.774');
INSERT INTO public.reserva VALUES (339, 1, 1, 1, '2026-11-24 20:17:00.859', false, '2026-11-24 20:12:00.859');
INSERT INTO public.reserva VALUES (342, 1, 1, 1, '2026-11-24 20:17:01.524', false, '2026-11-24 20:12:01.524');
INSERT INTO public.reserva VALUES (343, 1, 1, 1, '2026-11-24 20:17:01.542', false, '2026-11-24 20:12:01.543');
INSERT INTO public.reserva VALUES (345, 1, 1, 1, '2026-11-24 20:17:01.561', false, '2026-11-24 20:12:01.562');
INSERT INTO public.reserva VALUES (336, 1, 1, 1, '2026-11-24 20:16:56.032', false, '2026-11-24 20:11:56.033');
INSERT INTO public.reserva VALUES (340, 1, 1, 1, '2026-11-24 20:17:00.859', false, '2026-11-24 20:12:00.86');
INSERT INTO public.reserva VALUES (341, 1, 1, 1, '2026-11-24 20:17:01.523', false, '2026-11-24 20:12:01.524');
INSERT INTO public.reserva VALUES (344, 1, 1, 1, '2026-11-24 20:17:01.543', false, '2026-11-24 20:12:01.543');
INSERT INTO public.reserva VALUES (346, 1, 1, 1, '2026-11-24 20:17:01.562', false, '2026-11-24 20:12:01.563');
INSERT INTO public.reserva VALUES (347, 1, 1, 1, '2026-12-03 20:29:21.456', false, '2026-12-03 20:24:21.457');
INSERT INTO public.reserva VALUES (348, 1, 1, 1, '2026-12-03 20:29:21.457', false, '2026-12-03 20:24:21.457');
INSERT INTO public.reserva VALUES (349, 1, 6, 1, '2026-12-03 20:29:21.481', false, '2026-12-03 20:24:21.481');
INSERT INTO public.reserva VALUES (350, 1, 6, 1, '2026-12-03 20:29:21.481', false, '2026-12-03 20:24:21.482');
INSERT INTO public.reserva VALUES (351, 1, 5, 1, '2026-12-03 20:29:21.939', false, '2026-12-03 20:24:21.94');
INSERT INTO public.reserva VALUES (352, 1, 5, 1, '2026-12-03 20:29:21.94', false, '2026-12-03 20:24:21.94');
INSERT INTO public.reserva VALUES (353, 1, 1, 1, '2026-12-03 20:29:22.288', false, '2026-12-03 20:24:22.289');
INSERT INTO public.reserva VALUES (354, 1, 1, 1, '2026-12-03 20:29:22.288', false, '2026-12-03 20:24:22.289');
INSERT INTO public.reserva VALUES (355, 1, 1, 1, '2026-12-03 20:29:22.968', false, '2026-12-03 20:24:22.969');
INSERT INTO public.reserva VALUES (356, 1, 1, 1, '2026-12-03 20:29:22.969', false, '2026-12-03 20:24:22.969');
INSERT INTO public.reserva VALUES (357, 1, 1, 1, '2026-12-03 20:29:23.784', false, '2026-12-03 20:24:23.784');
INSERT INTO public.reserva VALUES (358, 1, 1, 1, '2026-12-03 20:29:23.784', false, '2026-12-03 20:24:23.785');
INSERT INTO public.reserva VALUES (360, 1, 1, 1, '2026-12-03 20:29:24.455', false, '2026-12-03 20:24:24.456');
INSERT INTO public.reserva VALUES (359, 1, 1, 1, '2026-12-03 20:29:24.455', false, '2026-12-03 20:24:24.456');
INSERT INTO public.reserva VALUES (362, 1, 1, 1, '2026-12-03 20:29:25.118', false, '2026-12-03 20:24:25.119');
INSERT INTO public.reserva VALUES (361, 1, 1, 1, '2026-12-03 20:29:25.118', false, '2026-12-03 20:24:25.118');
INSERT INTO public.reserva VALUES (363, 1, 1, 1, '2026-12-03 20:29:25.792', false, '2026-12-03 20:24:25.792');
INSERT INTO public.reserva VALUES (364, 1, 1, 1, '2026-12-03 20:29:25.792', false, '2026-12-03 20:24:25.792');
INSERT INTO public.reserva VALUES (366, 1, 6, 1, '2026-12-03 20:29:26.453', false, '2026-12-03 20:24:26.454');
INSERT INTO public.reserva VALUES (365, 1, 6, 1, '2026-12-03 20:29:26.453', false, '2026-12-03 20:24:26.454');
INSERT INTO public.reserva VALUES (367, 1, 1, 1, '2026-12-03 20:29:28.784', false, '2026-12-03 20:24:28.785');
INSERT INTO public.reserva VALUES (368, 1, 1, 1, '2026-12-03 20:29:28.784', false, '2026-12-03 20:24:28.785');
INSERT INTO public.reserva VALUES (369, 1, 1, 1, '2026-12-03 20:29:29.541', false, '2026-12-03 20:24:29.542');
INSERT INTO public.reserva VALUES (370, 1, 1, 1, '2026-12-03 20:29:29.542', false, '2026-12-03 20:24:29.543');
INSERT INTO public.reserva VALUES (371, 1, 1, 1, '2026-12-03 20:29:33.044', false, '2026-12-03 20:24:33.045');
INSERT INTO public.reserva VALUES (372, 1, 1, 1, '2026-12-03 20:29:33.044', false, '2026-12-03 20:24:33.045');
INSERT INTO public.reserva VALUES (373, 1, 1, 1, '2026-12-03 20:29:33.713', false, '2026-12-03 20:24:33.714');
INSERT INTO public.reserva VALUES (374, 1, 1, 1, '2026-12-03 20:29:33.713', false, '2026-12-03 20:24:33.714');
INSERT INTO public.reserva VALUES (375, 1, 1, 1, '2026-12-03 20:29:33.732', false, '2026-12-03 20:24:33.733');
INSERT INTO public.reserva VALUES (376, 1, 1, 1, '2026-12-03 20:29:33.732', false, '2026-12-03 20:24:33.733');
INSERT INTO public.reserva VALUES (377, 1, 1, 1, '2026-12-03 20:29:33.752', false, '2026-12-03 20:24:33.752');
INSERT INTO public.reserva VALUES (378, 1, 1, 1, '2026-12-03 20:29:33.752', false, '2026-12-03 20:24:33.752');
INSERT INTO public.reserva VALUES (379, 1, 1, 1, '2026-12-05 10:29:37.209', false, '2026-12-05 10:24:37.21');
INSERT INTO public.reserva VALUES (380, 1, 1, 1, '2026-12-05 10:29:37.21', false, '2026-12-05 10:24:37.211');
INSERT INTO public.reserva VALUES (382, 1, 6, 1, '2026-12-05 10:29:37.234', false, '2026-12-05 10:24:37.235');
INSERT INTO public.reserva VALUES (381, 1, 6, 1, '2026-12-05 10:29:37.235', false, '2026-12-05 10:24:37.235');
INSERT INTO public.reserva VALUES (384, 1, 5, 1, '2026-12-05 10:29:37.709', false, '2026-12-05 10:24:37.71');
INSERT INTO public.reserva VALUES (383, 1, 5, 1, '2026-12-05 10:29:37.709', false, '2026-12-05 10:24:37.71');
INSERT INTO public.reserva VALUES (385, 1, 1, 1, '2026-12-05 10:29:38.064', false, '2026-12-05 10:24:38.065');
INSERT INTO public.reserva VALUES (386, 1, 1, 1, '2026-12-05 10:29:38.064', false, '2026-12-05 10:24:38.065');
INSERT INTO public.reserva VALUES (387, 1, 1, 1, '2026-12-05 10:29:38.741', false, '2026-12-05 10:24:38.742');
INSERT INTO public.reserva VALUES (388, 1, 1, 1, '2026-12-05 10:29:38.741', false, '2026-12-05 10:24:38.741');
INSERT INTO public.reserva VALUES (389, 1, 1, 1, '2026-12-05 10:29:39.575', false, '2026-12-05 10:24:39.575');
INSERT INTO public.reserva VALUES (390, 1, 1, 1, '2026-12-05 10:29:39.575', false, '2026-12-05 10:24:39.576');
INSERT INTO public.reserva VALUES (391, 1, 1, 1, '2026-12-05 10:29:40.259', false, '2026-12-05 10:24:40.26');
INSERT INTO public.reserva VALUES (392, 1, 1, 1, '2026-12-05 10:29:40.259', false, '2026-12-05 10:24:40.26');
INSERT INTO public.reserva VALUES (393, 1, 1, 1, '2026-12-05 10:29:40.95', false, '2026-12-05 10:24:40.951');
INSERT INTO public.reserva VALUES (394, 1, 1, 1, '2026-12-05 10:29:40.949', false, '2026-12-05 10:24:40.95');
INSERT INTO public.reserva VALUES (395, 1, 1, 1, '2026-12-05 10:29:41.629', false, '2026-12-05 10:24:41.63');
INSERT INTO public.reserva VALUES (396, 1, 1, 1, '2026-12-05 10:29:41.629', false, '2026-12-05 10:24:41.63');
INSERT INTO public.reserva VALUES (397, 1, 6, 1, '2026-12-05 10:29:42.311', false, '2026-12-05 10:24:42.312');
INSERT INTO public.reserva VALUES (398, 1, 6, 1, '2026-12-05 10:29:42.311', false, '2026-12-05 10:24:42.311');
INSERT INTO public.reserva VALUES (399, 1, 1, 1, '2026-12-05 10:29:45.049', false, '2026-12-05 10:24:45.05');
INSERT INTO public.reserva VALUES (400, 1, 1, 1, '2026-12-05 10:29:45.05', false, '2026-12-05 10:24:45.051');
INSERT INTO public.reserva VALUES (401, 1, 1, 1, '2026-12-05 10:29:45.822', false, '2026-12-05 10:24:45.823');
INSERT INTO public.reserva VALUES (402, 1, 1, 1, '2026-12-05 10:29:45.823', false, '2026-12-05 10:24:45.823');
INSERT INTO public.reserva VALUES (403, 1, 1, 1, '2026-12-05 10:29:49.798', false, '2026-12-05 10:24:49.799');
INSERT INTO public.reserva VALUES (404, 1, 1, 1, '2026-12-05 10:29:49.799', false, '2026-12-05 10:24:49.799');
INSERT INTO public.reserva VALUES (405, 1, 1, 1, '2026-12-05 10:29:50.465', false, '2026-12-05 10:24:50.465');
INSERT INTO public.reserva VALUES (406, 1, 1, 1, '2026-12-05 10:29:50.465', false, '2026-12-05 10:24:50.466');
INSERT INTO public.reserva VALUES (407, 1, 1, 1, '2026-12-05 10:29:50.486', false, '2026-12-05 10:24:50.487');
INSERT INTO public.reserva VALUES (408, 1, 1, 1, '2026-12-05 10:29:50.487', false, '2026-12-05 10:24:50.488');
INSERT INTO public.reserva VALUES (409, 1, 1, 1, '2026-12-05 10:29:50.504', false, '2026-12-05 10:24:50.505');
INSERT INTO public.reserva VALUES (410, 1, 1, 1, '2026-12-05 10:29:50.505', false, '2026-12-05 10:24:50.505');


--
-- Name: cartao_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cartao_id_seq', 5, true);


--
-- Name: categoria_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categoria_id_seq', 6, true);


--
-- Name: cliente_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cliente_id_seq', 5, true);


--
-- Name: cupom_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cupom_id_seq', 5, true);


--
-- Name: endereco_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.endereco_id_seq', 5, true);


--
-- Name: feedback_chat_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.feedback_chat_id_seq', 6, true);


--
-- Name: grupo_precificacao_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.grupo_precificacao_id_seq', 3, true);


--
-- Name: item_pedido_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.item_pedido_id_seq', 161, true);


--
-- Name: log_transacao_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.log_transacao_id_seq', 1, false);


--
-- Name: pagamento_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pagamento_id_seq', 1, false);


--
-- Name: pedido_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pedido_id_seq', 161, true);


--
-- Name: preferencia_cliente_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.preferencia_cliente_id_seq', 2, true);


--
-- Name: produto_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.produto_id_seq', 100, true);


--
-- Name: reserva_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reserva_id_seq', 410, true);


--
-- PostgreSQL database dump complete
--

\unrestrict FstBgqXyCgFTccFMNI4xV51a6wK4OdBqqn3djalF2G4x0ORrwnO7hdPEarxt5oW


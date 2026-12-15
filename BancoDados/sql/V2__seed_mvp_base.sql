-- ============================================================================
-- ZUVVI — Ecossistema Automotivo
-- Flyway Migration V2: Dados Iniciais (Planos, Limites, RBAC, Comissões e Flags)
-- ============================================================================

SET NAMES utf8mb4;

-- 1. Planos comerciais (Proposta Seção 2 e 5.1)
INSERT INTO plano (codigo, nome, preco_mensal, ativo) VALUES
('LOJISTA_GRATUITO', 'Lojista Gratuito', 0.00, 1),
('CRM_COMPLETO', 'CRM Completo', 399.00, 1)
ON DUPLICATE KEY UPDATE nome = VALUES(nome), preco_mensal = VALUES(preco_mensal), ativo = VALUES(ativo);

-- 2. Direitos por plano (20 anúncios no gratuito, 40 no CRM completo)
INSERT INTO plano_direito (plano_id, recurso_codigo, limite_valor, habilitado)
SELECT p.id, d.recurso_codigo, d.limite_valor, d.habilitado
FROM plano p
JOIN (
    SELECT 'LOJISTA_GRATUITO' AS plano_codigo, 'ANUNCIOS_ATIVOS' AS recurso_codigo, 20 AS limite_valor, 1 AS habilitado
    UNION ALL SELECT 'LOJISTA_GRATUITO', 'CRM_ACESSO', NULL, 0
    UNION ALL SELECT 'CRM_COMPLETO', 'ANUNCIOS_ATIVOS', 40, 1
    UNION ALL SELECT 'CRM_COMPLETO', 'CRM_ACESSO', NULL, 1
    UNION ALL SELECT 'CRM_COMPLETO', 'IA_DIRETOR_MENSAL', 100, 1
) d ON p.codigo = d.plano_codigo
ON DUPLICATE KEY UPDATE limite_valor = VALUES(limite_valor), habilitado = VALUES(habilitado);

-- 3. Papéis padrão de plataforma e loja (Proposta Seção 5)
INSERT INTO papel (loja_id, codigo, nome, escopo, sistema) VALUES
(NULL, 'ADMIN_ZUVVI', 'Administrador ZUVVI', 'PLATAFORMA', 1),
(NULL, 'REPRESENTANTE', 'Representante Comercial', 'REPRESENTANTE', 1),
(NULL, 'LOJA_DONO', 'Dono da Loja', 'LOJA', 1),
(NULL, 'LOJA_GERENTE', 'Gerente', 'LOJA', 1),
(NULL, 'LOJA_VENDEDOR', 'Vendedor', 'LOJA', 1),
(NULL, 'LOJA_FINANCEIRO', 'Financeiro', 'LOJA', 1)
ON DUPLICATE KEY UPDATE nome = VALUES(nome);

-- 4. Permissões base
INSERT INTO permissao (codigo, nome, modulo) VALUES
('ESTOQUE_VER', 'Visualizar estoque', 'ESTOQUE'),
('ESTOQUE_EDITAR', 'Criar e editar veículos', 'ESTOQUE'),
('PRECO_ALTERAR', 'Alterar preço de veículos', 'ESTOQUE'),
('ANUNCIO_PUBLICAR', 'Publicar e pausar anúncios', 'MARKETPLACE'),
('LEAD_VER', 'Visualizar leads', 'CRM'),
('LEAD_ATENDER', 'Atender e mover oportunidades', 'CRM'),
('PROPOSTA_ENVIAR', 'Criar e enviar propostas', 'CRM'),
('VENDA_FECHAR', 'Marcar veículo como vendido', 'CRM'),
('FINANCEIRO_VER', 'Visualizar assinatura e faturas', 'BILLING'),
('EQUIPE_GERIR', 'Gerir equipe e permissões da loja', 'IDENTIDADE'),
('MODERACAO_GERIR', 'Moderar anúncios e denúncias', 'ADMIN'),
('REPRESENTANTE_GERIR', 'Aprovar representantes e repasses', 'REPRESENTANTES')
ON DUPLICATE KEY UPDATE nome = VALUES(nome), modulo = VALUES(modulo);

-- 5. Associação inicial papel <-> permissão
INSERT IGNORE INTO papel_permissao (papel_id, permissao_id)
SELECT pa.id, pe.id
FROM papel pa
JOIN permissao pe
WHERE pa.loja_id IS NULL AND pa.codigo = 'LOJA_DONO' AND pe.modulo IN ('ESTOQUE','MARKETPLACE','CRM','BILLING','IDENTIDADE');

INSERT IGNORE INTO papel_permissao (papel_id, permissao_id)
SELECT pa.id, pe.id
FROM papel pa
JOIN permissao pe
WHERE pa.loja_id IS NULL AND pa.codigo = 'LOJA_VENDEDOR' AND pe.codigo IN ('ESTOQUE_VER','LEAD_VER','LEAD_ATENDER','PROPOSTA_ENVIAR');

INSERT IGNORE INTO papel_permissao (papel_id, permissao_id)
SELECT pa.id, pe.id
FROM papel pa
JOIN permissao pe
WHERE pa.loja_id IS NULL AND pa.codigo = 'ADMIN_ZUVVI';

-- 6. Regra de comissão padrão v1 (50% 1ª parcela, 10% 2ª-12ª, carência 30 dias)
INSERT INTO regra_comissao (nome, versao, percentual_primeira, percentual_demais, teto_parcelas, dias_carencia, base_calculo, vigencia_inicio, ativa)
SELECT 'Regra Padrão MVP 2026', 1, 50.00, 10.00, 12, 30, 'VALOR_RECEBIDO', '2026-01-01', 1
WHERE NOT EXISTS (SELECT 1 FROM regra_comissao WHERE nome = 'Regra Padrão MVP 2026' AND versao = 1);

-- 7. Feature flags iniciais para piloto
INSERT INTO feature_flag (codigo, nome, descricao, ativa_global) VALUES
('PILOTO_CRM', 'Acesso ao Piloto CRM', 'Libera CRM completo para lojas piloto', 0),
('IMPORTADOR_CSV', 'Importação CSV de Estoque', 'Habilita carga em lote por planilha CSV', 1),
('PORTAL_REPRESENTANTE', 'Portal do Representante', 'Libera área de representantes após Gate 2', 0)
ON DUPLICATE KEY UPDATE nome = VALUES(nome);

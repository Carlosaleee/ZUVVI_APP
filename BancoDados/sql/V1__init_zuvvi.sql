-- ============================================================================
-- ZUVVI — Ecossistema Automotivo
-- Flyway Migration V1: Schema Inicial (MVP Fase 1 + Base de IA e Auditoria)
-- Alinhado aos Diagramas ER e Proposta Técnica v2.0 (MySQL 8.4)
-- ============================================================================
-- Ajustes estruturais aplicados sobre o DER original:
-- 1. Uso de VARCHAR + CHECK em vez de ENUM nativo (facilita evoluções Flyway)
-- 2. Multi-tenancy: usuario.loja_id nullable, perfil_loja.loja_id UNIQUE,
--    anuncio.loja_id nullable com CHECK de origem, papel UNIQUE(loja_id, codigo)
-- 3. Geolocalização real: POINT SRID 4326 + SPATIAL INDEX em loja e anuncio
-- 4. Segurança e LGPD: suporte a 2FA (usuario + usuario_mfa_codigo_recuperacao)
--    e colunas *_hash CHAR(64) para busca em PII criptografada
-- 5. Índices compostos começando por loja_id + FULLTEXT em anuncio
-- ============================================================================

SET NAMES utf8mb4;

-- ============================================================================
-- 1. IDENTIDADE E TENANCY (14 tabelas + 1 tabela 2FA = 15 tabelas)
-- ============================================================================

CREATE TABLE loja (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    razao_social        VARCHAR(180)    NOT NULL,
    nome_fantasia       VARCHAR(150)    NOT NULL,
    cnpj                CHAR(14)        NOT NULL,
    slug                VARCHAR(160)    NOT NULL,
    email               VARCHAR(255)    NOT NULL,
    telefone_enc        VARBINARY(512)  NULL,
    telefone_hash       CHAR(64)        NULL,
    whatsapp_enc        VARBINARY(512)  NULL,
    cep                 CHAR(8)         NULL,
    logradouro          VARCHAR(180)    NULL,
    numero              VARCHAR(20)     NULL,
    complemento         VARCHAR(80)     NULL,
    bairro              VARCHAR(100)    NULL,
    cidade              VARCHAR(100)    NOT NULL,
    uf                  CHAR(2)         NOT NULL,
    latitude            DECIMAL(9,6)    NULL,
    longitude           DECIMAL(9,6)    NULL,
    localizacao         POINT           SRID 4326 NOT NULL,
    cnpj_verificado     TINYINT(1)      NOT NULL DEFAULT 0,
    status              VARCHAR(30)     NOT NULL DEFAULT 'PENDENTE',
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_loja_cnpj (cnpj),
    UNIQUE KEY uq_loja_slug (slug),
    KEY idx_loja_cidade_uf (uf, cidade),
    KEY idx_loja_status (status),
    SPATIAL KEY sp_loja_localizacao (localizacao),
    CONSTRAINT chk_loja_status CHECK (status IN ('PENDENTE', 'ATIVA', 'SUSPENSA', 'INATIVA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usuario (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NULL COMMENT 'Nullable para compradores, particulares, representantes e admin ZUVVI',
    tipo                VARCHAR(30)     NOT NULL,
    nome                VARCHAR(150)    NOT NULL,
    email               VARCHAR(255)    NOT NULL,
    senha_hash          VARCHAR(255)    NOT NULL,
    telefone_enc        VARBINARY(512)  NULL,
    telefone_hash       CHAR(64)        NULL,
    cpf_enc             VARBINARY(512)  NULL,
    cpf_hash            CHAR(64)        NULL,
    celular_verificado  TINYINT(1)      NOT NULL DEFAULT 0,
    mfa_ativo           TINYINT(1)      NOT NULL DEFAULT 0,
    mfa_segredo_enc     VARBINARY(512)  NULL,
    tentativas_falhas   INT UNSIGNED    NOT NULL DEFAULT 0,
    bloqueado_ate       DATETIME(3)     NULL,
    ultimo_login_em     DATETIME(3)     NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'ATIVO',
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_usuario_email (email),
    KEY idx_usuario_loja (loja_id, status),
    KEY idx_usuario_tel_hash (telefone_hash),
    KEY idx_usuario_cpf_hash (cpf_hash),
    CONSTRAINT fk_usuario_loja FOREIGN KEY (loja_id) REFERENCES loja (id),
    CONSTRAINT chk_usuario_tipo CHECK (tipo IN ('COMPRADOR', 'PARTICULAR', 'LOJA', 'REPRESENTANTE', 'ADMIN_ZUVVI')),
    CONSTRAINT chk_usuario_status CHECK (status IN ('ATIVO', 'BLOQUEADO', 'INATIVO', 'PENDENTE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usuario_mfa_codigo_recuperacao (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario_id          BIGINT UNSIGNED NOT NULL,
    codigo_hash         CHAR(64)        NOT NULL,
    usado_em            DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_mfa_rec_usuario (usuario_id, usado_em),
    CONSTRAINT fk_mfa_rec_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE papel (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NULL COMMENT 'NULL para papéis globais/padrão da plataforma',
    codigo              VARCHAR(40)     NOT NULL,
    nome                VARCHAR(80)     NOT NULL,
    escopo              VARCHAR(20)     NOT NULL DEFAULT 'LOJA',
    sistema             TINYINT(1)      NOT NULL DEFAULT 0,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_papel_loja_codigo (loja_id, codigo),
    CONSTRAINT fk_papel_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT chk_papel_escopo CHECK (escopo IN ('PLATAFORMA', 'LOJA', 'REPRESENTANTE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE permissao (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo              VARCHAR(60)     NOT NULL,
    nome                VARCHAR(100)    NOT NULL,
    modulo              VARCHAR(40)     NOT NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_permissao_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE papel_permissao (
    papel_id            BIGINT UNSIGNED NOT NULL,
    permissao_id        BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (papel_id, permissao_id),
    CONSTRAINT fk_pp_papel FOREIGN KEY (papel_id) REFERENCES papel (id) ON DELETE CASCADE,
    CONSTRAINT fk_pp_permissao FOREIGN KEY (permissao_id) REFERENCES permissao (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usuario_papel (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario_id              BIGINT UNSIGNED NOT NULL,
    papel_id                BIGINT UNSIGNED NOT NULL,
    loja_id                 BIGINT UNSIGNED NULL,
    concedido_por_usuario_id BIGINT UNSIGNED NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_usuario_papel_escopo (usuario_id, papel_id, loja_id),
    KEY idx_up_loja (loja_id, usuario_id),
    CONSTRAINT fk_up_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE,
    CONSTRAINT fk_up_papel FOREIGN KEY (papel_id) REFERENCES papel (id) ON DELETE CASCADE,
    CONSTRAINT fk_up_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_up_concedido FOREIGN KEY (concedido_por_usuario_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE convite (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id                 BIGINT UNSIGNED NULL,
    papel_id                BIGINT UNSIGNED NOT NULL,
    usuario_id              BIGINT UNSIGNED NULL,
    convidado_por_usuario_id BIGINT UNSIGNED NOT NULL,
    tipo                    VARCHAR(30)     NOT NULL,
    email                   VARCHAR(255)    NOT NULL,
    token_hash              CHAR(64)        NOT NULL,
    status                  VARCHAR(20)     NOT NULL DEFAULT 'PENDENTE',
    expira_em               DATETIME(3)     NOT NULL,
    aceito_em               DATETIME(3)     NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_convite_token (token_hash),
    KEY idx_convite_loja_status (loja_id, status),
    CONSTRAINT fk_convite_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_convite_papel FOREIGN KEY (papel_id) REFERENCES papel (id),
    CONSTRAINT fk_convite_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT fk_convite_por FOREIGN KEY (convidado_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_convite_tipo CHECK (tipo IN ('EQUIPE_LOJA', 'REPRESENTANTE', 'ADMIN')),
    CONSTRAINT chk_convite_status CHECK (status IN ('PENDENTE', 'ACEITO', 'EXPIRADO', 'CANCELADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sessao (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario_id          BIGINT UNSIGNED NOT NULL,
    refresh_token_hash  CHAR(64)        NOT NULL,
    ip                  VARCHAR(45)     NULL,
    user_agent          VARCHAR(255)    NULL,
    expira_em           DATETIME(3)     NOT NULL,
    revogada_em         DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_sessao_refresh (refresh_token_hash),
    KEY idx_sessao_usuario (usuario_id, revogada_em),
    CONSTRAINT fk_sessao_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE verificacao_celular (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario_id          BIGINT UNSIGNED NULL,
    telefone_hash       CHAR(64)        NOT NULL,
    codigo_hash         CHAR(64)        NOT NULL,
    tentativas          INT UNSIGNED    NOT NULL DEFAULT 0,
    expira_em           DATETIME(3)     NOT NULL,
    verificado_em       DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_verif_tel_hash (telefone_hash, verificado_em),
    CONSTRAINT fk_verif_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE consentimento (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario_id          BIGINT UNSIGNED NULL,
    loja_id             BIGINT UNSIGNED NULL,
    finalidade          VARCHAR(50)     NOT NULL,
    versao_termo        VARCHAR(20)     NOT NULL,
    concedido           TINYINT(1)      NOT NULL,
    ip                  VARCHAR(45)     NULL,
    user_agent          VARCHAR(255)    NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_cons_usuario (usuario_id, finalidade),
    KEY idx_cons_loja (loja_id, finalidade),
    CONSTRAINT fk_cons_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE SET NULL,
    CONSTRAINT fk_cons_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE SET NULL,
    CONSTRAINT chk_cons_finalidade CHECK (finalidade IN ('TERMOS_USO', 'CONTATO_COMERCIAL', 'PROPOSTA_PARTICULAR', 'USO_IA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE registro_acesso (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario_id          BIGINT UNSIGNED NULL,
    loja_id             BIGINT UNSIGNED NULL,
    ip                  VARCHAR(45)     NOT NULL,
    porta_logica        INT UNSIGNED    NULL,
    acao                VARCHAR(60)     NOT NULL,
    user_agent          VARCHAR(255)    NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_reg_acesso_data (criado_em),
    KEY idx_reg_acesso_usuario (usuario_id, criado_em),
    CONSTRAINT fk_reg_acesso_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE SET NULL,
    CONSTRAINT fk_reg_acesso_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Marco Civil da Internet: retenção mínima de 6 meses';

CREATE TABLE solicitacao_titular (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario_id              BIGINT UNSIGNED NULL,
    email_solicitante       VARCHAR(255)    NOT NULL,
    tipo                    VARCHAR(30)     NOT NULL,
    status                  VARCHAR(30)     NOT NULL DEFAULT 'ABERTA',
    atendida_por_usuario_id BIGINT UNSIGNED NULL,
    observacao              TEXT            NULL,
    prazo_em                DATETIME(3)     NOT NULL,
    concluida_em            DATETIME(3)     NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_sol_titular_status (status, prazo_em),
    CONSTRAINT fk_sol_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE SET NULL,
    CONSTRAINT fk_sol_atendida FOREIGN KEY (atendida_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_sol_tipo CHECK (tipo IN ('EXPORTACAO', 'CORRECAO', 'ELIMINACAO', 'REVOGACAO')),
    CONSTRAINT chk_sol_status CHECK (status IN ('ABERTA', 'EM_ANALISE', 'CONCLUIDA', 'NEGADA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE feature_flag (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo              VARCHAR(60)     NOT NULL,
    nome                VARCHAR(100)    NOT NULL,
    descricao           VARCHAR(255)    NULL,
    ativa_global        TINYINT(1)      NOT NULL DEFAULT 0,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_ff_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE loja_feature_flag (
    loja_id             BIGINT UNSIGNED NOT NULL,
    feature_flag_id     BIGINT UNSIGNED NOT NULL,
    habilitada          TINYINT(1)      NOT NULL DEFAULT 1,
    atualizado_por_id   BIGINT UNSIGNED NULL,
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (loja_id, feature_flag_id),
    CONSTRAINT fk_lff_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_lff_ff FOREIGN KEY (feature_flag_id) REFERENCES feature_flag (id) ON DELETE CASCADE,
    CONSTRAINT fk_lff_usuario FOREIGN KEY (atualizado_por_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 2. ESTOQUE, FIPE E MÍDIA (6 tabelas)
-- ============================================================================

CREATE TABLE midia (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NULL,
    usuario_id          BIGINT UNSIGNED NULL,
    bucket              VARCHAR(80)     NOT NULL,
    chave_objeto        VARCHAR(255)    NOT NULL,
    url_cdn             VARCHAR(500)    NULL,
    mime_type           VARCHAR(80)     NOT NULL,
    tamanho_bytes       BIGINT UNSIGNED NOT NULL DEFAULT 0,
    largura             INT UNSIGNED    NULL,
    altura              INT UNSIGNED    NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'PENDENTE',
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_midia_chave (bucket, chave_objeto),
    KEY idx_midia_loja (loja_id, status),
    CONSTRAINT fk_midia_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE SET NULL,
    CONSTRAINT fk_midia_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE SET NULL,
    CONSTRAINT chk_midia_status CHECK (status IN ('PENDENTE', 'PROCESSADA', 'ERRO', 'REMOVIDA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE fipe_cache (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo_fipe         VARCHAR(20)     NOT NULL,
    tipo_veiculo        VARCHAR(20)     NOT NULL,
    marca               VARCHAR(60)     NOT NULL,
    modelo              VARCHAR(120)    NOT NULL,
    ano_modelo          SMALLINT UNSIGNED NOT NULL,
    combustivel         VARCHAR(30)     NOT NULL,
    mes_referencia      CHAR(7)         NOT NULL COMMENT 'YYYY-MM',
    valor_fipe          DECIMAL(12,2)   NOT NULL,
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_fipe_ref (codigo_fipe, ano_modelo, combustivel, mes_referencia),
    KEY idx_fipe_marca_modelo (marca, modelo, ano_modelo),
    CONSTRAINT chk_fipe_tipo CHECK (tipo_veiculo IN ('CARRO', 'MOTO', 'CAMINHAO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE importacao (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    usuario_id          BIGINT UNSIGNED NOT NULL,
    midia_id            BIGINT UNSIGNED NULL,
    tipo                VARCHAR(30)     NOT NULL DEFAULT 'CSV_ESTOQUE',
    total_linhas        INT UNSIGNED    NOT NULL DEFAULT 0,
    sucesso_linhas      INT UNSIGNED    NOT NULL DEFAULT 0,
    erro_linhas         INT UNSIGNED    NOT NULL DEFAULT 0,
    erros_json          JSON            NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'PENDENTE',
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    concluida_em        DATETIME(3)     NULL,
    PRIMARY KEY (id),
    KEY idx_imp_loja (loja_id, criado_em),
    CONSTRAINT fk_imp_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_imp_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT fk_imp_midia FOREIGN KEY (midia_id) REFERENCES midia (id),
    CONSTRAINT chk_imp_status CHECK (status IN ('PENDENTE', 'PROCESSANDO', 'CONCLUIDA', 'CONCLUIDA_COM_ERROS', 'FALHOU'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE veiculo (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    importacao_id       BIGINT UNSIGNED NULL,
    placa               VARCHAR(10)     NULL,
    renavam_hash        CHAR(64)        NULL,
    chassi_final        VARCHAR(8)      NULL,
    codigo_fipe         VARCHAR(20)     NULL,
    marca               VARCHAR(60)     NOT NULL,
    modelo              VARCHAR(100)    NOT NULL,
    versao              VARCHAR(120)    NULL,
    ano_fabricacao      SMALLINT UNSIGNED NOT NULL,
    ano_modelo          SMALLINT UNSIGNED NOT NULL,
    km                  INT UNSIGNED    NOT NULL DEFAULT 0,
    cambio              VARCHAR(30)     NOT NULL,
    combustivel         VARCHAR(30)     NOT NULL,
    carroceria          VARCHAR(30)     NULL,
    cor                 VARCHAR(30)     NULL,
    portas              TINYINT UNSIGNED NULL,
    valor_fipe          DECIMAL(12,2)   NULL,
    custo_aquisicao     DECIMAL(12,2)   NULL COMMENT 'Base para Fase 2 Lucratividade',
    preco_venda         DECIMAL(12,2)   NOT NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'DISPONIVEL',
    observacoes         TEXT            NULL,
    criado_por_id       BIGINT UNSIGNED NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_veic_loja_status (loja_id, status),
    KEY idx_veic_loja_placa (loja_id, placa),
    KEY idx_veic_loja_marca (loja_id, marca, modelo),
    CONSTRAINT fk_veic_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_veic_imp FOREIGN KEY (importacao_id) REFERENCES importacao (id) ON DELETE SET NULL,
    CONSTRAINT fk_veic_criador FOREIGN KEY (criado_por_id) REFERENCES usuario (id),
    CONSTRAINT chk_veic_status CHECK (status IN ('DISPONIVEL', 'RESERVADO', 'EM_NEGOCIACAO', 'VENDIDO', 'INATIVO')),
    CONSTRAINT chk_veic_cambio CHECK (cambio IN ('MANUAL', 'AUTOMATICO', 'AUTOMATIZADO', 'CVT')),
    CONSTRAINT chk_veic_comb CHECK (combustivel IN ('FLEX', 'GASOLINA', 'ETANOL', 'DIESEL', 'HIBRIDO', 'ELETRICO', 'GNV'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE veiculo_foto (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    veiculo_id          BIGINT UNSIGNED NOT NULL,
    midia_id            BIGINT UNSIGNED NOT NULL,
    ordem               TINYINT UNSIGNED NOT NULL DEFAULT 0,
    capa                TINYINT(1)      NOT NULL DEFAULT 0,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_vf_veiculo_midia (veiculo_id, midia_id),
    KEY idx_vf_loja_veiculo (loja_id, veiculo_id, ordem),
    CONSTRAINT fk_vf_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_vf_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo (id) ON DELETE CASCADE,
    CONSTRAINT fk_vf_midia FOREIGN KEY (midia_id) REFERENCES midia (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE veiculo_status_hist (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    veiculo_id          BIGINT UNSIGNED NOT NULL,
    usuario_id          BIGINT UNSIGNED NULL,
    status_anterior     VARCHAR(30)     NULL,
    status_novo         VARCHAR(30)     NOT NULL,
    preco_anterior      DECIMAL(12,2)   NULL,
    preco_novo          DECIMAL(12,2)   NULL,
    motivo              VARCHAR(255)    NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_vsh_loja_veiculo (loja_id, veiculo_id, criado_em),
    CONSTRAINT fk_vsh_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_vsh_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo (id) ON DELETE CASCADE,
    CONSTRAINT fk_vsh_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 3. MARKETPLACE (6 tabelas)
-- ============================================================================

CREATE TABLE perfil_loja (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    logo_midia_id       BIGINT UNSIGNED NULL,
    capa_midia_id       BIGINT UNSIGNED NULL,
    descricao           TEXT            NULL,
    horario_atendimento VARCHAR(180)    NULL,
    site_url            VARCHAR(255)    NULL,
    instagram           VARCHAR(100)    NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_perfil_loja (loja_id),
    CONSTRAINT fk_pl_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_pl_logo FOREIGN KEY (logo_midia_id) REFERENCES midia (id) ON DELETE SET NULL,
    CONSTRAINT fk_pl_capa FOREIGN KEY (capa_midia_id) REFERENCES midia (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE anuncio (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id                 BIGINT UNSIGNED NULL COMMENT 'NULL quando origem = PARTICULAR',
    veiculo_id              BIGINT UNSIGNED NULL COMMENT 'NULL quando origem = PARTICULAR',
    anunciante_usuario_id   BIGINT UNSIGNED NOT NULL,
    origem                  VARCHAR(20)     NOT NULL,
    slug                    VARCHAR(200)    NOT NULL,
    titulo                  VARCHAR(200)    NOT NULL,
    descricao               TEXT            NULL,
    marca                   VARCHAR(60)     NOT NULL,
    modelo                  VARCHAR(100)    NOT NULL,
    versao                  VARCHAR(120)    NULL,
    ano_fabricacao          SMALLINT UNSIGNED NOT NULL,
    ano_modelo              SMALLINT UNSIGNED NOT NULL,
    km                      INT UNSIGNED    NOT NULL DEFAULT 0,
    cambio                  VARCHAR(30)     NOT NULL,
    combustivel             VARCHAR(30)     NOT NULL,
    carroceria              VARCHAR(30)     NULL,
    cor                     VARCHAR(30)     NULL,
    preco                   DECIMAL(12,2)   NOT NULL,
    valor_fipe              DECIMAL(12,2)   NULL,
    telefone_contato_enc    VARBINARY(512)  NULL,
    cidade                  VARCHAR(100)    NOT NULL,
    uf                      CHAR(2)         NOT NULL,
    localizacao             POINT           SRID 4326 NOT NULL,
    status                  VARCHAR(30)     NOT NULL DEFAULT 'RASCUNHO',
    destaque                TINYINT(1)      NOT NULL DEFAULT 0,
    visualizacoes           INT UNSIGNED    NOT NULL DEFAULT 0,
    publicado_em            DATETIME(3)     NULL,
    vendido_em              DATETIME(3)     NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_anuncio_slug (slug),
    KEY idx_anuncio_busca (status, uf, cidade, marca, modelo, ano_modelo, preco),
    KEY idx_anuncio_loja_status (loja_id, status),
    KEY idx_anuncio_part (anunciante_usuario_id, status),
    FULLTEXT KEY ft_anuncio_texto (titulo, marca, modelo, versao, cidade),
    SPATIAL KEY sp_anuncio_localizacao (localizacao),
    CONSTRAINT fk_anuncio_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_anuncio_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo (id) ON DELETE SET NULL,
    CONSTRAINT fk_anuncio_usuario FOREIGN KEY (anunciante_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_anuncio_origem CHECK (origem IN ('LOJA', 'PARTICULAR')),
    CONSTRAINT chk_anuncio_loja_origem CHECK ((origem = 'LOJA' AND loja_id IS NOT NULL) OR (origem = 'PARTICULAR' AND loja_id IS NULL)),
    CONSTRAINT chk_anuncio_status CHECK (status IN ('RASCUNHO', 'EM_MODERACAO', 'ATIVO', 'PAUSADO', 'RESERVADO', 'VENDIDO', 'REPROVADO', 'REMOVIDO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE anuncio_midia (
    anuncio_id          BIGINT UNSIGNED NOT NULL,
    midia_id            BIGINT UNSIGNED NOT NULL,
    ordem               TINYINT UNSIGNED NOT NULL DEFAULT 0,
    capa                TINYINT(1)      NOT NULL DEFAULT 0,
    PRIMARY KEY (anuncio_id, midia_id),
    KEY idx_am_ordem (anuncio_id, ordem),
    CONSTRAINT fk_am_anuncio FOREIGN KEY (anuncio_id) REFERENCES anuncio (id) ON DELETE CASCADE,
    CONSTRAINT fk_am_midia FOREIGN KEY (midia_id) REFERENCES midia (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE favorito (
    usuario_id          BIGINT UNSIGNED NOT NULL,
    anuncio_id          BIGINT UNSIGNED NOT NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (usuario_id, anuncio_id),
    CONSTRAINT fk_fav_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE,
    CONSTRAINT fk_fav_anuncio FOREIGN KEY (anuncio_id) REFERENCES anuncio (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE denuncia (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    anuncio_id              BIGINT UNSIGNED NOT NULL,
    denunciante_usuario_id  BIGINT UNSIGNED NULL,
    resolvida_por_usuario_id BIGINT UNSIGNED NULL,
    motivo                  VARCHAR(40)     NOT NULL,
    descricao               TEXT            NULL,
    status                  VARCHAR(30)     NOT NULL DEFAULT 'ABERTA',
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    resolvida_em            DATETIME(3)     NULL,
    PRIMARY KEY (id),
    KEY idx_denuncia_status (status, criado_em),
    CONSTRAINT fk_den_anuncio FOREIGN KEY (anuncio_id) REFERENCES anuncio (id) ON DELETE CASCADE,
    CONSTRAINT fk_den_usuario FOREIGN KEY (denunciante_usuario_id) REFERENCES usuario (id) ON DELETE SET NULL,
    CONSTRAINT fk_den_resolvida FOREIGN KEY (resolvida_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_den_motivo CHECK (motivo IN ('FRAUDE', 'PRECO_FALSO', 'DUPLICADO', 'VEICULO_VENDIDO', 'CONTEUDO_IMPROPRIO', 'OUTRO')),
    CONSTRAINT chk_den_status CHECK (status IN ('ABERTA', 'EM_ANALISE', 'PROCEDENTE', 'IMPROCEDENTE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE moderacao (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    anuncio_id              BIGINT UNSIGNED NOT NULL,
    denuncia_id             BIGINT UNSIGNED NULL,
    decisao_por_usuario_id  BIGINT UNSIGNED NULL,
    origem                  VARCHAR(30)     NOT NULL,
    status                  VARCHAR(30)     NOT NULL DEFAULT 'PENDENTE',
    motivo                  VARCHAR(255)    NULL,
    observacao              TEXT            NULL,
    decidida_em             DATETIME(3)     NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_mod_status (status, criado_em),
    CONSTRAINT fk_mod_anuncio FOREIGN KEY (anuncio_id) REFERENCES anuncio (id) ON DELETE CASCADE,
    CONSTRAINT fk_mod_denuncia FOREIGN KEY (denuncia_id) REFERENCES denuncia (id) ON DELETE SET NULL,
    CONSTRAINT fk_mod_usuario FOREIGN KEY (decisao_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_mod_origem CHECK (origem IN ('AUTOMATICA', 'DENUNCIA', 'MANUAL')),
    CONSTRAINT chk_mod_status CHECK (status IN ('PENDENTE', 'APROVADO', 'REPROVADO', 'BLOQUEADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 4. LEADS E CRM (9 tabelas)
-- ============================================================================

CREATE TABLE cliente (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id                 BIGINT UNSIGNED NOT NULL,
    responsavel_usuario_id  BIGINT UNSIGNED NULL,
    nome                    VARCHAR(150)    NOT NULL,
    email                   VARCHAR(255)    NULL,
    telefone_enc            VARBINARY(512)  NULL,
    telefone_hash           CHAR(64)        NULL,
    cpf_enc                 VARBINARY(512)  NULL,
    cpf_hash                CHAR(64)        NULL,
    origem                  VARCHAR(30)     NOT NULL DEFAULT 'MARKETPLACE',
    cidade                  VARCHAR(100)    NULL,
    uf                      CHAR(2)         NULL,
    consentimento_contato   TINYINT(1)      NOT NULL DEFAULT 0,
    observacoes             TEXT            NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_cli_loja_nome (loja_id, nome),
    KEY idx_cli_loja_tel (loja_id, telefone_hash),
    KEY idx_cli_loja_cpf (loja_id, cpf_hash),
    CONSTRAINT fk_cli_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_cli_resp FOREIGN KEY (responsavel_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_cli_origem CHECK (origem IN ('MARKETPLACE', 'BALCAO', 'WHATSAPP', 'INDICACAO', 'IMPORTACAO', 'OUTRO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `lead` (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id                 BIGINT UNSIGNED NULL COMMENT 'NULL quando lead for para anúncio de particular',
    anuncio_id              BIGINT UNSIGNED NULL,
    veiculo_id              BIGINT UNSIGNED NULL,
    cliente_id              BIGINT UNSIGNED NULL,
    responsavel_usuario_id  BIGINT UNSIGNED NULL,
    origem                  VARCHAR(30)     NOT NULL,
    nome                    VARCHAR(150)    NOT NULL,
    email                   VARCHAR(255)    NULL,
    telefone_enc            VARBINARY(512)  NOT NULL,
    telefone_hash           CHAR(64)        NOT NULL,
    mensagem                TEXT            NULL,
    telefone_revelado       TINYINT(1)      NOT NULL DEFAULT 0,
    consentimento_lgpd      TINYINT(1)      NOT NULL DEFAULT 1,
    utm_source              VARCHAR(80)     NULL,
    utm_campaign            VARCHAR(80)     NULL,
    status                  VARCHAR(30)     NOT NULL DEFAULT 'NOVO',
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_lead_loja_status (loja_id, status, criado_em),
    KEY idx_lead_anuncio (anuncio_id, criado_em),
    KEY idx_lead_tel_hash (loja_id, telefone_hash),
    CONSTRAINT fk_lead_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_lead_anuncio FOREIGN KEY (anuncio_id) REFERENCES anuncio (id) ON DELETE SET NULL,
    CONSTRAINT fk_lead_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo (id) ON DELETE SET NULL,
    CONSTRAINT fk_lead_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id) ON DELETE SET NULL,
    CONSTRAINT fk_lead_resp FOREIGN KEY (responsavel_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_lead_origem CHECK (origem IN ('REVELAR_TELEFONE', 'WHATSAPP', 'FORMULARIO', 'MANUAL', 'IMPORTACAO')),
    CONSTRAINT chk_lead_status CHECK (status IN ('NOVO', 'EM_ATENDIMENTO', 'QUALIFICADO', 'CONVERTIDO', 'DESCARTADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lead_evento (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NULL,
    lead_id             BIGINT UNSIGNED NOT NULL,
    usuario_id          BIGINT UNSIGNED NULL,
    tipo                VARCHAR(40)     NOT NULL,
    descricao           TEXT            NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_le_loja_lead (loja_id, lead_id, criado_em),
    CONSTRAINT fk_le_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_le_lead FOREIGN KEY (lead_id) REFERENCES `lead` (id) ON DELETE CASCADE,
    CONSTRAINT fk_le_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_le_tipo CHECK (tipo IN ('CRIACAO', 'REVELACAO_TELEFONE', 'ATRIBUICAO', 'CONTATO', 'STATUS_ALTERADO', 'NOTA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE funil (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    nome                VARCHAR(80)     NOT NULL,
    padrao              TINYINT(1)      NOT NULL DEFAULT 1,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_funil_loja (loja_id, padrao),
    CONSTRAINT fk_funil_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE etapa (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    funil_id            BIGINT UNSIGNED NOT NULL,
    nome                VARCHAR(60)     NOT NULL,
    ordem               SMALLINT UNSIGNED NOT NULL,
    tipo                VARCHAR(20)     NOT NULL DEFAULT 'ABERTA',
    cor_hex             CHAR(7)         NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_etapa_loja_funil (loja_id, funil_id, ordem),
    CONSTRAINT fk_etapa_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_etapa_funil FOREIGN KEY (funil_id) REFERENCES funil (id) ON DELETE CASCADE,
    CONSTRAINT chk_etapa_tipo CHECK (tipo IN ('ABERTA', 'GANHA', 'PERDIDA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE oportunidade (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id                 BIGINT UNSIGNED NOT NULL,
    funil_id                BIGINT UNSIGNED NOT NULL,
    etapa_id                BIGINT UNSIGNED NOT NULL,
    lead_id                 BIGINT UNSIGNED NULL,
    cliente_id              BIGINT UNSIGNED NOT NULL,
    veiculo_id              BIGINT UNSIGNED NULL,
    responsavel_usuario_id  BIGINT UNSIGNED NULL,
    titulo                  VARCHAR(160)    NOT NULL,
    valor_estimado          DECIMAL(12,2)   NULL,
    status                  VARCHAR(20)     NOT NULL DEFAULT 'ABERTA',
    motivo_perda            VARCHAR(150)    NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_op_loja_etapa (loja_id, funil_id, etapa_id, status),
    KEY idx_op_loja_resp (loja_id, responsavel_usuario_id, status),
    CONSTRAINT fk_op_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_op_funil FOREIGN KEY (funil_id) REFERENCES funil (id),
    CONSTRAINT fk_op_etapa FOREIGN KEY (etapa_id) REFERENCES etapa (id),
    CONSTRAINT fk_op_lead FOREIGN KEY (lead_id) REFERENCES `lead` (id) ON DELETE SET NULL,
    CONSTRAINT fk_op_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
    CONSTRAINT fk_op_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo (id) ON DELETE SET NULL,
    CONSTRAINT fk_op_resp FOREIGN KEY (responsavel_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_op_status CHECK (status IN ('ABERTA', 'GANHA', 'PERDIDA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE oportunidade_historico (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    oportunidade_id     BIGINT UNSIGNED NOT NULL,
    etapa_anterior_id   BIGINT UNSIGNED NULL,
    etapa_nova_id       BIGINT UNSIGNED NOT NULL,
    usuario_id          BIGINT UNSIGNED NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_oph_loja_op (loja_id, oportunidade_id, criado_em),
    CONSTRAINT fk_oph_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_oph_op FOREIGN KEY (oportunidade_id) REFERENCES oportunidade (id) ON DELETE CASCADE,
    CONSTRAINT fk_oph_ant FOREIGN KEY (etapa_anterior_id) REFERENCES etapa (id),
    CONSTRAINT fk_oph_nova FOREIGN KEY (etapa_nova_id) REFERENCES etapa (id),
    CONSTRAINT fk_oph_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE proposta (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    oportunidade_id     BIGINT UNSIGNED NOT NULL,
    cliente_id          BIGINT UNSIGNED NOT NULL,
    veiculo_id          BIGINT UNSIGNED NOT NULL,
    usuario_id          BIGINT UNSIGNED NOT NULL,
    valor_proposto      DECIMAL(12,2)   NOT NULL,
    entrada             DECIMAL(12,2)   NULL,
    parcelas            SMALLINT UNSIGNED NULL,
    valor_parcela       DECIMAL(12,2)   NULL,
    condicoes           TEXT            NULL,
    canal_envio         VARCHAR(30)     NOT NULL DEFAULT 'WHATSAPP',
    status              VARCHAR(30)     NOT NULL DEFAULT 'RASCUNHO',
    token_publico       CHAR(43)        NOT NULL,
    validade_ate        DATE            NULL,
    enviada_em          DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_proposta_token (token_publico),
    KEY idx_prop_loja_op (loja_id, oportunidade_id, status),
    CONSTRAINT fk_prop_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_prop_op FOREIGN KEY (oportunidade_id) REFERENCES oportunidade (id) ON DELETE CASCADE,
    CONSTRAINT fk_prop_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
    CONSTRAINT fk_prop_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo (id),
    CONSTRAINT fk_prop_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_prop_canal CHECK (canal_envio IN ('WHATSAPP', 'EMAIL', 'PRESENCIAL', 'LINK')),
    CONSTRAINT chk_prop_status CHECK (status IN ('RASCUNHO', 'ENVIADA', 'VISUALIZADA', 'ACEITA', 'RECUSADA', 'EXPIRADA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE venda (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    veiculo_id          BIGINT UNSIGNED NOT NULL,
    cliente_id          BIGINT UNSIGNED NOT NULL,
    oportunidade_id     BIGINT UNSIGNED NULL,
    proposta_id         BIGINT UNSIGNED NULL,
    vendedor_usuario_id BIGINT UNSIGNED NOT NULL,
    valor_venda         DECIMAL(12,2)   NOT NULL,
    forma_pagamento     VARCHAR(40)     NOT NULL,
    data_venda          DATE            NOT NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'CONCLUIDA',
    observacoes         TEXT            NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_venda_loja_data (loja_id, data_venda),
    KEY idx_venda_loja_vendedor (loja_id, vendedor_usuario_id),
    CONSTRAINT fk_venda_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_venda_veiculo FOREIGN KEY (veiculo_id) REFERENCES veiculo (id),
    CONSTRAINT fk_venda_cliente FOREIGN KEY (cliente_id) REFERENCES cliente (id),
    CONSTRAINT fk_venda_op FOREIGN KEY (oportunidade_id) REFERENCES oportunidade (id),
    CONSTRAINT fk_venda_prop FOREIGN KEY (proposta_id) REFERENCES proposta (id),
    CONSTRAINT fk_venda_vendedor FOREIGN KEY (vendedor_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_venda_status CHECK (status IN ('CONCLUIDA', 'CANCELADA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 5. ASSINATURAS E BILLING (8 tabelas)
-- ============================================================================

CREATE TABLE plano (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    codigo              VARCHAR(40)     NOT NULL,
    nome                VARCHAR(80)     NOT NULL,
    preco_mensal        DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    ativo               TINYINT(1)      NOT NULL DEFAULT 1,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_plano_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE plano_direito (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    plano_id            BIGINT UNSIGNED NOT NULL,
    recurso_codigo      VARCHAR(60)     NOT NULL,
    limite_valor        INT             NULL COMMENT 'NULL = ilimitado ou booleano habilitado',
    habilitado          TINYINT(1)      NOT NULL DEFAULT 1,
    PRIMARY KEY (id),
    UNIQUE KEY uq_pd_plano_recurso (plano_id, recurso_codigo),
    CONSTRAINT fk_pd_plano FOREIGN KEY (plano_id) REFERENCES plano (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE assinatura (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    plano_id            BIGINT UNSIGNED NOT NULL,
    gateway             VARCHAR(40)     NOT NULL,
    gateway_assinatura_id VARCHAR(120)  NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'PENDENTE',
    inicio_em           DATETIME(3)     NOT NULL,
    proximo_vencimento  DATE            NULL,
    cancelada_em        DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_ass_loja_status (loja_id, status),
    KEY idx_ass_gateway (gateway, gateway_assinatura_id),
    CONSTRAINT fk_ass_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_ass_plano FOREIGN KEY (plano_id) REFERENCES plano (id),
    CONSTRAINT chk_ass_status CHECK (status IN ('PENDENTE', 'ATIVA', 'INADIMPLENTE', 'CANCELADA', 'SUSPENSA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE fatura (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    assinatura_id       BIGINT UNSIGNED NOT NULL,
    competencia         CHAR(7)         NOT NULL COMMENT 'YYYY-MM',
    numero_parcela      INT UNSIGNED    NOT NULL,
    valor               DECIMAL(10,2)   NOT NULL,
    vencimento          DATE            NOT NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'ABERTA',
    gateway_fatura_id   VARCHAR(120)    NULL,
    nfse_numero         VARCHAR(60)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_fat_loja_status (loja_id, status, vencimento),
    KEY idx_fat_ass (assinatura_id, numero_parcela),
    CONSTRAINT fk_fat_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_fat_ass FOREIGN KEY (assinatura_id) REFERENCES assinatura (id) ON DELETE CASCADE,
    CONSTRAINT chk_fat_status CHECK (status IN ('ABERTA', 'PAGA', 'ATRASADA', 'ESTORNADA', 'CANCELADA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pagamento (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id                 BIGINT UNSIGNED NOT NULL,
    fatura_id               BIGINT UNSIGNED NOT NULL,
    assinatura_id           BIGINT UNSIGNED NOT NULL,
    gateway                 VARCHAR(40)     NOT NULL,
    gateway_pagamento_id    VARCHAR(120)    NOT NULL,
    metodo                  VARCHAR(30)     NOT NULL,
    valor_bruto             DECIMAL(10,2)   NOT NULL,
    taxa_gateway            DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    valor_liquido           DECIMAL(10,2)   NOT NULL,
    status                  VARCHAR(30)     NOT NULL,
    pago_em                 DATETIME(3)     NULL,
    estornado_em            DATETIME(3)     NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_pag_gateway_id (gateway, gateway_pagamento_id),
    KEY idx_pag_loja_status (loja_id, status, pago_em),
    CONSTRAINT fk_pag_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_pag_fatura FOREIGN KEY (fatura_id) REFERENCES fatura (id),
    CONSTRAINT fk_pag_ass FOREIGN KEY (assinatura_id) REFERENCES assinatura (id),
    CONSTRAINT chk_pag_metodo CHECK (metodo IN ('PIX', 'BOLETO', 'CARTAO')),
    CONSTRAINT chk_pag_status CHECK (status IN ('PENDENTE', 'CONFIRMADO', 'FALHOU', 'ESTORNADO', 'CHARGEBACK'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE evento_gateway (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    gateway             VARCHAR(40)     NOT NULL,
    evento_externo_id   VARCHAR(140)    NOT NULL,
    tipo_evento         VARCHAR(80)     NOT NULL,
    payload_json        JSON            NOT NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'RECEBIDO',
    erro_mensagem       TEXT            NULL,
    processado_em       DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_eg_externo (gateway, evento_externo_id),
    KEY idx_eg_status (status, criado_em),
    CONSTRAINT chk_eg_status CHECK (status IN ('RECEBIDO', 'PROCESSADO', 'ERRO', 'IGNORADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE uso_direito (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    recurso_codigo      VARCHAR(60)     NOT NULL,
    periodo             VARCHAR(20)     NOT NULL DEFAULT 'TOTAL',
    quantidade_usada    INT UNSIGNED    NOT NULL DEFAULT 0,
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_ud_loja_rec_per (loja_id, recurso_codigo, periodo),
    CONSTRAINT fk_ud_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE outbox_evento (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    agregado_tipo       VARCHAR(60)     NOT NULL,
    agregado_id         BIGINT UNSIGNED NOT NULL,
    tipo_evento         VARCHAR(80)     NOT NULL,
    payload_json        JSON            NOT NULL,
    tentativas          INT UNSIGNED    NOT NULL DEFAULT 0,
    status              VARCHAR(30)     NOT NULL DEFAULT 'PENDENTE',
    proxima_tentativa_em DATETIME(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    processado_em       DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_outbox_fila (status, proxima_tentativa_em),
    CONSTRAINT chk_outbox_status CHECK (status IN ('PENDENTE', 'PROCESSANDO', 'PROCESSADO', 'FALHA_DEFINITIVA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 6. REPRESENTANTES E COMISSÕES (8 tabelas)
-- ============================================================================

CREATE TABLE representante (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    usuario_id              BIGINT UNSIGNED NOT NULL,
    convite_id              BIGINT UNSIGNED NULL,
    aprovado_por_usuario_id BIGINT UNSIGNED NULL,
    codigo_indicacao        VARCHAR(20)     NOT NULL,
    nome                    VARCHAR(150)    NOT NULL,
    tipo_pessoa             VARCHAR(10)     NOT NULL,
    documento_enc           VARBINARY(512)  NULL,
    documento_hash          CHAR(64)        NOT NULL,
    uf_atuacao              CHAR(2)         NULL,
    cidade_atuacao          VARCHAR(100)    NULL,
    chave_pix_enc           VARBINARY(512)  NULL,
    status_fiscal           VARCHAR(30)     NOT NULL DEFAULT 'PENDENTE',
    status                  VARCHAR(30)     NOT NULL DEFAULT 'PENDENTE',
    aprovado_em             DATETIME(3)     NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_rep_usuario (usuario_id),
    UNIQUE KEY uq_rep_codigo (codigo_indicacao),
    UNIQUE KEY uq_rep_doc_hash (documento_hash),
    CONSTRAINT fk_rep_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT fk_rep_convite FOREIGN KEY (convite_id) REFERENCES convite (id),
    CONSTRAINT fk_rep_aprovador FOREIGN KEY (aprovado_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_rep_tp CHECK (tipo_pessoa IN ('PF', 'MEI', 'PJ')),
    CONSTRAINT chk_rep_fiscal CHECK (status_fiscal IN ('PENDENTE', 'REGULAR', 'BLOQUEADO')),
    CONSTRAINT chk_rep_status CHECK (status IN ('PENDENTE', 'ATIVO', 'SUSPENSO', 'INATIVO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE regra_comissao (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    criada_por_usuario_id   BIGINT UNSIGNED NULL,
    aprovada_por_usuario_id BIGINT UNSIGNED NULL,
    nome                    VARCHAR(80)     NOT NULL,
    versao                  INT UNSIGNED    NOT NULL DEFAULT 1,
    percentual_primeira     DECIMAL(5,2)    NOT NULL,
    percentual_demais       DECIMAL(5,2)    NOT NULL,
    teto_parcelas           SMALLINT UNSIGNED NOT NULL DEFAULT 12,
    dias_carencia           SMALLINT UNSIGNED NOT NULL DEFAULT 30,
    base_calculo            VARCHAR(30)     NOT NULL DEFAULT 'VALOR_RECEBIDO',
    vigencia_inicio         DATE            NOT NULL,
    vigencia_fim            DATE            NULL,
    ativa                   TINYINT(1)      NOT NULL DEFAULT 1,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_rc_ativa (ativa, vigencia_inicio),
    CONSTRAINT fk_rc_criada FOREIGN KEY (criada_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT fk_rc_aprovada FOREIGN KEY (aprovada_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_rc_base CHECK (base_calculo IN ('VALOR_RECEBIDO', 'VALOR_LIQUIDO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE vinculo_assinatura (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id                 BIGINT UNSIGNED NOT NULL,
    representante_id        BIGINT UNSIGNED NOT NULL,
    assinatura_id           BIGINT UNSIGNED NOT NULL,
    regra_comissao_id       BIGINT UNSIGNED NOT NULL,
    aprovado_por_usuario_id BIGINT UNSIGNED NULL,
    forma_atribuicao        VARCHAR(30)     NOT NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_va_assinatura (assinatura_id),
    KEY idx_va_rep (representante_id, criado_em),
    KEY idx_va_loja (loja_id),
    CONSTRAINT fk_va_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_va_rep FOREIGN KEY (representante_id) REFERENCES representante (id),
    CONSTRAINT fk_va_ass FOREIGN KEY (assinatura_id) REFERENCES assinatura (id),
    CONSTRAINT fk_va_regra FOREIGN KEY (regra_comissao_id) REFERENCES regra_comissao (id),
    CONSTRAINT fk_va_aprov FOREIGN KEY (aprovado_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_va_forma CHECK (forma_atribuicao IN ('LINK', 'CODIGO', 'CADASTRO_ASSISTIDO', 'AJUSTE_ADMIN'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE repasse (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    representante_id        BIGINT UNSIGNED NOT NULL,
    documento_fiscal_midia_id BIGINT UNSIGNED NULL,
    aprovado_por_usuario_id BIGINT UNSIGNED NULL,
    competencia             DATE            NOT NULL,
    valor_total             DECIMAL(12,2)   NOT NULL,
    status                  VARCHAR(30)     NOT NULL DEFAULT 'SOLICITADO',
    pago_em                 DATETIME(3)     NULL,
    observacao              VARCHAR(255)    NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    atualizado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_repasse_rep (representante_id, status),
    CONSTRAINT fk_repasse_rep FOREIGN KEY (representante_id) REFERENCES representante (id),
    CONSTRAINT fk_repasse_doc FOREIGN KEY (documento_fiscal_midia_id) REFERENCES midia (id),
    CONSTRAINT fk_repasse_aprov FOREIGN KEY (aprovado_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_repasse_status CHECK (status IN ('SOLICITADO', 'AGUARDANDO_NF', 'APROVADO', 'PAGO', 'BLOQUEADO', 'CANCELADO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lancamento_comissao (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    representante_id        BIGINT UNSIGNED NOT NULL,
    vinculo_id              BIGINT UNSIGNED NOT NULL,
    pagamento_id            BIGINT UNSIGNED NOT NULL,
    regra_comissao_id       BIGINT UNSIGNED NOT NULL,
    lancamento_origem_id    BIGINT UNSIGNED NULL COMMENT 'Preenchido quando tipo = REVERSAO (estorno/chargeback)',
    repasse_id              BIGINT UNSIGNED NULL,
    numero_parcela          SMALLINT UNSIGNED NOT NULL,
    tipo                    VARCHAR(20)     NOT NULL,
    valor_base              DECIMAL(12,2)   NOT NULL,
    percentual              DECIMAL(5,2)    NOT NULL,
    valor                   DECIMAL(12,2)   NOT NULL COMMENT 'Positivo para CREDITO, negativo para REVERSAO',
    estado_atual            VARCHAR(30)     NOT NULL DEFAULT 'A_LIBERAR',
    liberar_em              DATETIME(3)     NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_lc_rep_estado (representante_id, estado_atual, liberar_em),
    KEY idx_lc_pagamento (pagamento_id),
    KEY idx_lc_vinculo (vinculo_id, numero_parcela),
    CONSTRAINT fk_lc_rep FOREIGN KEY (representante_id) REFERENCES representante (id),
    CONSTRAINT fk_lc_vinculo FOREIGN KEY (vinculo_id) REFERENCES vinculo_assinatura (id),
    CONSTRAINT fk_lc_pag FOREIGN KEY (pagamento_id) REFERENCES pagamento (id),
    CONSTRAINT fk_lc_regra FOREIGN KEY (regra_comissao_id) REFERENCES regra_comissao (id),
    CONSTRAINT fk_lc_origem FOREIGN KEY (lancamento_origem_id) REFERENCES lancamento_comissao (id),
    CONSTRAINT fk_lc_repasse FOREIGN KEY (repasse_id) REFERENCES repasse (id),
    CONSTRAINT chk_lc_tipo CHECK (tipo IN ('CREDITO', 'REVERSAO')),
    CONSTRAINT chk_lc_estado CHECK (estado_atual IN ('PREVISTO', 'A_LIBERAR', 'DISPONIVEL', 'PAGO', 'REVERTIDO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Livro razão imutável: nunca usar UPDATE/DELETE em valores';

CREATE TABLE lancamento_estado_hist (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    lancamento_id       BIGINT UNSIGNED NOT NULL,
    usuario_id          BIGINT UNSIGNED NULL,
    estado              VARCHAR(30)     NOT NULL,
    motivo              VARCHAR(255)    NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_leh_lanc (lancamento_id, criado_em),
    CONSTRAINT fk_leh_lanc FOREIGN KEY (lancamento_id) REFERENCES lancamento_comissao (id) ON DELETE CASCADE,
    CONSTRAINT fk_leh_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_leh_estado CHECK (estado IN ('PREVISTO', 'A_LIBERAR', 'DISPONIVEL', 'PAGO', 'REVERTIDO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE conciliacao_diaria (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    data_referencia     DATE            NOT NULL,
    valor_pagamentos    DECIMAL(14,2)   NOT NULL DEFAULT 0.00,
    valor_comissoes     DECIMAL(14,2)   NOT NULL DEFAULT 0.00,
    qtd_divergencias    INT UNSIGNED    NOT NULL DEFAULT 0,
    status              VARCHAR(30)     NOT NULL DEFAULT 'CONCILIADA',
    executada_em        DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_cd_data (data_referencia),
    CONSTRAINT chk_cd_status CHECK (status IN ('CONCILIADA', 'COM_DIVERGENCIA', 'ERRO'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE conciliacao_divergencia (
    id                      BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    conciliacao_id          BIGINT UNSIGNED NOT NULL,
    pagamento_id            BIGINT UNSIGNED NULL,
    assinatura_id           BIGINT UNSIGNED NULL,
    lancamento_id           BIGINT UNSIGNED NULL,
    resolvida_por_usuario_id BIGINT UNSIGNED NULL,
    tipo                    VARCHAR(40)     NOT NULL,
    descricao               TEXT            NOT NULL,
    status                  VARCHAR(30)     NOT NULL DEFAULT 'ABERTA',
    resolvida_em            DATETIME(3)     NULL,
    criado_em               DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_cdiv_conc (conciliacao_id, status),
    CONSTRAINT fk_cdiv_conc FOREIGN KEY (conciliacao_id) REFERENCES conciliacao_diaria (id) ON DELETE CASCADE,
    CONSTRAINT fk_cdiv_pag FOREIGN KEY (pagamento_id) REFERENCES pagamento (id),
    CONSTRAINT fk_cdiv_ass FOREIGN KEY (assinatura_id) REFERENCES assinatura (id),
    CONSTRAINT fk_cdiv_lanc FOREIGN KEY (lancamento_id) REFERENCES lancamento_comissao (id),
    CONSTRAINT fk_cdiv_user FOREIGN KEY (resolvida_por_usuario_id) REFERENCES usuario (id),
    CONSTRAINT chk_cdiv_status CHECK (status IN ('ABERTA', 'RESOLVIDA', 'IGNORADA'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 7. IA E COTAS (3 tabelas — base preparada para Fase 2)
-- ============================================================================

CREATE TABLE cota_ia (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    recurso             VARCHAR(60)     NOT NULL,
    competencia         CHAR(7)         NOT NULL COMMENT 'YYYY-MM',
    limite_chamadas     INT UNSIGNED    NOT NULL,
    chamadas_usadas     INT UNSIGNED    NOT NULL DEFAULT 0,
    limite_custo_usd    DECIMAL(10,4)   NULL,
    custo_acumulado_usd DECIMAL(10,4)   NOT NULL DEFAULT 0.0000,
    alerta_80_enviado   TINYINT(1)      NOT NULL DEFAULT 0,
    atualizado_em       DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_cota_ia (loja_id, recurso, competencia),
    CONSTRAINT fk_cota_ia_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE analise_ia (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    recurso             VARCHAR(60)     NOT NULL,
    hash_entrada        CHAR(64)        NOT NULL,
    modelo              VARCHAR(60)     NOT NULL,
    prompt_versao       VARCHAR(20)     NOT NULL,
    resultado_json      JSON            NOT NULL,
    expira_em           DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_analise_cache (loja_id, recurso, hash_entrada, prompt_versao),
    CONSTRAINT fk_analise_ia_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE uso_ia (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NOT NULL,
    usuario_id          BIGINT UNSIGNED NULL,
    recurso             VARCHAR(60)     NOT NULL,
    modelo              VARCHAR(60)     NOT NULL,
    tokens_entrada      INT UNSIGNED    NOT NULL DEFAULT 0,
    tokens_saida        INT UNSIGNED    NOT NULL DEFAULT 0,
    custo_estimado_usd  DECIMAL(10,6)   NOT NULL DEFAULT 0.000000,
    cache_hit           TINYINT(1)      NOT NULL DEFAULT 0,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_uso_ia_loja_data (loja_id, criado_em),
    CONSTRAINT fk_uso_ia_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_uso_ia_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- 8. AUDITORIA E NOTIFICAÇÕES (2 tabelas)
-- ============================================================================

CREATE TABLE auditoria_evento (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NULL,
    usuario_id          BIGINT UNSIGNED NULL,
    entidade            VARCHAR(60)     NOT NULL,
    entidade_id         BIGINT UNSIGNED NOT NULL,
    acao                VARCHAR(40)     NOT NULL,
    valor_anterior_json JSON            NULL,
    valor_novo_json     JSON            NULL,
    ip                  VARCHAR(45)     NULL,
    correlacao_id       VARCHAR(64)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_aud_loja_entidade (loja_id, entidade, entidade_id, criado_em),
    KEY idx_aud_usuario (usuario_id, criado_em),
    CONSTRAINT fk_aud_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE SET NULL,
    CONSTRAINT fk_aud_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Append-only: trilha de auditoria';

CREATE TABLE notificacao (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loja_id             BIGINT UNSIGNED NULL,
    usuario_id          BIGINT UNSIGNED NOT NULL,
    canal               VARCHAR(20)     NOT NULL DEFAULT 'IN_APP',
    tipo                VARCHAR(50)     NOT NULL,
    titulo              VARCHAR(150)    NOT NULL,
    mensagem            TEXT            NOT NULL,
    lida_em             DATETIME(3)     NULL,
    enviada_em          DATETIME(3)     NULL,
    criado_em           DATETIME(3)     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_notif_usuario (usuario_id, lida_em, criado_em),
    KEY idx_notif_loja (loja_id, criado_em),
    CONSTRAINT fk_notif_loja FOREIGN KEY (loja_id) REFERENCES loja (id) ON DELETE CASCADE,
    CONSTRAINT fk_notif_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id) ON DELETE CASCADE,
    CONSTRAINT chk_notif_canal CHECK (canal IN ('IN_APP', 'EMAIL', 'SMS', 'WHATSAPP'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

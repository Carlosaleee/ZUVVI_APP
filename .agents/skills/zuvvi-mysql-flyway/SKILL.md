---
name: zuvvi-mysql-flyway
description: >-
  Guia do banco de dados MySQL 8.4 da ZUVVI (schema zuvvi, 57 tabelas, Flyway).
  Use ao criar entidades JPA, repositórios, queries nativas, índices ou novas migrações V3+.
---

# MySQL 8.4 & Flyway — ZUVVI

## Fonte da Verdade
- `BancoDados/sql/V1__init_zuvvi.sql` (57 tabelas, 133 FKs, 8 domínios)
- `BancoDados/sql/V2__seed_mvp_base.sql` (planos, direitos, papéis, permissões, regra de comissão v1, feature flags)

## Domínios e Tabelas
1. **Identidade e Tenancy (15):** `loja`, `usuario`, `usuario_mfa_codigo_recuperacao`, `papel`, `permissao`, `papel_permissao`, `usuario_papel`, `convite`, `sessao`, `verificacao_celular`, `consentimento`, `registro_acesso`, `solicitacao_titular`, `feature_flag`, `loja_feature_flag`.
2. **Estoque, FIPE e Mídia (6):** `midia`, `fipe_cache`, `importacao`, `veiculo`, `veiculo_foto`, `veiculo_status_hist`.
3. **Marketplace (6):** `perfil_loja`, `anuncio`, `anuncio_midia`, `favorito`, `denuncia`, `moderacao`.
4. **Leads e CRM (9):** `cliente`, `` `lead` ``, `lead_evento`, `funil`, `etapa`, `oportunidade`, `oportunidade_historico`, `proposta`, `venda`.
5. **Assinaturas e Billing (8):** `plano`, `plano_direito`, `assinatura`, `fatura`, `pagamento`, `evento_gateway`, `uso_direito`, `outbox_evento`.
6. **Representantes e Comissões (8):** `representante`, `regra_comissao`, `vinculo_assinatura`, `repasse`, `lancamento_comissao`, `lancamento_estado_hist`, `conciliacao_diaria`, `conciliacao_divergencia`.
7. **IA e Cotas (3):** `cota_ia`, `analise_ia`, `uso_ia`.
8. **Auditoria e Notificações (2):** `auditoria_evento`, `notificacao`.

## Regras Obrigatórias de Código & Migração
- **Palavra reservada `` `lead` ``:** em JPQL/HQL use o nome da entidade (`Lead`), mas em `@Table(name = "`lead`")` ou SQL nativo escape sempre com crases `` `lead` ``.
- **Sem `ENUM` nativo:** todas as colunas de estado/tipo são `VARCHAR` com `CHECK`. No JPA use `@Enumerated(EnumType.STRING)`.
- **Geolocalização:** `loja.localizacao` e `anuncio.localizacao` são `POINT SRID 4326 NOT NULL` com `SPATIAL INDEX`. Ao inserir, popular sempre a partir de `latitude`/`longitude` (ou `ST_SRID(Point(lng, lat), 4326)`).
- **Multi-tenancy:** entidades de negócio possuem `loja_id` e filtro Hibernate ativo por tenant. Entidades globais (`plano`, `fipe_cache`, `representante`, `regra_comissao`, `lancamento_comissao`, `conciliacao_*`, `feature_flag`) e repositórios do marketplace público não aplicam filtro de tenant.
- **Evolução:** nunca editar `V1` ou `V2` após aplicadas; criar `V3__...sql`, `V4__...sql` e testar via Flyway + Testcontainers (MySQL 8.4).

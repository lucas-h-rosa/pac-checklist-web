-- =============================================================================
-- Schema do PAC Checklist
--
-- Aplicado por `npm run db:setup` (ou `db:setup:prod` no container).
-- Identificadores em inglês e colunas em snake_case, seguindo a convenção do
-- Postgres.
-- =============================================================================

-- Enum nativo em vez de VARCHAR + CHECK: o banco passa a rejeitar qualquer
-- valor fora do domínio, e o tipo fica autodocumentado no schema.
CREATE TYPE checklist_status AS ENUM ('DRAFT', 'READY');

-- Itens de verificação. Existem de forma independente e podem ser reutilizados
-- em vários checklists (ex.: "O piso está limpo?" serve para diferentes PACs).
CREATE TABLE items (
  id          SERIAL PRIMARY KEY,
  description TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Evita itens duplicados (comparação sem diferenciar maiúsculas/minúsculas).
-- Índice funcional em lower(description) porque UNIQUE puro consideraria
-- "Piso limpo" e "piso limpo" como itens distintos.
CREATE UNIQUE INDEX items_description_unique_idx ON items (lower(description));

-- Checklists. `description` é nullable (opcional, conforme o desafio) e o
-- status começa como DRAFT: um checklist recém-criado não deve aparecer na área
-- de disponíveis antes de ser marcado como pronto.
CREATE TABLE checklists (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  status      checklist_status NOT NULL DEFAULT 'DRAFT',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Relacionamento N:N entre checklists e itens.
--
-- A chave primária composta (checklist_id, item_id) garante que o mesmo item não
-- seja vinculado duas vezes ao mesmo checklist.
--
-- ON DELETE CASCADE só no checklist_id: apagar um checklist remove seus
-- vínculos, mas um item não pode ser apagado enquanto estiver em uso por algum
-- checklist (o FK sem cascade barra), protegendo checklists de perder itens.
CREATE TABLE checklist_items (
  checklist_id INTEGER NOT NULL REFERENCES checklists(id) ON DELETE CASCADE,
  item_id      INTEGER NOT NULL REFERENCES items(id),
  PRIMARY KEY (checklist_id, item_id)
);

-- Resultado da verificação de cada item (diferencial do desafio).
CREATE TYPE execution_result AS ENUM ('CONFORME', 'NAO_CONFORME');

-- Guarda apenas o resultado atual de cada item (não um histórico de execuções).
--
-- A PK composta garante um resultado por par (checklist, item) — o repository
-- usa ON CONFLICT para sobrescrever quando o usuário corrige uma resposta.
-- Histórico de alterações está explicitamente fora do escopo do desafio; se
-- fosse necessário, esta tabela viraria append-only com uma coluna de execução.
--
-- A FK é composta e aponta para checklist_items (não para as tabelas
-- separadamente): assim o banco garante que só existe resultado para um item
-- que de fato está vinculado àquele checklist.
CREATE TABLE checklist_item_executions (
  checklist_id INTEGER NOT NULL,
  item_id      INTEGER NOT NULL,
  result       execution_result NOT NULL,
  executed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (checklist_id, item_id),
  FOREIGN KEY (checklist_id, item_id) REFERENCES checklist_items(checklist_id, item_id) ON DELETE CASCADE
);

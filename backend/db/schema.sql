CREATE TYPE checklist_status AS ENUM ('DRAFT', 'READY');

CREATE TABLE items (
  id          SERIAL PRIMARY KEY,
  description TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Evita itens duplicados (comparação sem diferenciar maiúsculas/minúsculas).
CREATE UNIQUE INDEX items_description_unique_idx ON items (lower(description));

CREATE TABLE checklists (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  status      checklist_status NOT NULL DEFAULT 'DRAFT',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE checklist_items (
  checklist_id INTEGER NOT NULL REFERENCES checklists(id) ON DELETE CASCADE,
  item_id      INTEGER NOT NULL REFERENCES items(id),
  PRIMARY KEY (checklist_id, item_id)
);

CREATE TYPE execution_result AS ENUM ('CONFORME', 'NAO_CONFORME');

-- Guarda apenas o resultado atual de cada item (não um histórico de execuções).
CREATE TABLE checklist_item_executions (
  checklist_id INTEGER NOT NULL,
  item_id      INTEGER NOT NULL,
  result       execution_result NOT NULL,
  executed_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (checklist_id, item_id),
  FOREIGN KEY (checklist_id, item_id) REFERENCES checklist_items(checklist_id, item_id) ON DELETE CASCADE
);

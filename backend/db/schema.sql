CREATE TYPE checklist_status AS ENUM ('DRAFT', 'READY');

CREATE TABLE items (
  id          SERIAL PRIMARY KEY,
  description TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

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

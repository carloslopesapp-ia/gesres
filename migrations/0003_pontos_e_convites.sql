-- Histórico de pontos e prémio de boas-vindas para quem é convidado

CREATE TABLE movimentos_pontos (
  id TEXT PRIMARY KEY,
  utilizador_id TEXT NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('compra','resgate','convite','ajuste')),
  pontos INTEGER NOT NULL,
  valor_eur REAL,
  descricao TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_movimentos_utilizador ON movimentos_pontos(utilizador_id, criado_em);

ALTER TABLE utilizadores ADD COLUMN premio_boas_vindas TEXT;
ALTER TABLE utilizadores ADD COLUMN premio_usado INTEGER NOT NULL DEFAULT 0;

-- Reservas de promoções (sem pagamento: o cliente reserva na app e usa no restaurante)
CREATE TABLE reservas (
  id TEXT PRIMARY KEY,
  promocao_id TEXT NOT NULL REFERENCES promocoes(id) ON DELETE CASCADE,
  utilizador_id TEXT NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  codigo TEXT NOT NULL UNIQUE,
  estado TEXT NOT NULL DEFAULT 'pendente' CHECK (estado IN ('pendente','usada','cancelada')),
  criado_em TEXT NOT NULL DEFAULT (datetime('now')),
  usado_em TEXT
);
CREATE INDEX idx_reservas_utilizador ON reservas(utilizador_id, estado);

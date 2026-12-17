-- Marketing: data de nascimento, campanhas, notificações (sino) e subscrições push

ALTER TABLE utilizadores ADD COLUMN data_nascimento TEXT;

CREATE TABLE campanhas (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  link TEXT,
  canal_app INTEGER NOT NULL DEFAULT 1,
  canal_push INTEGER NOT NULL DEFAULT 0,
  canal_email INTEGER NOT NULL DEFAULT 0,
  publico TEXT NOT NULL,            -- descrição legível do segmento (ex.: "18 a 30 anos")
  destinatarios INTEGER NOT NULL DEFAULT 0,
  push_enviados INTEGER NOT NULL DEFAULT 0,
  emails_enviados INTEGER NOT NULL DEFAULT 0,
  erros TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE notificacoes (
  id TEXT PRIMARY KEY,
  utilizador_id TEXT NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  campanha_id TEXT REFERENCES campanhas(id) ON DELETE SET NULL,
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  link TEXT,
  lida INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_notificacoes_utilizador ON notificacoes(utilizador_id, criado_em);

CREATE TABLE subscricoes_push (
  endpoint TEXT PRIMARY KEY,
  utilizador_id TEXT NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX idx_push_utilizador ON subscricoes_push(utilizador_id);

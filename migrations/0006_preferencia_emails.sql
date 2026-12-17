-- Preferência de emails de marketing (link "Deixar de receber")
ALTER TABLE utilizadores ADD COLUMN aceita_emails INTEGER NOT NULL DEFAULT 1;
ALTER TABLE utilizadores ADD COLUMN token_emails TEXT;
UPDATE utilizadores SET token_emails = lower(hex(randomblob(16))) WHERE token_emails IS NULL;
CREATE UNIQUE INDEX idx_token_emails ON utilizadores(token_emails);

-- Gesres: esquema inicial (Cloudflare D1 / SQLite)

CREATE TABLE utilizadores (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  nome TEXT,
  telefone TEXT,
  password_hash TEXT NOT NULL,
  papel TEXT NOT NULL DEFAULT 'cliente' CHECK (papel IN ('admin','cliente')),
  pontos INTEGER NOT NULL DEFAULT 0,
  codigo_convite TEXT UNIQUE,
  convidado_por TEXT REFERENCES utilizadores(id),
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE sessoes (
  id TEXT PRIMARY KEY,
  utilizador_id TEXT NOT NULL REFERENCES utilizadores(id) ON DELETE CASCADE,
  expira_em TEXT NOT NULL
);

CREATE TABLE tags (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  icone TEXT NOT NULL DEFAULT '🏷️',
  cor TEXT NOT NULL DEFAULT '#64748b'
);

-- Pratos, bebidas e sobremesas
CREATE TABLE itens (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('prato','bebida','sobremesa')),
  titulo TEXT NOT NULL,
  descricao TEXT,
  preco REAL NOT NULL DEFAULT 0,
  imagem_url TEXT,
  ativo INTEGER NOT NULL DEFAULT 1,
  destaque INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE itens_tags (
  item_id TEXT NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  tag_id TEXT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (item_id, tag_id)
);

CREATE TABLE ementas (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT,
  preco REAL,
  imagem_url TEXT,
  ativo INTEGER NOT NULL DEFAULT 1,
  data_inicio TEXT,
  data_fim TEXT,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE ementas_itens (
  ementa_id TEXT NOT NULL REFERENCES ementas(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES itens(id) ON DELETE CASCADE,
  ordem INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ementa_id, item_id)
);

CREATE TABLE promocoes (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  descricao TEXT,
  imagem_url TEXT,
  preco_original REAL,
  preco_promocional REAL,
  so_registados INTEGER NOT NULL DEFAULT 1,
  data_inicio TEXT,
  data_fim TEXT,
  ativo INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE novidades (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  conteudo TEXT,
  imagem_url TEXT,
  publicado_em TEXT NOT NULL DEFAULT (date('now')),
  ativo INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Dados do restaurante (linha única)
CREATE TABLE restaurante (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  nome TEXT NOT NULL DEFAULT 'O Meu Sushi',
  slogan TEXT,
  morada TEXT,
  telefone TEXT,
  email TEXT,
  horario TEXT,
  instagram TEXT,
  mapa_url TEXT
);

-- Regras de pontos e referências (linha única, configurável)
CREATE TABLE definicoes_pontos (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  pontos_por_euro REAL NOT NULL DEFAULT 1,
  pontos_para_resgate INTEGER NOT NULL DEFAULT 100,
  valor_resgate_eur REAL NOT NULL DEFAULT 5,
  pontos_quem_convida INTEGER NOT NULL DEFAULT 50,
  premio_amigo TEXT NOT NULL DEFAULT 'Sobremesa grátis na primeira visita'
);

INSERT INTO restaurante (id) VALUES (1);
INSERT INTO definicoes_pontos (id) VALUES (1);

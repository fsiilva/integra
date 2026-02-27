CREATE TABLE IF NOT EXISTS usuarios (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NULL,
  role ENUM('admin', 'ti', 'gestor', 'colaborador') NOT NULL DEFAULT 'colaborador',
  setor VARCHAR(60) NOT NULL,
  avatar_url VARCHAR(500) NULL,
  aniversario CHAR(5) NULL,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comunicados (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  conteudo TEXT NOT NULL,
  autor_id VARCHAR(36) NULL,
  autor_nome VARCHAR(120) NOT NULL,
  setor VARCHAR(60) NOT NULL,
  data_publicacao DATE NOT NULL,
  fixado TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_comunicados_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS eventos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT NULL,
  data_evento DATE NOT NULL,
  tipo ENUM('reuniao', 'evento', 'aviso') NOT NULL,
  setor VARCHAR(60) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chamados (
  id VARCHAR(20) NOT NULL PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT NOT NULL,
  status ENUM('aberto', 'em_andamento', 'resolvido') NOT NULL DEFAULT 'aberto',
  prioridade ENUM('baixa', 'media', 'alta', 'critica') NOT NULL DEFAULT 'media',
  autor VARCHAR(120) NOT NULL,
  autor_id VARCHAR(36) NULL,
  setor VARCHAR(60) NOT NULL,
  data_criacao DATE NOT NULL,
  data_atualizacao DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_chamados_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chamado_historico (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  chamado_id VARCHAR(20) NOT NULL,
  tipo ENUM('comentario', 'status', 'prioridade') NOT NULL DEFAULT 'comentario',
  valor_anterior VARCHAR(120) NULL,
  valor_novo VARCHAR(120) NULL,
  mensagem TEXT NULL,
  autor_id VARCHAR(36) NULL,
  autor_nome VARCHAR(120) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_historico_chamado FOREIGN KEY (chamado_id) REFERENCES chamados(id) ON DELETE CASCADE,
  CONSTRAINT fk_historico_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS documentos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nome_arquivo VARCHAR(255) NOT NULL,
  setor VARCHAR(60) NOT NULL,
  caminho_url VARCHAR(500) NOT NULL,
  mime_type VARCHAR(120) NULL,
  tamanho_bytes BIGINT UNSIGNED NULL,
  uploaded_by VARCHAR(36) NULL,
  data_upload DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_documentos_usuario FOREIGN KEY (uploaded_by) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat_canais (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL UNIQUE,
  setor VARCHAR(60) NULL,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat_mensagens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  canal_id BIGINT UNSIGNED NOT NULL,
  autor_id VARCHAR(36) NULL,
  autor_nome VARCHAR(120) NOT NULL,
  texto TEXT NOT NULL,
  enviado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  is_system TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_chat_mensagens_canal FOREIGN KEY (canal_id) REFERENCES chat_canais(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_mensagens_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat_mensagens_privadas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  autor_id VARCHAR(36) NOT NULL,
  autor_nome VARCHAR(120) NOT NULL,
  destinatario_id VARCHAR(36) NOT NULL,
  destinatario_nome VARCHAR(120) NOT NULL,
  texto TEXT NOT NULL,
  enviado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  lida TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_chat_privada_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_chat_privada_destinatario FOREIGN KEY (destinatario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS descontos (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  colaborador_nome VARCHAR(120) NOT NULL,
  colaborador_email VARCHAR(255) NOT NULL,
  descricao VARCHAR(255) NOT NULL,
  valor DECIMAL(12,2) NOT NULL,
  referencia DATE NOT NULL,
  observacao TEXT NULL,
  criado_por_nome VARCHAR(120) NOT NULL,
  criado_por_email VARCHAR(255) NOT NULL,
  criado_por_setor VARCHAR(60) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX IF NOT EXISTS idx_chamados_status ON chamados(status);
CREATE INDEX IF NOT EXISTS idx_chamados_prioridade ON chamados(prioridade);
CREATE INDEX IF NOT EXISTS idx_chamados_data_criacao ON chamados(data_criacao);
CREATE INDEX IF NOT EXISTS idx_eventos_data_evento ON eventos(data_evento);
CREATE INDEX IF NOT EXISTS idx_comunicados_data_publicacao ON comunicados(data_publicacao);
CREATE INDEX IF NOT EXISTS idx_documentos_setor ON documentos(setor);
CREATE INDEX IF NOT EXISTS idx_chat_mensagens_enviado_em ON chat_mensagens(enviado_em);
CREATE INDEX IF NOT EXISTS idx_chat_mensagens_canal ON chat_mensagens(canal_id);
CREATE INDEX IF NOT EXISTS idx_chat_privada_autor_dest ON chat_mensagens_privadas(autor_id, destinatario_id);
CREATE INDEX IF NOT EXISTS idx_chat_privada_enviado_em ON chat_mensagens_privadas(enviado_em);
CREATE INDEX IF NOT EXISTS idx_descontos_referencia ON descontos(referencia);
CREATE INDEX IF NOT EXISTS idx_descontos_criado_por_email ON descontos(criado_por_email);

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { pool } from "./db.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const app = express();
const port = Number(process.env.PORT || process.env.API_PORT || 3001);

app.use(cors());
app.use(express.json());

const defaultUsers = [
  { id: "1", nome: "Carlos Silva", email: "carlos@integra.com", role: "admin", setor: "Diretoria", aniversario: "02-15" },
  { id: "2", nome: "Ana Souza", email: "ana@integra.com", role: "ti", setor: "TI", aniversario: "02-28" },
  { id: "3", nome: "Marcos Lima", email: "marcos@integra.com", role: "gestor", setor: "Comercial", aniversario: "03-10" },
  { id: "4", nome: "Juliana Costa", email: "juliana@integra.com", role: "colaborador", setor: "RH", aniversario: "02-20" },
  { id: "5", nome: "Roberto Alves", email: "roberto@integra.com", role: "colaborador", setor: "Logistica", aniversario: "02-05" },
  { id: "6", nome: "Fernanda Dias", email: "fernanda@integra.com", role: "gestor", setor: "Financeiro", aniversario: "04-12" },
  { id: "7", nome: "Pedro Santos", email: "pedro@integra.com", role: "colaborador", setor: "Projetos", aniversario: "02-27" },
];

const toPublicUser = (row) => ({
  id: row.id,
  nome: row.nome,
  email: row.email,
  role: row.role,
  setor: row.setor,
  aniversario: row.aniversario,
  avatar: row.avatar_url || undefined,
});

const ensureSeedUsers = async () => {
  const [rows] = await pool.query("SELECT COUNT(*) AS total FROM usuarios");
  if (Number(rows[0]?.total || 0) > 0) return;

  const hashed = await bcrypt.hash("123456", 10);
  for (const user of defaultUsers) {
    await pool.query(
      `
      INSERT INTO usuarios (id, nome, email, senha_hash, role, setor, aniversario, ativo)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `,
      [user.id, user.nome, user.email.toLowerCase(), hashed, user.role, user.setor, user.aniversario]
    );
  }
};

const ensureChatChannels = async () => {
  const defaultChannels = [
    "Comercial",
    "Logistica",
    "Financeiro",
    "RH",
    "Juridico",
    "Compras",
    "Projetos",
    "Oficina",
    "TI",
    "Diretoria",
  ];

  for (const setor of defaultChannels) {
    await pool.query(
      `
      INSERT INTO chat_canais (nome, setor, ativo)
      SELECT ?, ?, 1
      WHERE NOT EXISTS (SELECT 1 FROM chat_canais WHERE nome = ?)
      `,
      [setor, setor, setor]
    );
  }
};

app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  } catch (error) {
    console.error("health_error", error);
    res.status(500).json({ ok: false, error: "database_unavailable", detail: error.code || "unknown" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ message: "Email e senha sao obrigatorios" });
      return;
    }

    const [rows] = await pool.query(
      `
      SELECT id, nome, email, senha_hash, role, setor, aniversario, avatar_url, ativo
      FROM usuarios
      WHERE email = ?
      LIMIT 1
      `,
      [String(email).trim().toLowerCase()]
    );

    if (!rows.length || !rows[0].ativo) {
      res.status(401).json({ message: "Credenciais invalidas" });
      return;
    }

    const user = rows[0];
    const valid = await bcrypt.compare(String(password), user.senha_hash || "");
    if (!valid) {
      res.status(401).json({ message: "Credenciais invalidas" });
      return;
    }

    res.json({ user: toPublicUser(user) });
  } catch (error) {
    console.error("auth_login_error", error);
    res.status(500).json({ message: "Erro ao autenticar", detail: error.code || "unknown" });
  }
});

app.get("/api/usuarios", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT id, nome, email, role, setor, aniversario, avatar_url
      FROM usuarios
      WHERE ativo = 1
      ORDER BY nome ASC
      `
    );
    res.json(rows.map(toPublicUser));
  } catch (error) {
    console.error("get_usuarios_error", error);
    res.status(500).json({ message: "Erro ao buscar usuarios", detail: error.code || "unknown" });
  }
});

app.post("/api/usuarios", async (req, res) => {
  try {
    const { nome, email, role, setor, aniversario, password } = req.body;
    if (!nome || !email || !role || !setor || !password) {
      res.status(400).json({ message: "Campos obrigatorios nao informados" });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [existing] = await pool.query("SELECT id FROM usuarios WHERE email = ? LIMIT 1", [normalizedEmail]);
    if (existing.length) {
      res.status(409).json({ message: "Ja existe usuario com esse e-mail" });
      return;
    }

    const id = String(Date.now());
    const senhaHash = await bcrypt.hash(String(password), 10);

    await pool.query(
      `
      INSERT INTO usuarios (id, nome, email, senha_hash, role, setor, aniversario, ativo)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `,
      [id, String(nome).trim(), normalizedEmail, senhaHash, role, setor, aniversario || "01-01"]
    );

    res.status(201).json({
      id,
      nome: String(nome).trim(),
      email: normalizedEmail,
      role,
      setor,
      aniversario: aniversario || "01-01",
    });
  } catch (error) {
    console.error("create_usuario_error", error);
    res.status(500).json({ message: "Erro ao criar usuario", detail: error.code || "unknown" });
  }
});

app.put("/api/usuarios/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, role, setor, aniversario, password } = req.body;
    if (!nome || !email || !role || !setor) {
      res.status(400).json({ message: "Campos obrigatorios nao informados" });
      return;
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const [emailRows] = await pool.query("SELECT id FROM usuarios WHERE email = ? AND id <> ? LIMIT 1", [normalizedEmail, id]);
    if (emailRows.length) {
      res.status(409).json({ message: "Ja existe usuario com esse e-mail" });
      return;
    }

    if (password && String(password).trim()) {
      const senhaHash = await bcrypt.hash(String(password), 10);
      await pool.query(
        `
        UPDATE usuarios
        SET nome = ?, email = ?, role = ?, setor = ?, aniversario = ?, senha_hash = ?
        WHERE id = ?
        `,
        [String(nome).trim(), normalizedEmail, role, setor, aniversario || "01-01", senhaHash, id]
      );
    } else {
      await pool.query(
        `
        UPDATE usuarios
        SET nome = ?, email = ?, role = ?, setor = ?, aniversario = ?
        WHERE id = ?
        `,
        [String(nome).trim(), normalizedEmail, role, setor, aniversario || "01-01", id]
      );
    }

    res.json({ ok: true });
  } catch (error) {
    console.error("update_usuario_error", error);
    res.status(500).json({ message: "Erro ao atualizar usuario", detail: error.code || "unknown" });
  }
});

app.delete("/api/usuarios/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("UPDATE usuarios SET ativo = 0 WHERE id = ?", [id]);
    res.json({ ok: true });
  } catch (error) {
    console.error("delete_usuario_error", error);
    res.status(500).json({ message: "Erro ao remover usuario", detail: error.code || "unknown" });
  }
});

app.get("/api/chat/canais", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT id, nome, setor
      FROM chat_canais
      WHERE ativo = 1
      ORDER BY nome ASC
      `
    );
    res.json(
      rows.map((row) => ({
        id: Number(row.id),
        nome: row.nome,
        setor: row.setor,
      }))
    );
  } catch (error) {
    console.error("get_chat_canais_error", error);
    res.status(500).json({ message: "Erro ao buscar canais", detail: error.code || "unknown" });
  }
});

app.get("/api/chat/mensagens", async (req, res) => {
  try {
    const canalId = Number(req.query.canalId || 0);
    if (!canalId) {
      res.status(400).json({ message: "Parametro obrigatorio: canalId" });
      return;
    }

    const [rows] = await pool.query(
      `
      SELECT
        id, canal_id, autor_id, autor_nome, texto,
        DATE_FORMAT(enviado_em, '%Y-%m-%d %H:%i:%s') AS enviado_em
      FROM chat_mensagens
      WHERE canal_id = ?
      ORDER BY id ASC
      LIMIT 300
      `,
      [canalId]
    );

    res.json(
      rows.map((row) => ({
        id: Number(row.id),
        canalId: Number(row.canal_id),
        autorId: row.autor_id,
        autorNome: row.autor_nome,
        texto: row.texto,
        enviadoEm: row.enviado_em,
      }))
    );
  } catch (error) {
    console.error("get_chat_mensagens_error", error);
    res.status(500).json({ message: "Erro ao buscar mensagens", detail: error.code || "unknown" });
  }
});

app.post("/api/chat/mensagens", async (req, res) => {
  try {
    const { canalId, autorId, autorNome, texto } = req.body;
    if (!canalId || !autorId || !autorNome || !texto) {
      res.status(400).json({ message: "Campos obrigatorios nao informados" });
      return;
    }

    await pool.query(
      `
      INSERT INTO chat_mensagens (canal_id, autor_id, autor_nome, texto)
      VALUES (?, ?, ?, ?)
      `,
      [Number(canalId), String(autorId), String(autorNome), String(texto).trim()]
    );

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("create_chat_mensagem_error", error);
    res.status(500).json({ message: "Erro ao enviar mensagem", detail: error.code || "unknown" });
  }
});

app.get("/api/chat/privadas", async (req, res) => {
  try {
    const userId = String(req.query.userId || "").trim();
    const otherUserId = String(req.query.otherUserId || "").trim();
    if (!userId || !otherUserId) {
      res.status(400).json({ message: "Parametros obrigatorios: userId e otherUserId" });
      return;
    }

    const [rows] = await pool.query(
      `
      SELECT
        id, autor_id, autor_nome, destinatario_id, destinatario_nome, texto,
        DATE_FORMAT(enviado_em, '%Y-%m-%d %H:%i:%s') AS enviado_em
      FROM chat_mensagens_privadas
      WHERE (autor_id = ? AND destinatario_id = ?)
         OR (autor_id = ? AND destinatario_id = ?)
      ORDER BY id ASC
      LIMIT 300
      `,
      [userId, otherUserId, otherUserId, userId]
    );

    await pool.query(
      `
      UPDATE chat_mensagens_privadas
      SET lida = 1
      WHERE autor_id = ? AND destinatario_id = ? AND lida = 0
      `,
      [otherUserId, userId]
    );

    res.json(
      rows.map((row) => ({
        id: Number(row.id),
        autorId: row.autor_id,
        autorNome: row.autor_nome,
        destinatarioId: row.destinatario_id,
        destinatarioNome: row.destinatario_nome,
        texto: row.texto,
        enviadoEm: row.enviado_em,
      }))
    );
  } catch (error) {
    console.error("get_chat_privadas_error", error);
    res.status(500).json({ message: "Erro ao buscar mensagens privadas", detail: error.code || "unknown" });
  }
});

app.get("/api/chat/privadas/nao-lidas", async (req, res) => {
  try {
    const userId = String(req.query.userId || "").trim();
    if (!userId) {
      res.status(400).json({ message: "Parametro obrigatorio: userId" });
      return;
    }

    const [rows] = await pool.query(
      `
      SELECT autor_id, COUNT(*) AS total
      FROM chat_mensagens_privadas
      WHERE destinatario_id = ? AND lida = 0
      GROUP BY autor_id
      `,
      [userId]
    );

    res.json(
      rows.map((row) => ({
        userId: row.autor_id,
        total: Number(row.total),
      }))
    );
  } catch (error) {
    console.error("get_chat_privadas_nao_lidas_error", error);
    res.status(500).json({ message: "Erro ao buscar nao lidas", detail: error.code || "unknown" });
  }
});

app.post("/api/chat/privadas", async (req, res) => {
  try {
    const { autorId, autorNome, destinatarioId, destinatarioNome, texto } = req.body;
    if (!autorId || !autorNome || !destinatarioId || !destinatarioNome || !texto) {
      res.status(400).json({ message: "Campos obrigatorios nao informados" });
      return;
    }

    await pool.query(
      `
      INSERT INTO chat_mensagens_privadas (
        autor_id, autor_nome, destinatario_id, destinatario_nome, texto
      ) VALUES (?, ?, ?, ?, ?)
      `,
      [
        String(autorId),
        String(autorNome),
        String(destinatarioId),
        String(destinatarioNome),
        String(texto).trim(),
      ]
    );

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("create_chat_privada_error", error);
    res.status(500).json({ message: "Erro ao enviar mensagem privada", detail: error.code || "unknown" });
  }
});

app.get("/api/chamados", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT
        id, titulo, descricao, status, prioridade,
        autor, setor,
        DATE_FORMAT(data_criacao, '%Y-%m-%d') AS data_criacao,
        DATE_FORMAT(data_atualizacao, '%Y-%m-%d') AS data_atualizacao
      FROM chamados
      ORDER BY data_criacao DESC
      `
    );

    const chamados = rows.map((row) => ({
      id: row.id,
      titulo: row.titulo,
      descricao: row.descricao,
      status: row.status,
      prioridade: row.prioridade,
      autor: row.autor,
      setor: row.setor,
      dataCriacao: row.data_criacao,
      dataAtualizacao: row.data_atualizacao,
    }));

    res.json(chamados);
  } catch (error) {
    console.error("get_chamados_error", error);
    res.status(500).json({ message: "Erro ao buscar chamados", detail: error.code || "unknown" });
  }
});

app.get("/api/chamados/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `
      SELECT
        id, titulo, descricao, status, prioridade,
        autor, setor,
        DATE_FORMAT(data_criacao, '%Y-%m-%d') AS data_criacao,
        DATE_FORMAT(data_atualizacao, '%Y-%m-%d') AS data_atualizacao
      FROM chamados
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (!rows.length) {
      res.status(404).json({ message: "Chamado nao encontrado" });
      return;
    }

    const row = rows[0];
    res.json({
      id: row.id,
      titulo: row.titulo,
      descricao: row.descricao,
      status: row.status,
      prioridade: row.prioridade,
      autor: row.autor,
      setor: row.setor,
      dataCriacao: row.data_criacao,
      dataAtualizacao: row.data_atualizacao,
    });
  } catch (error) {
    console.error("get_chamado_error", error);
    res.status(500).json({ message: "Erro ao buscar chamado", detail: error.code || "unknown" });
  }
});

app.post("/api/chamados", async (req, res) => {
  try {
    const { titulo, descricao, prioridade } = req.body;
    if (!titulo || !descricao) {
      res.status(400).json({ message: "Campos obrigatorios: titulo e descricao" });
      return;
    }

    const [lastIdRows] = await pool.query(
      "SELECT id FROM chamados WHERE id LIKE 'CH-%' ORDER BY id DESC LIMIT 1"
    );

    let nextId = "CH-001";
    if (lastIdRows.length) {
      const current = Number(String(lastIdRows[0].id).replace("CH-", ""));
      nextId = `CH-${String(current + 1).padStart(3, "0")}`;
    }

    const today = new Date().toISOString().slice(0, 10);
    const status = "aberto";
    const prioridadeFinal = prioridade || "media";
    const autor = "Carlos Silva";
    const setor = "Diretoria";

    await pool.query(
      `
      INSERT INTO chamados (
        id, titulo, descricao, status, prioridade,
        autor, setor, data_criacao, data_atualizacao
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [nextId, titulo, descricao, status, prioridadeFinal, autor, setor, today, today]
    );

    res.status(201).json({
      id: nextId,
      titulo,
      descricao,
      status,
      prioridade: prioridadeFinal,
      autor,
      setor,
      dataCriacao: today,
      dataAtualizacao: today,
    });
  } catch (error) {
    console.error("create_chamado_error", error);
    res.status(500).json({ message: "Erro ao criar chamado", detail: error.code || "unknown" });
  }
});

const isTiUser = (setor) => String(setor || "").trim().toUpperCase() === "TI";

app.put("/api/chamados/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, userSetor } = req.body;

    if (!status || !["em_andamento", "resolvido"].includes(String(status))) {
      res.status(400).json({ message: "Status invalido" });
      return;
    }

    if (!isTiUser(userSetor)) {
      res.status(403).json({ message: "Somente usuarios do setor TI podem atender/encerrar chamados" });
      return;
    }

    const [rows] = await pool.query(
      "SELECT id, titulo, descricao, status, prioridade, autor, setor FROM chamados WHERE id = ? LIMIT 1",
      [id]
    );

    if (!rows.length) {
      res.status(404).json({ message: "Chamado nao encontrado" });
      return;
    }

    const atual = rows[0];
    if (atual.status === "resolvido") {
      res.status(400).json({ message: "Chamado ja esta resolvido" });
      return;
    }

    if (String(status) === "em_andamento" && atual.status !== "aberto") {
      res.status(400).json({ message: "Somente chamados abertos podem ser atendidos" });
      return;
    }

    const hoje = new Date().toISOString().slice(0, 10);
    await pool.query(
      `
      UPDATE chamados
      SET status = ?, data_atualizacao = ?
      WHERE id = ?
      `,
      [status, hoje, id]
    );

    const [updatedRows] = await pool.query(
      `
      SELECT
        id, titulo, descricao, status, prioridade, autor, setor,
        DATE_FORMAT(data_criacao, '%Y-%m-%d') AS data_criacao,
        DATE_FORMAT(data_atualizacao, '%Y-%m-%d') AS data_atualizacao
      FROM chamados
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    const updated = updatedRows[0];
    res.json({
      id: updated.id,
      titulo: updated.titulo,
      descricao: updated.descricao,
      status: updated.status,
      prioridade: updated.prioridade,
      autor: updated.autor,
      setor: updated.setor,
      dataCriacao: updated.data_criacao,
      dataAtualizacao: updated.data_atualizacao,
    });
  } catch (error) {
    console.error("update_chamado_status_error", error);
    res.status(500).json({ message: "Erro ao atualizar status do chamado", detail: error.code || "unknown" });
  }
});

const isRhUser = (setor) => String(setor || "").trim().toUpperCase() === "RH";

app.get("/api/descontos", async (req, res) => {
  try {
    const userEmail = String(req.query.userEmail || "").trim().toLowerCase();
    const userSetor = String(req.query.userSetor || "").trim();

    if (!userEmail) {
      res.status(400).json({ message: "Parametro obrigatorio: userEmail" });
      return;
    }

    const canViewAll = isRhUser(userSetor);
    const query = canViewAll
      ? `
        SELECT
          id, colaborador_nome, colaborador_email, descricao, valor,
          DATE_FORMAT(referencia, '%Y-%m-%d') AS referencia,
          observacao, criado_por_nome, criado_por_email, criado_por_setor, created_at
        FROM descontos
        ORDER BY referencia DESC, created_at DESC
      `
      : `
        SELECT
          id, colaborador_nome, colaborador_email, descricao, valor,
          DATE_FORMAT(referencia, '%Y-%m-%d') AS referencia,
          observacao, criado_por_nome, criado_por_email, criado_por_setor, created_at
        FROM descontos
        WHERE criado_por_email = ?
        ORDER BY referencia DESC, created_at DESC
      `;
    const params = canViewAll ? [] : [userEmail];
    const [rows] = await pool.query(query, params);

    const descontos = rows.map((row) => ({
      id: Number(row.id),
      colaboradorNome: row.colaborador_nome,
      colaboradorEmail: row.colaborador_email,
      descricao: row.descricao,
      valor: Number(row.valor),
      referencia: row.referencia,
      observacao: row.observacao,
      criadoPorNome: row.criado_por_nome,
      criadoPorEmail: row.criado_por_email,
      criadoPorSetor: row.criado_por_setor,
      criadoEm: row.created_at,
    }));

    res.json(descontos);
  } catch (error) {
    console.error("get_descontos_error", error);
    res.status(500).json({ message: "Erro ao buscar descontos", detail: error.code || "unknown" });
  }
});

app.post("/api/descontos", async (req, res) => {
  try {
    const {
      colaboradorNome,
      colaboradorEmail,
      descricao,
      valor,
      referencia,
      observacao,
      criadoPorNome,
      criadoPorEmail,
      criadoPorSetor,
    } = req.body;

    if (!colaboradorNome || !colaboradorEmail || !descricao || !valor || !referencia || !criadoPorEmail || !criadoPorNome) {
      res.status(400).json({ message: "Campos obrigatorios nao informados" });
      return;
    }

    await pool.query(
      `
      INSERT INTO descontos (
        colaborador_nome, colaborador_email, descricao, valor, referencia, observacao,
        criado_por_nome, criado_por_email, criado_por_setor
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        String(colaboradorNome).trim(),
        String(colaboradorEmail).trim().toLowerCase(),
        String(descricao).trim(),
        Number(valor),
        String(referencia).trim(),
        observacao ? String(observacao).trim() : null,
        String(criadoPorNome).trim(),
        String(criadoPorEmail).trim().toLowerCase(),
        String(criadoPorSetor || "").trim(),
      ]
    );

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("create_desconto_error", error);
    res.status(500).json({ message: "Erro ao criar desconto", detail: error.code || "unknown" });
  }
});

app.put("/api/descontos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const {
      colaboradorNome,
      colaboradorEmail,
      descricao,
      valor,
      referencia,
      observacao,
      userEmail,
      userSetor,
    } = req.body;

    if (!id || !colaboradorNome || !colaboradorEmail || !descricao || !valor || !referencia || !userEmail) {
      res.status(400).json({ message: "Campos obrigatorios nao informados" });
      return;
    }

    const normalizedUserEmail = String(userEmail).trim().toLowerCase();
    const [ownerRows] = await pool.query(
      "SELECT criado_por_email FROM descontos WHERE id = ? LIMIT 1",
      [id]
    );

    if (!ownerRows.length) {
      res.status(404).json({ message: "Desconto nao encontrado" });
      return;
    }

    const canManage =
      isRhUser(userSetor) ||
      String(ownerRows[0].criado_por_email || "").trim().toLowerCase() === normalizedUserEmail;

    if (!canManage) {
      res.status(403).json({ message: "Sem permissao para editar este desconto" });
      return;
    }

    await pool.query(
      `
      UPDATE descontos
      SET colaborador_nome = ?, colaborador_email = ?, descricao = ?, valor = ?, referencia = ?, observacao = ?
      WHERE id = ?
      `,
      [
        String(colaboradorNome).trim(),
        String(colaboradorEmail).trim().toLowerCase(),
        String(descricao).trim(),
        Number(valor),
        String(referencia).trim(),
        observacao ? String(observacao).trim() : null,
        id,
      ]
    );

    res.json({ ok: true });
  } catch (error) {
    console.error("update_desconto_error", error);
    res.status(500).json({ message: "Erro ao atualizar desconto", detail: error.code || "unknown" });
  }
});

app.delete("/api/descontos/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const userEmail = String(req.body?.userEmail || "").trim().toLowerCase();
    const userSetor = String(req.body?.userSetor || "").trim();

    if (!id || !userEmail) {
      res.status(400).json({ message: "Campos obrigatorios nao informados" });
      return;
    }

    const [ownerRows] = await pool.query(
      "SELECT criado_por_email FROM descontos WHERE id = ? LIMIT 1",
      [id]
    );

    if (!ownerRows.length) {
      res.status(404).json({ message: "Desconto nao encontrado" });
      return;
    }

    const canManage =
      isRhUser(userSetor) ||
      String(ownerRows[0].criado_por_email || "").trim().toLowerCase() === userEmail;

    if (!canManage) {
      res.status(403).json({ message: "Sem permissao para excluir este desconto" });
      return;
    }

    await pool.query("DELETE FROM descontos WHERE id = ?", [id]);
    res.json({ ok: true });
  } catch (error) {
    console.error("delete_desconto_error", error);
    res.status(500).json({ message: "Erro ao excluir desconto", detail: error.code || "unknown" });
  }
});

app.get("/api/descontos/relatorio", async (req, res) => {
  try {
    const userSetor = String(req.query.userSetor || "").trim();
    const inicio = String(req.query.inicio || "").trim();
    const fim = String(req.query.fim || "").trim();

    if (!isRhUser(userSetor)) {
      res.status(403).json({ message: "Somente RH pode gerar relatorio" });
      return;
    }

    if (!inicio || !fim) {
      res.status(400).json({ message: "Parametros obrigatorios: inicio e fim" });
      return;
    }

    const [rows] = await pool.query(
      `
      SELECT
        id, colaborador_nome, colaborador_email, descricao, valor,
        DATE_FORMAT(referencia, '%Y-%m-%d') AS referencia,
        criado_por_nome
      FROM descontos
      WHERE referencia BETWEEN ? AND ?
      ORDER BY referencia ASC, id ASC
      `,
      [inicio, fim]
    );

    const total = rows.reduce((acc, row) => acc + Number(row.valor), 0);
    res.json({
      inicio,
      fim,
      totalRegistros: rows.length,
      valorTotal: Number(total.toFixed(2)),
      descontos: rows.map((row) => ({
        id: Number(row.id),
        colaboradorNome: row.colaborador_nome,
        colaboradorEmail: row.colaborador_email,
        descricao: row.descricao,
        valor: Number(row.valor),
        referencia: row.referencia,
        criadoPorNome: row.criado_por_nome,
      })),
    });
  } catch (error) {
    console.error("relatorio_descontos_error", error);
    res.status(500).json({ message: "Erro ao gerar relatorio", detail: error.code || "unknown" });
  }
});

const start = async () => {
  await ensureSeedUsers();
  await ensureChatChannels();
  app.listen(port, () => {
    console.log(`API on http://localhost:${port}`);
  });
};

start().catch((error) => {
  console.error("startup_error", error);
  process.exit(1);
});

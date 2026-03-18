import fs from "fs/promises";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const schema = await fs.readFile(new URL("./schema.sql", import.meta.url), "utf8");

const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const getStatements = (sql) =>
  sql
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

const parseCreateIndex = (statement) => {
  const normalized = statement.replace(/\s+/g, " ").trim();
  const match = normalized.match(
    /^CREATE INDEX(?: IF NOT EXISTS)? `?([A-Za-z0-9_]+)`? ON `?([A-Za-z0-9_]+)`?\s*\((.+)\)$/i
  );
  if (!match) return null;

  const [, indexName, tableName, columnsRaw] = match;
  const columns = columnsRaw
    .split(",")
    .map((col) => col.trim().replace(/`/g, ""))
    .filter(Boolean);

  return { indexName, tableName, columns };
};

const indexExists = async (tableName, indexName) => {
  const [rows] = await connection.query(`SHOW INDEX FROM \`${tableName}\``);
  return rows.some((row) => String(row.Key_name) === indexName);
};

const createIndexIfMissing = async (statement) => {
  const parsed = parseCreateIndex(statement);
  if (!parsed) {
    await connection.query(statement);
    return;
  }

  const exists = await indexExists(parsed.tableName, parsed.indexName);
  if (exists) return;

  const cols = parsed.columns.map((col) => `\`${col}\``).join(", ");
  await connection.query(
    `CREATE INDEX \`${parsed.indexName}\` ON \`${parsed.tableName}\` (${cols})`
  );
};

try {
  const statements = getStatements(schema);
  for (const statement of statements) {
    await createIndexIfMissing(statement);
  }
  console.log("DB schema applied successfully.");
} finally {
  await connection.end();
}

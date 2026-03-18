import fs from "fs/promises";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const command = (process.argv[2] || "up").toLowerCase();
const migrationsDir = new URL("./migrations", import.meta.url);
const migrationsPath = fileURLToPath(migrationsDir);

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

const ensureMigrationsTable = async () => {
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
};

const getMigrationFiles = async () => {
  const entries = await fs.readdir(migrationsPath, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".sql"))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
};

const getAppliedMigrations = async () => {
  const [rows] = await connection.query("SELECT name FROM schema_migrations ORDER BY name ASC");
  return new Set(rows.map((row) => String(row.name)));
};

const markAsApplied = async (name) => {
  await connection.query("INSERT INTO schema_migrations (name) VALUES (?)", [name]);
};

const runMigration = async (name) => {
  const sql = await fs.readFile(new URL(`./migrations/${name}`, import.meta.url), "utf8");
  const statements = getStatements(sql);

  for (const statement of statements) {
    await connection.query(statement);
  }

  await markAsApplied(name);
  console.log(`[applied] ${name}`);
};

const baselineMigration = async (name) => {
  await markAsApplied(name);
  console.log(`[baseline] ${name}`);
};

try {
  if (!["up", "baseline", "status"].includes(command)) {
    console.error("Invalid command. Use: up | baseline | status");
    process.exit(1);
  }

  await ensureMigrationsTable();

  const files = await getMigrationFiles();
  const applied = await getAppliedMigrations();
  const pending = files.filter((name) => !applied.has(name));

  if (command === "status") {
    console.log(`Migrations: total=${files.length} applied=${applied.size} pending=${pending.length}`);
    if (pending.length) {
      pending.forEach((name) => console.log(`- ${name}`));
    }
    process.exit(0);
  }

  if (!pending.length) {
    console.log("No pending migrations.");
    process.exit(0);
  }

  for (const name of pending) {
    if (command === "baseline") {
      await baselineMigration(name);
    } else {
      await runMigration(name);
    }
  }

  if (command === "baseline") {
    console.log("Baseline completed.");
  } else {
    console.log("All pending migrations applied.");
  }
} finally {
  await connection.end();
}

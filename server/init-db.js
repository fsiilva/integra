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
  multipleStatements: true,
});

try {
  await connection.query(schema);
  console.log("DB schema applied successfully.");
} finally {
  await connection.end();
}

import { readFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
const schema = process.env.DATABASE_SCHEMA || "public";
if (!/^[a-z][a-z0-9_]{0,62}$/.test(schema)) throw new Error("Invalid database schema");
const source = await readFile(new URL("../drizzle/postgres/0000_appointments.sql", import.meta.url), "utf8");
const statements = source.split(";").map((s) => s.trim()).filter(Boolean).map((statement) =>
  statement.replace(/\b(appointments|slots)\b/g, (_, table) => `"${schema}"."${table}"`),
);
const sql = neon(process.env.DATABASE_URL);
await sql.transaction([
  sql.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`),
  ...statements.map((statement) => sql.query(statement)),
]);
console.log(`PostgreSQL migration complete (${schema}, ${statements.length} statements).`);

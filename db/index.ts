import "server-only";
import { neon } from "@neondatabase/serverless";

export function databaseSchema() {
  const schema = process.env.DATABASE_SCHEMA || "public";
  if (!/^[a-z][a-z0-9_]{0,62}$/.test(schema)) throw new Error("Invalid database schema");
  return schema;
}

export async function query<T = Record<string, unknown>>(
  statement: string,
  params: unknown[] = [],
): Promise<T[]> {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  const schema = databaseSchema();
  const qualified = statement.replace(/\b(appointments|slots)\b/g, (_, table: string) => `"${schema}"."${table}"`);
  return await neon(process.env.DATABASE_URL).query(qualified, params) as T[];
}

import { sql } from "@vercel/postgres";
import { config } from "dotenv";

config({ path: ".env.local" });

function assertPostgresConfigured(): void {
  const connectionString = process.env.POSTGRES_URL;

  if (!connectionString || connectionString.includes("user:password")) {
    throw new Error(
      "POSTGRES_URL is missing or still a placeholder. Add a real Postgres connection string to .env.local."
    );
  }
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (error && typeof error === "object") {
    const candidate = error as { message?: unknown; error?: { message?: unknown } };
    if (typeof candidate.message === "string") {
      return candidate.message;
    }
    if (typeof candidate.error?.message === "string") {
      return candidate.error.message;
    }
  }
  return String(error);
}

/**
 * Vercel Postgres database adapter
 * 
 * Note: @vercel/postgres is automatically available on Vercel deployments.
 * For local development, ensure you have POSTGRES_URL set in your .env.local
 */

export async function query<T>(text: string, params?: (string | number | null)[]): Promise<T[]> {
  try {
    assertPostgresConfigured();
    const result = await sql.query(text, params);
    return result.rows as T[];
  } catch (error) {
    console.error("Database query error:", describeError(error));
    throw error;
  }
}

export async function queryOne<T>(text: string, params?: (string | number | null)[]): Promise<T | null> {
  try {
    assertPostgresConfigured();
    const result = await sql.query(text, params);
    return (result.rows[0] as T) || null;
  } catch (error) {
    console.error("Database query error:", describeError(error));
    throw error;
  }
}

export async function execute(text: string, params?: (string | number | null)[]): Promise<{ rowCount: number }> {
  try {
    assertPostgresConfigured();
    const result = await sql.query(text, params);
    return { rowCount: result.rowCount || 0 };
  } catch (error) {
    console.error("Database execution error:", describeError(error));
    throw error;
  }
}

import "dotenv/config";
import { execute, queryOne } from "./postgres";
import { migrations } from "./migrations";

async function runMigrations() {
  await execute(`CREATE TABLE IF NOT EXISTS recipe_schema_migrations (
    version INTEGER PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);

  for (const migration of migrations) {
    const applied = await queryOne<{ version: number }>(
      "SELECT version FROM recipe_schema_migrations WHERE version = $1",
      [migration.version]
    );
    if (applied) continue;

    for (const statement of migration.statements) {
      await execute(statement);
    }
    await execute(
      "INSERT INTO recipe_schema_migrations (version) VALUES ($1) ON CONFLICT DO NOTHING",
      [migration.version]
    );
    console.log(`Applied database migration ${migration.version}`);
  }
  console.log("Database migrations complete");
}

runMigrations().catch((error: unknown) => {
  console.error("Database migration failed:", error);
  process.exitCode = 1;
});

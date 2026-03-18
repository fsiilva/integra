# Migrations

## Naming

Use the pattern:

`YYYYMMDD_NNN_description.sql`

Examples:

- `20260309_000_init_schema.sql`
- `20260310_001_add_usuario_last_login.sql`

## Commands

- `npm run db:migrate:status` shows applied and pending migrations.
- `npm run db:migrate` applies pending migrations.
- `npm run db:migrate:baseline` marks pending migrations as applied without running SQL (for existing databases).

## Guidelines

- Never edit a migration after it has been applied in production.
- Create a new migration for every schema change.
- Prefer idempotent SQL when possible (`CREATE TABLE IF NOT EXISTS`, guarded `ALTER TABLE`, etc.).
- Keep one logical change per migration.

-- Destructive reset for local rebuilds when changing enums / epoch columns.
-- Usage: psql "$DATABASE_URL" -f server/db/reset.sql && psql "$DATABASE_URL" -f server/db/schema.sql

DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS doctor_patients CASCADE;
DROP TABLE IF EXISTS refresh_tokens CASCADE;
DROP TABLE IF EXISTS readings CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TYPE IF EXISTS reading_slot CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

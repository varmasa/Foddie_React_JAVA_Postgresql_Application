-- Cart Service owns this schema. Auth Service continues to own public.users
-- and public.revoked_tokens in the same PostgreSQL database.
CREATE SCHEMA IF NOT EXISTS cart;

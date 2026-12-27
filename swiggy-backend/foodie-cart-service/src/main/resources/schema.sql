-- Cart Service owns this schema. Auth Service continues to own public.users
-- and public.revoked_tokens in the same PostgreSQL database.
CREATE SCHEMA IF NOT EXISTS cart;

CREATE TABLE IF NOT EXISTS cart.cart_items (
    -- Exact columns based on your entity
);

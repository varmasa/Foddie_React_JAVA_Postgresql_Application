# Foodie Cart Microservice

- Java 21
- Spring Boot 3.5.3
- PostgreSQL database: `swiggy_auth`
- Service port: `8082`
- Cart schema: `cart`
- JWT signature and expiration validation shared with Auth Service
- Revocation lookup against `public.revoked_tokens`

## Dynamic database setup

No manual SQL execution is required for the Cart schema or cart table.

At startup:
1. Spring SQL initialization runs `src/main/resources/schema.sql`.
2. `CREATE SCHEMA IF NOT EXISTS cart` creates the schema if missing.
3. Hibernate `ddl-auto: update` creates/updates `cart.cart_items`.

The PostgreSQL database itself (`swiggy_auth`) must already exist, and the configured DB user must have permission to create schemas/tables and read `public.revoked_tokens`.

The Auth Service must already have created `public.revoked_tokens`. This service reads that table but does not create or manage it.

## Run

```bash
mvn clean spring-boot:run
```

Default local DB settings:
- URL: `jdbc:postgresql://localhost:5432/swiggy_auth`
- Username: `postgres`
- Password: `admin`

Override with environment variables:

```bash
DB_URL=jdbc:postgresql://localhost:5432/swiggy_auth
DB_USERNAME=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_base64_secret
SERVER_PORT=8082
```

`JWT_SECRET` must be the same Base64-encoded HMAC secret used by Auth Service.

## APIs

All endpoints require `Authorization: Bearer <access-token>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | Get current user's cart |
| POST | `/api/cart/items` | Add item |
| PUT | `/api/cart/items/{id}` | Update quantity |
| DELETE | `/api/cart/items/{id}` | Remove item |
| DELETE | `/api/cart` | Clear cart |

### Add item example

```json
{
  "restaurantId": "kolkata-1",
  "restaurantName": "Kolkata Food Junction",
  "foodItemId": "kolkata-1-food-1",
  "foodName": "Chicken Biryani",
  "image": "https://example.com/biryani.jpg",
  "price": 220.00,
  "quantity": 1
}
```

## Important

- The Cart Service identifies the owner from the verified JWT subject (email). It does not trust a user email supplied by the client.
- The Cart Service does not access or modify `public.users`.
- For production, use a least-privilege database account, a private JWT secret, TLS, and schema migrations (Flyway or Liquibase) instead of relying on Hibernate `ddl-auto: update`.

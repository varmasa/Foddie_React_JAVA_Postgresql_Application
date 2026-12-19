# Foodie Order Service (Cash on Delivery)

Java 21 / Spring Boot 3.5.6 order backend for Foodie. This service replaces the planned payment service. It supports COD only; it does not call Razorpay, Stripe, or any payment provider.

## What it does
- `POST /api/orders`: creates an order from the authenticated user's server-side cart. The browser cannot submit or override the order amount.
- `GET /api/orders`: returns the authenticated user's order history, newest first.
- `GET /api/orders/{id}`: returns one of the authenticated user's orders.
- Saves restaurant and dish names, image URLs, quantities, prices, bill totals, COD status, and order timestamp as historical snapshots.
- Clears the user's cart only after the order is saved, in the same database transaction.
- Creates the `orders` schema automatically. Hibernate creates/updates `orders.orders` and `orders.order_items` on startup.

## Requirements
- Java 21
- Maven 3.9+
- PostgreSQL
- Existing database `swiggy_auth`
- Existing Cart table `cart.cart_items`
- Existing Auth table `public.revoked_tokens`

## Automatic database setup
The database itself (`swiggy_auth`) must exist first. Connect as a PostgreSQL administrator and run:

```sql
CREATE DATABASE swiggy_auth;
```

If the database already exists for Auth and Cart, do not create it again. On service startup, `schema.sql` automatically runs `CREATE SCHEMA IF NOT EXISTS orders;`, and Hibernate creates/updates the order tables.

The configured DB user needs:

```sql
GRANT USAGE, CREATE ON SCHEMA cart TO postgres;
GRANT SELECT, DELETE ON ALL TABLES IN SCHEMA cart TO postgres;
GRANT USAGE, CREATE ON SCHEMA orders TO postgres;
GRANT SELECT ON public.revoked_tokens TO postgres;
```

Replace `postgres` with the DB username you use. These grants are examples for local development; apply them as a database owner/admin. The order service does not modify Auth or Cart tables.

## Configuration
Copy `.env.example` values into your terminal environment or IntelliJ Run Configuration. Spring Boot does not automatically load `.env` files.

PowerShell example:

```powershell
$env:SERVER_PORT="8083"
$env:DB_URL="jdbc:postgresql://localhost:5432/swiggy_auth"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your_postgres_password"
$env:JWT_SECRET="same_base64_secret_used_by_auth_and_cart"
$env:FRONTEND_URL="http://localhost:5173"
$env:DELIVERY_FEE="30.00"
$env:TAX_RATE="0.05"
# Set this to the actual jti column in public.revoked_tokens.
$env:JWT_REVOCATION_QUERY="SELECT EXISTS (SELECT 1 FROM public.revoked_tokens WHERE jti = ?)"
```

The JWT secret must exactly match the Auth and Cart services. Do not share secrets in chat or commit them to Git.

### Important: revoked token column
This project assumes the Auth service stores the JWT ID in `public.revoked_tokens.jti`. If your existing entity/table uses another column (for example `token_id`), change `JWT_REVOCATION_QUERY` accordingly. The filter fails closed if the revocation check cannot run.

## Run

```bash
mvn clean spring-boot:run
```

Service URL: `http://localhost:8083`

## API examples
All endpoints require `Authorization: Bearer <access-token>`.

Place order (no request body; amount is calculated from cart):

```http
POST http://localhost:8083/api/orders
Authorization: Bearer <JWT>
```

Order history:

```http
GET http://localhost:8083/api/orders
Authorization: Bearer <JWT>
```

Get one order:

```http
GET http://localhost:8083/api/orders/1
Authorization: Bearer <JWT>
```

Example response fields:

```json
{
  "id": 1,
  "orderNumber": "FD-AB12CD34EF56",
  "restaurantId": "Kolkata-1",
  "restaurantName": "Kolkata Food Junction",
  "items": [
    {
      "foodItemId": "Kolkata-1-food-1",
      "foodName": "Chicken Biryani",
      "image": "https://example.com/biryani.jpg",
      "price": 250.00,
      "quantity": 2,
      "itemTotal": 500.00
    }
  ],
  "itemTotal": 500.00,
  "deliveryFee": 30.00,
  "taxAmount": 25.00,
  "totalAmount": 555.00,
  "paymentMethod": "CASH_ON_DELIVERY",
  "paymentStatus": "PENDING",
  "orderStatus": "PLACED",
  "createdAt": "2026-12-12T13:50:00Z"
}
```

`createdAt` is stored as UTC ISO-8601. Display it in the browser's local timezone (India) using `new Date(createdAt).toLocaleString()`.

## Billing
Defaults are delivery fee ₹30 and tax 5%, configurable using `DELIVERY_FEE` and `TAX_RATE`. Adjust these to match your checkout bill. The service accepts orders from one restaurant at a time; if the cart contains multiple restaurants, it returns HTTP 400 and does not clear the cart.

## Important integration notes
- The cart table is expected to contain: `user_email`, `restaurant_id`, `restaurant_name`, `food_item_id`, `food_name`, `image`, `price`, `quantity`, and `id`.
- The service reads and clears only rows belonging to the email in the validated JWT.
- The order transaction and cart deletion use the same PostgreSQL database connection/transaction. If saving fails, the cart is not cleared.
- COD is recorded as `paymentStatus=PENDING`; this is not a card/UPI payment and no money is collected online.
- Order status is initially `PLACED`. Delivery lifecycle statuses can be added later.

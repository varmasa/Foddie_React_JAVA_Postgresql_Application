# Foodie Authentication Microservice

Java 21, Spring Boot 3.5, Spring Security, JWT, PostgreSQL and Maven.

## Prerequisites
- JDK 21
- Maven 3.9+
- PostgreSQL

## Database
Create the database:

```sql
CREATE DATABASE foodie_auth;
```

The default local settings are:
- URL: `jdbc:postgresql://localhost:5432/foodie_auth`
- Username: `postgres`
- Password: `postgres`

Override them with `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

## JWT secret
The checked-in fallback secret is for local development only. Generate a private Base64 secret before deployment:

```bash
openssl rand -base64 32
```

Set it as `JWT_SECRET`. Never commit production secrets.

## Run
```bash
mvn clean spring-boot:run
```

Service listens on `http://localhost:8081`.

## API

### Register
`POST /api/auth/register`

```json
{
  "name": "Sai Varma",
  "email": "sai@example.com",
  "phone": "9876543210",
  "password": "StrongPassword@123"
}
```

### Login
`POST /api/auth/login`

```json
{
  "email": "sai@example.com",
  "password": "StrongPassword@123"
}
```

Copy `accessToken` from the response.

### Current user
`GET /api/auth/me`

Header:
`Authorization: Bearer <accessToken>`

### Logout
`POST /api/auth/logout`

Header:
`Authorization: Bearer <accessToken>`

Logout stores the JWT ID in `revoked_tokens`. The JWT filter rejects revoked tokens on subsequent requests. Revoked-token cleanup should be added as a scheduled job in a production deployment.

## Notes
- Passwords are stored using BCrypt.
- JWT access tokens expire after 15 minutes by default.
- The service is stateless; no server-side HTTP session is used.
- CORS is not configured yet. Configure the allowed Foodie frontend origin when integrating the React application.
- `ddl-auto: update` is suitable for local development only; use Flyway or Liquibase migrations for production.

# Foodie / Swiggy-style React frontend

## Run locally
1. Install Node.js 18+.
2. Extract this folder.
3. Run `npm install`
4. Run `npm run dev`
5. Open the localhost URL printed by Vite.

## Included
- Responsive home page, restaurant search and cuisine filters
- Restaurant details and menu
- Add-to-cart, quantity updates, persistent cart using localStorage
- Checkout demo with address and payment selection
- Demo order status and profile page
- Axios API client placeholder for Spring Boot API Gateway

## Backend integration
Create `.env` in the project root:
`VITE_API_BASE_URL=http://localhost:8080/api`

Replace the demo data and local demo actions with calls to your API Gateway.
Suggested endpoints:
- GET `/restaurants`
- GET `/restaurants/{id}`
- GET `/restaurants/{id}/menu`
- POST `/auth/login`
- POST `/orders`
- GET `/orders/{orderId}`
- GET `/users/me/addresses`

Payment integration should be handled securely by a backend payment service; do not store payment secrets in React.

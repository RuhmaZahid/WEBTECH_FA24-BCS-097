# BeanCo backend — Assignment 4

## Requirements
- Node.js (LTS) and npm
- MongoDB running locally or a MongoDB Atlas connection string

## Setup
1. Open a terminal in this `server` folder.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET` with a long random secret.
4. Run `npm install`.
5. Run `npm run seed` once to insert the sample products (if the database is empty).
6. Run `npm start`. The server listens at `http://localhost:5000` by default.

Never share `.env`; submit `.env.example` only.

## Main API routes
- `GET /api/health` — server health check
- `GET /api/products` — list products
- `GET /api/products/:id` — get a product
- `POST /api/auth/register` — create an account (password hashed with bcrypt)
- `POST /api/auth/login` — authenticate and receive a JWT
- `GET /api/auth/me` — current authenticated user
- `POST /api/orders` — create an order (JWT required)
- `GET /api/orders/mine` — list the signed-in user's orders (JWT required)

For protected routes, send `Authorization: Bearer YOUR_TOKEN`.

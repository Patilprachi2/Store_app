# Store Rating App

A full-stack web application for rating stores with role-based access.

## Tech
- Backend: Express.js + PostgreSQL + JWT + bcrypt
- Frontend: React (Vite)
- DB: PostgreSQL
- Auth: Single login with roles: `ADMIN`, `USER`, `OWNER`

## Quick Start (with Docker Compose)
```bash
# 1) Copy envs
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2) Start services
docker compose up --build

# Backend on http://localhost:4000
# Frontend on http://localhost:5173
```

## Manual Start
### Backend
```bash
cd backend
cp .env.example .env
# edit DB creds
npm install
npm run db:setup   # creates tables and seed admin + sample stores
npm run dev        # http://localhost:4000
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```

## Roles
- **System Administrator (ADMIN)**
  - Add stores and users (normal/admin/owner)
  - Dashboard totals
  - List/filter users and stores
- **Normal User (USER)**
  - Signup/login, rate stores (1..5), edit rating, view own rating
- **Store Owner (OWNER)**
  - View raters for their store and average rating

## Validation
- Name: min 20, max 60 chars
- Address: max 400 chars
- Password: 8–16 chars, at least one uppercase and one special character
- Email: valid email format

## Sorting & Filtering
All tables support sorting and filters using query params:
- `sortBy` (e.g. name, email, address, rating)
- `order` (`asc`|`desc`)
- filters: `name`, `email`, `address`, `role`

## Security Notes
- Use a strong `JWT_SECRET` in production.
- HTTPS is recommended in production.
- CORS origin is restricted via `.env`.

## Seed Accounts
- Admin: `admin@example.com` / `Admin@123!`
- Owner: `owner@example.com` / `Owner@123!` (owns "Sample Store")
- User:  `user@example.com`  / `User@123!`

# Skill Barter Platform

A full-stack skill exchange platform where students can list what they can teach, discover peers by skill, and request structured skill-for-skill swaps.

## Key Features

- JWT-based authentication and protected API routes
- Profile management with bio, college, and profile image support
- Skill management (offer or want) with category and proficiency levels
- Match discovery based on mutual offer/want overlap
- User directory with skill search
- User profile deep view with exchange request form
- Barter request lifecycle: pending, accepted, rejected, cancelled, completed
- Feedback and rating system tied to completed exchanges
- Seed script with realistic demo users, skills, requests, and ratings
- Local development with or without Docker

## Tech Stack

### Frontend

- React 19
- React Router
- Axios
- Tailwind CSS
- Vite
- React Toastify

### Backend

- Node.js
- Express 5
- MongoDB + Mongoose
- JWT authentication
- Express Validator
- Multer

### Storage

- MinIO (Docker-first local object storage)
- Cloudinary (optional production/cloud image storage)

### Dev Tooling

- Docker Compose
- Nodemon
- ESLint
- Prettier

## Monorepo Structure

```text
SEPM/
  client/                  # React frontend
    src/
      api/
      components/
      context/
      pages/
  server/                  # Express backend
    config/
    controllers/
    middleware/
    models/
    routes/
    scripts/
  docker-compose.yml       # Mongo + MinIO + backend + frontend
  README.md
```

## Architecture Overview

- Frontend talks to backend via REST API at Vite runtime URL.
- Backend secures business routes with JWT middleware.
- MongoDB stores users, skills, barter requests, and feedback.
- Profile images are uploaded through a storage abstraction that supports MinIO, Cloudinary, or auto mode.
- Matching logic compares a user's wanted skills against other users' offered skills (and vice versa).

## Prerequisites

- Node.js 20+
- npm 9+
- MongoDB (local install) or Docker
- Docker Desktop (recommended for the full stack and MinIO)

## Getting Started

### 1) Clone and enter project

```bash
git clone <your-repo-url>
cd SEPM
```

### 2) Install dependencies

```bash
cd server
npm install

cd ../client
npm install
```

### 3) Configure environment variables

Create these files manually:

- server/.env
- client/.env

#### server/.env

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://localhost:27017/skillbarter
JWT_SECRET=replace_with_secure_secret

# Storage strategy: minio | cloudinary | auto
STORAGE_PROVIDER=minio

# MinIO (required when STORAGE_PROVIDER=minio or auto fallback)
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=skillbarter-media
MINIO_PUBLIC_URL=http://localhost:9000
MINIO_PUBLIC_BUCKET=true

# Cloudinary (required when STORAGE_PROVIDER=cloudinary)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

#### client/.env

```env
VITE_API_URL=http://localhost:5000/api
```

## Run Options

### Option A: Full stack with Docker Compose (recommended)

From project root:

```bash
docker compose up --build
```

This starts:

- MongoDB on port 27017
- MinIO API on port 9000
- MinIO Console on port 9001
- Backend API on port 5000
- Frontend app on port 5173

Open:

- Frontend: http://localhost:5173
- Backend health: http://localhost:5000/api/health
- MinIO Console: http://localhost:9001

### Option B: Local Node processes + local Mongo

If MongoDB is already running locally:

```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev
```

Frontend runs at http://localhost:5173 and calls backend at http://localhost:5000/api.

## Database Seeding

From server folder:

```bash
npm run seed
```

What seeding does:

- Clears users, skills, barter requests, and feedback collections
- Creates realistic demo data
- Recomputes user ratings from seeded feedback

Seeded login password for all demo users:

- password123

Example seeded emails:

- ritin.seed@gmail.com
- priyanka.seed@gmail.com
- arjun.seed@gmail.com
- neha.seed@gmail.com
- sam.seed@gmail.com
- dev.seed@gmail.com
- meera.seed@gmail.com
- kabir.seed@gmail.com

## API Overview

Base URL:

- http://localhost:5000/api

Authentication:

- Public: /auth/register, /auth/login
- Protected: all other domain routes
- JWT should be sent as Authorization: Bearer <token>

### Auth Routes

- POST /auth/register
- POST /auth/login
- GET /auth/me
- POST /auth/logout

### User Routes

- GET /user/all
- GET /user/search?skill=<query>
- GET /user/:id
- PUT /user/update
- POST /user/upload-image

### Skill Routes

- POST /skills/add
- GET /skills/my
- GET /skills/all
- DELETE /skills/:id

### Match Routes

- GET /match
- GET /match/:userId

### Barter Routes

- POST /barter/request
- PUT /barter/accept/:id
- PUT /barter/reject/:id
- PUT /barter/cancel/:id
- PUT /barter/complete/:id
- GET /barter/my-requests

### Feedback Routes

- POST /feedback
- GET /feedback/:userId

## NPM Scripts

### server/package.json

- npm run dev: start backend with nodemon
- npm start: start backend with node
- npm run seed: seed database with demo data
- npm run lint: lint backend
- npm test: placeholder test command

### client/package.json

- npm run dev: start Vite dev server
- npm run build: production build
- npm run preview: preview production build
- npm run lint: lint frontend

## Production Notes

- Set strong JWT_SECRET and do not commit secrets.
- Restrict CORS by setting CLIENT_URL to your deployed frontend URL.
- Use managed MongoDB for production.
- For image handling in production, prefer Cloudinary or a hardened S3-compatible MinIO deployment.
- If running behind reverse proxy, terminate TLS at proxy and keep internal ports private.

## Troubleshooting

### Backend says database unavailable

- Confirm MONGO_URI is set correctly.
- Ensure MongoDB container/service is running.

### Profile image upload fails

- If using MinIO, verify MINIO_* values and bucket accessibility.
- If using Cloudinary, verify CLOUDINARY_* credentials.
- Ensure STORAGE_PROVIDER matches configured provider.

### Frontend cannot reach backend

- Confirm client/.env has VITE_API_URL pointing to backend API.
- Check backend is running and /api/health responds.
- Verify CORS CLIENT_URL in server env matches frontend origin.

## Current Product Scope

This project currently delivers the core exchange flow:

1. Create account and profile
2. Add offered and wanted skills
3. Search users by skill or browse users
4. Open user profile and submit exchange request form
5. Manage request lifecycle
6. Complete exchange and leave feedback

## License

Use the license policy defined by your team or institution. If needed, add an explicit LICENSE file.

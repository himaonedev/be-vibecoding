# VibeBlog Monorepo (Bun Backend & Nuxt Frontend)

A production-grade, full-stack blog platform featuring a **Nuxt 3** frontend and a highly secure CRUD Backend API powered by **Bun**, **Express.js**, **PostgreSQL** (via Drizzle ORM), and **Redis**.

## 📁 Repository Structure

This repository is structured as a monorepo containing:
- **`server/`**: The backend API.
- **`client/`**: The frontend Nuxt 3 application.

## 🚀 Getting Started

The easiest way to run the entire stack (Database, Redis, Backend API, and Frontend Client) is using Docker Compose.

### 1. Start the Full Stack
From the root directory, simply run:
```bash
docker compose up -d
```

- The **Backend API** will be available at: `http://localhost:3000`
- The **Frontend Client** will be available at: `http://localhost:3001`

### 2. Manual Setup (Optional)
If you prefer to run the services locally without Docker for the application code:
1. Make sure `postgres` and `redis` are running.
2. Navigate to `server/`, run `bun install` and `bun run dev`.
3. Navigate to `client/`, run `bun install` and `bun run dev`.

---

## 🛡️ Backend API Overview (Server)

- **High Performance:** Runs on Bun utilizing native high-speed password hashing (`Argon2id`).
- **Data Protection:** Application-level encryption (`AES-256-GCM`) for sensitive columns.
- **Security Middlewares:** Helmet, Rate Limiting (Redis), CORS, and Zod validation.

*For complete backend details and the **Full API Specification**, see [server/README.md](server/README.md).*
*For architectural decisions, see [server/backend_architecture_blueprint.md](server/backend_architecture_blueprint.md).*

---

## 🎨 Frontend Client Overview (Client)

- **Framework:** Nuxt 3 (Vue + TypeScript).
- **Styling:** Tailwind CSS v4.
- **State:** Pinia for handling Mock Auth and RBAC.

*For client setup instructions, see [client/README.md](client/README.md).*
*For the complete frontend blueprint, see [client/frontend_architecture.md](client/frontend_architecture.md).*

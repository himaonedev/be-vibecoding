# Secure Bun Backend API

A production-grade, highly secure CRUD Backend API powered by **Bun**, **Express.js**, **PostgreSQL** (via Drizzle ORM), and **Redis**.

## Features
- **High Performance:** Runs on Bun utilizing native high-speed password hashing (`Argon2id`).
- **Data Protection:** Application-level encryption (`AES-256-GCM`) for sensitive columns (e.g., SSNs).
- **Security Middlewares:** Helmet (security headers), Rate Limiting (Redis sliding window & exponential backoff), CORS, and input validation via Zod.
- **Logging:** Structured JSON logging with automatic PII redaction via Pino.

---

## 🛠️ Prerequisites

Make sure you have the following installed on your system:
- [Bun](https://bun.sh/) (JavaScript Runtime & Package Manager)
- [Docker](https://www.docker.com/) & Docker Compose (for local database and Redis setup)

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
bun install
```

### 2. Environment Variables
A default `.env` file is already provided for local development. Ensure the `ENCRYPTION_KEY` is exactly 32 bytes (64 hex characters).

### 3. Start Infrastructure (PostgreSQL & Redis)
To spin up the local database and cache, run:
```bash
# Note: You may need 'sudo' depending on your Docker setup
docker compose up -d
```

### 4. Database Migrations
Push the Drizzle ORM schema to your local PostgreSQL instance:
```bash
bun run db:push
```

### 5. Seed the Database
Initialize the database with default `ADMIN`, `EDITOR`, and `USER` accounts (passwords are set via `.env`):
```bash
bun run db:seed
```

### 6. Start the Development Server
```bash
bun run dev
```
The server will start at **http://localhost:3000**.

---

## 📚 API Specification

All endpoints respond with `application/json`. The application employs Role-Based Access Control (RBAC). Currently, authentication is mocked via `src/middleware/auth.ts`. 

### Health Check
- **`GET /health`**
  - **Description**: Returns the operational status of the server.
  - **Response**: `200 OK`
    ```json
    { "status": "ok", "timestamp": "2026-05-07T..." }
    ```

### Authentication
- **`POST /api/users/login`**
  - **Description**: Mock login endpoint to demonstrate exponential backoff rate limiting.
  - **Response**: `200 OK`

### Users Module
Base URL: `/api/users`

#### 1. Register User
- **`POST /register`**
  - **Description**: Creates a new user. Passwords must meet strict complexity rules (Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character).
  - **Body**:
    ```json
    {
      "email": "user@example.com",
      "password": "StrongPassword123!",
      "ssn": "123456789"
    }
    ```
  - **Response**: `201 Created`

#### 2. Get All Users (Protected: ADMIN)
- **`GET /`**
  - **Description**: Returns a list of all registered users.
  - **Response**: `200 OK`
    ```json
    {
      "data": [
        { "id": 1, "email": "user@example.com", "role": "USER", "createdAt": "..." }
      ]
    }
    ```

#### 3. Get User By ID
- **`GET /:id`**
  - **Description**: Returns details for a specific user.
  - **Response**: `200 OK`

#### 4. Update User Role (Protected: ADMIN)
- **`PUT /:id/role`**
  - **Description**: Updates the RBAC role of a user.
  - **Body**:
    ```json
    {
      "role": "ADMIN"
    }
    ```
  - **Response**: `200 OK`

#### 5. Delete User (Protected: ADMIN)
- **`DELETE /:id`**
  - **Description**: Permanently removes a user from the database.
  - **Response**: `200 OK`

### Blog Module
Base URL: `/api/blog`

#### 1. Get All Posts (Public / Guests)
- **`GET /`**
  - **Description**: Returns a list of all blog posts, including author details and like counts.
  - **Response**: `200 OK`

#### 2. Create Post (Protected: ADMIN, EDITOR, USER)
- **`POST /`**
  - **Description**: Creates a new blog post. Uses `multipart/form-data` to support image uploads. Images are validated via magic numbers (not just extensions) and given UUIDs. Content is sanitized against XSS.
  - **Body**: `multipart/form-data` containing `title`, `content`, and `image` (file).
  - **Response**: `201 Created`

#### 3. Update Post (Protected: ADMIN, EDITOR, or Owner)
- **`PUT /:id`**
  - **Description**: Updates an existing blog post. `USER`s can only update their own posts. `EDITOR`s and `ADMIN`s can update any post.

#### 4. Delete Post (Protected: ADMIN or Owner)
- **`DELETE /:id`**
  - **Description**: Deletes a blog post and cascades deletion to associated comments and likes. `USER`s can only delete their own posts. `ADMIN`s can delete any post.

#### 5. Toggle Like (Protected: Authenticated)
- **`POST /:id/like`**
  - **Description**: Toggles a like on a specific post for the authenticated user, utilizing an optimized transaction for race-condition prevention.

#### 6. Add/Delete Comments (Protected: Authenticated)
- **`POST /comments`**: Adds a comment to a post.
- **`DELETE /comments/:id`**: Deletes a comment (Requires ownership or `ADMIN` role).

---

## 🛡️ Security Notes
- **Mock Auth:** Authentication is currently mocked in `src/middleware/auth.ts`. The default seeded `ADMIN` user is loaded into the request. To test other roles, modify the hardcoded role in that file (e.g., `EDITOR`, `USER`, or `GUEST`).
- **Logs:** Pino automatically strips PII (like `password`, `ssn`) from the console output.
- **Image Security:** Image uploads are verified via raw buffer inspection (magic numbers) using `file-type`, completely mitigating malicious masquerading files.
- **XSS Protection:** Content stored in blog posts and comments is strictly sanitized using `sanitize-html`.

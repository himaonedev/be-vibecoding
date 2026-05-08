# Express Migration & CRUD Walkthrough

The backend has been successfully refactored to use **Express.js** as the web framework! We also introduced a complete set of **CRUD** operations for the users module.

## What Changed?

### 1. Dependency Migration
- Removed `hono`.
- Installed standard Node.js Express ecosystem tools: `express` (v5), `helmet` (security headers), `cors`, and `pino-http` (logging). 
- Note: We initially planned to use `express-async-errors`, but since we are using Express 5, async errors are handled natively so it was removed to keep dependencies lean.

### 2. Express Server Setup
- The entrypoint `src/server.ts` now spins up an Express application.
- Global middlewares apply security via `helmet`, logging via `pinoHttp`, and rate limiting via our custom Redis middleware.
- A global Express error handler was added to gracefully catch and return JSON responses for unexpected crashes.

### 3. Middleware Adjustments
- `src/middleware/rateLimiter.ts` and `src/middleware/auth.ts` were refactored from Hono's `Context` (`c.req`, `c.res`) to Express's standard `(req, res, next)` signatures.

### 4. CRUD Operations
- **`src/modules/users/user.service.ts`** now features:
  - `getAllUsers()` - Retrieves all users (protected for ADMIN).
  - `getUserById(id)` - Retrieves a specific user.
  - `updateUserRole(id, role)` - Allows an ADMIN to update a user's role.
  - `deleteUser(id)` - Allows an ADMIN to delete a user.
- **`src/modules/users/user.controller.ts`** now maps these services to Express router endpoints (`GET /`, `GET /:id`, `PUT /:id/role`, `DELETE /:id`), properly catching asynchronous errors.

## Next Steps

Since Express is running under Bun smoothly, the API works exactly as it did before, but now conforms to traditional Express/Node patterns while retaining extreme performance from Bun's native password hashing (`Bun.password`) and execution speeds.

> [!TIP]
> You can now test the full CRUD endpoints. For example, to list all users, you can simulate an ADMIN by changing the hardcoded role in `src/middleware/auth.ts` to `ADMIN` and making a GET request to `/api/users`.

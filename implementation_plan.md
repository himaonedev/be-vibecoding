# Migrate to Express.js & Add CRUD

This plan outlines the steps to migrate the recently built Bun API from the **Hono** web framework to **Express.js**, while retaining Drizzle, Zod, and Redis. We will also add full CRUD operations (Create, Read All, Read One, Update, Delete) to the user module.

## User Review Required

> [!WARNING]
> This requires removing `hono` and related packages from dependencies, and installing `express`, `@types/express`, `express-async-errors`, `helmet`, `cors`, and `pino-http`. 
>
> Please review the proposed structural changes to your controllers and server files. If approved, I will automatically execute this migration.

## Proposed Changes

### 1. Dependency Updates
- **Remove:** `hono`
- **Install:** `express`, `express-async-errors` (to handle async/await in Express routes without manual try/catch blocks), `helmet`, `cors`, `pino-http`
- **Install (Dev):** `@types/express`, `@types/cors`

### 2. Update Controllers & Server (Migration)

#### [MODIFY] [src/server.ts](file:///mnt/D/localdev/vibe-coding/be-vibecoding/src/server.ts)
- Replace Hono with an Express instance.
- Setup `helmet()` for secure headers.
- Setup `cors()` middleware.
- Setup `express.json()` body parser.
- Mount the Express user router instead of the Hono router.
- Use `pino-http` for request logging.
- Add an Express error handler middleware to catch Zod validation errors and other exceptions.

#### [MODIFY] [src/modules/users/user.controller.ts](file:///mnt/D/localdev/vibe-coding/be-vibecoding/src/modules/users/user.controller.ts)
- Switch from Hono context (`c.req`, `c.json`) to Express `req`, `res`.
- Use `express.Router()`.
- Add new endpoints for CRUD:
  - `GET /` -> `getAllUsers`
  - `GET /:id` -> `getUserById`
  - `PUT /:id/role` -> `updateUserRole`
  - `DELETE /:id` -> `deleteUser`

#### [MODIFY] [src/modules/users/user.service.ts](file:///mnt/D/localdev/vibe-coding/be-vibecoding/src/modules/users/user.service.ts)
- Add the corresponding CRUD methods implementation:
  - `getAllUsers()`
  - `getUserById(id)`
  - `updateUserRole(id, role)`
  - `deleteUser(id)`

### 3. Update Middlewares

#### [MODIFY] [src/middleware/rateLimiter.ts](file:///mnt/D/localdev/vibe-coding/be-vibecoding/src/middleware/rateLimiter.ts)
- Refactor the Redis rate limiters to accept Express `(req, res, next)` signatures instead of Hono's Context.

#### [MODIFY] [src/middleware/auth.ts](file:///mnt/D/localdev/vibe-coding/be-vibecoding/src/middleware/auth.ts)
- Refactor the RBAC `requireRole` middleware to use Express signatures and attach the mock user to the `req` object.

## Verification Plan

### Automated Tests
- Once migrated, I will run `bun run start` (or build/typecheck) to ensure there are no compilation errors with the new Express types.

### Manual Verification
- The endpoints can be tested via `curl` to verify that standard Express routing behaves identically to the previous Hono implementation, but with the added CRUD functionality.

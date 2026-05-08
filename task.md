# Express Migration & CRUD Implementation Tasks

- `[x]` 1. Dependency Updates
  - `[x]` Remove `hono`
  - `[x]` Install `express`, `helmet`, `cors`, `pino-http`, `express-async-errors`
  - `[x]` Install `@types/express`, `@types/cors`
- `[x]` 2. Middleware Migration
  - `[x]` Update `src/middleware/rateLimiter.ts` to Express
  - `[x]` Update `src/middleware/auth.ts` to Express
- `[x]` 3. Service Layer Update
  - `[x]` Add CRUD operations to `src/modules/users/user.service.ts`
- `[x]` 4. Controller & Routing Migration
  - `[x]` Update `src/modules/users/user.controller.ts` to Express router
  - `[x]` Add CRUD endpoints
- `[x]` 5. Server Setup
  - `[x]` Update `src/server.ts` to an Express app
- `[x]` 6. Verification
  - `[x]` Check for compilation errors

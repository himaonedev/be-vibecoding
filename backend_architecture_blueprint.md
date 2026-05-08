# Secure Bun Backend API Blueprint (Express.js Edition)

As a Senior Backend Architect and Security Engineer, I have designed this blueprint to provide a production-grade, highly secure, and performant foundation for your CRUD Backend API. We will utilize **Bun** for high performance, **Express.js** as the web framework, **Drizzle ORM** with **PostgreSQL** for type-safe database interactions, and **Redis** for state management and rate limiting.

---

## 1. Architecture & Tech Stack

- **Runtime:** Bun (utilizing native `Bun.password` for high-performance hashing).
- **Web Framework:** Express.js (The industry standard Node.js framework, fully supported in Bun).
- **Language:** TypeScript (Strict mode enabled in `tsconfig.json`).
- **Database:** PostgreSQL.
- **ORM:** Drizzle ORM (Lightweight, extremely fast, no heavy runtime, SQL-like syntax).
- **State Management & Caching:** Redis for session storage, TOTP caching, and distributed rate limiting.

---

## 2. Project Blueprint: Modular Folder Structure

We will use a layered **Controller-Service-Repository** pattern to ensure separation of concerns, testability, and scalability.

```text
src/
├── config/
│   ├── env.ts             # Zod-validated environment variables
│   └── logger.ts          # Pino logger configured with PII masking
├── db/
│   ├── index.ts           # Drizzle instance connection
│   └── schema.ts          # DB schemas (tables, relations)
├── lib/
│   ├── crypto.ts          # AES-256-GCM encryption utilities
│   └── redis.ts           # Redis client setup
├── middleware/
│   ├── auth.ts            # JWT validation & RBAC (Role-Based Access Control)
│   ├── rateLimiter.ts     # Redis Sliding Window & Exp Backoff
│   └── security.ts        # Security headers (Helmet) & CORS
├── modules/
│   └── users/
│       ├── user.controller.ts # Route definitions and HTTP handling (Express)
│       ├── user.service.ts    # Business logic (Hashing, Encryption, CRUD)
│       ├── user.repository.ts # Database operations (Drizzle)
│       └── user.schema.ts     # Zod input schemas for validation
├── server.ts              # Entry point (Express App setup)
└── types/                 # Global TypeScript definitions
```
*(Note: `node_modules` is intentionally ignored from this tree and tracked via `.gitignore`)*

---

## 3. Security Implementation

### 3.1 Authentication & Access (MFA, JWT, RBAC)
- **JWT Rotating Refresh Tokens:** Short-lived Access Tokens and long-lived Refresh Tokens.
- **RBAC Middleware:** Applies the Principle of Least Privilege.

**RBAC Middleware Snippet:**
```typescript
import { Request, Response, NextFunction } from 'express';

// Enforces Principle of Least Privilege based on defined roles
export const requireRole = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    // Requires a prior authentication middleware to populate `req.user`
    const user = (req as any).user; 
    
    if (!user || !allowedRoles.includes(user.role)) {
      res.status(403).json({ message: 'Forbidden: Insufficient privileges' });
      return;
    }
    
    next();
  };
};
```

### 3.2 Password Security
We utilize Bun's native, highly optimized Argon2 implementation.
- **Strict Password Policy:** Validated via Regex (Minimum 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character).

### 3.3 Data Protection & Secure Coding
- **Data at Rest Encryption:** AES-256-GCM ensures authenticated encryption for sensitive columns.
- **Zod for Input Validation:** Prevents SQL Injection.
- **XSS & CSRF:** 
  - *XSS:* Store Refresh Tokens in `HttpOnly, Secure, SameSite=Strict` cookies.
  - *CSRF:* Implementing `SameSite=Strict` mitigates most decoupled API CSRF risks.

### 3.4 Rate Limiting (Redis)
We implement two layers: A sliding window for API abuse prevention, and an exponential backoff specifically for authentication endpoints.

**Redis Rate Limiter Snippet (`middleware/rateLimiter.ts`):**
```typescript
import { Request, Response, NextFunction } from 'express';
import { redis } from '../lib/redis';

// 1. Sliding Window Rate Limiter (General API)
export const apiRateLimit = (limit: number, windowSec: number) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const key = `rate-limit:api:${ip}`;
    const now = Date.now();
    const windowStart = now - windowSec * 1000;

    const multi = redis.multi();
    multi.zremrangebyscore(key, 0, windowStart); 
    multi.zrange(key, 0, -1);                    
    multi.zadd(key, now, `${now}-${Math.random()}`); 
    multi.expire(key, windowSec);                
    
    const results = await multi.exec();
    const requestCount = (results?.[1]?.[1] as string[]).length || 0;

    if (requestCount > limit) {
      res.set('Retry-After', `${windowSec}`);
      res.status(429).json({ message: 'Too Many Requests' });
      return;
    }
    
    next();
  };
};
```

---

## 4. Secure Service Example: Full CRUD with Registration

This service implements standard CRUD operations while keeping Zod validation, Argon2 hashing, and AES-256-GCM encryption for registration.

**User Service (`modules/users/user.service.ts`):**
```typescript
import { db } from '../../db';
import { users } from '../../db/schema';
import { encryptField } from '../../lib/crypto';
import { eq } from 'drizzle-orm';
import { logger } from '../../config/logger';
import { registerSchema } from './user.schema';

export class UserService {
  // CREATE (Register)
  static async registerUser(inputData: unknown) {
    const validated = registerSchema.parse(inputData);
    const hashedPassword = await Bun.password.hash(validated.password, { algorithm: "argon2id" });
    const encryptedSsn = encryptField(validated.ssn);

    try {
      const [newUser] = await db.insert(users).values({
        email: validated.email,
        passwordHash: hashedPassword,
        ssnEncrypted: encryptedSsn,
        role: 'USER',
      }).returning({ id: users.id, email: users.email, role: users.role });
      
      if (!newUser) {
        throw new Error("Registration failed");
      }

      return newUser;
    } catch (error: any) {
      if (error.code === '23505') throw new Error("Email already registered");
      throw error;
    }
  }

  // READ (All)
  static async getAllUsers() {
    return await db.select({ id: users.id, email: users.email, role: users.role }).from(users);
  }

  // READ (One)
  static async getUserById(id: number) {
    const [user] = await db.select({ id: users.id, email: users.email, role: users.role })
                           .from(users).where(eq(users.id, id));
    if (!user) throw new Error("User not found");
    return user;
  }

  // UPDATE
  static async updateUserRole(id: number, role: string) {
    const [updatedUser] = await db.update(users)
                                  .set({ role, updatedAt: new Date() })
                                  .where(eq(users.id, id))
                                  .returning({ id: users.id, email: users.email, role: users.role });
    if (!updatedUser) throw new Error("User not found");
    return updatedUser;
  }

  // DELETE
  static async deleteUser(id: number) {
    const [deletedUser] = await db.delete(users).where(eq(users.id, id)).returning({ id: users.id });
    if (!deletedUser) throw new Error("User not found");
    return deletedUser;
  }
}
```

---

## 5. Observability & SDLC

### 5.1 Logging (Pino)
Use `pino` and `pino-http` for structured JSON logging in Express. Configure `pino` redact to automatically mask PII.

### 5.2 Scanning & SDLC
- **Dependency Auditing:** Run `bun audit` in the CI/CD pipeline to block builds with known CVEs.

---

## 6. Deployment Checklist (Definition of Done)

- [ ] **Transport Security:** SSL/TLS is strictly enforced.
- [ ] **Security Headers:** Helmet is configured for Express.
- [ ] **CORS Configuration:** Strictly whitelisted to frontend domain(s).
- [ ] **Rate Limiting Active:** Validated Redis sliding window.

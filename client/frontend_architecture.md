# Frontend Architecture Blueprint (Nuxt.js & Bun Backend Integration)

This document outlines the architecture, technology stack, and integration strategy for the Vue/Nuxt.js frontend application that will seamlessly connect to the existing **Secure Bun Backend API**.

---

## 1. Architecture & Tech Stack

To ensure a highly performant, visually stunning, and SEO-friendly user interface, we propose the following stack:

- **Core Framework:** **Nuxt 3** (Vue.js + TypeScript). Nuxt provides powerful features like Server-Side Rendering (SSR), Static Site Generation (SSG), and auto-imports, making it perfect for a performant blog platform.
- **State Management:** **Pinia**. The intuitive, type-safe, and modular state management library for Vue. It will be used to manage global state such as the authenticated user's session, RBAC permissions, and UI themes.
- **Styling:** **Tailwind CSS v4**. We will use the latest Tailwind CSS v4 engine for utility-first styling. This allows us to build a custom design system rapidly, leveraging Tailwind's new simplified configuration and high-performance compilation, while maintaining a premium, unique aesthetic.
- **Data Fetching:** **Nuxt's built-in `$fetch` / `useFetch`**. It is built on top of `ofetch` and natively supports SSR data fetching, deduplication, and interceptors for handling auth tokens.
- **Form Validation:** **Vuelidate** or **Zod** (integrated with Vue) to mirror the backend schemas and provide instant client-side validation.

---

## 2. Integration with Bun Backend

The frontend will heavily interact with the Bun Express.js API (`http://localhost:3000`).

### 2.1 Authentication & RBAC Flow

- **Mock Auth Integration:** Since the backend currently mocks authentication (`src/middleware/auth.ts`), the Pinia `auth` store will provide an interface to easily switch between roles (`ADMIN`, `EDITOR`, `USER`, `GUEST`) during development.
- **Future JWT Integration:** Once real auth is enabled, Nuxt will handle login (`POST /api/users/login`). Nuxt's SSR capabilities mean we can securely handle `HttpOnly` cookies set by the backend for refresh tokens, while keeping access tokens in Pinia memory or as short-lived cookies.
- **Role-Based Routing:** We will use Nuxt **Route Middleware** to guard pages based on the current user's `role`:
  - **Guests:** Public blog feed and reading posts.
  - **Users:** Create their own posts, leave comments, and like posts.
  - **Editors:** Elevated privileges to edit any post.
  - **Admins:** Full access to the User Management dashboard and all operations.

### 2.2 Data Fetching & Endpoints

- **Base API URL:** `http://localhost:3000/api` (Configured in Nuxt via `runtimeConfig`).
- **CORS:** Ensure the backend `security.ts` middleware allows the Nuxt development origin (`http://localhost:3000` or `http://localhost:8080`, depending on Nuxt's configured port).
- **File Uploads (Images):** For creating blog posts (`POST /api/blog`), the frontend will use standard Web APIs to construct a `FormData` object containing `title`, `content`, and the `image` file. This fulfills the backend's `multipart/form-data` requirement.

---

## 3. Project Blueprint: Modular Folder Structure

Nuxt 3 relies heavily on a conventional directory structure. Here is how we will organize the project:

```text
src/
├── assets/            # Static assets and CSS
│   ├── css/
│   │   └── main.css   # Main Tailwind CSS v4 import file
│   └── images/        # Images, fonts, SVGs
├── components/        # Vue components (auto-imported by Nuxt)
│   ├── common/        # Generic UI (Navbar, Button, Modal, Input)
│   └── blog/          # Blog-specific components (PostCard, CommentSection)
├── composables/       # Reusable Vue Composition API logic (e.g., useApi.ts)
├── layouts/           # Page wrapper layouts (e.g., default.vue, admin.vue)
├── middleware/        # Route guards (e.g., auth.ts, admin.ts)
├── pages/             # Route-level Vue components
│   ├── index.vue      # Public blog feed
│   ├── login.vue      # Authentication & Role Switching
│   ├── dashboard/     # Admin/Editor dashboard pages
│   └── post/
│       └── [id].vue   # Individual blog post with comments
├── plugins/           # Nuxt plugins (e.g., setting up global error handlers)
├── server/            # Nuxt API routes (if backend proxying is needed)
├── stores/            # Pinia state stores
│   ├── auth.ts        # User session and RBAC logic
│   └── theme.ts       # Dark/Light mode state
├── app.vue            # Main application entry point
└── nuxt.config.ts     # Nuxt configuration
```

---

## 4. Design Aesthetics & UX

The application must feel premium, dynamic, and state-of-the-art:

- **Color Palette:** A harmonious, sleek dark mode by default, using vibrant accent colors (e.g., deep purples or neon blues) to create a stunning first impression. Avoid generic flat colors.
- **Typography:** Modern, clean fonts imported from Google Fonts (e.g., *Inter*, *Outfit*, or *Plus Jakarta Sans*).
- **Micro-animations:** Smooth hover states on buttons, page transition effects built into Vue (`<Transition>`), and dynamic feedback for interactions.
- **Glassmorphism:** Subtle use of translucent backgrounds with backdrop filters for modals, dropdowns, and sticky navigation bars.

---

## 5. Security Measures on Frontend

While the backend handles strict validation and sanitization, the frontend acts as the first line of defense:

- **XSS Prevention:** Vue automatically escapes string variables in templates (using double mustaches `{{ }}`). When rendering the rich HTML content of a blog post (via `v-html`), we will process the content through `dompurify` on the client-side to ensure no malicious scripts are executed.
- **Form Validation:** Client-side validation using Vuelidate or Zod to mirror the backend Zod schemas, providing instant feedback before API requests are made.

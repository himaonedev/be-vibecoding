# VibeBlog Frontend Client

This is the Nuxt 3 frontend application for the VibeBlog platform, designed to seamlessly integrate with the secure Bun/Express backend. 

## 🚀 Tech Stack

- **Framework:** [Nuxt 3](https://nuxt.com/) (Vue.js + TypeScript)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **State Management:** [Pinia](https://pinia.vuejs.org/) (with `@pinia/nuxt`)
- **Icons:** [Lucide Vue Next](https://lucide.dev/guide/packages/lucide-vue-next)
- **Validation:** [Zod](https://zod.dev/)

---

## 🛠️ Setup Instructions

### 1. Install Dependencies
Make sure you are in the `client/` directory, then install the dependencies using your preferred package manager:

```bash
# Using bun
bun install

# Using npm
npm install
```

### 2. Start the Development Server

Start the development server on `http://localhost:3000`:

```bash
bun run dev
# or
npm run dev
```

> **Note:** If you are running the backend and frontend simultaneously via the root `docker-compose.yml`, the frontend will automatically be mapped to **port 3001** to avoid conflicting with the backend API on port 3000.

---

## 📁 Project Structure

- `assets/css/main.css`: The main entry point for Tailwind CSS v4 styling and dark-mode custom variables.
- `layouts/default.vue`: The global wrapper containing the glassmorphic Navigation Bar and Footer.
- `pages/`: Route-level components. Currently contains the public feed (`index.vue`) and the mock auth switcher (`login.vue`).
- `stores/auth.ts`: The Pinia mock authentication store for testing RBAC (`ADMIN`, `EDITOR`, `USER`, `GUEST`).
- `frontend_architecture.md`: The complete architectural blueprint of the client application.

---

## 🔒 Security

This frontend acts as the first line of defense alongside the strict backend:
- **XSS Protection:** Handled intrinsically by Vue's template escaping.
- **Client-Side Validation:** Zod mirrors the backend schemas to provide instant user feedback before API requests are submitted.

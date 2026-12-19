# 🔐 BarqiBazar IAM Portal

The web portal for BarqiBazar identity and access management: sign-up, sign-in and administration of users, roles and scopes.

## 🚀 Project Status

In development. This repository is the frontend only and needs the IAM API.

## 🧱 Architecture Overview

```text
React pages
   ↓
AuthContext + ProtectedRoute (SUPER_ADMIN for the dashboard)
   ↓
Axios client (bearer token, automatic refresh)
   ↓
BarqiBazar IAM API
```

## 🔹 Features

- Registration with email verification
- Email and password sign-in, plus Google OAuth
- Forgot and reset password
- User management: list, create, add staff, change status, role and scope
- Role management: list, create, delete

## 📁 Project Structure

```text
src/
├── components/    # Layout, route guard, UI kit
├── contexts/      # Auth state
├── hooks/         # Shared hooks
├── lib/           # API helpers, error handling
├── pages/         # Auth screens, dashboard, users, roles
├── services/      # Axios instance and token refresh
├── types/         # Shared types
└── test/          # Vitest setup
```

## ⚙️ Getting Started

```bash
git clone git@github.com:hussamishtiaq/barqibazar-iam-portal.git
cd barqibazar-iam-portal
npm install
echo "VITE_API_URL=http://localhost:3000" > .env
npm run dev
```

| Script | Purpose |
| --- | --- |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest |

## 🧪 Testing

Vitest is configured. So far there is only an example test.

## 🔮 Planned Features

- Tests for the sign-in, refresh and route guard flows

## 🛠️ Tech Stack

React 18 · TypeScript · Vite · React Router · TanStack Query · Axios · Tailwind CSS · shadcn/ui · Vitest

## 📌 Notes

- The access token is kept in memory and the refresh token in localStorage.
- `vercel.json` rewrites all paths to `index.html`.

## 👨‍💻 Author

**Hussam Ishtiaq** · [GitHub](https://github.com/hussamishtiaq), with the BarqiBazar team

## ⭐ Goal

One place to manage who can access BarqiBazar systems and what they can do.

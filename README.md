# The staffli monorepo

A monorepo setup using pnpm workspaces with a Hono API and React / vite client deployed to Vercel

Features:

- Shared Shadcn components
- Shared Zod validators with drizzle-zod
- Shared eslint config
- Shared tsconfig

Tech Stack:

- staffli-backend
    - hono
    - drizzle
    - drizzle-zod
- staffli-web
    - react
    - vite
    - react-hook-form
    - tanstack router
- dev tooling
    - typescript
    - eslint with `@antfu/eslint-config`

Tour:

- Base [tsconfig.json](./tsconfig.json) with default settings lives in the root
- Shared packages live in [/packages] directory
    - Base [eslint.config.js](./packages/eslint-config/eslint.config.js) with default settings
- Applications live in [/apps] directory
    - Use any cli to create new apps in here
    - If cloning a git repo in here be sure to delete the `.git` folder so it is not treated as a submodule

> All pnpm commands are run from the root of the repo.

## Local Setup

### Install dependencies

```sh
pnpm i
```

### Start Apps

```sh
pnpm run dev
```

Visit [http://localhost:5173](http://localhost:5173)

All requests to `/api` will be proxied to the hono server running on [http://localhost:3000](http://localhost:3000)

## Production Setup

## Tasks

### Lint

```sh
pnpm run lint
```

### Test

```sh
pnpm run test
```

### Build

```sh
pnpm run build
```

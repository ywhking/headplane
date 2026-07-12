# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Headplane is a feature-complete web UI for [Headscale](https://headscale.net) (a self-hosted Tailscale control server). It is a React Router 7 (framework mode) SSR application with a Node.js backend, Go sidecar binaries, and SQLite persistence.

## Commands

```bash
# Development
pnpm dev                  # Start dev server (React Router + Docker Headscale + Caddy)
pnpm dev:app              # Dev server only (requires running Headscale separately)
pnpm dev:docker           # Start Docker dev env (Headscale + Caddy reverse proxy)

# Building
pnpm build                # Production React Router build → build/
bash build.sh             # Full build (WASM + app + agent + healthcheck)
bash build.sh --wasm      # Build only the SSH WASM module
bash build.sh --agent     # Build only the Go agent binary

# Testing
pnpm test:unit            # Unit tests (vitest --project unit)
pnpm test:integration     # All integration tests (api, platform, oidc)
pnpm vitest --project unit -- path/to/file.test.ts  # Run a single test file

# Type checking & linting
pnpm typecheck            # Generate React Router types + tsc --noEmit
pnpm lint                 # oxlint (TypeScript linting)
pnpm format               # oxfmt (code formatting)

# Production
pnpm start                # node build/server/index.js

# Docs
pnpm docs:dev             # VitePress dev server
pnpm docs:build           # Build docs site

# Docker (dev)
docker exec headscale headscale <command>  # Run Headscale CLI commands
```

## Architecture

### Application context (composition root)

The server uses a **closure-factory pattern** with no DI framework. `createAppContext(config)` in `app/server/context.ts` constructs all process-lifetime services (db, headscale API client, auth, OIDC, agent manager, live store, integration adapter) and wires them together. Each service is exposed as a named React Router context (e.g., `authContext`, `headscaleContext`). Routes access services via `context.get(authContext)` in loaders/actions.

### Dev vs. prod split

There is **no runtime `PROD` branching**. The split is expressed by which entry point is loaded:

- **Dev:** `react-router dev` → `runtime/vite-plugin.ts` loads `app/server/app.ts` via `ssrLoadModule` (HMR-aware)
- **Prod:** `node build/server/index.js` (bundled from `app/server/main.ts`)

`app/server/app.ts` creates the React Router listener from config + context — it has no opinion about HTTP hosting. `runtime/http.ts` provides `startHttpServer` and `composeListener` (adds static asset serving, `/admin` → `/admin/` redirect, optional TLS).

### Headscale API client

`app/server/headscale/api/` is a REST client for Headscale's API. It does version detection + capability negotiation. Each resource (nodes, users, policy, pre-auth-keys, api-keys) is a separate module. The `restty` library is used as the HTTP client.

### Config system

Config is loaded from YAML + env vars (`HEADPLANE_*` prefix, `__` for nesting) + `_path` suffixed keys for file-based secrets. Schema validation uses **arktype** (not Zod). The config module lives at `app/server/config/`.

### Go sidecar binaries

- **`hp_agent`** (`cmd/hp_agent/`) — Connects to Tailnet via `tsnet`, fetches peer host info on stdin "sync" command. Managed as a subprocess by `app/server/hp-agent.ts`.
- **`hp_ssh`** (`cmd/hp_ssh/`) — WASM binary. Creates a Tailscale IPN in the browser via netstack for browser-side SSH. Exposes `openTunnel()`, `writeInput()`, `resize()`, `close()` to JS.
- **`hp_healthcheck`** (`cmd/hp_healthcheck/`) — Docker HEALTHCHECK binary.

### Result type

`app/server/result.ts` provides a `Result<T, E>` tagged union. Server operations return `Result` instead of throwing — error handling is explicit at every call site.

### `Feature<T>` type

`app/server/feature.ts` provides a tagged union for optional services (e.g., OIDC can be disabled). Pattern-match against it to handle enabled/disabled states.

### Database

SQLite via Drizzle ORM (`drizzle/` contains migrations). Tables: `host_info`, `users`, `auth_sessions`. Schema at `app/server/db/schema.ts`, client setup at `app/server/db/client.server.ts`.

### Route basename

The app runs at `/admin/` (configurable via `__PREFIX__` build-time define). All routes in `app/routes.ts` are relative to this prefix.

### Integration adapters

`app/server/config/integration/` contains adapters for Docker, Kubernetes, and proc environments to detect the Headscale integration method. The abstract adapter defines the interface.

## Adding a server module

1. Create the module under `app/server/<concern>/`
2. If it owns process-lifetime state, construct it in `context.ts`, expose via a named React Router context, and seed that context in `app.ts`'s `getLoadContext`
3. If purely a helper (pure functions, types), import directly from the module that needs it

## Key constraints

- **pnpm only** — `preinstall` hook enforces this, Node ≥24.2 <25
- **oxlint + oxfmt** — no ESLint or Prettier; Lefthook runs lint/format/gofmt on pre-commit
- **No breaking changes** — maintain backward compatibility and provide migration paths
- **Documentation** — update `docs/` (VitePress) when changing user-facing features

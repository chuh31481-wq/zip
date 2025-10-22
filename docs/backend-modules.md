# Backend Modules and Utilities

## Authentication

### supabaseAuth.ts
- **setupAuth(app: Express)**: Registers `/api/auth/user` and `/api/auth/logout`. Validates `Authorization: Bearer <token>` with Supabase. Upserts user and returns user from storage.
- **isAuthenticated: RequestHandler**: Middleware enforcing Bearer auth, attaches `req.user.claims.sub` and `email`.

### replitAuth.ts (OIDC via Replit)
- **getSession()**: Configures `express-session` with Postgres store, 1-week TTL.
- **setupAuth(app: Express)**: Configures Passport OIDC strategies for each domain, registers `/api/login`, `/api/callback`, `/api/logout` routes.
- **isAuthenticated: RequestHandler**: Session-based auth with token refresh using OIDC refresh token.

> Choose one auth strategy at runtime; code contains both modules.

## Storage and Database

### db.ts
- Initializes Drizzle ORM over Neon serverless (`DATABASE_URL` required).

### storage.ts
- **IStorage** interface defining CRUD for users, clients, api keys, tasks, agent logs, tools.
- **DatabaseStorage** implements methods using Drizzle ORM.
- **storage**: singleton instance.

### shared/schema.ts
- Drizzle schema for tables: `users`, `clients`, `api_keys`, `tasks`, `agent_logs`, `tools`.
- Zod schemas: `insert*`, `update*`, `upsertUserSchema`.
- Types: `User`, `Client`, `ApiKey`, `Task`, etc.

## Encryption

### encryption.ts
- **encrypt(text: string): string**: AES-256-GCM with IV and auth tag, key from `SESSION_SECRET` (sliced to 32 bytes).
- **decrypt(encryptedText: string): string**: Reverse operation.

## AI Integrations

### apiKeyRotation.ts
- Rotates across multiple Gemini API keys (`GEMINI_API_KEY`, `GEMINI_API_KEY_1..10`). Handles rate limits and invalid keys. Provides:
  - **apiKeyManager.getClient()**: Returns `GoogleGenAI` client and key index.
  - **handleError/handleSuccess**: Tracks failures, cooldowns.
  - **getStatus()**: Status summary for `/api/admin/api-key-status`.

### gemini.ts
- **createExecutionPlan(prompt, availableTools, onUpdate?) => ExecutionPlan**
- **executeStep(step, context, onUpdate?) => { success, output, code?, error? }**
- **generateCode(specification, language, context, onUpdate?) => { code, explanation, dependencies }**
- All use `GoogleGenAI` with retry via key rotation, and JSON schema-constrained outputs.

## Server Entry and Vite

### index.ts
- Bootstraps Express, request logging for `/api/*`, registers routes via **registerRoutes(app)**, sets up dev Vite or serves static build. Listens on `PORT`.

### routes.ts
- Declares REST endpoints for clients, API keys, tasks, agent operations, tools, admin API key status, agent logs, and sets up a `/ws` WebSocket server broadcasting per-user messages.

### vite.ts
- **setupVite(app, server)**: Vite middleware in dev, auto-busts `/src/main.tsx` with nonce.
- **serveStatic(app)**: Serves built frontend from `frontend/dist`.

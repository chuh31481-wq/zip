# Backend HTTP API

Base URL: `/api`

All endpoints require Authorization: `Bearer <supabase_jwt>` unless noted.

## Auth

### GET /api/auth/user
- Returns the authenticated user from the backend, syncing with Supabase on first request.
- Response: `User`

### POST /api/auth/logout
- Logs out client-side only (stateless endpoint).
- Response: `{ message: string }`

## Client

### GET /api/client
- Returns the current user's `Client` (organization) record.
- 401 if unauthenticated, 404 if user has no client.

## API Keys

### GET /api/api-keys
- Lists API keys for the user's client.
- Response: `ApiKey[]` with `encryptedKey` masked as `***`.

### POST /api/api-keys
- Body (zod: `insertApiKeySchema` + `key: string`):
```json
{
  "serviceName": "string",
  "key": "string",
  "isConnected": false
}
```
- Creates an API key, encrypting `key` server-side; returns the stored record with `encryptedKey: "***"`.

### PUT /api/api-keys/:id
- Body (zod: `updateApiKeySchema`): optional `serviceName`, `key`, `isConnected`.
- Updates record; if `key` provided it is encrypted and not returned.

### DELETE /api/api-keys/:id
- Deletes the specified key belonging to the user's client.

## Tasks

### GET /api/tasks
- Lists tasks for the user's client.

### GET /api/tasks/:id
- Returns a single task if it belongs to user's client.

### POST /api/tasks
- Body (zod: `insertTaskSchema` omitting `clientId` and `userId` which are injected server-side):
```json
{
  "title": "string",
  "prompt": "string",
  "status": "pending|running|completed|failed",
  "executionTime": "string",
  "githubActionUrl": "string",
  "result": {}
}
```
- Returns created task.

### PUT /api/tasks/:id
- Body (zod: `updateTaskSchema`): partial updates for task fields.

### POST /api/tasks/:id/analyze
- Validates task ownership, gathers available tool names, invokes `createExecutionPlan(prompt, tools, onUpdate)`.
- Side-effects: broadcasts `agent_update` WebSocket messages to this user.
- Response: `{ task, plan }` with task status set back to `pending` and `result: { type: 'plan', plan }`.

### POST /api/tasks/:id/trigger-workflow
- Requires env: `GITHUB_TOKEN`, `GITHUB_REPOSITORY` ("owner/repo").
- POSTs `repository_dispatch` to GitHub, sets task status `running` on success.
- Response: `{ success: true, message, taskId }`.

### POST /api/tasks/:id/execute
- Requires the task to have `result.type === 'plan'`.
- Iterates steps, calling `executeStep(step, context, onUpdate)`; broadcasts `agent_update` per step.
- On first failure, marks task as `failed` and returns `{ success: false, error, completedSteps }`.
- On success, marks task `completed` with `result: { type: 'execution_complete', results }`.

## Code Generation

### POST /api/generate-code
- Body: `{ specification: string, language: string, frameworks?: string[], apiKeys?: string[] }`
- Calls `generateCode` and streams progress via `code_generation_update` WebSocket messages.
- Response: `{ code: string, explanation: string, dependencies: string[] }`.

## Tools

### GET /api/tools
- Returns `{ globalTools, privateTools }` for this user.

### GET /api/tools/:id
- Returns a single tool if it is global or owned by the user's client.

### POST /api/tools
- Body (zod: `insertToolSchema`). If `isGlobal`, requires user role `admin`.

### PUT /api/tools/:id
- Body (zod: `updateToolSchema`). Admin required for global tools; owners only for private tools.

### DELETE /api/tools/:id
- Admin required for global; owners only for private.

## WebSocket

Path: `/ws`
- On open, send: `{ "type": "auth", "userId": "<uuid>" }` to authenticate.
- Server broadcasts to a user with:
  - `agent_update` during analyze/execute
  - `code_generation_update` during code generation

# Shared Types and Schemas

Source: `backend/shared/schema.ts` (also mirrored under `frontend/shared/schema.ts`).

## Tables
- **users**: `{ id, email, firstName, lastName, profileImageUrl, clientId, role, createdAt, updatedAt }`
- **clients**: `{ id, name, slug, createdAt, updatedAt }`
- **api_keys**: `{ id, clientId, serviceName, encryptedKey, isConnected, createdAt, updatedAt }`
- **tasks**: `{ id, clientId, userId, title, prompt, status, executionTime, githubActionUrl, result, createdAt, updatedAt }`
- **agent_logs**: `{ id, taskId, stepNumber, stepTitle, status, logs[], createdAt, updatedAt }`
- **tools**: `{ id, clientId?, name, description, isGlobal, code, usageCount, createdAt, updatedAt }`

## Enums
- **task_status**: `pending | running | completed | failed`

## Zod Schemas
- **insertClientSchema**
- **insertApiKeySchema** (+ `key: string` field for POST)
- **updateApiKeySchema**: optional `serviceName`, `key`, `isConnected`
- **insertTaskSchema**
- **updateTaskSchema**: partial of task fields
- **insertAgentLogSchema**
- **insertToolSchema**
- **updateToolSchema**: partial of `name`, `description`, `code`
- **upsertUserSchema**

## Types
- `User`, `Client`, `ApiKey`, `Task`, `AgentLog`, `Tool`
- `InsertClient`, `InsertApiKey`, `InsertTask`, `InsertAgentLog`, `InsertTool`
- `UpsertUser`

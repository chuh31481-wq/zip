# Manus-X API Documentation

## Table of Contents

1. [Authentication](#authentication)
2. [Client Management](#client-management)
3. [API Keys Management](#api-keys-management)
4. [Task Management](#task-management)
5. [AI Agent Operations](#ai-agent-operations)
6. [Tools Management](#tools-management)
7. [WebSocket API](#websocket-api)
8. [Error Handling](#error-handling)

## Authentication

All API endpoints require authentication via Bearer token in the Authorization header.

### Authentication Endpoints

#### Get Current User
```http
GET /api/auth/user
Authorization: Bearer <supabase_jwt_token>
```

**Response:**
```json
{
  "id": "user-uuid",
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "profileImageUrl": "https://example.com/avatar.jpg",
  "clientId": "client-uuid",
  "role": "member",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

#### Logout
```http
POST /api/auth/logout
```

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

## Client Management

### Get Client Information
```http
GET /api/client
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": "client-uuid",
  "name": "Organization Name",
  "slug": "organization-slug",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

## API Keys Management

### List API Keys
```http
GET /api/api-keys
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "key-uuid",
    "clientId": "client-uuid",
    "serviceName": "OpenAI",
    "encryptedKey": "***",
    "isConnected": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

### Create API Key
```http
POST /api/api-keys
Authorization: Bearer <token>
Content-Type: application/json

{
  "serviceName": "OpenAI",
  "key": "sk-...",
  "isConnected": true
}
```

**Response:**
```json
{
  "id": "key-uuid",
  "clientId": "client-uuid",
  "serviceName": "OpenAI",
  "encryptedKey": "***",
  "isConnected": true,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### Update API Key
```http
PUT /api/api-keys/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "serviceName": "OpenAI",
  "key": "sk-new-key...",
  "isConnected": false
}
```

### Delete API Key
```http
DELETE /api/api-keys/{id}
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "API key deleted successfully"
}
```

## Task Management

### List Tasks
```http
GET /api/tasks
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "task-uuid",
    "clientId": "client-uuid",
    "userId": "user-uuid",
    "title": "Automate Shopify orders",
    "prompt": "Create automation for Shopify order processing",
    "status": "completed",
    "executionTime": "2.3s",
    "githubActionUrl": "https://github.com/...",
    "result": {
      "type": "execution_complete",
      "results": [...]
    },
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

### Get Single Task
```http
GET /api/tasks/{id}
Authorization: Bearer <token>
```

### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Automate customer notifications",
  "prompt": "Send WhatsApp notifications when orders are shipped"
}
```

### Update Task
```http
PUT /api/tasks/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated task title",
  "status": "running",
  "result": {
    "type": "plan",
    "plan": {...}
  }
}
```

## AI Agent Operations

### Analyze Task (Create Execution Plan)
```http
POST /api/tasks/{id}/analyze
Authorization: Bearer <token>
```

Creates an execution plan using the CEO Agent.

**Response:**
```json
{
  "task": {
    "id": "task-uuid",
    "status": "pending",
    "result": {
      "type": "plan",
      "plan": {
        "goal": "Automate order processing",
        "steps": [
          {
            "stepNumber": 1,
            "description": "Connect to Shopify API",
            "estimatedDuration": "30 seconds",
            "dependencies": [],
            "toolsNeeded": ["Shopify API"]
          }
        ],
        "estimatedTotalTime": "5 minutes",
        "complexity": "medium",
        "reasoning": "Task requires API integration and data processing"
      }
    }
  },
  "plan": {...}
}
```

### Execute Task
```http
POST /api/tasks/{id}/execute
Authorization: Bearer <token>
```

Executes the task using the execution plan created by analyze.

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "success": true,
      "output": "Step completed successfully",
      "code": "// Generated code here"
    }
  ]
}
```

### Trigger GitHub Workflow
```http
POST /api/tasks/{id}/trigger-workflow
Authorization: Bearer <token>
```

Triggers a GitHub Actions workflow for task execution.

**Response:**
```json
{
  "success": true,
  "message": "GitHub workflow triggered successfully",
  "taskId": "task-uuid"
}
```

### Generate Code
```http
POST /api/generate-code
Authorization: Bearer <token>
Content-Type: application/json

{
  "specification": "Create a REST API endpoint for user management",
  "language": "TypeScript",
  "frameworks": ["Express", "Prisma"],
  "apiKeys": ["OpenAI"]
}
```

**Response:**
```json
{
  "code": "// Generated TypeScript code",
  "explanation": "This code creates a REST API...",
  "dependencies": ["express", "prisma", "@types/node"]
}
```

## Tools Management

### List Tools
```http
GET /api/tools
Authorization: Bearer <token>
```

**Response:**
```json
{
  "globalTools": [
    {
      "id": "tool-uuid",
      "name": "HTTP Request",
      "description": "Make HTTP requests to any API",
      "isGlobal": true,
      "code": "// Tool implementation",
      "usageCount": 150,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "privateTools": [...]
}
```

### Get Single Tool
```http
GET /api/tools/{id}
Authorization: Bearer <token>
```

### Create Tool
```http
POST /api/tools
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Custom API Tool",
  "description": "Custom tool for specific API integration",
  "isGlobal": false,
  "code": "// Tool implementation code"
}
```

### Update Tool
```http
PUT /api/tools/{id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Tool Name",
  "description": "Updated description",
  "code": "// Updated implementation"
}
```

### Delete Tool
```http
DELETE /api/tools/{id}
Authorization: Bearer <token>
```

## Agent Logs

### Get Task Logs
```http
GET /api/tasks/{taskId}/logs
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "log-uuid",
    "taskId": "task-uuid",
    "stepNumber": 1,
    "stepTitle": "API Connection",
    "status": "completed",
    "logs": [
      "[09:12:34] Connecting to API...",
      "[09:12:35] Connection established"
    ],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

## Admin Endpoints

### API Key Status (Admin Only)
```http
GET /api/admin/api-key-status
Authorization: Bearer <token>
```

Returns the status of API key rotation system.

**Response:**
```json
{
  "totalKeys": 3,
  "activeKeys": 2,
  "failedKeys": 1,
  "currentKeyIndex": 0,
  "lastRotation": "2024-01-01T00:00:00Z"
}
```

## WebSocket API

### Connection
```javascript
const ws = new WebSocket('ws://localhost:5000/ws');

// Authenticate after connection
ws.onopen = () => {
  ws.send(JSON.stringify({ 
    type: 'auth', 
    userId: 'user-uuid' 
  }));
};
```

### Message Types

#### Authentication Response
```json
{
  "type": "authenticated",
  "userId": "user-uuid"
}
```

#### Agent Updates
```json
{
  "type": "agent_update",
  "taskId": "task-uuid",
  "update": {
    "type": "executing",
    "message": "Processing step 1...",
    "progress": 25,
    "details": {...}
  }
}
```

#### Code Generation Updates
```json
{
  "type": "code_generation_update",
  "update": {
    "type": "completed",
    "message": "Code generated successfully",
    "progress": 100
  }
}
```

## Error Handling

### Standard Error Response
```json
{
  "message": "Error description",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error message"
    }
  ]
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

### Common Error Scenarios

#### Authentication Errors
```json
{
  "message": "Unauthorized"
}
```

#### Validation Errors
```json
{
  "message": "Invalid request",
  "errors": [
    {
      "path": ["serviceName"],
      "message": "Service name is required"
    }
  ]
}
```

#### Resource Not Found
```json
{
  "message": "Task not found"
}
```

#### Permission Errors
```json
{
  "message": "Only admins can create global tools"
}
```

## Rate Limiting

Currently, there are no explicit rate limits implemented, but the system uses:

- API key rotation for external services
- Connection pooling for database operations
- WebSocket connection limits per user

## Security Considerations

1. **API Key Encryption**: All API keys are encrypted using AES-256-GCM
2. **Authentication**: JWT tokens from Supabase Auth
3. **Authorization**: Role-based access control (admin/member)
4. **Multi-tenancy**: Client-based data isolation
5. **Input Validation**: Zod schema validation on all inputs

## SDK Usage Examples

### JavaScript/TypeScript Client

```typescript
class ManusXClient {
  constructor(private token: string, private baseUrl: string) {}

  async createTask(title: string, prompt: string) {
    const response = await fetch(`${this.baseUrl}/api/tasks`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, prompt })
    });
    return response.json();
  }

  async analyzeTask(taskId: string) {
    const response = await fetch(`${this.baseUrl}/api/tasks/${taskId}/analyze`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });
    return response.json();
  }
}
```

### Python Client

```python
import requests

class ManusXClient:
    def __init__(self, token: str, base_url: str):
        self.token = token
        self.base_url = base_url
        self.headers = {
            'Authorization': f'Bearer {token}',
            'Content-Type': 'application/json'
        }
    
    def create_task(self, title: str, prompt: str):
        response = requests.post(
            f'{self.base_url}/api/tasks',
            json={'title': title, 'prompt': prompt},
            headers=self.headers
        )
        return response.json()
    
    def analyze_task(self, task_id: str):
        response = requests.post(
            f'{self.base_url}/api/tasks/{task_id}/analyze',
            headers=self.headers
        )
        return response.json()
```
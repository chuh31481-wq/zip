# Manus-X Function Reference

## Table of Contents

1. [Backend Functions](#backend-functions)
2. [Frontend Utilities](#frontend-utilities)
3. [Database Operations](#database-operations)
4. [AI Agent Functions](#ai-agent-functions)
5. [Authentication Functions](#authentication-functions)
6. [Utility Functions](#utility-functions)

## Backend Functions

### Core Server Functions

#### `registerRoutes(app: Express): Promise<Server>`
**File:** `backend/server/routes.ts`

Sets up all API routes and WebSocket server.

```typescript
import { registerRoutes } from './routes';

const server = await registerRoutes(app);
server.listen(5000);
```

**Returns:** HTTP server instance with WebSocket support

**Features:**
- RESTful API routes
- WebSocket server for real-time updates
- Authentication middleware
- Error handling
- Request logging

---

### Storage Functions

#### User Operations

##### `getUser(id: string): Promise<User | undefined>`
```typescript
const user = await storage.getUser("user-uuid");
```

##### `upsertUser(user: UpsertUser): Promise<User>`
```typescript
const user = await storage.upsertUser({
  id: "user-uuid",
  email: "user@example.com",
  firstName: "John",
  lastName: "Doe",
  clientId: "client-uuid"
});
```

#### Client Operations

##### `getClient(id: string): Promise<Client | undefined>`
```typescript
const client = await storage.getClient("client-uuid");
```

##### `createClient(client: InsertClient): Promise<Client>`
```typescript
const client = await storage.createClient({
  name: "Acme Corp",
  slug: "acme-corp"
});
```

#### Task Operations

##### `getTasksByClient(clientId: string): Promise<Task[]>`
```typescript
const tasks = await storage.getTasksByClient("client-uuid");
```

##### `createTask(task: InsertTask): Promise<Task>`
```typescript
const task = await storage.createTask({
  clientId: "client-uuid",
  userId: "user-uuid",
  title: "Automate orders",
  prompt: "Process Shopify orders automatically"
});
```

##### `updateTask(id: string, data: Partial<InsertTask>): Promise<Task>`
```typescript
const updated = await storage.updateTask("task-uuid", {
  status: "completed",
  result: { type: "success", data: {...} }
});
```

#### API Key Operations

##### `getApiKeysByClient(clientId: string): Promise<ApiKey[]>`
```typescript
const apiKeys = await storage.getApiKeysByClient("client-uuid");
```

##### `createApiKey(apiKey: InsertApiKey): Promise<ApiKey>`
```typescript
const apiKey = await storage.createApiKey({
  clientId: "client-uuid",
  serviceName: "OpenAI",
  encryptedKey: encryptedValue,
  isConnected: true
});
```

#### Tool Operations

##### `getGlobalTools(): Promise<Tool[]>`
```typescript
const globalTools = await storage.getGlobalTools();
```

##### `getToolsByClient(clientId: string): Promise<Tool[]>`
```typescript
const privateTools = await storage.getToolsByClient("client-uuid");
```

##### `createTool(tool: InsertTool): Promise<Tool>`
```typescript
const tool = await storage.createTool({
  clientId: "client-uuid",
  name: "Custom API Tool",
  description: "Integrates with custom API",
  code: "// Tool implementation",
  isGlobal: false
});
```

##### `incrementToolUsage(id: string): Promise<void>`
```typescript
await storage.incrementToolUsage("tool-uuid");
```

---

## AI Agent Functions

### CEO Agent

#### `createExecutionPlan(prompt: string, availableTools: string[], onUpdate?: (update: AgentUpdate) => void): Promise<ExecutionPlan>`
**File:** `backend/server/gemini.ts`

Analyzes user prompts and creates detailed execution plans.

```typescript
const plan = await createExecutionPlan(
  "Automate Shopify order processing and send WhatsApp notifications",
  ["Shopify API", "WhatsApp Business API"],
  (update) => {
    console.log(`${update.type}: ${update.message}`);
    if (update.progress) {
      console.log(`Progress: ${update.progress}%`);
    }
  }
);

console.log(plan.goal);
console.log(plan.steps.length, "steps");
console.log("Estimated time:", plan.estimatedTotalTime);
```

**Parameters:**
- `prompt` - User's automation goal description
- `availableTools` - Array of available tool names
- `onUpdate` - Optional callback for progress updates

**Returns:** ExecutionPlan object with steps and metadata

**AgentUpdate Types:**
- `thinking` - AI is analyzing the prompt
- `planning` - Creating the execution plan
- `completed` - Plan creation finished
- `error` - An error occurred

---

### Executor Agent

#### `executeStep(step: ExecutionStep, context: ExecutionContext, onUpdate?: (update: AgentUpdate) => void): Promise<ExecutionResult>`

Executes individual steps from an execution plan.

```typescript
const result = await executeStep(
  {
    stepNumber: 1,
    description: "Connect to Shopify API and fetch orders",
    estimatedDuration: "30 seconds",
    dependencies: [],
    toolsNeeded: ["Shopify API"]
  },
  {
    clientId: "client-uuid",
    taskId: "task-uuid",
    availableApiKeys: { "Shopify": "Shopify" }
  },
  (update) => console.log(update.message)
);

if (result.success) {
  console.log("Step completed:", result.output);
  if (result.code) {
    console.log("Generated code:", result.code);
  }
} else {
  console.error("Step failed:", result.error);
}
```

**Parameters:**
- `step` - Execution step from plan
- `context` - Execution context with client/task info
- `onUpdate` - Progress callback

**Returns:** ExecutionResult with success status and output

---

### Code Generator Agent

#### `generateCode(specification: string, language: string, context: CodeGenContext, onUpdate?: (update: AgentUpdate) => void): Promise<CodeResult>`

Generates production-ready code based on specifications.

```typescript
const result = await generateCode(
  "Create a REST API endpoint for user management with CRUD operations",
  "TypeScript",
  {
    frameworks: ["Express", "Prisma"],
    apiKeys: ["Database"]
  },
  (update) => console.log(update.message)
);

console.log("Generated code:");
console.log(result.code);
console.log("\nExplanation:");
console.log(result.explanation);
console.log("\nDependencies:");
console.log(result.dependencies);
```

**Parameters:**
- `specification` - Code requirements description
- `language` - Target programming language
- `context` - Framework and API key context
- `onUpdate` - Progress callback

**Returns:** CodeResult with generated code and metadata

---

## Authentication Functions

### Setup Functions

#### `setupAuth(app: Express): Promise<void>`
**File:** `backend/server/supabaseAuth.ts`

Sets up authentication routes and Supabase integration.

```typescript
import { setupAuth } from './supabaseAuth';

await setupAuth(app);
// Now /api/auth/user and /api/auth/logout routes are available
```

### Middleware Functions

#### `isAuthenticated: RequestHandler`

Express middleware for protecting routes.

```typescript
import { isAuthenticated } from './supabaseAuth';

app.get('/api/protected', isAuthenticated, (req: any, res) => {
  const userId = req.user.claims.sub;
  const email = req.user.claims.email;
  res.json({ userId, email });
});
```

**Adds to request:**
- `req.user.claims.sub` - User ID
- `req.user.claims.email` - User email

---

## Encryption Functions

### Security Utilities

#### `encrypt(text: string): string`
**File:** `backend/server/encryption.ts`

Encrypts sensitive data using AES-256-GCM.

```typescript
import { encrypt, decrypt } from './encryption';

const apiKey = "sk-secret-openai-key";
const encrypted = encrypt(apiKey);
console.log(encrypted); // "iv:encrypted:authTag"

// Store encrypted value in database
await storage.createApiKey({
  serviceName: "OpenAI",
  encryptedKey: encrypted,
  // ...
});
```

#### `decrypt(encryptedText: string): string`

Decrypts data encrypted with `encrypt()`.

```typescript
const apiKey = await storage.getApiKey("key-id");
const decrypted = decrypt(apiKey.encryptedKey);
console.log(decrypted); // "sk-secret-openai-key"

// Use decrypted key for API calls
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  headers: {
    'Authorization': `Bearer ${decrypted}`
  }
});
```

---

## Frontend Utilities

### Query Client Functions

#### `apiRequest(method: string, url: string, data?: unknown): Promise<Response>`
**File:** `frontend/src/lib/queryClient.ts`

Makes authenticated API requests with automatic header management.

```typescript
import { apiRequest } from '@/lib/queryClient';

// GET request
const response = await apiRequest('GET', '/api/tasks');
const tasks = await response.json();

// POST request
const response = await apiRequest('POST', '/api/tasks', {
  title: 'New Task',
  prompt: 'Automate something'
});
const newTask = await response.json();

// PUT request
await apiRequest('PUT', `/api/tasks/${taskId}`, {
  status: 'completed'
});

// DELETE request
await apiRequest('DELETE', `/api/api-keys/${keyId}`);
```

**Features:**
- Automatic authentication headers
- JSON content type handling
- Error handling with status codes
- Supabase session management

#### `getQueryFn<T>(options: { on401: "returnNull" | "throw" }): QueryFunction<T>`

Creates query functions for React Query with authentication handling.

```typescript
import { getQueryFn } from '@/lib/queryClient';

// Query that returns null on 401 (unauthenticated)
const { data: user } = useQuery({
  queryKey: ['/api/auth/user'],
  queryFn: getQueryFn({ on401: "returnNull" })
});

// Query that throws on 401
const { data: tasks } = useQuery({
  queryKey: ['/api/tasks'],
  queryFn: getQueryFn({ on401: "throw" })
});
```

### Utility Functions

#### `cn(...inputs: ClassValue[]): string`
**File:** `frontend/src/lib/utils.ts`

Combines and merges Tailwind CSS classes intelligently.

```typescript
import { cn } from '@/lib/utils';

// Basic usage
const className = cn("base-class", "additional-class");

// Conditional classes
const className = cn(
  "base-class",
  isActive && "active-class",
  isDisabled && "disabled-class"
);

// Override conflicting classes
const className = cn(
  "text-red-500",    // This will be overridden
  "text-blue-500"    // This takes precedence
);

// In components
function Button({ className, variant, ...props }) {
  return (
    <button
      className={cn(
        "px-4 py-2 rounded",
        variant === "primary" && "bg-blue-500 text-white",
        variant === "secondary" && "bg-gray-200 text-gray-900",
        className
      )}
      {...props}
    />
  );
}
```

---

## React Hooks

### Authentication Hook

#### `useAuth(): AuthState`
**File:** `frontend/src/hooks/useAuth.ts`

Manages authentication state and user session.

```typescript
import { useAuth } from '@/hooks/useAuth';

function App() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div>
      <header>
        Welcome, {user.firstName}!
        <button onClick={logout}>Logout</button>
      </header>
      <Dashboard />
    </div>
  );
}
```

**Returns:**
- `user: User | undefined` - Current user data
- `isLoading: boolean` - Auth check in progress
- `isAuthenticated: boolean` - Authentication status
- `logout: () => Promise<void>` - Logout function

### WebSocket Hook

#### `useWebSocket(): WebSocketState`
**File:** `frontend/src/hooks/useWebSocket.ts`

Manages WebSocket connection for real-time updates.

```typescript
import { useWebSocket } from '@/hooks/useWebSocket';

function TaskMonitor({ taskId }) {
  const { isConnected, messages, sendMessage } = useWebSocket();

  // Filter messages for this task
  const taskUpdates = messages.filter(
    msg => msg.type === 'agent_update' && msg.taskId === taskId
  );

  // Send a message
  const startTask = () => {
    sendMessage({
      type: 'start_task',
      taskId: taskId
    });
  };

  return (
    <div>
      <div>Status: {isConnected ? 'Connected' : 'Disconnected'}</div>
      <button onClick={startTask} disabled={!isConnected}>
        Start Task
      </button>
      <div>
        {taskUpdates.map((update, i) => (
          <div key={i}>{update.update.message}</div>
        ))}
      </div>
    </div>
  );
}
```

**Returns:**
- `isConnected: boolean` - Connection status
- `messages: WebSocketMessage[]` - All received messages
- `sendMessage: (message: any) => void` - Send message to server
- `connect: () => void` - Manual connection
- `disconnect: () => void` - Manual disconnection

### Toast Hook

#### `useToast(): ToastState`
**File:** `frontend/src/hooks/use-toast.ts`

Manages toast notifications.

```typescript
import { useToast } from '@/hooks/use-toast';

function TaskCreator() {
  const { toast } = useToast();

  const createTask = async (data) => {
    try {
      await apiRequest('POST', '/api/tasks', data);
      
      toast({
        title: "Success",
        description: "Task created successfully",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create task",
        variant: "destructive"
      });
    }
  };

  return (
    <form onSubmit={createTask}>
      {/* form fields */}
    </form>
  );
}
```

**Toast Options:**
- `title: string` - Toast title
- `description?: string` - Toast description
- `variant?: "default" | "destructive"` - Toast style
- `duration?: number` - Auto-dismiss time (ms)

---

## Database Schema Functions

### Schema Validation

#### Zod Schemas
**File:** `backend/shared/schema.ts`

Runtime validation schemas for all database entities.

```typescript
import { 
  insertTaskSchema, 
  updateTaskSchema,
  insertApiKeySchema,
  updateApiKeySchema 
} from '@shared/schema';

// Validate task creation
try {
  const validTask = insertTaskSchema.parse({
    clientId: "client-uuid",
    userId: "user-uuid", 
    title: "New Task",
    prompt: "Automate something"
  });
  
  const task = await storage.createTask(validTask);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.log("Validation errors:", error.errors);
  }
}

// Validate API key update
const updates = updateApiKeySchema.parse({
  serviceName: "OpenAI",
  isConnected: true
  // key is optional in updates
});
```

### Type Definitions

#### Inferred Types
```typescript
import type { 
  User, 
  Client, 
  Task, 
  ApiKey, 
  Tool,
  InsertTask,
  InsertApiKey 
} from '@shared/schema';

// Use in function signatures
function processTask(task: Task): void {
  console.log(`Processing task: ${task.title}`);
  console.log(`Status: ${task.status}`);
  console.log(`Created: ${task.createdAt}`);
}

// Use for API responses
interface TaskResponse {
  task: Task;
  executionPlan?: ExecutionPlan;
}

// Use for form data
interface TaskFormData extends Omit<InsertTask, 'clientId' | 'userId'> {
  // Form-specific fields
}
```

---

## API Key Management Functions

### API Key Rotation

#### `apiKeyManager.getClient(): { client: GoogleGenAI, keyIndex: number }`
**File:** `backend/server/apiKeyRotation.ts`

Gets the next available API key for Google AI requests.

```typescript
import { apiKeyManager } from './apiKeyRotation';

// Get client for API request
const { client, keyIndex } = apiKeyManager.getClient();

try {
  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Hello world"
  });
  
  // Report success
  apiKeyManager.handleSuccess(keyIndex);
  
  return response;
} catch (error) {
  // Report error (will rotate to next key)
  apiKeyManager.handleError(keyIndex, error);
  throw error;
}
```

#### `apiKeyManager.getStatus(): ApiKeyStatus`

Gets the current status of the API key rotation system.

```typescript
const status = apiKeyManager.getStatus();
console.log(`Total keys: ${status.totalKeys}`);
console.log(`Active keys: ${status.activeKeys}`);
console.log(`Failed keys: ${status.failedKeys}`);
console.log(`Current key index: ${status.currentKeyIndex}`);
```

---

## WebSocket Functions

### Server-Side WebSocket

#### Broadcasting to Users
```typescript
// In routes.ts, the server exposes a broadcast function
const httpServer = createServer(app);

// Broadcast to specific user
(httpServer as any).broadcastToUser = (userId: string, message: any) => {
  // Implementation handles sending to all user's connections
};

// Usage in API routes
app.post('/api/tasks/:id/execute', async (req, res) => {
  const userId = req.user.claims.sub;
  const broadcast = (httpServer as any).broadcastToUser;
  
  // Send progress updates
  broadcast(userId, {
    type: 'agent_update',
    taskId: req.params.id,
    update: {
      type: 'executing',
      message: 'Starting task execution...',
      progress: 0
    }
  });
});
```

### Client-Side WebSocket

#### Message Handling
```typescript
// In useWebSocket hook
const ws = new WebSocket('ws://localhost:5000/ws');

ws.onopen = () => {
  // Authenticate immediately
  ws.send(JSON.stringify({ 
    type: 'auth', 
    userId: user.id 
  }));
};

ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  
  switch (message.type) {
    case 'authenticated':
      console.log('WebSocket authenticated');
      break;
      
    case 'agent_update':
      console.log('Agent update:', message.update);
      break;
      
    case 'code_generation_update':
      console.log('Code generation:', message.update);
      break;
      
    default:
      console.log('Unknown message:', message);
  }
};
```

---

## Error Handling Functions

### Standard Error Responses

#### API Error Handler
```typescript
// In routes.ts
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(status).json({ message });
  throw err; // Re-throw for logging
});
```

#### Validation Error Handling
```typescript
// In route handlers
try {
  const validation = insertTaskSchema.parse(req.body);
  // Process valid data
} catch (error) {
  if (error instanceof z.ZodError) {
    return res.status(400).json({ 
      message: "Invalid request", 
      errors: error.errors 
    });
  }
  throw error;
}
```

### Frontend Error Handling

#### Query Error Handling
```typescript
const { data, error, isError } = useQuery({
  queryKey: ['/api/tasks'],
  queryFn: getQueryFn({ on401: "throw" }),
  onError: (error) => {
    toast({
      title: "Error",
      description: error.message,
      variant: "destructive"
    });
  }
});

if (isError) {
  return <div>Error: {error.message}</div>;
}
```

#### Mutation Error Handling
```typescript
const createTaskMutation = useMutation({
  mutationFn: (data) => apiRequest('POST', '/api/tasks', data),
  onSuccess: () => {
    toast({ title: "Task created successfully" });
    queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
  },
  onError: (error) => {
    toast({
      title: "Failed to create task",
      description: error.message,
      variant: "destructive"
    });
  }
});
```

This function reference provides comprehensive documentation for all major functions in the Manus-X codebase, with practical examples and usage patterns for developers.
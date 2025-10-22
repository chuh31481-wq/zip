# Manus-X Component Documentation

## Table of Contents

1. [Frontend Components](#frontend-components)
2. [React Hooks](#react-hooks)
3. [Backend Functions](#backend-functions)
4. [Shared Utilities](#shared-utilities)
5. [Database Schema](#database-schema)

## Frontend Components

### Core Components

#### `App.tsx`
Main application component with routing and authentication.

```typescript
import App from './App';

// Usage
<App />
```

**Features:**
- Authentication-based routing
- Theme provider integration
- Query client setup
- Sidebar layout for authenticated users

**Dependencies:**
- `wouter` for routing
- `@tanstack/react-query` for state management
- Custom hooks: `useAuth`

---

#### `PromptBox.tsx`
Input component for creating automation prompts.

```typescript
import { PromptBox } from '@/components/PromptBox';

// Usage
<PromptBox 
  onSubmit={(prompt) => console.log(prompt)}
  isProcessing={false}
/>
```

**Props:**
- `onSubmit: (prompt: string) => void` - Callback when user submits prompt
- `isProcessing?: boolean` - Shows loading state

**Features:**
- Keyboard shortcuts (Cmd/Ctrl+Enter)
- Character counter
- Auto-resize textarea
- Processing state handling

**Example:**
```tsx
function Dashboard() {
  const [isProcessing, setIsProcessing] = useState(false);
  
  const handlePromptSubmit = async (prompt: string) => {
    setIsProcessing(true);
    try {
      await createTask(prompt);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <PromptBox 
      onSubmit={handlePromptSubmit}
      isProcessing={isProcessing}
    />
  );
}
```

---

#### `AgentProgressPanel.tsx`
Real-time progress display for AI agent execution.

```typescript
import { AgentProgressPanel, AgentStep } from '@/components/AgentProgressPanel';

// Usage
const steps: AgentStep[] = [
  {
    id: "1",
    title: "Analyzing business goal",
    status: "completed",
    logs: ["[09:12:34] Analysis complete"]
  }
];

<AgentProgressPanel 
  steps={steps}
  isVisible={true}
/>
```

**Props:**
- `steps: AgentStep[]` - Array of execution steps
- `isVisible: boolean` - Controls panel visibility

**AgentStep Interface:**
```typescript
type AgentStep = {
  id: string;
  title: string;
  status: "pending" | "running" | "completed" | "failed";
  logs?: string[];
};
```

**Features:**
- Expandable step details
- Real-time status updates
- Log viewing
- Status icons and badges

---

#### `ApiKeyCard.tsx`
Component for managing API keys with security features.

```typescript
import { ApiKeyCard } from '@/components/ApiKeyCard';

// Usage
<ApiKeyCard
  serviceName="OpenAI"
  serviceIcon={<OpenAIIcon />}
  keyValue="sk-..."
  isConnected={true}
  onSave={(key) => saveApiKey(key)}
  onDelete={() => deleteApiKey()}
  testId="openai-key"
/>
```

**Props:**
- `serviceName: string` - Display name for the service
- `serviceIcon?: React.ReactNode` - Icon for the service
- `keyValue?: string` - The API key value
- `isConnected: boolean` - Connection status
- `onSave: (key: string) => void` - Save callback
- `onDelete?: () => void` - Delete callback
- `testId?: string` - Test identifier

**Features:**
- Key masking/revealing
- Inline editing
- Connection status indicators
- Secure key handling

---

#### `TaskHistoryTable.tsx`
Table component for displaying task history.

```typescript
import { TaskHistoryTable, Task } from '@/components/TaskHistoryTable';

// Usage
const tasks: Task[] = [
  {
    id: "1",
    title: "Automate Shopify orders",
    status: "completed",
    createdAt: new Date(),
    executionTime: "2.3s"
  }
];

<TaskHistoryTable
  tasks={tasks}
  onViewDetails={(id) => viewTask(id)}
  onRetry={(id) => retryTask(id)}
/>
```

**Props:**
- `tasks: Task[]` - Array of tasks to display
- `onViewDetails: (taskId: string) => void` - View details callback
- `onRetry?: (taskId: string) => void` - Retry callback for failed tasks

**Task Interface:**
```typescript
interface Task {
  id: string;
  title: string;
  status: "completed" | "running" | "failed" | "pending";
  createdAt: Date;
  executionTime?: string;
}
```

---

#### `StatCard.tsx`
Metric display component with trend indicators.

```typescript
import { StatCard } from '@/components/StatCard';
import { Bot } from 'lucide-react';

// Usage
<StatCard
  title="Active Agents"
  value={12}
  icon={Bot}
  trend={{ value: 20, isPositive: true }}
  testId="active-agents"
/>
```

**Props:**
- `title: string` - Card title
- `value: string | number` - Main metric value
- `icon: LucideIcon` - Icon component
- `trend?: { value: number; isPositive: boolean }` - Trend indicator
- `testId?: string` - Test identifier

---

#### `ThemeToggle.tsx`
Dark/light theme switcher component.

```typescript
import { ThemeToggle } from '@/components/ThemeToggle';

// Usage
<ThemeToggle />
```

**Features:**
- Automatic theme detection
- Smooth transitions
- System theme support
- Persistent theme storage

---

### Page Components

#### `Dashboard.tsx`
Main dashboard page with overview and automation creation.

```typescript
import Dashboard from '@/pages/Dashboard';

// Usage in router
<Route path="/" component={Dashboard} />
```

**Features:**
- Statistics overview
- Prompt input for new automations
- Real-time agent progress
- Recent tasks display

---

#### `ApiKeys.tsx`
API key management page.

```typescript
import ApiKeys from '@/pages/ApiKeys';

// Usage
<Route path="/api-keys" component={ApiKeys} />
```

**Features:**
- List all API keys
- Add new API keys
- Edit existing keys
- Delete keys
- Connection testing

---

#### `TaskHistory.tsx`
Complete task history and management.

```typescript
import TaskHistory from '@/pages/TaskHistory';

// Usage
<Route path="/history" component={TaskHistory} />
```

**Features:**
- Paginated task list
- Filtering and sorting
- Task details view
- Retry failed tasks

---

## React Hooks

### `useAuth.ts`
Authentication state management hook.

```typescript
import { useAuth } from '@/hooks/useAuth';

// Usage
function MyComponent() {
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  
  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please login</div>;
  
  return <div>Welcome {user.firstName}!</div>;
}
```

**Returns:**
- `user: User | undefined` - Current user data
- `isLoading: boolean` - Authentication check in progress
- `isAuthenticated: boolean` - User authentication status
- `logout: () => Promise<void>` - Logout function

**Features:**
- Supabase integration
- Automatic token refresh
- Query invalidation on auth changes
- Persistent session management

---

### `useWebSocket.ts`
WebSocket connection management for real-time updates.

```typescript
import { useWebSocket } from '@/hooks/useWebSocket';

// Usage
function AgentMonitor() {
  const { isConnected, messages, sendMessage } = useWebSocket();
  
  useEffect(() => {
    const agentUpdates = messages.filter(m => m.type === 'agent_update');
    // Handle agent updates
  }, [messages]);
  
  return (
    <div>
      Status: {isConnected ? 'Connected' : 'Disconnected'}
      <button onClick={() => sendMessage({ type: 'ping' })}>
        Ping Server
      </button>
    </div>
  );
}
```

**Returns:**
- `isConnected: boolean` - Connection status
- `messages: WebSocketMessage[]` - Received messages
- `sendMessage: (message: any) => void` - Send message function
- `connect: () => void` - Manual connection
- `disconnect: () => void` - Manual disconnection

**Features:**
- Automatic reconnection
- Authentication handling
- Message queuing
- Connection state management

---

### `use-mobile.tsx`
Responsive design hook for mobile detection.

```typescript
import { useMobile } from '@/hooks/use-mobile';

// Usage
function ResponsiveComponent() {
  const isMobile = useMobile();
  
  return (
    <div className={isMobile ? 'mobile-layout' : 'desktop-layout'}>
      Content
    </div>
  );
}
```

---

### `use-toast.ts`
Toast notification management hook.

```typescript
import { useToast } from '@/hooks/use-toast';

// Usage
function MyComponent() {
  const { toast } = useToast();
  
  const showSuccess = () => {
    toast({
      title: "Success",
      description: "Operation completed successfully",
      variant: "default"
    });
  };
  
  const showError = () => {
    toast({
      title: "Error",
      description: "Something went wrong",
      variant: "destructive"
    });
  };
  
  return (
    <div>
      <button onClick={showSuccess}>Success</button>
      <button onClick={showError}>Error</button>
    </div>
  );
}
```

---

## Backend Functions

### AI Agent Functions (`gemini.ts`)

#### `createExecutionPlan`
CEO Agent that analyzes prompts and creates execution plans.

```typescript
import { createExecutionPlan } from './gemini';

// Usage
const plan = await createExecutionPlan(
  "Automate Shopify order processing",
  ["Shopify API", "Email Service"],
  (update) => console.log(update)
);

console.log(plan.steps); // Array of execution steps
```

**Parameters:**
- `prompt: string` - User's automation goal
- `availableTools: string[]` - Available tools/APIs
- `onUpdate?: (update: AgentUpdate) => void` - Progress callback

**Returns:** `ExecutionPlan`
```typescript
interface ExecutionPlan {
  goal: string;
  steps: Array<{
    stepNumber: number;
    description: string;
    estimatedDuration: string;
    dependencies: number[];
    toolsNeeded: string[];
  }>;
  estimatedTotalTime: string;
  complexity: 'low' | 'medium' | 'high';
  reasoning: string;
}
```

---

#### `executeStep`
Executor Agent that implements individual execution steps.

```typescript
import { executeStep } from './gemini';

// Usage
const result = await executeStep(
  step,
  {
    clientId: "client-uuid",
    taskId: "task-uuid", 
    availableApiKeys: { "OpenAI": "OpenAI" }
  },
  (update) => console.log(update)
);

if (result.success) {
  console.log(result.output);
  console.log(result.code);
}
```

**Parameters:**
- `step: ExecutionPlan['steps'][0]` - Step to execute
- `context: ExecutionContext` - Execution context
- `onUpdate?: (update: AgentUpdate) => void` - Progress callback

**Returns:**
```typescript
{
  success: boolean;
  output: string;
  code?: string;
  error?: string;
}
```

---

#### `generateCode`
Code Generator Agent for creating production-ready code.

```typescript
import { generateCode } from './gemini';

// Usage
const result = await generateCode(
  "Create a REST API for user management",
  "TypeScript",
  {
    frameworks: ["Express", "Prisma"],
    apiKeys: ["OpenAI"]
  },
  (update) => console.log(update)
);

console.log(result.code);
console.log(result.explanation);
console.log(result.dependencies);
```

---

### Storage Functions (`storage.ts`)

#### Database Operations
Complete CRUD operations for all entities.

```typescript
import { storage } from './storage';

// User operations
const user = await storage.getUser("user-id");
const newUser = await storage.upsertUser(userData);

// Task operations
const tasks = await storage.getTasksByClient("client-id");
const task = await storage.createTask(taskData);
const updated = await storage.updateTask("task-id", updates);

// API Key operations
const apiKeys = await storage.getApiKeysByClient("client-id");
const apiKey = await storage.createApiKey(keyData);
await storage.deleteApiKey("key-id");

// Tool operations
const globalTools = await storage.getGlobalTools();
const privateTools = await storage.getToolsByClient("client-id");
const tool = await storage.createTool(toolData);
await storage.incrementToolUsage("tool-id");
```

---

### Authentication Functions (`supabaseAuth.ts`)

#### `setupAuth`
Sets up authentication routes and middleware.

```typescript
import { setupAuth } from './supabaseAuth';

// Usage in Express app
await setupAuth(app);
```

#### `isAuthenticated`
Middleware for protecting routes.

```typescript
import { isAuthenticated } from './supabaseAuth';

// Usage
app.get('/api/protected', isAuthenticated, (req, res) => {
  const userId = req.user.claims.sub;
  res.json({ userId });
});
```

---

### Encryption Functions (`encryption.ts`)

#### `encrypt` / `decrypt`
Secure API key encryption using AES-256-GCM.

```typescript
import { encrypt, decrypt } from './encryption';

// Usage
const encrypted = encrypt("sk-secret-api-key");
const decrypted = decrypt(encrypted);

console.log(encrypted); // "iv:encrypted:authTag"
console.log(decrypted); // "sk-secret-api-key"
```

---

## Shared Utilities

### Database Schema (`shared/schema.ts`)

#### Table Definitions
```typescript
// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  clientId: varchar("client_id").references(() => clients.id),
  role: varchar("role", { enum: ["admin", "member"] }).default("member"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Tasks table
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey(),
  clientId: varchar("client_id").references(() => clients.id),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  prompt: text("prompt").notNull(),
  status: taskStatusEnum("status").default("pending"),
  executionTime: varchar("execution_time"),
  githubActionUrl: text("github_action_url"),
  result: jsonb("result"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
```

#### Validation Schemas
```typescript
// Zod schemas for runtime validation
export const insertTaskSchema = createInsertSchema(tasks).omit({ 
  id: true, 
  createdAt: true, 
  updatedAt: true 
});

export const updateTaskSchema = insertTaskSchema.pick({
  title: true,
  prompt: true,
  status: true,
  executionTime: true,
  githubActionUrl: true,
  result: true,
}).partial();

// Usage
const validatedData = insertTaskSchema.parse(requestBody);
```

#### Type Exports
```typescript
// Inferred types from schema
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
```

---

### Frontend Utilities

#### `lib/utils.ts`
Utility functions for styling and class management.

```typescript
import { cn } from '@/lib/utils';

// Usage - combines Tailwind classes intelligently
const className = cn(
  "base-class",
  condition && "conditional-class",
  "override-class"
);
```

#### `lib/queryClient.ts`
React Query configuration with authentication.

```typescript
import { queryClient, apiRequest } from '@/lib/queryClient';

// Usage - API requests with automatic auth headers
const response = await apiRequest('POST', '/api/tasks', {
  title: 'New Task',
  prompt: 'Automate something'
});

// Query client usage
queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
```

#### `lib/supabase.ts`
Supabase client configuration.

```typescript
import { supabase } from '@/lib/supabase';

// Usage
const { data: session } = await supabase.auth.getSession();
await supabase.auth.signOut();
```

---

## UI Components

### Shadcn/ui Components
The project uses a comprehensive set of UI components from shadcn/ui:

- `Button` - Various button styles and sizes
- `Card` - Container components with header/content
- `Input` - Form input fields
- `Textarea` - Multi-line text input
- `Table` - Data table components
- `Badge` - Status and label indicators
- `Dialog` - Modal dialogs
- `Dropdown` - Dropdown menus
- `Tabs` - Tabbed interfaces
- `Progress` - Progress bars
- `Skeleton` - Loading placeholders
- `Toast` - Notification system
- `Sidebar` - Navigation sidebar
- And many more...

### Example Usage
```typescript
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

function ExampleForm() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Task</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Input placeholder="Task title" />
        <Button type="submit">
          Create Task
        </Button>
        <Badge variant="default">Active</Badge>
      </CardContent>
    </Card>
  );
}
```

---

## Testing

### Component Testing
All components include `data-testid` attributes for testing:

```typescript
// Component
<Button data-testid="submit-button">Submit</Button>

// Test
const button = screen.getByTestId('submit-button');
expect(button).toBeInTheDocument();
```

### API Testing
```typescript
// Test API endpoints
const response = await request(app)
  .post('/api/tasks')
  .set('Authorization', `Bearer ${token}`)
  .send({ title: 'Test Task', prompt: 'Test prompt' })
  .expect(201);

expect(response.body.id).toBeDefined();
```

---

## Performance Considerations

### Frontend Optimizations
- React Query for efficient data fetching and caching
- Code splitting with dynamic imports
- Memoization of expensive computations
- Virtualization for large lists
- Image optimization

### Backend Optimizations
- Database connection pooling
- Query optimization with indexes
- API key rotation for rate limiting
- Caching strategies
- WebSocket connection management

### Bundle Size
- Tree shaking for unused code elimination
- Dynamic imports for route-based code splitting
- Optimized build configuration
- Minimal dependencies
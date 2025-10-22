# Manus-X Usage Guide

## Table of Contents

1. [Quick Start](#quick-start)
2. [Development Setup](#development-setup)
3. [Production Deployment](#production-deployment)
4. [User Guide](#user-guide)
5. [Developer Guide](#developer-guide)
6. [Configuration](#configuration)
7. [Troubleshooting](#troubleshooting)

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database
- Supabase account (for authentication)
- Google AI API key (for AI agents)

### 1. Clone and Install
```bash
git clone <repository-url>
cd manus-x
npm run install:all
```

### 2. Environment Setup
Create `.env` files in both `backend/` and `frontend/` directories:

**Backend `.env`:**
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/manus_x"

# Supabase Auth
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Google AI
GOOGLE_AI_API_KEY="your-google-ai-key"

# Encryption
SESSION_SECRET="your-32-character-secret-key"

# GitHub (optional, for workflow triggers)
GITHUB_TOKEN="your-github-token"
GITHUB_REPOSITORY="owner/repo"

# Server
PORT=5000
NODE_ENV=development
```

**Frontend `.env`:**
```env
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_ANON_KEY="your-anon-key"
```

### 3. Database Setup
```bash
cd backend
npm run db:push
```

### 4. Start Development
```bash
# Start backend (from root)
npm run dev

# In another terminal, start frontend
cd frontend
npm run dev
```

Visit `http://localhost:5000` to access the application.

---

## Development Setup

### Project Structure
```
manus-x/
├── backend/                 # Express.js API server
│   ├── server/             # Server source code
│   │   ├── index.ts        # Entry point
│   │   ├── routes.ts       # API routes
│   │   ├── db.ts          # Database connection
│   │   ├── storage.ts     # Data access layer
│   │   ├── gemini.ts      # AI agent functions
│   │   ├── supabaseAuth.ts # Authentication
│   │   └── encryption.ts   # Security utilities
│   ├── shared/            # Shared schemas
│   └── package.json
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/          # Utilities
│   │   └── main.tsx      # Entry point
│   └── package.json
└── package.json          # Root package.json
```

### Development Commands

**Root Level:**
```bash
npm run install:all    # Install all dependencies
npm run dev           # Start backend development server
npm run build         # Build both frontend and backend
npm run start         # Start production server
npm run db:push       # Push database schema changes
```

**Backend:**
```bash
cd backend
npm run dev          # Start with hot reload
npm run build        # Build for production
npm run start        # Start production server
npm run check        # Type checking
npm run db:push      # Update database schema
```

**Frontend:**
```bash
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run check        # Type checking
```

### Database Management

The project uses Drizzle ORM with PostgreSQL:

```bash
# Push schema changes to database
cd backend && npm run db:push

# Generate migrations (if needed)
npx drizzle-kit generate

# View database in Drizzle Studio
npx drizzle-kit studio
```

### Code Quality

**TypeScript:**
- Strict type checking enabled
- Shared types between frontend and backend
- Runtime validation with Zod

**Linting & Formatting:**
```bash
# Type check all projects
npm run check

# Format code (if configured)
npm run format
```

---

## Production Deployment

### Environment Variables

**Required Environment Variables:**
```env
# Production database
DATABASE_URL="postgresql://..."

# Supabase (production)
SUPABASE_URL="https://..."
SUPABASE_SERVICE_ROLE_KEY="..."

# Google AI
GOOGLE_AI_API_KEY="..."

# Security
SESSION_SECRET="32-character-random-string"

# Server
PORT=5000
NODE_ENV=production
```

### Build Process

```bash
# Install dependencies
npm run install:all

# Build both frontend and backend
npm run build

# Start production server
npm run start
```

### Deployment Platforms

#### Vercel (Recommended)
1. Connect your GitHub repository
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

#### Docker
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 5000
CMD ["npm", "start"]
```

#### Traditional VPS
```bash
# Install Node.js and PostgreSQL
# Clone repository
git clone <repo-url>
cd manus-x

# Install and build
npm run install:all
npm run build

# Setup systemd service
sudo cp manus-x.service /etc/systemd/system/
sudo systemctl enable manus-x
sudo systemctl start manus-x
```

---

## User Guide

### Getting Started as a User

#### 1. Account Setup
1. Visit the application URL
2. Click "Sign In" and create a Supabase account
3. Complete your profile information
4. You'll be automatically assigned to a new organization

#### 2. Configure API Keys
1. Navigate to "API Keys" in the sidebar
2. Add your service API keys:
   - **OpenAI**: For AI-powered automations
   - **Shopify**: For e-commerce integrations
   - **WhatsApp Business**: For messaging
   - **Custom APIs**: For specific integrations

```typescript
// Example: Adding an OpenAI API key
{
  "serviceName": "OpenAI",
  "key": "sk-...",
  "isConnected": true
}
```

#### 3. Create Your First Automation

**Step 1: Describe Your Goal**
```
"Automate my Shopify order fulfillment process. When a new order comes in, 
update inventory, send confirmation email to customer, and create shipping 
label via FedEx API."
```

**Step 2: Review Execution Plan**
The AI will break down your request into steps:
1. Connect to Shopify webhook
2. Update inventory system
3. Send customer notification
4. Generate shipping label
5. Update order status

**Step 3: Execute**
Click "Execute" to run the automation. Monitor progress in real-time.

#### 4. Monitor and Manage
- View task history in "History" tab
- Check execution logs for debugging
- Retry failed tasks
- Modify existing automations

### Advanced Usage

#### Custom Tools
Create reusable tools for your organization:

```javascript
// Example: Custom API tool
{
  "name": "Slack Notification",
  "description": "Send messages to Slack channels",
  "code": `
    async function sendSlackMessage(channel, message) {
      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer ' + process.env.SLACK_TOKEN,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ channel, text: message })
      });
      return response.json();
    }
  `
}
```

#### Workflow Templates
Common automation patterns:

**E-commerce Order Processing:**
```
"When new Shopify order → Update inventory → Send WhatsApp confirmation → Create shipping label → Update customer in CRM"
```

**Lead Management:**
```
"When new form submission → Validate email → Add to CRM → Send welcome email → Assign to sales rep → Schedule follow-up"
```

**Social Media Management:**
```
"When new blog post published → Create social media posts → Schedule across platforms → Track engagement → Report analytics"
```

---

## Developer Guide

### Architecture Overview

**Frontend (React + TypeScript):**
- Component-based architecture
- React Query for state management
- Tailwind CSS for styling
- Wouter for routing
- WebSocket for real-time updates

**Backend (Node.js + Express):**
- RESTful API design
- WebSocket server for real-time features
- Drizzle ORM for database operations
- Multi-tenant architecture
- AI agent system with Google Gemini

**Database (PostgreSQL):**
- Multi-tenant data isolation
- Encrypted API key storage
- Audit trails and logging
- Optimized indexes

### Adding New Features

#### 1. Create New API Endpoint

**Backend (routes.ts):**
```typescript
// Add new route
app.post('/api/workflows', isAuthenticated, async (req: any, res) => {
  try {
    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);
    
    // Validate input
    const validation = insertWorkflowSchema.parse(req.body);
    
    // Create workflow
    const workflow = await storage.createWorkflow({
      ...validation,
      clientId: user.clientId,
      userId: userId,
    });
    
    res.json(workflow);
  } catch (error) {
    console.error("Error creating workflow:", error);
    res.status(500).json({ message: "Failed to create workflow" });
  }
});
```

**Database Schema:**
```typescript
// Add to shared/schema.ts
export const workflows = pgTable("workflows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  config: jsonb("config").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
```

#### 2. Create Frontend Component

```typescript
// components/WorkflowCard.tsx
interface WorkflowCardProps {
  workflow: Workflow;
  onEdit: (id: string) => void;
  onToggle: (id: string, active: boolean) => void;
}

export function WorkflowCard({ workflow, onEdit, onToggle }: WorkflowCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{workflow.name}</CardTitle>
        <Badge variant={workflow.isActive ? "default" : "secondary"}>
          {workflow.isActive ? "Active" : "Inactive"}
        </Badge>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{workflow.description}</p>
        <div className="flex gap-2 mt-4">
          <Button onClick={() => onEdit(workflow.id)}>Edit</Button>
          <Button 
            variant="outline"
            onClick={() => onToggle(workflow.id, !workflow.isActive)}
          >
            {workflow.isActive ? "Disable" : "Enable"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### 3. Add React Query Hooks

```typescript
// hooks/useWorkflows.ts
export function useWorkflows() {
  return useQuery({
    queryKey: ['/api/workflows'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/workflows');
      return response.json();
    }
  });
}

export function useCreateWorkflow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (workflow: CreateWorkflowData) => {
      const response = await apiRequest('POST', '/api/workflows', workflow);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/workflows'] });
    }
  });
}
```

### Testing

#### Unit Tests
```typescript
// __tests__/components/WorkflowCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { WorkflowCard } from '../WorkflowCard';

describe('WorkflowCard', () => {
  const mockWorkflow = {
    id: '1',
    name: 'Test Workflow',
    description: 'Test description',
    isActive: true
  };

  it('renders workflow information', () => {
    render(
      <WorkflowCard 
        workflow={mockWorkflow}
        onEdit={jest.fn()}
        onToggle={jest.fn()}
      />
    );
    
    expect(screen.getByText('Test Workflow')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', () => {
    const onEdit = jest.fn();
    render(
      <WorkflowCard 
        workflow={mockWorkflow}
        onEdit={onEdit}
        onToggle={jest.fn()}
      />
    );
    
    fireEvent.click(screen.getByText('Edit'));
    expect(onEdit).toHaveBeenCalledWith('1');
  });
});
```

#### API Tests
```typescript
// __tests__/api/workflows.test.ts
import request from 'supertest';
import { app } from '../server';

describe('Workflows API', () => {
  let authToken: string;

  beforeAll(async () => {
    // Setup test user and get auth token
    authToken = await getTestAuthToken();
  });

  it('should create a new workflow', async () => {
    const workflowData = {
      name: 'Test Workflow',
      description: 'Test description',
      config: { steps: [] }
    };

    const response = await request(app)
      .post('/api/workflows')
      .set('Authorization', `Bearer ${authToken}`)
      .send(workflowData)
      .expect(201);

    expect(response.body.name).toBe('Test Workflow');
    expect(response.body.id).toBeDefined();
  });
});
```

### Performance Optimization

#### Frontend Optimizations
```typescript
// Lazy loading for large components
const WorkflowEditor = lazy(() => import('./WorkflowEditor'));

// Memoization for expensive computations
const processedWorkflows = useMemo(() => {
  return workflows.map(workflow => ({
    ...workflow,
    stepCount: workflow.config.steps.length
  }));
}, [workflows]);

// Virtual scrolling for large lists
import { FixedSizeList as List } from 'react-window';

function WorkflowList({ workflows }) {
  const Row = ({ index, style }) => (
    <div style={style}>
      <WorkflowCard workflow={workflows[index]} />
    </div>
  );

  return (
    <List
      height={600}
      itemCount={workflows.length}
      itemSize={200}
    >
      {Row}
    </List>
  );
}
```

#### Backend Optimizations
```typescript
// Database query optimization
async function getWorkflowsWithStats(clientId: string) {
  return await db
    .select({
      id: workflows.id,
      name: workflows.name,
      isActive: workflows.isActive,
      executionCount: sql<number>`count(${executions.id})`,
      lastExecution: sql<Date>`max(${executions.createdAt})`
    })
    .from(workflows)
    .leftJoin(executions, eq(workflows.id, executions.workflowId))
    .where(eq(workflows.clientId, clientId))
    .groupBy(workflows.id)
    .orderBy(desc(workflows.updatedAt));
}

// Caching with Redis (if available)
const cache = new Map(); // Simple in-memory cache

async function getCachedWorkflows(clientId: string) {
  const cacheKey = `workflows:${clientId}`;
  
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  
  const workflows = await getWorkflowsWithStats(clientId);
  cache.set(cacheKey, workflows);
  
  // Expire after 5 minutes
  setTimeout(() => cache.delete(cacheKey), 5 * 60 * 1000);
  
  return workflows;
}
```

---

## Configuration

### Environment Variables Reference

#### Backend Configuration
```env
# Database
DATABASE_URL="postgresql://user:pass@host:port/db"

# Authentication
SUPABASE_URL="https://project.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="eyJ..."

# AI Services
GOOGLE_AI_API_KEY="AIza..."

# Security
SESSION_SECRET="32-char-secret"  # For encryption

# External Services
GITHUB_TOKEN="ghp_..."          # For GitHub integrations
GITHUB_REPOSITORY="owner/repo"  # For workflow triggers

# Server
PORT=5000                       # Server port
NODE_ENV="development"          # Environment mode
```

#### Frontend Configuration
```env
# Supabase (public keys)
VITE_SUPABASE_URL="https://project.supabase.co"
VITE_SUPABASE_ANON_KEY="eyJ..."

# API Configuration
VITE_API_BASE_URL="http://localhost:5000"  # Optional, defaults to same origin
```

### Feature Flags
```typescript
// lib/config.ts
export const config = {
  features: {
    githubIntegration: process.env.GITHUB_TOKEN ? true : false,
    advancedAnalytics: process.env.NODE_ENV === 'production',
    betaFeatures: process.env.ENABLE_BETA === 'true',
  },
  limits: {
    maxTasksPerUser: 100,
    maxApiKeysPerClient: 20,
    maxToolsPerClient: 50,
  }
};
```

### Database Configuration
```typescript
// backend/server/db.ts
export const db = drizzle(connection, {
  schema: {
    users,
    clients,
    tasks,
    apiKeys,
    tools,
    agentLogs,
  },
  logger: process.env.NODE_ENV === 'development',
});
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Issues
```bash
# Check database connection
psql $DATABASE_URL

# Verify schema is up to date
cd backend && npm run db:push

# Check for migration issues
npx drizzle-kit studio
```

#### 2. Authentication Problems
```typescript
// Debug auth issues
console.log('Supabase URL:', process.env.SUPABASE_URL);
console.log('Service Key exists:', !!process.env.SUPABASE_SERVICE_ROLE_KEY);

// Check token in frontend
const { data: { session } } = await supabase.auth.getSession();
console.log('Session:', session);
```

#### 3. API Key Encryption Issues
```typescript
// Test encryption/decryption
import { encrypt, decrypt } from './encryption';

const testKey = 'test-api-key';
const encrypted = encrypt(testKey);
const decrypted = decrypt(encrypted);

console.log('Original:', testKey);
console.log('Encrypted:', encrypted);
console.log('Decrypted:', decrypted);
console.log('Match:', testKey === decrypted);
```

#### 4. WebSocket Connection Issues
```javascript
// Debug WebSocket connection
const ws = new WebSocket('ws://localhost:5000/ws');

ws.onopen = () => console.log('WebSocket connected');
ws.onclose = (event) => console.log('WebSocket closed:', event.code, event.reason);
ws.onerror = (error) => console.error('WebSocket error:', error);
```

#### 5. AI Agent Errors
```typescript
// Check Google AI API key
console.log('Google AI Key exists:', !!process.env.GOOGLE_AI_API_KEY);

// Test API connection
import { GoogleGenAI } from "@google/genai";
const client = new GoogleGenAI(process.env.GOOGLE_AI_API_KEY);

try {
  const response = await client.models.generateContent({
    model: "gemini-2.5-flash",
    contents: "Hello, world!"
  });
  console.log('AI API working:', response.text);
} catch (error) {
  console.error('AI API error:', error);
}
```

### Performance Issues

#### 1. Slow Database Queries
```sql
-- Check for missing indexes
EXPLAIN ANALYZE SELECT * FROM tasks WHERE client_id = 'uuid';

-- Add indexes if needed
CREATE INDEX CONCURRENTLY idx_tasks_client_status ON tasks(client_id, status);
```

#### 2. Memory Leaks
```typescript
// Monitor WebSocket connections
console.log('Active WebSocket connections:', wss.clients.size);

// Check for unclosed database connections
console.log('Database pool stats:', db.pool.totalCount, db.pool.idleCount);
```

#### 3. Frontend Performance
```typescript
// Use React DevTools Profiler
// Check for unnecessary re-renders
const MemoizedComponent = React.memo(ExpensiveComponent);

// Optimize large lists
import { FixedSizeList } from 'react-window';
```

### Logging and Monitoring

#### Application Logs
```typescript
// Structured logging
const logger = {
  info: (message: string, data?: any) => {
    console.log(JSON.stringify({
      level: 'info',
      message,
      data,
      timestamp: new Date().toISOString()
    }));
  },
  error: (message: string, error?: Error) => {
    console.error(JSON.stringify({
      level: 'error',
      message,
      error: error?.message,
      stack: error?.stack,
      timestamp: new Date().toISOString()
    }));
  }
};
```

#### Health Checks
```typescript
// Add health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database
    await db.select().from(users).limit(1);
    
    // Check external services
    const aiStatus = await checkGoogleAI();
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'up',
        ai: aiStatus ? 'up' : 'down'
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});
```

### Getting Help

1. **Documentation**: Check API and component documentation
2. **Logs**: Enable debug logging and check console/server logs
3. **Database**: Use Drizzle Studio to inspect database state
4. **Community**: Open GitHub issues for bugs or feature requests
5. **Support**: Contact support with detailed error information

### Development Tips

1. **Hot Reload**: Use `npm run dev` for automatic restarts
2. **Type Safety**: Enable strict TypeScript checking
3. **Database**: Use migrations for schema changes in production
4. **Testing**: Write tests for critical functionality
5. **Security**: Never commit API keys or secrets
6. **Performance**: Profile and optimize bottlenecks
7. **Monitoring**: Set up proper logging and error tracking
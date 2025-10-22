# Frontend Components

All components are exported as named exports from their files under `frontend/src/components`.

## Core app components

### AppSidebar
- Sidebar navigation and user menu.
- Uses `useAuth()` and `/api/client` query to show client name.
- Example:
```tsx
import { AppSidebar } from '@/components/app-sidebar';

function Layout() {
  return (
    <div className="flex h-screen">
      <AppSidebar />
      <main />
    </div>
  );
}
```

### ThemeProvider / useTheme
- Provides light/dark theme context persisted to `localStorage`.
- Example:
```tsx
import { ThemeProvider, useTheme } from '@/components/ThemeProvider';

function Toggle() {
  const { theme, setTheme } = useTheme();
  return <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme}</button>;
}
```

### ThemeToggle
- Button that toggles theme using `useTheme`.

### SupabaseAuth
- Prebuilt auth card rendering `@supabase/auth-ui-react`.

## Feature components

### AgentProgressPanel
Props:
- `steps: { id: string; title: string; status: 'pending'|'running'|'completed'|'failed'; logs?: string[] }[]`
- `isVisible: boolean`

Renders status icons, badges, expandable logs per step.

Example:
```tsx
<AgentProgressPanel
  isVisible
  steps=[
    { id: '1', title: 'Analyze task', status: 'completed' },
    { id: '2', title: 'Execute step', status: 'running', logs: ['Starting...', 'OK'] },
  ]
/>
```

### ApiKeyCard
Props:
- `serviceName: string`
- `serviceIcon?: React.ReactNode`
- `keyValue?: string`
- `isConnected: boolean`
- `onSave: (key: string) => void`
- `onDelete?: () => void`
- `testId?: string`

Example:
```tsx
<ApiKeyCard
  serviceName="Gemini"
  isConnected={true}
  keyValue="sk-live-..."
  onSave={(k) => console.log(k)}
  onDelete={() => console.log('delete')}
/>
```

### PromptBox
Props:
- `onSubmit(prompt: string)`
- `isProcessing?: boolean`

Example:
```tsx
<PromptBox onSubmit={(p) => console.log(p)} isProcessing={false} />
```

### TaskHistoryTable
Props:
- `tasks: { id: string; title: string; status: 'completed'|'running'|'failed'|'pending'; createdAt: Date; executionTime?: string }[]`
- `onViewDetails(taskId: string)`
- `onRetry?(taskId: string)`

### StatCard
Props:
- `title: string`
- `value: string | number`
- `icon: LucideIcon`
- `trend?: { value: number; isPositive: boolean }`
- `testId?: string`

### ToolCard
Props:
- `tool: { id: string; name: string; description: string; isGlobal: boolean; usageCount: number; icon?: React.ReactNode }`
- `onEdit?(id: string)`
- `onDelete?(id: string)`
- `onDuplicate?(id: string)`
- `testId?: string`

## UI primitives (shadcn/ui)

Commonly used exports include:
- Buttons, Inputs, Textarea, Card, Badge, Table, Select, Dialog, Dropdown, Tooltip, Sidebar, etc.
- Example:
```tsx
import { Button } from '@/components/ui/button';
<Button variant="secondary" size="sm">Click</Button>
```

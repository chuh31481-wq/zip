# Frontend Hooks and Context

## Auth Context and Hook

### AuthProvider / useAuthContext
- Provides `user`, `session`, `loading`, `signOut()` based on Supabase Auth.
- Wrap your app with `<AuthProvider>` if you need this context.

### useAuth
- React Query integrated auth helper.
- Returns `{ user, isLoading, isAuthenticated, logout }`.
- On Supabase sign-in or token refresh, it refetches `/api/auth/user` with Authorization header.

Usage:
```tsx
import { useAuth } from '@/hooks/useAuth';

function Header() {
  const { isAuthenticated, logout } = useAuth();
  return isAuthenticated ? <button onClick={logout}>Logout</button> : null;
}
```

## WebSocket Hook

### useWebSocket
- Manages connection to `/ws` and authenticates by sending `{ type: 'auth', userId }`.
- Returns `{ isConnected, messages, sendMessage, connect, disconnect }`.

Usage:
```tsx
import { useWebSocket } from '@/hooks/useWebSocket';

function LiveFeed() {
  const { isConnected, messages } = useWebSocket();
  if (!isConnected) return <div>Connecting…</div>;
  return <pre>{JSON.stringify(messages, null, 2)}</pre>;
}
```

## Utilities

### queryClient and apiRequest
- `queryClient`: default query options set up for auth-aware fetching.
- `apiRequest(method, url, data?)`: Adds Authorization header from Supabase session and throws on non-OK.

### useToast / toast
- Local, minimal toast system compatible with `components/ui/toast` and `toaster`.

### useIsMobile
- Returns boolean based on a 768px breakpoint.

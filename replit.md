# Manus-X

## Overview

Manus-X is an AI-powered SaaS platform for business automation that enables users to create and manage workflow automations through natural language prompts. The platform uses Google Gemini AI to analyze user requirements, generate execution plans, and create automated workflows. It features a multi-tenant architecture with comprehensive API key management, task tracking, and a customizable tool library.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool for fast development and optimized production builds
- **Wouter** for lightweight client-side routing
- **TanStack Query** for server state management with automatic caching and refetching

**UI Design System**
- **shadcn/ui** components built on Radix UI primitives for accessible, composable interfaces
- **Tailwind CSS** for utility-first styling with custom design tokens
- **Design Philosophy**: Combines Linear's spatial clarity with Vercel's developer aesthetics, emphasizing functional clarity and progressive complexity disclosure
- **Theme Support**: Dark mode primary with light mode conditional support using CSS custom properties

**State Management**
- Server state managed through TanStack Query with centralized query client
- WebSocket integration for real-time agent updates and task progress
- Local state managed with React hooks for UI interactions

### Backend Architecture

**Server Framework**
- **Express.js** as the HTTP server with custom middleware for logging and error handling
- **WebSocket** server for real-time bidirectional communication during agent execution
- **Vite middleware** integration for seamless development experience with HMR

**Authentication & Authorization**
- **Replit Auth** integration using OpenID Connect (OIDC) for user authentication
- **Passport.js** strategy for OAuth flow management
- **Express session** middleware with PostgreSQL session store for persistent sessions
- Session encryption using AES-256-GCM for sensitive data protection

**AI Integration**
- **Google Gemini API** (`@google/genai`) as the core AI engine for:
  - Analyzing user automation prompts
  - Creating detailed execution plans with step breakdowns
  - Generating automation code
  - Providing real-time agent updates during execution
- Structured output using JSON schemas for predictable AI responses
- Multi-step agent workflow: thinking → planning → executing → testing → completed

### Data Storage

**Database**
- **PostgreSQL** via Neon serverless with connection pooling
- **Drizzle ORM** for type-safe database queries and schema management
- **Multi-tenant data model** with client isolation:
  - `users` - User profiles linked to clients
  - `clients` - Tenant organizations with unique slugs
  - `apiKeys` - Encrypted third-party service credentials per client
  - `tasks` - Automation task records with status tracking
  - `agentLogs` - Detailed execution logs for debugging
  - `tools` - Reusable automation components (global and client-specific)
  - `sessions` - Encrypted session storage for authentication

**Data Security**
- API keys encrypted at rest using AES-256-GCM cipher
- Encryption key derived from SESSION_SECRET environment variable
- Automatic encryption/decryption on write/read operations

### External Dependencies

**AI Services**
- **Google Gemini API** - Primary AI model for natural language understanding, execution planning, and code generation
  - Requires `GEMINI_API_KEY` environment variable
  - Used for CEO agent (planning) and worker agents (execution)

**Authentication**
- **Replit Auth (OIDC)** - OAuth provider for user authentication
  - Requires `REPL_ID`, `ISSUER_URL`, and `REPLIT_DOMAINS` environment variables
  - Provides user identity claims (sub, email, profile)

**Database**
- **Neon PostgreSQL** - Serverless PostgreSQL database
  - Requires `DATABASE_URL` environment variable
  - WebSocket connection support via `@neondatabase/serverless`

**Session Management**
- **PostgreSQL Session Store** - Persistent session storage using `connect-pg-simple`
  - Sessions table managed automatically
  - 7-day TTL for session expiration

**Development Tools**
- **Replit Vite Plugins** (development only):
  - Runtime error overlay for debugging
  - Cartographer for code navigation
  - Dev banner for environment awareness

**UI Component Libraries**
- **Radix UI** - Headless component primitives for accessibility
- **React Icons** - Icon library (specifically `react-icons/si` for service logos)
- **Lucide React** - Icon system for UI elements

**Styling Dependencies**
- **Tailwind CSS** with PostCSS and Autoprefixer
- **class-variance-authority** for component variant management
- **clsx** and **tailwind-merge** for conditional className composition

**Form Management**
- **React Hook Form** for form state management
- **Zod** for schema validation
- **@hookform/resolvers** for validation integration

**Date Utilities**
- **date-fns** for date formatting and manipulation in task history and timestamps

## Deployment & CI/CD

### Production Deployment

The application is configured for deployment on multiple platforms:

**Replit Deployment**
- Deployment type: `autoscale` (serverless, scales based on traffic)
- Build command: `npm run build`
- Run command: `npm run start`
- Configured in `.replit` file with automatic deployment on push

**Vercel Deployment**
- Configured via `vercel.json`
- Automatic deployments via GitHub Actions
- Serverless functions for API routes
- Static hosting for frontend assets

**Custom Server Deployment**
- Docker support with Node.js 20 Alpine
- PM2 process manager configuration
- systemd service configuration
- See `DEPLOYMENT.md` for detailed instructions

### CI/CD Pipelines

**GitHub Actions Workflows**

1. **Continuous Integration** (`.github/workflows/ci.yml`)
   - Runs on push/PR to main/develop branches
   - Type checks with TypeScript
   - Builds application
   - Uploads build artifacts

2. **Vercel Deployment** (`.github/workflows/deploy-vercel.yml`)
   - Automatic deployment on push to main
   - Requires `VERCEL_TOKEN` secret
   - Production environment configuration

3. **Database Backup** (`.github/workflows/database-backup.yml`)
   - Daily backups at 2 AM UTC
   - Manual trigger available
   - 30-day retention

### Environment Variables

Required for production (see `.env.example`):
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Secure session encryption key (min 32 chars)
- `REPL_ID` - Replit authentication ID
- `REPLIT_DOMAINS` - Allowed authentication domains
- `GEMINI_API_KEY` - Google Gemini API key for AI features
- `PORT` - Server port (default: 5000)

### Security Configuration

- API keys encrypted at rest using AES-256-GCM
- Session encryption with secure cookies
- HTTPS enforced in production
- Multi-tenant data isolation at database level

## Recent Changes

### October 4, 2025 - Replit Environment Setup
- Successfully imported project from GitHub
- Configured application to run in Replit environment
- Made Gemini API key optional at startup (shows warning if not configured)
- Made Supabase credentials optional (authentication features limited without them)
- Application now runs on port 5000 with both frontend and backend
- Database schema synced to PostgreSQL (Helium database)
- Deployment configured for Replit Autoscale
- Vite server already configured with `allowedHosts: true` for Replit proxy compatibility

### Setup Notes
To fully enable all features, configure these environment variables in Replit Secrets:
- `GEMINI_API_KEY` - For AI automation features (get from https://aistudio.google.com/app/apikey)
- `VITE_SUPABASE_URL` - For Supabase authentication (optional)
- `VITE_SUPABASE_ANON_KEY` - For Supabase authentication (optional)

The application is production-ready for Replit deployment with the current configuration.

### October 2, 2025
- Fixed authentication system to use Replit Auth properly
- Updated useAuth hook to work with backend session management
- Added GitHub Actions workflows for CI/CD automation
- Created Vercel deployment configuration
- Added comprehensive deployment documentation (DEPLOYMENT.md)
- Configured production build and deployment settings
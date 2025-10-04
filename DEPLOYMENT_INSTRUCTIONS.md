# 🚀 Complete Deployment Guide

This guide will help you deploy this AI Agent platform with:
- **Frontend**: Vercel (separate repository)
- **Backend**: GitHub Actions automation (main repository)
- **Database**: Supabase PostgreSQL
- **API Key Rotation**: Automatic failover with 10 keys

---

## 📋 Table of Contents

1. [Repository Structure](#repository-structure)
2. [Prerequisites](#prerequisites)
3. [Step 1: Repository Setup](#step-1-repository-setup)
4. [Step 2: Supabase Configuration](#step-2-supabase-configuration)
5. [Step 3: Backend Deployment](#step-3-backend-deployment)
6. [Step 4: Frontend Deployment](#step-4-frontend-deployment)
7. [Step 5: Testing](#step-5-testing)
8. [Troubleshooting](#troubleshooting)

---

## 🏗️ Repository Structure

### Current Monorepo Structure
```
your-project/
├── client/          # Frontend (React + Vite)
├── server/          # Backend (Express + TypeScript)
├── shared/          # Shared types and schemas
├── .github/         # GitHub Actions workflows
└── package.json     # All dependencies
```

### Target Structure

**Backend Repository (Main)**
```
ai-agent-backend/
├── server/
├── shared/
├── .github/workflows/
├── package.json
└── .env
```

**Frontend Repository (Private/Public)**
```
ai-agent-frontend/
├── client/
├── shared/         # Copy of shared types
├── vercel.json
├── package.json
└── .env.local
```

---

## ✅ Prerequisites

1. **Supabase Account** - https://supabase.com
2. **Vercel Account** - https://vercel.com
3. **GitHub Account** - https://github.com
4. **10 Gemini API Keys** - https://aistudio.google.com/app/apikey
5. **Node.js 20+** installed locally

---

## 📁 Step 1: Repository Setup

### A. Create Backend Repository (Main)

1. Create new GitHub repository: `ai-agent-backend` (or your preferred name)
2. Keep it private if you want
3. Copy these folders/files from current project:
   ```bash
   # Files to copy to backend repo
   server/
   shared/
   .github/
   package.json
   tsconfig.json
   drizzle.config.ts
   vite.config.ts (for build)
   .env.example
   ```

4. **Update `package.json` scripts** in backend repo:
   ```json
   {
     "scripts": {
       "dev": "NODE_ENV=development tsx server/index.ts",
       "build": "vite build && esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist",
       "start": "NODE_ENV=production node dist/index.js",
       "db:push": "drizzle-kit push"
     }
   }
   ```

### B. Create Frontend Repository (Private)

1. Create new GitHub repository: `ai-agent-frontend` (private recommended)
2. Copy these folders/files:
   ```bash
   # Files to copy to frontend repo
   client/
   shared/        # Important: Copy shared types
   package.json   # Frontend dependencies only
   vercel.json
   tailwind.config.ts
   postcss.config.js
   tsconfig.json
   .env.example
   ```

3. **Create new `package.json`** for frontend only:
   ```json
   {
     "name": "ai-agent-frontend",
     "version": "1.0.0",
     "type": "module",
     "scripts": {
       "dev": "vite",
       "build": "vite build",
       "preview": "vite preview"
     },
     "dependencies": {
       "@supabase/auth-ui-react": "^0.4.7",
       "@supabase/auth-ui-shared": "^0.1.8",
       "@supabase/supabase-js": "^2.58.0",
       "@tanstack/react-query": "^5.60.5",
       "react": "^18.3.1",
       "react-dom": "^18.3.1",
       "wouter": "^3.3.5",
       "lucide-react": "^0.453.0",
       "framer-motion": "^11.13.1",
       "react-hook-form": "^7.55.0",
       "@hookform/resolvers": "^3.10.0",
       "zod": "^3.24.2",
       "class-variance-authority": "^0.7.1",
       "clsx": "^2.1.1",
       "tailwind-merge": "^2.6.0",
       "tailwindcss-animate": "^1.0.7"
       // Add all @radix-ui and other frontend deps
     },
     "devDependencies": {
       "@vitejs/plugin-react": "^4.7.0",
       "@types/react": "^18.3.11",
       "@types/react-dom": "^18.3.1",
       "typescript": "5.6.3",
       "vite": "^5.4.20",
       "tailwindcss": "^3.4.17",
       "autoprefixer": "^10.4.20",
       "postcss": "^8.4.47"
     }
   }
   ```

4. **Create `vercel.json`** in frontend repo:
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "dist",
     "framework": "vite",
     "env": {
       "VITE_API_URL": "@api_url",
       "VITE_SUPABASE_URL": "@supabase_url",
       "VITE_SUPABASE_ANON_KEY": "@supabase_anon_key"
     }
   }
   ```

5. **Update API calls** in frontend to use environment variable:
   ```typescript
   // In client/src/lib/queryClient.ts or similar
   const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
   
   // Update all fetch calls
   const response = await fetch(`${API_URL}/api/endpoint`, {
     // ... your request config
   });
   ```

---

## 🗄️ Step 2: Supabase Configuration

### A. Create Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in details:
   - Project name: `ai-agent-db`
   - Database password: (save this!)
   - Region: Choose closest to you
4. Wait 2-3 minutes for setup

### B. Get Connection Strings

1. Go to **Settings → Database**
2. Copy **Connection String** (Transaction mode):
   ```
   postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres
   ```
3. Save as `DATABASE_URL`

### C. Get API Keys

1. Go to **Settings → API**
2. Copy these values:
   - **URL**: `https://[PROJECT-REF].supabase.co`
   - **anon public key**: For frontend
   - **service_role key**: For backend (KEEP SECRET!)

### D. Enable Authentication

1. Go to **Authentication → Providers**
2. Enable:
   - Email (default)
   - Google (optional)
   - GitHub (optional)
3. Configure redirect URLs:
   - Add your Vercel domain: `https://your-app.vercel.app/**`
   - Add localhost for testing: `http://localhost:5173/**`

---

## 🔧 Step 3: Backend Deployment

### A. Configure GitHub Secrets

1. Go to your backend repository
2. **Settings → Secrets and variables → Actions**
3. Add these secrets:

```bash
# Database
DATABASE_URL=postgresql://postgres.[REF]:[PASS]@aws-0-us-east-1.pooler.supabase.com:6543/postgres

# Supabase
SUPABASE_URL=https://[PROJECT-REF].supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Gemini API Keys (all 10)
GEMINI_API_KEY=your-primary-key
GEMINI_API_KEY_1=your-key-1
GEMINI_API_KEY_2=your-key-2
GEMINI_API_KEY_3=your-key-3
GEMINI_API_KEY_4=your-key-4
GEMINI_API_KEY_5=your-key-5
GEMINI_API_KEY_6=your-key-6
GEMINI_API_KEY_7=your-key-7
GEMINI_API_KEY_8=your-key-8
GEMINI_API_KEY_9=your-key-9
GEMINI_API_KEY_10=your-key-10

# GitHub Integration
GITHUB_TOKEN=your-personal-access-token
GITHUB_REPOSITORY=your-username/ai-agent-backend

# Encryption
ENCRYPTION_KEY=generate-with-openssl-rand-base64-32
```

### B. Generate GitHub Personal Access Token

1. Go to GitHub → **Settings → Developer settings**
2. Click **Personal access tokens → Fine-grained tokens**
3. Click **Generate new token**
4. Settings:
   - Token name: `AI Agent Workflow`
   - Expiration: 1 year
   - Repository access: Select your backend repo
   - Permissions:
     - Actions: Read and write
     - Contents: Read
     - Workflows: Read and write
5. Copy token and save as `GITHUB_TOKEN` secret

### C. Push Database Schema

```bash
cd ai-agent-backend
npm install
npm run db:push
```

This creates all tables in Supabase.

### D. Test GitHub Workflow

1. Go to **Actions** tab in GitHub
2. Select **Backend Automation Workflow**
3. Click **Run workflow**
4. Test with manual inputs

---

## 🌐 Step 4: Frontend Deployment (Vercel)

### A. Connect to Vercel

1. Go to https://vercel.com/dashboard
2. Click **Add New → Project**
3. Import your frontend repository (`ai-agent-frontend`)
4. Configure:
   - Framework Preset: **Vite**
   - Root Directory: `./` (or `client/` if not restructured)
   - Build Command: `npm run build`
   - Output Directory: `dist`

### B. Configure Environment Variables

In Vercel project settings, add:

```bash
# Backend API URL (your backend endpoint or GitHub)
VITE_API_URL=https://your-backend-api.com

# Supabase
VITE_SUPABASE_URL=https://[PROJECT-REF].supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

**Important**: `VITE_API_URL` should point to where your backend API is accessible. If using GitHub Actions only, you'll need to expose an API endpoint (like via Railway, Render, or AWS Lambda).

### C. Deploy

1. Click **Deploy**
2. Wait 2-3 minutes
3. Get your production URL: `https://your-app.vercel.app`

### D. Update Supabase Redirect URLs

1. Go to Supabase → **Authentication → URL Configuration**
2. Add:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/**`

---

## 🧪 Step 5: Testing

### A. Test Authentication

1. Open your Vercel URL
2. Click "Sign Up"
3. Create account
4. Check Supabase → **Authentication → Users** to verify

### B. Test API Key Rotation

1. Login to your app
2. Go to Settings or Dashboard
3. Submit a prompt
4. Check GitHub Actions for workflow execution
5. Monitor API key rotation in logs

### C. Test Workflow Trigger

1. Create a task in frontend
2. Click "Execute" or "Run"
3. Check GitHub → Actions → See workflow running
4. Verify results in frontend

---

## 🐛 Troubleshooting

### Frontend can't connect to backend

**Problem**: CORS errors or network failures

**Solution**:
```typescript
// In server/index.ts, add CORS
import cors from 'cors';

app.use(cors({
  origin: ['https://your-app.vercel.app', 'http://localhost:5173'],
  credentials: true
}));
```

### GitHub workflow not triggering

**Problem**: repository_dispatch not working

**Solution**:
1. Check `GITHUB_TOKEN` has correct permissions
2. Verify `GITHUB_REPOSITORY` format: `username/repo`
3. Check workflow file is in `.github/workflows/`
4. Ensure workflow has `repository_dispatch` trigger

### API keys exhausted

**Problem**: All 10 keys hit rate limit

**Solution**:
1. Wait for rate limit reset (typically 1 minute)
2. Add more API keys
3. Check key status: `GET /api/admin/api-key-status`

### Database connection failed

**Problem**: Can't connect to Supabase

**Solution**:
1. Check `DATABASE_URL` is correct
2. Use **connection pooling** mode
3. Enable direct connection if needed
4. Check Supabase project is running

### Frontend build fails on Vercel

**Problem**: Module not found errors

**Solution**:
1. Ensure `shared/` folder is copied to frontend repo
2. Check all dependencies in `package.json`
3. Verify import paths use `@shared/...`
4. Clear Vercel cache and redeploy

---

## 🎯 Final Checklist

- [ ] Backend repo created with proper structure
- [ ] Frontend repo created with proper structure
- [ ] Supabase project configured
- [ ] All 10 Gemini API keys added to GitHub Secrets
- [ ] GitHub Personal Access Token created and added
- [ ] Database schema pushed (`npm run db:push`)
- [ ] Vercel project connected and deployed
- [ ] Environment variables configured in Vercel
- [ ] Supabase redirect URLs updated
- [ ] Authentication tested
- [ ] Task execution tested
- [ ] API key rotation working
- [ ] GitHub workflow triggers successfully

---

## 📞 Support

If you encounter issues:
1. Check workflow logs in GitHub Actions
2. Check Vercel deployment logs
3. Check Supabase logs
4. Review browser console for frontend errors
5. Check backend API endpoint accessibility

---

## 🔒 Security Notes

1. **Never commit** `.env` files
2. Keep `SUPABASE_SERVICE_ROLE_KEY` secret (backend only)
3. Use `SUPABASE_ANON_KEY` for frontend (safe to expose)
4. Rotate `GITHUB_TOKEN` periodically
5. Monitor API key usage
6. Enable Supabase RLS (Row Level Security) for production

---

**Deployment Complete! 🎉**

Your AI Agent platform is now live with automatic API key rotation and GitHub workflow automation!

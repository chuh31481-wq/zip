# 📦 Repository Split Guide - Urdu/English

Yeh guide aapko batayegi ke kaise aap is monorepo ko 2 alag repositories mein split karein.

---

## 🎯 Quick Summary

**Current**: Ek repository with frontend + backend
**Target**: 
1. `ai-agent-backend` - Main repo with backend + GitHub Actions
2. `ai-agent-frontend` - Private/Public repo with only frontend

---

## 📁 Step-by-Step Repository Split

### Step 1: Backend Repository Banayein

```bash
# 1. New folder create karein
mkdir ai-agent-backend
cd ai-agent-backend

# 2. Git initialize karein
git init

# 3. Current project se yeh files/folders copy karein:
# FROM current project → TO backend repo:
cp -r server/ .
cp -r shared/ .
cp -r .github/ .
cp package.json .
cp package-lock.json .
cp tsconfig.json .
cp drizzle.config.ts .
cp vite.config.ts .
cp .env.example .
cp .gitignore .
cp DEPLOYMENT_INSTRUCTIONS.md .

# 4. package.json update karein (optional - already correct)
# Ensure these scripts exist:
# "dev": "NODE_ENV=development tsx server/index.ts"
# "build": "vite build && esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist"
# "start": "NODE_ENV=production node dist/index.js"

# 5. Commit and push
git add .
git commit -m "Initial backend setup with API key rotation"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ai-agent-backend.git
git push -u origin main
```

### Step 2: Frontend Repository Banayein

```bash
# 1. New folder create karein
mkdir ai-agent-frontend
cd ai-agent-frontend

# 2. Git initialize karein
git init

# 3. Current project se yeh files/folders copy karein:
cp -r client/ .
cp -r shared/ .  # IMPORTANT: Shared types frontend ko chahiye
cp .gitignore .

# 4. NEW package.json banayein (frontend only)
cat > package.json << 'EOF'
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
    "@hookform/resolvers": "^3.10.0",
    "@radix-ui/react-accordion": "^1.2.4",
    "@radix-ui/react-alert-dialog": "^1.1.7",
    "@radix-ui/react-avatar": "^1.1.4",
    "@radix-ui/react-checkbox": "^1.1.5",
    "@radix-ui/react-dialog": "^1.1.7",
    "@radix-ui/react-dropdown-menu": "^2.1.7",
    "@radix-ui/react-label": "^2.1.3",
    "@radix-ui/react-popover": "^1.1.7",
    "@radix-ui/react-select": "^2.1.7",
    "@radix-ui/react-separator": "^1.1.3",
    "@radix-ui/react-slot": "^1.2.0",
    "@radix-ui/react-switch": "^1.1.4",
    "@radix-ui/react-tabs": "^1.1.4",
    "@radix-ui/react-toast": "^1.2.7",
    "@radix-ui/react-tooltip": "^1.2.0",
    "@supabase/auth-ui-react": "^0.4.7",
    "@supabase/auth-ui-shared": "^0.1.8",
    "@supabase/supabase-js": "^2.58.0",
    "@tanstack/react-query": "^5.60.5",
    "class-variance-authority": "^0.7.1",
    "clsx": "^2.1.1",
    "date-fns": "^3.6.0",
    "framer-motion": "^11.13.1",
    "lucide-react": "^0.453.0",
    "next-themes": "^0.4.6",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-hook-form": "^7.55.0",
    "react-icons": "^5.5.0",
    "tailwind-merge": "^2.6.0",
    "tailwindcss-animate": "^1.0.7",
    "wouter": "^3.3.5",
    "zod": "^3.24.2"
  },
  "devDependencies": {
    "@types/react": "^18.3.11",
    "@types/react-dom": "^18.3.1",
    "@vitejs/plugin-react": "^4.7.0",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.17",
    "typescript": "5.6.3",
    "vite": "^5.4.20"
  }
}
EOF

# 5. vite.config.ts create/update karein
cat > vite.config.ts << 'EOF'
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "client/src"),
      "@shared": path.resolve(__dirname, "shared"),
    },
  },
  root: path.resolve(__dirname, "client"),
  build: {
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    host: "0.0.0.0",
  },
});
EOF

# 6. vercel.json create karein
cat > vercel.json << 'EOF'
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://your-backend-api.com/api/:path*"
    }
  ]
}
EOF

# 7. .env.example create karein
cat > .env.example << 'EOF'
VITE_API_URL=https://your-backend-api-url.com
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
EOF

# 8. Commit and push
git add .
git commit -m "Initial frontend setup"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ai-agent-frontend.git
git push -u origin main
```

### Step 3: Frontend Code Update

Frontend mein API calls ko update karna zaroori hai:

```typescript
// client/src/lib/queryClient.ts mein add karein
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// All fetch calls mein update:
const response = await fetch(`${API_URL}/api/endpoint`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(data)
});
```

---

## 🔑 Environment Variables Setup

### Backend (.env)
```bash
# Database
DATABASE_URL=your-database-url

# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# Gemini API Keys (10 keys for rotation)
GEMINI_API_KEY=key-1
GEMINI_API_KEY_1=key-1
GEMINI_API_KEY_2=key-2
GEMINI_API_KEY_3=key-3
GEMINI_API_KEY_4=key-4
GEMINI_API_KEY_5=key-5
GEMINI_API_KEY_6=key-6
GEMINI_API_KEY_7=key-7
GEMINI_API_KEY_8=key-8
GEMINI_API_KEY_9=key-9
GEMINI_API_KEY_10=key-10

# GitHub
GITHUB_TOKEN=your-github-token
GITHUB_REPOSITORY=username/ai-agent-backend

# Encryption
ENCRYPTION_KEY=generate-with-openssl
```

### Frontend (.env.local)
```bash
VITE_API_URL=https://your-backend-url.com
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

---

## ✅ Testing Checklist

### Backend Testing
```bash
cd ai-agent-backend
npm install
npm run db:push  # Database schema push karein
npm run dev      # Local testing
```

### Frontend Testing
```bash
cd ai-agent-frontend
npm install
npm run dev      # Local testing at http://localhost:5173
```

---

## 🚀 Deployment

### Backend → GitHub
1. Push code to GitHub
2. Configure GitHub Secrets (dekho DEPLOYMENT_INSTRUCTIONS.md)
3. Test workflow manually

### Frontend → Vercel
1. Import repository in Vercel
2. Configure environment variables
3. Deploy

---

## 📝 Important Notes

1. **Shared folder** dono repos mein honi chahiye (types ke liye)
2. **API URL** frontend se backend ko point kare
3. **CORS** backend mein enable karna zaroori hai:
   ```typescript
   app.use(cors({
     origin: ['https://your-frontend.vercel.app', 'http://localhost:5173'],
     credentials: true
   }));
   ```
4. **Supabase Redirects** frontend URL add karein

---

## 🔒 Security

- ✅ Backend `.env` kabhi commit na karein
- ✅ Service role key sirf backend mein use karein
- ✅ Anon key frontend mein safe hai
- ✅ GitHub tokens private rakhein
- ✅ API keys rotate automatically ho rahe hain

---

**All Done! Ab aap 2 alag repositories ke saath kaam kar sakte hain! 🎉**

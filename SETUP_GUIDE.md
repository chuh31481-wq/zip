# 🚀 Manus-X Complete Setup Guide

## 📋 Table of Contents
1. [Supabase Database Setup](#1-supabase-database-setup)
2. [Google Gemini API Key](#2-google-gemini-api-key)
3. [GitHub Repository Setup](#3-github-repository-setup)
4. [Vercel Deployment](#4-vercel-deployment)
5. [Testing Your Application](#5-testing-your-application)
6. [Troubleshooting](#6-troubleshooting)

---

## 1. Supabase Database Setup

### Step 1.1: Create Supabase Account
1. Visit https://supabase.com
2. Click **"Start your project"** or **"Sign Up"**
3. Sign up using GitHub, Google, or email

### Step 1.2: Create New Project
1. Click **"New Project"**
2. Choose your organization or create a new one
3. Fill in project details:
   - **Project Name**: `manus-x` (or any name)
   - **Database Password**: Save this securely!
   - **Region**: Choose nearest to your users
4. Click **"Create new project"**
5. Wait 2-3 minutes for project to initialize

### Step 1.3: Get Database Connection String
1. Go to **Settings** → **Database** (left sidebar)
2. Scroll to **Connection String** section
3. Select **"URI"** mode
4. Copy the connection string (looks like):
   ```
   postgresql://postgres.xxxxx:YOUR-PASSWORD@aws-0-us-east-1.pooler.supabase.com:5432/postgres
   ```
5. **IMPORTANT**: Replace `[YOUR-PASSWORD]` with your actual database password
6. **Save this as `DATABASE_URL`** ✅

### Step 1.4: Get Supabase API Keys
1. Go to **Settings** → **API** (left sidebar)
2. Find these three values and copy them:

   **a) Project URL** (looks like `https://xxxxx.supabase.co`)
   - Save as `SUPABASE_URL` ✅
   - Also save as `VITE_SUPABASE_URL` ✅

   **b) Anon/Public Key** (long string starting with `eyJ...`)
   - Save as `VITE_SUPABASE_ANON_KEY` ✅

   **c) Service Role Key** (long string starting with `eyJ...`)
   - Click **"Reveal"** to see it
   - **⚠️ KEEP THIS SECRET!** Never share or commit to GitHub
   - Save as `SUPABASE_SERVICE_ROLE_KEY` ✅

### Step 1.5: Setup Database Tables
After deployment, run this command in Replit Shell or locally:
```bash
npm run db:push
```
This will create all necessary tables in your Supabase database.

---

## 2. Google Gemini API Key

### Step 2.1: Get Gemini API Key
1. Visit https://aistudio.google.com/app/apikey
2. Sign in with your Google account
3. Click **"Create API key"**
4. Select **"Create API key in new project"** or choose existing project
5. Copy the API key (starts with `AIzaSy...`)
6. **Save as `GEMINI_API_KEY`** ✅

⚠️ **Note**: Gemini API is free with quota limits. Check pricing at https://ai.google.dev/pricing

---

## 3. GitHub Repository Setup

### Step 3.1: Push Code to GitHub
```bash
# Initialize git repository (if not already done)
git init

# Add all files
git add .

# Commit changes
git commit -m "Initial commit - Manus-X with Supabase auth"

# Create repository on GitHub (https://github.com/new)
# Then connect and push:
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
git branch -M main
git push -u origin main
```

### Step 3.2: Add GitHub Secrets (Optional - for CI/CD)
1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **"New repository secret"**
4. Add these secrets one by one:

   | Secret Name | Value |
   |------------|-------|
   | `DATABASE_URL` | Your Supabase connection string |
   | `SUPABASE_URL` | Your Supabase project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key |
   | `VITE_SUPABASE_URL` | Your Supabase project URL (same as above) |
   | `VITE_SUPABASE_ANON_KEY` | Your Supabase anon key |
   | `GEMINI_API_KEY` | Your Google Gemini API key |
   | `SESSION_SECRET` | Generate with: `openssl rand -base64 32` |

---

## 4. Vercel Deployment

### Method 1: Using Vercel Dashboard (Easiest)

#### Step 4.1: Import Project to Vercel
1. Visit https://vercel.com and sign in
2. Click **"Add New"** → **"Project"**
3. Click **"Import Git Repository"**
4. Select your GitHub repository
5. Click **"Import"**

#### Step 4.2: Configure Build Settings
Vercel will auto-detect settings, but verify:
- **Framework Preset**: Other
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

#### Step 4.3: Add Environment Variables
Click **"Environment Variables"** and add ALL of these:

| Variable Name | Value | Where to Get |
|--------------|-------|--------------|
| `DATABASE_URL` | `postgresql://...` | From Supabase Step 1.3 |
| `SESSION_SECRET` | Random 32+ char string | Generate: `openssl rand -base64 32` |
| `SUPABASE_URL` | `https://xxxxx.supabase.co` | From Supabase Step 1.4(a) |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJ...` | From Supabase Step 1.4(c) |
| `VITE_SUPABASE_URL` | `https://xxxxx.supabase.co` | Same as `SUPABASE_URL` |
| `VITE_SUPABASE_ANON_KEY` | `eyJ...` | From Supabase Step 1.4(b) |
| `GEMINI_API_KEY` | `AIzaSy...` | From Gemini Step 2.1 |
| `NODE_ENV` | `production` | Type manually |
| `PORT` | `5000` | Type manually |

#### Step 4.4: Deploy
1. Click **"Deploy"**
2. Wait 2-3 minutes for build to complete
3. Once deployed, click **"Visit"** to see your live site! 🎉

### Method 2: Using Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod

# Follow prompts and add environment variables when asked
```

---

## 5. Testing Your Application

### Step 5.1: Test Database Connection
1. Visit your Vercel URL
2. Check browser console (F12) for any database errors
3. Try to sign up with a new account

### Step 5.2: Test Authentication
1. Click **"Sign Up"** or **"Sign In"**
2. You can:
   - Sign up with email and password
   - Sign in with Google (if enabled in Supabase)
   - Sign in with GitHub (if enabled in Supabase)

### Step 5.3: Enable OAuth Providers (Optional)
To enable Google/GitHub login:
1. Go to Supabase Dashboard → **Authentication** → **Providers**
2. Enable **Google**:
   - Add Google OAuth Client ID and Secret
   - Get from: https://console.cloud.google.com/
3. Enable **GitHub**:
   - Add GitHub OAuth App credentials
   - Get from: https://github.com/settings/developers

### Step 5.4: Test AI Automation
1. After logging in, go to Dashboard
2. Enter a prompt in the prompt box
3. Click **"Analyze"** to test Gemini AI integration
4. Check if execution plan appears
5. Click **"Execute"** to run the automation

---

## 6. Troubleshooting

### Problem: "Supabase credentials not provided"
**Solution**: Make sure you've added all Supabase environment variables in Vercel:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Problem: "Failed to fetch user" or 401 Unauthorized
**Solution**: 
1. Check if `SUPABASE_SERVICE_ROLE_KEY` is correct
2. Make sure you're using the **service_role** key, not the **anon** key
3. Verify the key hasn't been regenerated in Supabase

### Problem: Database connection errors
**Solution**:
1. Check `DATABASE_URL` is correct
2. Make sure you replaced `[YOUR-PASSWORD]` with actual password
3. Try using the **connection pooling** URL from Supabase (recommended)
4. Run `npm run db:push` to create tables

### Problem: "GEMINI_API_KEY not provided"
**Solution**:
1. Add `GEMINI_API_KEY` to Vercel environment variables
2. Make sure it's a valid API key from Google AI Studio
3. Check API quota hasn't been exceeded

### Problem: Build fails on Vercel
**Solution**:
1. Check **Build Logs** in Vercel dashboard
2. Make sure all dependencies are in `package.json`
3. Try: Delete `.vercel` folder and redeploy
4. Verify Node version (should be 20.x)

### Problem: Can't sign in after deployment
**Solution**:
1. Go to Supabase → **Authentication** → **URL Configuration**
2. Add your Vercel domain to **Site URL**:
   ```
   https://your-project.vercel.app
   ```
3. Add to **Redirect URLs**:
   ```
   https://your-project.vercel.app
   https://your-project.vercel.app/**
   ```

---

## 📝 Quick Reference: All Environment Variables

```bash
# Database
DATABASE_URL=postgresql://postgres.xxxxx:password@aws-0-us-east-1.pooler.supabase.com:5432/postgres

# Session
SESSION_SECRET=<generate-with-openssl-rand-base64-32>

# Supabase Backend
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# Supabase Frontend
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...

# AI Service
GEMINI_API_KEY=AIzaSy...

# Server
PORT=5000
NODE_ENV=production
```

---

## ✅ Final Checklist

Before going live, make sure:
- [ ] All environment variables added to Vercel
- [ ] Database tables created (`npm run db:push`)
- [ ] Supabase URL configuration includes your Vercel domain
- [ ] Test signup/login works
- [ ] Test AI automation works
- [ ] No console errors in browser
- [ ] All API endpoints respond correctly

---

## 🎉 Success!

Your Manus-X AI automation platform is now live! 

**Next Steps:**
- Share your URL with users
- Monitor usage in Supabase Dashboard
- Check Gemini API quota usage
- Add custom domain in Vercel (Settings → Domains)

**Support:**
- Supabase Docs: https://supabase.com/docs
- Vercel Docs: https://vercel.com/docs
- Gemini API Docs: https://ai.google.dev/docs

---

**Made with ❤️ using Replit Agent**

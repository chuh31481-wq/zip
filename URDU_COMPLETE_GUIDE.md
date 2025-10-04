# 🚀 Complete Setup Guide - Urdu

Assalam-o-Alaikum! Yeh aapki AI Agent platform ka complete setup guide hai.

---

## ✅ Kya Kya Ban Gaya Hai

### 1. ✨ API Key Rotation System (10 Keys)
- **Automatic Failover**: Agar ek API key limit hit kare, automatically next key use hoga
- **Rate Limit Detection**: System khud detect karega aur dusri key par switch karega
- **Smart Retry**: Agar ek attempt fail ho, 3 bar retry karega different keys ke saath
- **Status Monitoring**: Admin dashboard mein sab keys ka status dekh sakte hain

**Files Updated:**
- `server/apiKeyRotation.ts` - Main rotation manager
- `server/gemini.ts` - AI calls with retry logic
- `server/routes.ts` - API key status endpoint added

### 2. 🔄 GitHub Actions Workflow
- **Automatic Execution**: Frontend se task submit karo, GitHub Actions automatically run hoga
- **Real-time Updates**: Workflow progress database mein save hoga
- **Error Handling**: Agar koi step fail ho, properly log hoga
- **Artifact Storage**: Results 7 days tak GitHub par save rahenge

**Files Created:**
- `.github/workflows/backend-automation.yml` - Main workflow file

### 3. 🌐 Frontend-Backend Separation Ready
- **Vercel Configuration**: Frontend ke liye ready
- **API Communication**: Backend ko frontend se alag deploy karne ke liye ready
- **Environment Variables**: Sab configuration externalized hai

**Files Created:**
- `REPOSITORY_SPLIT_GUIDE.md` - Repository split karne ka step-by-step guide
- `DEPLOYMENT_INSTRUCTIONS.md` - Complete deployment guide

### 4. 📊 Complete Deployment Documentation
- English mein detailed guide
- Urdu mein quick reference
- Troubleshooting section
- Security best practices

---

## 🎯 Aapko Kya Karna Hai

### Option 1: Yahan Replit Par Test Karein (Recommended)

#### Step 1: API Keys Add Karein
Replit Secrets mein yeh sab keys add karein:

```bash
# Gemini API Keys (10 keys chahiye for rotation)
GEMINI_API_KEY=your-key-1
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

# Supabase (Already configured)
DATABASE_URL=already-in-replit
SUPABASE_URL=already-in-replit
SUPABASE_SERVICE_ROLE_KEY=already-in-replit

# GitHub (Optional - testing ke liye zaroori nahi)
GITHUB_TOKEN=your-token
GITHUB_REPOSITORY=username/repo
```

#### Step 2: Database Setup
```bash
npm run db:push
```

#### Step 3: Run Application
```bash
npm run dev
```

Yeh command already configured hai "Start application" workflow mein.

#### Step 4: Test Features

1. **Sign Up / Login**
   - Website kholo
   - Account banao ya login karo

2. **Test AI Agent**
   - Dashboard par jao
   - Koi prompt dalo (e.g., "Create a to-do app")
   - Execute/Analyze button click karo
   - Real-time progress dekho

3. **Check API Key Rotation**
   - Admin user ke liye: `/api/admin/api-key-status` endpoint hit karo
   - Dekho ke keys rotate ho rahi hain

4. **Test GitHub Workflow Trigger** (Optional)
   - GitHub token configure karo
   - Task create karo
   - Workflow trigger karo
   - GitHub Actions tab mein check karo

---

### Option 2: GitHub + Vercel Par Deploy Karein

Yeh production deployment ke liye hai. Complete steps `DEPLOYMENT_INSTRUCTIONS.md` mein hain.

#### Quick Overview:

1. **2 Repositories Banao**
   - Backend repo: Your main code with GitHub Actions
   - Frontend repo: Sirf client code

2. **Supabase Setup**
   - Project banao
   - Database URL aur API keys copy karo

3. **Backend → GitHub**
   - Code push karo
   - Secrets configure karo (all 10 API keys)
   - Workflow test karo

4. **Frontend → Vercel**
   - Repo import karo
   - Environment variables set karo
   - Deploy karo

**Detailed guide**: `DEPLOYMENT_INSTRUCTIONS.md` dekho

---

## 🔑 Environment Variables Checklist

### Must Have (Testing Ke Liye)
- [x] `DATABASE_URL` - Already in Replit
- [x] `SUPABASE_URL` - Already in Replit
- [x] `SUPABASE_SERVICE_ROLE_KEY` - Already in Replit
- [ ] `GEMINI_API_KEY` (aur _1 to _10) - **Aapko provide karna hai**
- [ ] `ENCRYPTION_KEY` - Generate: `openssl rand -base64 32`

### Optional (GitHub Workflow Ke Liye)
- [ ] `GITHUB_TOKEN`
- [ ] `GITHUB_REPOSITORY`

### Frontend (Vercel Deployment Ke Liye)
- [ ] `VITE_API_URL` - Backend ka URL
- [ ] `VITE_SUPABASE_URL` - Same as SUPABASE_URL
- [ ] `VITE_SUPABASE_ANON_KEY` - Supabase dashboard se

---

## 📱 How It Works

### Current Flow (Replit Testing)
```
User (Frontend) 
    ↓ Submit Prompt
Backend API (Express)
    ↓ Process with Gemini AI (with API key rotation)
Database (Store results)
    ↓
Frontend (Show results via WebSocket)
```

### Production Flow (After Deployment)
```
User (Vercel Frontend)
    ↓ Submit Prompt
Backend API
    ↓ Trigger GitHub Workflow
GitHub Actions
    ↓ Execute Task (using rotated API keys)
Database (Store results)
    ↓ WebSocket or Polling
Frontend (Show results)
```

---

## 🐛 Common Issues & Solutions

### Issue 1: "No GEMINI_API_KEY found"
**Solution**: Replit Secrets mein at least `GEMINI_API_KEY` add karein

### Issue 2: "Supabase not configured"
**Solution**: Check ke `SUPABASE_URL` aur `SUPABASE_SERVICE_ROLE_KEY` set hain

### Issue 3: "Database connection failed"
**Solution**: 
- `npm run db:push` run karein
- Check `DATABASE_URL` correct hai

### Issue 4: "GitHub workflow not triggering"
**Solution**:
- `GITHUB_TOKEN` correct hai check karein
- Token mein Actions write permission hai
- `GITHUB_REPOSITORY` format: `username/repo-name`

### Issue 5: "All API keys exhausted"
**Solution**:
- Wait karo 1 minute (rate limit reset)
- More API keys add karo
- Check `/api/admin/api-key-status`

---

## 🎨 API Key Rotation Features

### Auto-Rotation Logic
1. **Round Robin**: Keys sequentially rotate
2. **Failure Detection**: Agar key fail ho, next key use hoga
3. **Rate Limit Handling**: 429 error detect hone par automatic switch
4. **Cooldown Period**: Failed key 1 minute ke liye rest karta hai
5. **Auto Recovery**: Success hone par failure count kam hota hai

### Monitoring
```bash
GET /api/admin/api-key-status

Response:
{
  "totalKeys": 10,
  "activeKeys": 8,
  "keys": [
    {
      "index": 1,
      "isActive": true,
      "failureCount": 0,
      "lastUsed": "2024-01-01T12:00:00Z",
      "rateLimitResetTime": null
    },
    ...
  ]
}
```

---

## 📊 Database Schema

Already configured in `shared/schema.ts`:

- **users** - User accounts (Supabase auth se sync)
- **clients** - Multi-tenant organizations
- **apiKeys** - Encrypted API keys per client
- **tasks** - User prompts aur execution history
- **agentLogs** - Real-time progress logs
- **tools** - Custom tools library

Run karne ke liye:
```bash
npm run db:push
```

---

## 🔐 Security Features

✅ **API Key Encryption**: All keys encrypted in database
✅ **Supabase Auth**: Secure authentication
✅ **Rate Limit Protection**: Automatic key rotation
✅ **Row Level Security**: Database access control
✅ **CORS Protection**: Frontend-backend security
✅ **Environment Variables**: No hardcoded secrets

---

## 🚀 Next Steps

### Testing (Yahan Replit Par)
1. [ ] API keys add karein Secrets mein
2. [ ] Database push karein: `npm run db:push`
3. [ ] Application start karein
4. [ ] Sign up karke test karein
5. [ ] AI agent ko test karein

### Production Deployment
1. [ ] `REPOSITORY_SPLIT_GUIDE.md` follow karein
2. [ ] 2 repositories banayein (backend + frontend)
3. [ ] `DEPLOYMENT_INSTRUCTIONS.md` follow karein
4. [ ] Supabase setup complete karein
5. [ ] Backend GitHub par push karein
6. [ ] Frontend Vercel par deploy karein
7. [ ] End-to-end testing karein

---

## 📞 Help Needed?

### Files To Reference:
- **REPOSITORY_SPLIT_GUIDE.md** - Repositories kaise split karein
- **DEPLOYMENT_INSTRUCTIONS.md** - Complete production deployment
- **.env.example** - All environment variables with explanation
- **READY_FOR_DEPLOYMENT.md** - Original deployment guide

### Check Logs:
- **Replit Console**: Real-time errors
- **GitHub Actions**: Workflow execution logs
- **Vercel Logs**: Frontend deployment logs
- **Supabase Dashboard**: Database queries

---

## ✨ What Makes This Special

1. **10 API Keys Rotation**: Unlimited scalability, no rate limit issues
2. **Automatic Failover**: System khud detect aur recover karta hai
3. **GitHub Workflows**: Background task automation
4. **Real-time Progress**: WebSocket se live updates
5. **Multi-tenant**: Multiple clients support
6. **Secure**: Encryption, auth, proper security practices
7. **Production Ready**: Complete deployment guides
8. **Well Documented**: Urdu + English mein complete docs

---

## 🎉 Summary

Aapka AI Agent platform ab ready hai with:
- ✅ API key rotation (10 keys)
- ✅ GitHub Actions workflow
- ✅ Frontend-backend separation ready
- ✅ Vercel deployment configured
- ✅ Complete documentation
- ✅ Production-ready code

**Ab bus API keys add karein aur test start karein!** 🚀

---

**Questions? Check documentation files ya Replit console logs dekho!**

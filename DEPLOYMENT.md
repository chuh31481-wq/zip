# Manus-X Deployment Guide

This guide explains how to deploy Manus-X to various platforms.

## Table of Contents
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Deploy to Replit](#deploy-to-replit)
- [Deploy to Vercel](#deploy-to-vercel)
- [Deploy to Custom Server](#deploy-to-custom-server)
- [GitHub Actions CI/CD](#github-actions-cicd)

## Prerequisites

- Node.js 20.x or higher
- PostgreSQL database (Neon, Supabase, or self-hosted)
- Google Gemini API key
- Replit Auth credentials (or alternative OAuth provider)

## Environment Variables

Required environment variables for production:

```bash
# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Authentication
SESSION_SECRET=your-secure-session-secret-min-32-chars
REPL_ID=your-replit-id
REPLIT_DOMAINS=.replit.dev,.replit.com
ISSUER_URL=https://replit.com/oidc

# AI Service
GEMINI_API_KEY=your-google-gemini-api-key

# Server
PORT=5000
NODE_ENV=production
```

## Deploy to Replit

Manus-X is already configured for Replit deployment:

1. **Push to Replit**:
   - The `.replit` file contains all deployment configuration
   - Click the "Deploy" button in Replit

2. **Configuration**:
   - Deployment type: `autoscale`
   - Build command: `npm run build`
   - Run command: `npm run start`

3. **Environment Variables**:
   - Set all required environment variables in Replit Secrets
   - Database URL is auto-configured if using Replit PostgreSQL

## Deploy to Vercel

### Using GitHub Integration

1. **Connect Repository**:
   ```bash
   # Push your code to GitHub
   git remote add origin https://github.com/yourusername/manus-x.git
   git push -u origin main
   ```

2. **Import to Vercel**:
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "Import Project"
   - Select your GitHub repository

3. **Configure**:
   - Framework Preset: Other
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

4. **Environment Variables**:
   Add all required environment variables in Vercel project settings

### Using Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### Automatic Deployment

The repository includes `.github/workflows/deploy-vercel.yml` for automatic deployments:

1. Add secrets to GitHub:
   - `VERCEL_TOKEN`: Your Vercel token
   - `VERCEL_ORG_ID`: Your Vercel organization ID
   - `VERCEL_PROJECT_ID`: Your Vercel project ID
   - All other environment variables

2. Push to `main` branch triggers automatic deployment

## Deploy to Custom Server

### Using PM2

1. **Install dependencies**:
   ```bash
   npm install
   npm run build
   ```

2. **Install PM2**:
   ```bash
   npm install -g pm2
   ```

3. **Start application**:
   ```bash
   pm2 start dist/index.js --name manus-x
   pm2 save
   pm2 startup
   ```

### Using Docker

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 5000

CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t manus-x .
docker run -p 5000:5000 --env-file .env manus-x
```

### Using systemd

Create `/etc/systemd/system/manus-x.service`:

```ini
[Unit]
Description=Manus-X AI Automation Platform
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/manus-x
ExecStart=/usr/bin/node dist/index.js
Restart=on-failure
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable manus-x
sudo systemctl start manus-x
```

## GitHub Actions CI/CD

The repository includes three workflows:

### 1. Continuous Integration (`ci.yml`)
- Runs on push/PR to main/develop
- Type checks with TypeScript
- Builds the application
- Uploads build artifacts

### 2. Vercel Deployment (`deploy-vercel.yml`)
- Runs on push to main
- Builds and deploys to Vercel
- Requires `VERCEL_TOKEN` secret

### 3. Database Backup (`database-backup.yml`)
- Runs daily at 2 AM UTC
- Creates PostgreSQL backup
- Stores backups for 30 days
- Can be triggered manually

## Database Setup

### Neon (Recommended)

1. Create account at [Neon](https://neon.tech)
2. Create new project
3. Copy connection string
4. Set as `DATABASE_URL` environment variable

### Supabase

1. Create account at [Supabase](https://supabase.com)
2. Create new project
3. Get connection string from Settings → Database
4. Set as `DATABASE_URL` environment variable

### Self-Hosted PostgreSQL

```bash
# Create database
createdb manus_x

# Run migrations
npm run db:push
```

## Post-Deployment

1. **Verify deployment**:
   ```bash
   curl https://your-domain.com/api/health
   ```

2. **Test authentication**:
   - Navigate to your deployment URL
   - Click "Sign In"
   - Complete OAuth flow

3. **Monitor logs**:
   - Check application logs for errors
   - Monitor database connections
   - Track API usage

## Troubleshooting

### Build Failures

```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Database Connection Issues

```bash
# Test connection
node -e "const { Pool } = require('pg'); const pool = new Pool({ connectionString: process.env.DATABASE_URL }); pool.query('SELECT NOW()', (err, res) => { console.log(err || res.rows); pool.end(); });"
```

### Authentication Problems

- Verify `SESSION_SECRET` is set and at least 32 characters
- Check `REPLIT_DOMAINS` matches your deployment domain
- Ensure `ISSUER_URL` is correct for your OAuth provider

## Security Checklist

- [ ] All environment variables are set securely
- [ ] `SESSION_SECRET` is strong and unique
- [ ] Database credentials are not exposed
- [ ] HTTPS is enabled in production
- [ ] API keys are encrypted at rest
- [ ] CORS is properly configured
- [ ] Rate limiting is enabled

## Performance Optimization

1. **Enable caching**:
   - Use Redis for session storage
   - Cache static assets with CDN

2. **Database optimization**:
   - Add indexes for frequently queried fields
   - Enable connection pooling

3. **Scaling**:
   - Use load balancer for multiple instances
   - Configure auto-scaling based on traffic

## Support

For issues and questions:
- Check the logs first
- Review environment variables
- Consult this deployment guide
- Check application documentation in `replit.md`

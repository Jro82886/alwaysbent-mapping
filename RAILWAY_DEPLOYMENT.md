# 🚂 ABFI Railway Deployment Guide

## Overview
The ABFI (Always Bent Fishing Intelligence) platform is configured for automated deployment to Railway using GitHub Actions.

## Prerequisites
1. Railway account with CLI access
2. GitHub repository secrets configured
3. Railway services created for frontend and backend

## Setup Instructions

### 1. Railway Services Setup
Create two services in your Railway project:
- `abfi-backend` - Node.js backend service
- `abfi-frontend` - Static site frontend service

### 2. GitHub Secrets
Add the following secret to your GitHub repository:
- `RAILWAY_TOKEN` - Your Railway CLI token

### 3. Environment Variables
Set these in Railway dashboard for each service:

#### Backend Service (abfi-backend)
```bash
# Database
POSTGRES_URL=your_postgres_url
DATABASE_URL=your_database_url

# Supabase
SUPABASE_URL=https://kjnxbyrlkxramnbjlphr.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# API Keys
AMENTUM_CLIENT_ID=your_amentum_id
AMENTUM_CLIENT_SECRET=your_amentum_secret
```

#### Frontend Service (abfi-frontend)
```bash
# Feature Flags
VITE_ENABLE_ADVANCED_LAYERS=true
VITE_ENABLE_VESSEL_TRACKING=true
VITE_ENABLE_HOTSPOTS=true
VITE_ENABLE_USER_REPORTS=true
VITE_ENABLE_HOME_PORT_CENTERING=true
VITE_ENABLE_ARCGIS_FEATURESERVER=true

# Supabase
VITE_SUPABASE_URL=https://kjnxbyrlkxramnbjlphr.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key

# API Base
VITE_API_BASE=https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1
```

## Deployment Process

### Automatic Deployment
1. Push to `main` branch triggers deployment
2. Tests run automatically
3. Both services deploy in parallel
4. Deployment verification runs

### Manual Deployment
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Deploy backend
cd backend
railway up --service abfi-backend

# Deploy frontend
railway up --service abfi-frontend
```

## Service Configuration

### Backend (Node.js)
- Port: Auto-detected by Railway
- Build: `npm run build`
- Start: `npm start`

### Frontend (Static)
- Build: `npm run build`
- Output: `dist/` directory
- Served as static files

## Monitoring
- Railway provides built-in monitoring
- Check service logs in Railway dashboard
- Health checks available at service URLs

## Troubleshooting

### Common Issues
1. **Build failures**: Check environment variables
2. **Service not starting**: Verify port configuration
3. **Database connection**: Confirm connection strings

### Debug Commands
```bash
# Check service status
railway status

# View logs
railway logs --service abfi-backend
railway logs --service abfi-frontend

# Connect to service shell
railway shell --service abfi-backend
```

## Production URLs
After deployment, your services will be available at:
- Backend: `https://abfi-backend.railway.app`
- Frontend: `https://abfi-frontend.railway.app`

## Next Steps
1. Configure custom domain (optional)
2. Set up monitoring alerts
3. Configure backup strategies
4. Review security settings

---
**Status**: ✅ Ready for Railway deployment
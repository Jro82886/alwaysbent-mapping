# Deployment Guide

## Prerequisites
- Railway account
- GitHub account
- Supabase project

## Environment Setup

### Backend Environment Variables
```bash
# Database
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# API Keys
OPENWEATHERMAP_API_KEY=your_openweather_key
NOAA_API_KEY=your_noaa_key
GLOBAL_FISHING_WATCH_API_KEY=your_gfw_key
AMENTUM_API_KEY=your_amentum_key
RUTGERS_API_KEY=your_rutgers_key
AISHUB_API_KEY=your_aishub_key
NASA_EARTHDATA_API_KEY=your_nasa_key
ARCGIS_API_KEY=your_arcgis_key

# Server Config
PORT=3001
NODE_ENV=production
```

### Frontend Environment Variables
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_API_BASE_URL=your_backend_url
```

## Railway Deployment

### 1. Create Railway Project
```bash
npm install -g @railway/cli
railway login
railway init
```

### 2. Deploy Backend
```bash
cd backend
railway up
```

### 3. Deploy Frontend
```bash
railway up
```

### 4. Configure Environment Variables
Set all required environment variables in Railway dashboard.

## CI/CD Setup

### 1. Add Railway Token to GitHub Secrets
- Go to GitHub repository settings
- Add `RAILWAY_TOKEN` secret

### 2. Push to Main Branch
Automatic deployment will trigger on push to main branch.

## Health Checks
- Backend: `GET /health`
- Frontend: Accessible at deployed URL

## Monitoring
- Railway provides built-in monitoring
- Check logs in Railway dashboard
- Set up alerts for critical failures
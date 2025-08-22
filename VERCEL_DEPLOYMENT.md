# Vercel Deployment Guide

## Quick Deploy

1. **Connect Repository**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project" → Import from GitHub
   - Select your repository

2. **Configure Build Settings**
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Set Environment Variables**
   Copy these to Vercel Dashboard → Settings → Environment Variables:

   ```
   VITE_API_BASE=https://your-backend.railway.app
   VITE_SUPABASE_URL=https://kjnxbyrlkxramnbjlphr.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_jII2rWoglwS3qxaOILmZOw_ilkztbZx
   VITE_ENABLE_VESSEL_TRACKING=true
   VITE_ENABLE_HOTSPOTS=true
   VITE_ENABLE_OCEANOGRAPHIC=true
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Test your live URL

## Custom Domain Setup

1. **Add Domain**
   - Vercel Dashboard → Domains
   - Add `app.alwaysbent.com`

2. **DNS Configuration**
   - Add CNAME record: `app.alwaysbent.com` → `cname.vercel-dns.com`

## Troubleshooting

- **Build fails**: Check environment variables are set
- **Blank page**: Ensure `vercel.json` rewrites are configured
- **API errors**: Verify VITE_API_BASE points to your Railway backend

## Files Configured
- ✅ `vercel.json` - Deployment configuration
- ✅ `.env.example` - Environment variables template
- ✅ `vite.config.ts` - Build settings
- ✅ `package.json` - Dependencies and scripts
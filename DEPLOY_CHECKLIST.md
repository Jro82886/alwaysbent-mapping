# ABFI – Deploy Checklist

## Backend (Railway)
- [ ] Repo connected to Railway or deployed via CLI
- [ ] Postgres provisioned; DATABASE_URL set
- [ ] All ENV set (ArcGIS/Amentum, imagery, AIS Hub, GFW, S3)
- [ ] Build cmd: npm ci && npm run build
- [ ] Start cmd: node dist/index.js
- [ ] Healthcheck: /health returns 200
- [ ] Temporary domain working

## Frontend (Vercel)
- [ ] Repo connected to Vercel
- [ ] Env set (VITE_API_BASE, imagery WMS/ImageServer URLs)
- [ ] Build succeeds; temporary URL loads map and overlays

## S3 (Hotspots)
- [ ] Bucket created with public read + CORS
- [ ] Today/Tomorrow GeoJSON uploaded
- [ ] Frontend layer points to S3 URLs (or backend serves from local in dev)

## DNS
- [ ] app.alwaysbent.com → Vercel (CNAME)
- [ ] api.alwaysbent.com → Railway (A/CNAME)
- [ ] Frontend env VITE_API_BASE updated to https://api.alwaysbent.com and redeployed

## Testing
- [ ] Map loads with GEBCO bathymetry
- [ ] AIS vessels display correctly
- [ ] Depth identification works on click
- [ ] Mobile UI responsive
- [ ] All overlay layers toggle properly
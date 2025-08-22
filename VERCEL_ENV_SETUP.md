# 🚀 ABFI Vercel Environment Setup

## Copy these EXACT values to your Vercel Dashboard

Navigate to: **Vercel Dashboard > Your Project > Settings > Environment Variables**

### Core Configuration
```
VITE_SUPABASE_URL=https://kjnxbyrlkxramnbjlphr.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_jII2rWoglwS3qxaOILmZOw_ilkztbZx
VITE_API_BASE=https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1
```

### Feature Flags (All Enabled)
```
VITE_ENABLE_VESSEL_TRACKING=true
VITE_ENABLE_HOTSPOTS=true
VITE_ENABLE_OCEANOGRAPHIC=true
VITE_ENABLE_ADVANCED_LAYERS=true
VITE_ENABLE_USER_REPORTS=true
VITE_ENABLE_HOME_PORT_CENTERING=true
VITE_ENABLE_ARCGIS_FEATURESERVER=true
```

### ArcGIS/Bathymetry
```
VITE_BATHY_IMAGE_URL=https://services.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer
VITE_SAT_OPTICAL_URL=https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer
VITE_BATHY_PUBLIC_WMS=https://wms.gebco.net/mapserv?
```

### Oceanographic WMS Layers
```
VITE_RUTGERS_SST_WMS=https://marine.rutgers.edu/thredds/wms/regions/gulf_stream/sst/AVHRR
VITE_RUTGERS_CHLORO_WMS=https://marine.rutgers.edu/thredds/wms/regions/gulf_stream/chl_masked.nc
VITE_NOAA_SST_WMS=https://coastwatch.pfeg.noaa.gov/erddap/wms/jplMURSST41/request
VITE_NOAA_CHLORO_WMS=https://coastwatch.pfeg.noaa.gov/erddap/wms/erdMH1chla1day/request
VITE_NOAA_RTOFS_WMS=https://nomads.ncep.noaa.gov/thredds/wms/RTOFS/Global_2D/Forecast
VITE_NOAA_HYCOM_WMS=https://tds.hycom.org/thredds/wms/GLBy0.08/expt_93.0/uv3z
```

### Vessel Tracking
```
VITE_AIS_HUB_URL=https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1/aishub-vessels
VITE_GFW_API=https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1/global-fishing-watch
```

## 🚀 Deploy Command
After setting environment variables:
```bash
npm ci && npm run build && git add -A && git commit -m "ABFI: deploy $(date +%F)" || true && git push && vercel --prod --force
```

**Status: READY FOR PRODUCTION DEPLOYMENT** ✅
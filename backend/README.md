# Fishing Intelligence Backend

Express.js backend server providing APIs for the fishing intelligence application.

## Features

- **WMS Proxy**: Secure proxy for oceanographic data layers
- **Vessel Tracking**: AIS Hub and Global Fishing Watch integration
- **AI Predictions**: Machine learning hotspot generation
- **Data Caching**: Redis-compatible caching layer
- **Real-time Updates**: Scheduled data refresh every hour

## API Endpoints

### Core APIs
- `GET /api/wms/get` - WMS layer proxy
- `GET /api/wms/times` - Layer temporal data
- `GET /api/vessels/rec` - Recreational vessels
- `GET /api/vessels/commercial` - Commercial vessels
- `GET /api/hotspots/current.geojson` - Current fishing hotspots
- `GET /api/hotspots/future.geojson` - Predicted hotspots

### External Integrations
- `POST /api/ais/*` - AIS Hub vessel data
- `POST /api/gfw/*` - Global Fishing Watch data
- `POST /api/ai/*` - AI prediction services
- `POST /api/secure/*` - Authenticated proxy endpoints
- `POST /api/depth/*` - Bathymetry analysis

## Environment Variables

```bash
PORT=8080
DATABASE_URL=postgresql://user:pass@host:5432/db
WMS_WHITELIST=https://marine.rutgers.edu,https://nomads.ncep.noaa.gov
AIS_REC_URL=https://api.aishub.net/recreational
GFW_COMMERCIAL_URL=https://api.globalfishingwatch.org/commercial
```

## Deployment

### Railway (Recommended)
```bash
railway login
railway link
railway up
```

### Docker
```bash
docker build -t fishing-backend .
docker run -p 8080:8080 fishing-backend
```

### Manual
```bash
npm install
npm run build
npm start
```

## Development

```bash
npm install
npm run dev
```

Server runs on http://localhost:8080 with hot reload.
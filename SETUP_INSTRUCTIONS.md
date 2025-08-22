# 🎣 Always Bent Fishing Intelligence - Setup Instructions

## Quick Start

1. **Clone/Download the project files**
2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   - Copy `.env.example` to `.env` (or use the existing `.env`)
   - **IMPORTANT: Set your database connection:**
     ```
     POSTGRES_URL=postgresql://username:password@localhost:5432/fishing_app
     DATABASE_URL=postgresql://username:password@localhost:5432/fishing_app
     ```
   - Add your Supabase credentials (already configured)
   - Update other API keys as needed

4. **Start the application:**
   ```bash
   npm run dev
   ```

## Project Structure

```
always-bent-fishing-intelligence/
├── src/                    # React frontend
├── backend/               # Express.js backend
├── frontend/             # Alternative frontend (legacy)
├── shared/               # Shared TypeScript types
└── public/               # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Key Features

✅ **Interactive Fishing Map** with vessel tracking
✅ **Real-time Oceanographic Data** overlays
✅ **Marine Weather Conditions**
✅ **Fishing Hotspot Predictions**
✅ **User Location Tracking**
✅ **Trip Planning & Analytics**
✅ **Professional Dashboard**

## Backend Endpoints

- `/api/vessels/rec` - Recreational vessel data
- `/api/vessels/commercial` - Commercial vessel data
- `/api/weather` - Weather data
- `/api/tides` - Tidal information
- `/api/hotspots` - Fishing hotspot predictions

## Production Ready Features

- ✅ Unified branding and consistent UI
- ✅ Error boundaries and error handling
- ✅ Authentication system
- ✅ Analytics integration (Statsig)
- ✅ Responsive design
- ✅ TypeScript throughout
- ✅ Modern React patterns
- ✅ Production build optimization

The application is ready to run with all dependencies configured and production-ready features implemented.
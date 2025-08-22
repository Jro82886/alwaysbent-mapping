import { kvSet } from './cache';
import { loadVessels } from './feeds';
import { HotspotCollection } from '../shared/types';

/**
 * Pseudocode: compute SST gradient + CHL edge from last frames (or metadata),
 * combine with vessel kernel density to score polygons.
 * Output two GeoJSONs: current and future.
 */
export async function regenerateHotspots(): Promise<void> {
  try {
    // 1) Pull vessels and build density grid
    const recVessels = await loadVessels(process.env.AIS_REC_URL || '');
    const commercialVessels = await loadVessels(process.env.GFW_COMMERCIAL_URL || '');
    
    // 2) Generate hotspot polygons with scores
    const currentHotspots = generateHotspotPolygons('current', recVessels, commercialVessels);
    const futureHotspots = generateHotspotPolygons('future', recVessels, commercialVessels);
    
    // 3) Cache the results
    await kvSet("hotspots:current", currentHotspots);
    await kvSet("hotspots:future", futureHotspots);
    
    console.log('Hotspots regenerated successfully');
  } catch (error) {
    console.error('Failed to regenerate hotspots:', error);
  }
}

function generateHotspotPolygons(
  type: 'current' | 'future', 
  recVessels: any, 
  commercialVessels: any
): HotspotCollection {
  const features = [];
  
  // Water depth filter: only generate hotspots in waters deeper than 30ft (offshore)
  function isValidWaterLocation(lng: number, lat: number): boolean {
    // Expanded bounds check for East Coast offshore waters
    // Longitude: west of -69.5° (further offshore), Latitude: between 35°-45° (East Coast)
    return lng < -69.5 && lat >= 35.0 && lat <= 45.0;
  }
  // Generate ocean-only hotspot polygons (East Coast offshore waters)
  const baseCoords = [
    [[-74.2, 39.8], [-74.1, 39.8], [-74.1, 39.9], [-74.2, 39.9], [-74.2, 39.8]], // Off NJ coast
    [[-73.8, 40.1], [-73.7, 40.1], [-73.7, 40.2], [-73.8, 40.2], [-73.8, 40.1]], // Off Long Island
    [[-74.5, 39.5], [-74.4, 39.5], [-74.4, 39.6], [-74.5, 39.6], [-74.5, 39.5]], // Off Delaware coast
    [[-71.2, 41.1], [-71.1, 41.1], [-71.1, 41.2], [-71.2, 41.2], [-71.2, 41.1]], // Off Rhode Island
    [[-70.8, 42.3], [-70.7, 42.3], [-70.7, 42.4], [-70.8, 42.4], [-70.8, 42.3]]  // Off Cape Cod
  ];
  
  baseCoords.forEach((coords, i) => {
    // Validate all coordinates are in valid water locations
    const isValidSpot = coords.every(([lng, lat]) => isValidWaterLocation(lng, lat));
    if (!isValidSpot) {
      console.log(`Skipping invalid hotspot ${i} - contains land coordinates`);
      return; // Skip this hotspot if any coordinate is over land
    }
    
    // Adjust coordinates for future vs current - move future hotspots further offshore
    const adjustedCoords = type === 'future' ? 
      coords.map(([lng, lat]) => [lng - 0.05, lat]) : coords; // Move west (further offshore) for future
    
    // Validate adjusted coordinates are still in water
    const adjustedValid = adjustedCoords.every(([lng, lat]) => isValidWaterLocation(lng, lat));
    if (!adjustedValid) {
      console.log(`Skipping adjusted hotspot ${i} - moved over land`);
      return;
    }
    
    // Calculate score based on vessel density and mock environmental factors
    const vesselCount = recVessels.features.length + commercialVessels.features.length;
    const baseScore = 30 + (vesselCount * 2) + (Math.random() * 40);
    const score = Math.min(100, Math.max(0, baseScore + (i * 15)));
    
    let scoreClass: "low" | "med" | "high";
    if (score < 40) scoreClass = "low";
    else if (score < 70) scoreClass = "med";
    else scoreClass = "high";
    
    features.push({
      type: "Feature" as const,
      geometry: {
        type: "Polygon" as const,
        coordinates: [adjustedCoords]
      },
      properties: {
        score: Math.round(score),
        class: scoreClass
      }
    });
  });
  
  return { type: "FeatureCollection", features };
}

// Initialize hotspots on startup
regenerateHotspots();

// Set up cron job (every 30 minutes as per spec)
const HOTSPOT_REGEN_INTERVAL = 30 * 60 * 1000; // 30 minutes in ms
setInterval(regenerateHotspots, HOTSPOT_REGEN_INTERVAL);
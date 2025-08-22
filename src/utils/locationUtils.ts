// Safe location utilities with proper null checks and property normalization

export interface NormalizedLocation {
  latitude: number;
  longitude: number;
}

export interface LocationInput {
  lat?: number;
  lon?: number;
  latitude?: number;
  longitude?: number;
}

// Default fallback location (Gulf Stream area)
const DEFAULT_LOCATION = {
  latitude: 38.5,
  longitude: -74.0
};

/**
 * Safely normalize location object to consistent lat/lng properties
 */
export function normalizeLocation(location: LocationInput | null | undefined): NormalizedLocation {
  if (!location) {
    console.warn("Location is null/undefined, using default location");
    return DEFAULT_LOCATION;
  }

  // Extract coordinates with fallbacks
  const latitude = location.lat ?? location.latitude;
  const longitude = location.lon ?? location.longitude;

  // Validate coordinates exist and are numbers
  if (typeof latitude !== 'number' || typeof longitude !== 'number' || 
      isNaN(latitude) || isNaN(longitude)) {
    console.warn("Invalid coordinates in location:", location, "using default");
    return DEFAULT_LOCATION;
  }

  // Validate coordinate ranges
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    console.warn("Coordinates out of valid range:", { latitude, longitude }, "using default");
    return DEFAULT_LOCATION;
  }

  return { latitude, longitude };
}

/**
 * Create ArcGIS Point with safe coordinate handling
 */
export function createSafeArcGISPoint(location: LocationInput | null | undefined) {
  const normalized = normalizeLocation(location);
  
  // ArcGIS Point expects longitude, latitude order
  return {
    longitude: normalized.longitude,
    latitude: normalized.latitude,
    spatialReference: { wkid: 3857 } // Use Web Mercator for consistency
  };
}

/**
 * Create 100-mile AOI around location with safety checks
 */
export function createSafeAOI100mi(location: LocationInput | null | undefined) {
  const normalized = normalizeLocation(location);
  
  // 100 miles ≈ 0.9 degrees at mid-latitudes
  const buffer = 0.9;
  
  return {
    north: normalized.latitude + buffer,
    south: normalized.latitude - buffer,
    east: normalized.longitude + buffer,
    west: normalized.longitude - buffer
  };
}

/**
 * Check if location has valid coordinates
 */
export function hasValidCoordinates(location: any): boolean {
  if (!location) return false;
  
  const lat = location.lat ?? location.latitude;
  const lon = location.lon ?? location.longitude;
  
  return typeof lat === 'number' && typeof lon === 'number' && 
         !isNaN(lat) && !isNaN(lon) &&
         lat >= -90 && lat <= 90 && 
         lon >= -180 && lon <= 180;
}

/**
 * Safe coordinate display formatting
 */
export function formatCoordinates(location: LocationInput | null | undefined): string {
  if (!hasValidCoordinates(location)) {
    return 'N/A';
  }
  
  const normalized = normalizeLocation(location);
  const latDir = normalized.latitude >= 0 ? 'N' : 'S';
  const lonDir = normalized.longitude >= 0 ? 'E' : 'W';
  
  return `${Math.abs(normalized.latitude).toFixed(4)}°${latDir}, ${Math.abs(normalized.longitude).toFixed(4)}°${lonDir}`;
}
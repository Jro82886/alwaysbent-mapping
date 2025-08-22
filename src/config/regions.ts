// Regional fishing areas with standardized WGS84 bboxes
// Format: [minLon, minLat, maxLon, maxLat]

export interface FishingRegion {
  id: string;
  name: string;
  bbox: [number, number, number, number]; // WGS84 [minLon, minLat, maxLon, maxLat]
  description: string;
  center: [number, number]; // [lat, lon] for map centering
  zoom: number;
}

export const FISHING_REGIONS: Record<string, FishingRegion> = {
  MID_ATLANTIC: {
    id: 'mid-atlantic',
    name: 'Mid-Atlantic',
    bbox: [-76, 38, -72, 41],
    description: 'Primary fishing area from Virginia to New York',
    center: [39.5, -74],
    zoom: 8
  },
  
  NJ_SHELF: {
    id: 'nj-shelf',
    name: 'New Jersey Shelf',
    bbox: [-75.5, 38.5, -72.5, 40.5],
    description: 'Continental shelf off New Jersey coast',
    center: [39.5, -74],
    zoom: 9
  },
  
  HUDSON_LINDENKOHL: {
    id: 'hudson-lindenkohl',
    name: 'Hudson & Lindenkohl Canyons',
    bbox: [-73.9, 39.3, -72.7, 40.1],
    description: 'Deep water canyon fishing grounds',
    center: [39.7, -73.3],
    zoom: 10
  },
  
  HATTERAS_POINT: {
    id: 'hatteras-point',
    name: 'Hatteras Point',
    bbox: [-76.0, 34.8, -74.5, 35.9],
    description: 'Cape Hatteras fishing area',
    center: [35.35, -75.25],
    zoom: 9
  },
  
  DELAWARE_BAY: {
    id: 'delaware-bay',
    name: 'Delaware Bay',
    bbox: [-75.5, 38.5, -74.5, 39.5],
    description: 'Delaware Bay and approaches',
    center: [39, -75],
    zoom: 10
  }
};

export const DEFAULT_REGION = FISHING_REGIONS.MID_ATLANTIC;
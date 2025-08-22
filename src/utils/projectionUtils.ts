/**
 * Web Mercator projection utilities without ArcGIS dependencies
 */

const EARTH_RADIUS = 6378137; // WGS84 semi-major axis in meters

/**
 * Convert WGS84 coordinates to EPSG:3857 (Web Mercator)
 */
export function to3857(lon: number, lat: number): { x: number; y: number } {
  const x = lon * (Math.PI / 180) * EARTH_RADIUS;
  const y = Math.log(Math.tan((90 + lat) * Math.PI / 360)) * EARTH_RADIUS;
  return { x, y };
}

/**
 * Convert EPSG:3857 coordinates back to WGS84
 */
export function fromWebMercator(x: number, y: number): { lon: number; lat: number } {
  const lon = (x / EARTH_RADIUS) * (180 / Math.PI);
  const lat = (360 / Math.PI) * (Math.atan(Math.exp(y / EARTH_RADIUS)) - Math.PI / 4);
  return { lon, lat };
}

/**
 * Calculate Web Mercator bbox from center point and zoom
 */
export function calculateBbox(
  centerLon: number, 
  centerLat: number, 
  zoomLevel: number,
  width: number = 512,
  height: number = 512
): [number, number, number, number] {
  const center = to3857(centerLon, centerLat);
  const resolution = 156543.03392804097 / Math.pow(2, zoomLevel);
  const halfWidth = (width * resolution) / 2;
  const halfHeight = (height * resolution) / 2;
  
  return [
    center.x - halfWidth,  // xmin
    center.y - halfHeight, // ymin
    center.x + halfWidth,  // xmax
    center.y + halfHeight  // ymax
  ];
}

/**
 * Generate WMS URL in EPSG:3857
 */
export function wms3857(
  base: string, 
  layerName: string, 
  bbox3857: [number, number, number, number], 
  width: number, 
  height: number
): string {
  const [xmin, ymin, xmax, ymax] = bbox3857;
  return `${base}?service=WMS&request=GetMap&version=1.3.0&crs=EPSG:3857` +
         `&layers=${layerName}&styles=&format=image/png&transparent=TRUE` +
         `&bbox=${xmin},${ymin},${xmax},${ymax}&width=${width}&height=${height}`;
}
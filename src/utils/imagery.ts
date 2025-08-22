/**
 * Utility functions for imagery layer processing and tile generation
 */

export interface TileBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface ImageTileOptions {
  width: number;
  height: number;
  format: string;
  transparent: boolean;
  interpolation?: string;
}

/**
 * Builds an ArcGIS ImageServer exportImage URL for a tile
 */
export function buildExportImageUrl(
  baseUrl: string, 
  bbox: [number, number, number, number], 
  width: number, 
  height: number,
  options: Partial<ImageTileOptions> = {}
): string {
  // Clean the base URL - remove any proxy prefixes
  let cleanUrl = baseUrl;
  if (baseUrl.includes('url=')) {
    cleanUrl = decodeURIComponent(baseUrl.split('url=')[1]);
  }
  
  // Ensure URL ends with /exportImage
  if (!cleanUrl.includes('/exportImage')) {
    cleanUrl = cleanUrl.replace(/\/$/, '') + '/exportImage';
  }
  
  // Default options
  const opts = {
    width,
    height,
    format: 'png32',
    transparent: true,
    interpolation: 'RSP_BilinearInterpolation',
    ...options
  };

  // Build parameters
  const params = new URLSearchParams({
    f: 'image',
    format: opts.format,
    transparent: opts.transparent.toString(),
    bbox: bbox.join(','),
    bboxSR: '3857', // Web Mercator
    imageSR: '3857',
    size: `${opts.width},${opts.height}`,
    interpolation: opts.interpolation
  });

  return `${cleanUrl}?${params.toString()}`;
}

/**
 * Converts geographic bounds to Web Mercator (EPSG:3857)
 */
export function geographicToWebMercator(lng: number, lat: number): [number, number] {
  const x = lng * 20037508.34 / 180;
  const y = Math.log(Math.tan((90 + lat) * Math.PI / 360)) / (Math.PI / 180) * 20037508.34 / 180;
  return [x, y];
}

/**
 * Converts Web Mercator coordinates to geographic
 */
export function webMercatorToGeographic(x: number, y: number): [number, number] {
  const lng = x * 180 / 20037508.34;
  const lat = Math.atan(Math.exp(y * Math.PI / 20037508.34)) * 360 / Math.PI - 90;
  return [lng, lat];
}

/**
 * Calculates tile bounds in Web Mercator for given geographic bounds
 */
export function calculateTileBounds(
  geoBounds: [[number, number], [number, number]]
): [number, number, number, number] {
  const [[minLng, minLat], [maxLng, maxLat]] = geoBounds;
  
  const [minX, minY] = geographicToWebMercator(minLng, minLat);
  const [maxX, maxY] = geographicToWebMercator(maxLng, maxLat);
  
  return [minX, minY, maxX, maxY];
}
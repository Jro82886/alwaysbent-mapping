// Layer utilities with EPSG:3857 standardization
import { formatWMSTime, getWMSTimeParam } from './time';

export const EPSG_3857_CRS = 'EPSG:3857';
export const EPSG_4326_CRS = 'EPSG:4326';

// Standard WMS parameters for EPSG:3857
export const WMS_3857_PARAMS = {
  service: 'WMS',
  version: '1.3.0',
  request: 'GetMap',
  format: 'image/png',
  transparent: true,
  crs: EPSG_3857_CRS,
  width: 256,
  height: 256
};

export function buildWMSUrl(baseUrl: string, layerName: string, bbox: number[], options: {
  time?: string;
  styles?: string;
  opacity?: number;
} = {}): string {
  const params = new URLSearchParams({
    ...WMS_3857_PARAMS,
    layers: layerName,
    bbox: bbox.join(','),
    styles: options.styles || '',
    ...(options.time && { time: getWMSTimeParam(options.time) })
  });
  
  return `${baseUrl}?${params.toString()}`;
}

// Convert WGS84 bbox to Web Mercator (EPSG:3857)
export function transformBboxTo3857(bbox: [number, number, number, number]): [number, number, number, number] {
  const [west, south, east, north] = bbox;
  
  // Web Mercator transformation (simplified)
  const toWebMercator = (lon: number, lat: number) => {
    const x = lon * 20037508.34 / 180;
    let y = Math.log(Math.tan((90 + lat) * Math.PI / 360)) / (Math.PI / 180);
    y = y * 20037508.34 / 180;
    return [x, y];
  };
  
  const [minX, minY] = toWebMercator(west, south);
  const [maxX, maxY] = toWebMercator(east, north);
  
  return [minX, minY, maxX, maxY];
}
): string {
  const params = new URLSearchParams({
    service: 'WMS',
    version: '1.3.0',
    request: 'GetMap',
    layers: layerName,
    styles: '',
    format: 'image/png',
    transparent: 'true',
    crs: 'EPSG:3857',
    bbox: bbox.join(','),
    width: width.toString(),
    height: height.toString()
  });

  if (time) {
    params.set('time', time);
  }

  return `${baseUrl}?${params.toString()}`;
}

/**
 * Filter layers by visibility
 */
export function getVisibleLayers(layers: LayerSpec[]): LayerSpec[] {
  return layers.filter(layer => layer.options.visible);
}

/**
 * Get layers by type
 */
export function getLayersByType(layers: LayerSpec[], kind: 'wms' | 'geojson'): LayerSpec[] {
  return layers.filter(layer => layer.kind === kind);
}
import L from 'leaflet';

// Standardized EPSG:3857 map configuration
export const createStandardizedMap = (container: HTMLElement, options: {
  center: [number, number];
  zoom: number;
}) => {
  const map = L.map(container, {
    crs: L.CRS.EPSG3857, // Web Mercator - critical for layer alignment
    zoomControl: false,
    preferCanvas: true,
    ...options
  });

  // Esri Ocean basemap (native 3857)
  const basemap = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
    {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 13,
      tileSize: 256
    }
  );
  basemap.addTo(map);

  return map;
};

// Standardized WMS options for EPSG:3857
export const createWMSOptions = (layers: string, opacity = 0.7) => ({
  layers,
  format: 'image/png',
  transparent: true,
  version: '1.3.0', // Use 1.3.0 to avoid axis-order issues
  crs: L.CRS.EPSG3857, // Critical: request 3857 tiles
  tileSize: 256, // Match server tile size
  opacity
});

// Add standardized WMS layer
export const addWMSLayer = (
  map: L.Map, 
  url: string, 
  layerName: string, 
  opacity = 0.7
) => {
  const wmsOptions = createWMSOptions(layerName, opacity);
  const layer = L.tileLayer.wms(url, wmsOptions);
  layer.addTo(map);
  return layer;
};

// Common WMS endpoints
export const WMS_ENDPOINTS = {
  RUTGERS: 'https://tds.marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his',
  NOAA: 'https://coastwatch.pfeg.noaa.gov/erddap/wms'
};
import { LayerSpec } from './comprehensive-layer-specs';
import { WMS_ENDPOINTS } from './wms-endpoints';

// Legacy oceanographic overlays (using Supabase proxy)
export const LAYER_SST: LayerSpec = { 
  id: "sst", 
  kind: "wms", 
  title: "Sea Surface Temp", 
  url: import.meta.env.VITE_SST_WMS!, 
  visible: false 
};

export const LAYER_CHLORO: LayerSpec = { 
  id: "chloro", 
  kind: "wms", 
  title: "Chlorophyll", 
  url: import.meta.env.VITE_CHLORO_WMS!, 
  visible: false 
};

export const LAYER_CURRENTS: LayerSpec = { 
  id: "currents", 
  kind: "wms", 
  title: "Surface Currents", 
  url: import.meta.env.VITE_CURRENTS_WMS!, 
  visible: false 
};

export const LAYER_WIND: LayerSpec = { 
  id: "wind", 
  kind: "wms", 
  title: "Wind Vectors", 
  url: import.meta.env.VITE_WIND_WMS!, 
  visible: false 
};

// Direct WMS endpoints
export const RUTGERS_SST = WMS_ENDPOINTS.RUTGERS_SST;
export const RUTGERS_CHLORO = WMS_ENDPOINTS.RUTGERS_CHLORO;
export const NOAA_SST = WMS_ENDPOINTS.NOAA_SST;
export const NOAA_CHLORO = WMS_ENDPOINTS.NOAA_CHLORO;
export const NOAA_RTOFS = WMS_ENDPOINTS.NOAA_RTOFS;
export const NOAA_HYCOM = WMS_ENDPOINTS.NOAA_HYCOM;
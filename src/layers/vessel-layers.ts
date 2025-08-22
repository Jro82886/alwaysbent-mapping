import { LayerSpec } from './comprehensive-layer-specs';

// Vessel tracking layers
export const LAYER_AIS: LayerSpec = { 
  id: "ais", 
  kind: "geojson", 
  title: "AIS Hub Vessels", 
  url: import.meta.env.VITE_AIS_MOCK_URL!, 
  visible: false
};

export const LAYER_GFW: LayerSpec = { 
  id: "gfw", 
  kind: "geojson", 
  title: "Global Fishing Watch", 
  url: import.meta.env.VITE_GFW_API!, 
  visible: false 
};

// Combine all vessel layers
export const VESSEL_LAYERS: LayerSpec[] = [
  LAYER_AIS,
  LAYER_GFW
];
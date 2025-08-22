import { LayerSpec } from './comprehensive-layer-specs';

// Direct WMS endpoints from Rutgers and NOAA
export const WMS_ENDPOINTS = {
  // Rutgers University Marine & Coastal Sciences
  RUTGERS_SST: {
    id: "rutgers-sst",
    kind: "wms" as const,
    title: "Rutgers Gulf Stream SST",
    url: import.meta.env.VITE_RUTGERS_SST_WMS!,
    layers: "sst",
    format: "image/png",
    transparent: true,
    visible: false
  },
  
  RUTGERS_CHLORO: {
    id: "rutgers-chloro", 
    kind: "wms" as const,
    title: "Rutgers Chlorophyll",
    url: import.meta.env.VITE_RUTGERS_CHLORO_WMS!,
    layers: "chl",
    format: "image/png", 
    transparent: true,
    visible: false
  },

  // NOAA CoastWatch
  NOAA_SST: {
    id: "noaa-sst",
    kind: "wms" as const, 
    title: "NOAA CoastWatch SST",
    url: import.meta.env.VITE_NOAA_SST_WMS!,
    layers: "analysed_sst",
    format: "image/png",
    transparent: true,
    visible: false
  },

  NOAA_CHLORO: {
    id: "noaa-chloro",
    kind: "wms" as const,
    title: "NOAA Chlorophyll", 
    url: import.meta.env.VITE_NOAA_CHLORO_WMS!,
    layers: "chlor_a",
    format: "image/png",
    transparent: true, 
    visible: false
  },

  // NOAA Forecast Models
  NOAA_RTOFS: {
    id: "noaa-rtofs",
    kind: "wms" as const,
    title: "NOAA RTOFS Forecast",
    url: import.meta.env.VITE_NOAA_RTOFS_WMS!,
    layers: "temperature",
    format: "image/png",
    transparent: true,
    visible: false
  },

  NOAA_HYCOM: {
    id: "noaa-hycom", 
    kind: "wms" as const,
    title: "NOAA HYCOM",
    url: import.meta.env.VITE_NOAA_HYCOM_WMS!,
    layers: "water_temp",
    format: "image/png",
    transparent: true,
    visible: false
  }
} as const;

export const WMS_LAYER_SPECS: LayerSpec[] = Object.values(WMS_ENDPOINTS);
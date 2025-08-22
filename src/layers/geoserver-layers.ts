export const GEOSERVER_WMS_BASE =
  import.meta.env.VITE_GEOSERVER_WMS_BASE || "http://localhost:8080/geoserver/wms";

export const GS_WORKSPACE = "alwaysbent";
export const GS_LAYERS = {
  rutgersChl:         `${GS_WORKSPACE}:chlor_a`,
  rutgersSst:         `${GS_WORKSPACE}:sst`,
  coastwatchMurSst:   `${GS_WORKSPACE}:analysed_sst`,
  coastwatchChl:      `${GS_WORKSPACE}:chlorophyll`,
  rtofsSst:           `${GS_WORKSPACE}:sea_surface_temperature`,
} as const;

export const WMS_3857_DEFAULTS = {
  format: "image/png",
  transparent: true,
  version: "1.3.0",
  crs: (L as any).CRS.EPSG3857,
  tileSize: 256,
} as const;
export const GEOSERVER_LAYERS = {
  // Rutgers SST
  sst: {
    name: "alwaysbent:sst",
    title: "Sea Surface Temperature (Rutgers)",
    opacity: 0.9,
    category: "temperature"
  },
  
  // Rutgers Chlorophyll
  chlor_a: {
    name: "alwaysbent:chlor_a", 
    title: "Chlorophyll-a (Rutgers)",
    opacity: 0.8,
    category: "biology"
  },
  
  // CoastWatch MUR SST
  analysed_sst: {
    name: "alwaysbent:analysed_sst",
    title: "Analyzed SST (CoastWatch MUR)",
    opacity: 0.75,
    category: "temperature"
  },
  
  // CoastWatch Chlorophyll
  chlorophyll: {
    name: "alwaysbent:chlorophyll",
    title: "Chlorophyll (CoastWatch)",
    opacity: 0.75,
    category: "biology"
  },
  
  // RTOFS SST
  sea_surface_temperature: {
    name: "alwaysbent:sea_surface_temperature",
    title: "Sea Surface Temperature (RTOFS)",
    opacity: 0.6,
    category: "temperature"
  }
};

export const GEOSERVER_ENDPOINTS = Object.entries(GEOSERVER_LAYERS).map(([key, layer]) => ({
  url: GEOSERVER_WMS_BASE,
  layers: layer.name,
  title: layer.title,
  category: layer.category,
  opacity: layer.opacity
}));
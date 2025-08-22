// Live-layer specifications for ABFI
export type LayerSpec = {
  id: string;
  kind: "wms" | "geojson" | "imagery";
  title: string;
  visible: boolean;
  opacity?: number;
  url: string;
  wms?: { layer: string; time?: string; styles?: string };
  token?: string; // optional token for private services
};

const API = import.meta.env.VITE_API_BASE || "https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1";

/** 1) Sea Surface Temperature (Rutgers THREDDS WMS, proxied) */
export const LAYER_SST: LayerSpec = {
  id: "sst",
  kind: "wms",
  title: "Sea Surface Temp (SST)",
  visible: false,
  opacity: 0.75,
  url:
    `${API}/api/wms/get?url=` +
    encodeURIComponent(
      "https://marine.rutgers.edu/thredds/wms/regions/gulfstream/sst.nc?service=WMS&request=GetMap&version=1.3.0"
    ),
  wms: { layer: "sst" }
};

/** 2) Chlorophyll (NOAA CoastWatch ERDDAP WMS, proxied) */
export const LAYER_CHL: LayerSpec = {
  id: "chl",
  kind: "wms",
  title: "Chlorophyll (CHL)",
  visible: false,
  opacity: 0.70,
  url:
    `${API}/api/wms/get?url=` +
    encodeURIComponent(
      "https://coastwatch.pfeg.noaa.gov/erddap/wms/erdMH1chlamday?service=WMS&request=GetMap&version=1.3.0"
    ),
  wms: { layer: "chlor_a" }
};

/** 3) Commercial vessels (Global Fishing Watch → backend proxy → GeoJSON) */
export const LAYER_GFW_VESSELS: LayerSpec = {
  id: "gfw-vessels",
  kind: "geojson",
  title: "Commercial Vessels (GFW)",
  visible: false,
  url: `${API}/api/gfw/vessels?bbox=${encodeURIComponent("-76,36,-69,41.5")}`
};

/** 4) Recreational vessels (AIS Hub → backend proxy → GeoJSON) */
export const LAYER_AIS_REC: LayerSpec = {
  id: "ais-rec",
  kind: "geojson",
  title: "Recreational Vessels (AIS Hub)",
  visible: false,
  url: `${API}/api/ais/recreational`
};

/** 5) Edges (AI output) */
export const LAYER_EDGES: LayerSpec = {
  id: "edges",
  kind: "geojson",
  title: "Temp/Chl Edges",
  visible: false,
  url: `${API}/api/ai/edges/latest`
};

/** 6) Hotspots (AI output) */
export const LAYER_HOTSPOTS: LayerSpec = {
  id: "hotspots",
  kind: "geojson",
  title: "Hotspots (AI)",
  visible: false,
  url: `${API}/api/hotspots/current.geojson`
};

/** 7) Bathymetry Imagery (ArcGIS ImageServer direct access) */
export const LAYER_BATHY_IMAGERY: LayerSpec = {
  id: "bathy-imagery",
  kind: "imagery",
  title: "Bathymetry (Imagery)",
  visible: false,
  opacity: 0.8,
  url: import.meta.env.VITE_BATHY_IMAGE_URL || "https://services.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer"
};

/** 8) Satellite Optical Imagery (Direct access) */
export const LAYER_SAT_OPTICAL: LayerSpec = {
  id: "sat-optical",
  kind: "imagery",
  title: "Satellite (Optical)",
  visible: false,
  opacity: 0.9,
  url: import.meta.env.VITE_SAT_OPTICAL_URL || "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
};

/** 9) Satellite SAR Imagery */
export const LAYER_SAT_SAR: LayerSpec = {
  id: "sat-sar",
  kind: "imagery",
  title: "Satellite (SAR)",
  visible: false,
  opacity: 0.9,
  url: import.meta.env.VITE_SAR_WMS || ""
};

export const LAYER_BATHY_PUBLIC: LayerSpec = {
  id: "bathy-public",
  kind: "wms",
  title: "Bathymetry (GEBCO Shaded Relief)",
  url: import.meta.env.VITE_BATHY_PUBLIC_WMS || "https://wms.gebco.net/mapserv?",
  visible: false,
  opacity: 0.8,
  wms: { layer: "gebco_latest" }
};

export const LAYER_BATHY_CONTOURS: LayerSpec = {
  id: "bathy-contours",
  kind: "wms",
  title: "Bathymetry Contours (GEBCO)",
  url: import.meta.env.VITE_BATHY_PUBLIC_CONTOURS || "https://wms.gebco.net/data/gebco_contours/ows?",
  visible: false,
  opacity: 1.0,
  wms: { layer: "gebco_contours" }
};

export const LAYER_BATHY_AMENTUM: LayerSpec = {
  id: "bathy-amentum",
  kind: "imagery",
  title: "Bathymetry (Amentum High-Res)",
  url: import.meta.env.VITE_BATHY_AMENTUM_IMAGESERVER || "",
  token: import.meta.env.VITE_BATHY_AMENTUM_TOKEN || "",
  visible: false,
  opacity: 0.9
};

export const BATHY_LAYERS: LayerSpec[] = [
  LAYER_BATHY_PUBLIC,
  LAYER_BATHY_CONTOURS,
  LAYER_BATHY_AMENTUM
];
export const ALL_LAYERS: LayerSpec[] = [
  LAYER_SST,
  LAYER_CHL,
  LAYER_GFW_VESSELS,
  LAYER_AIS_REC,
  LAYER_EDGES,
  LAYER_HOTSPOTS,
  LAYER_BATHY_IMAGERY,
  LAYER_SAT_OPTICAL,
  LAYER_SAT_SAR,
  ...BATHY_LAYERS
];
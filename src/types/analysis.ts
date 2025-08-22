// Analysis types for fishing intelligence

export type BBox4326 = [number, number, number, number];

export type HotspotReportResponse = {
  ok: true;
  meta: {
    region: string;
    bbox: BBox4326;
    baseDate: string;
    horizons: number[];
    units: {
      temp: "°C" | "°F";
      chl: "mg/m³";
      speed: "m/s" | "kt";
      depth: "m";
    };
  };
  today?: DayAnalysis;
  forecast?: DayAnalysis[];
};

export type DayAnalysis = {
  dayOffset: number;
  score: number;
  headline: string;
  summary: string;
  metrics: {
    sstFrontStrength: number;
    chlEdgeStrength: number;
    frontConfluence: number;
    thermoclineProxy: number;
    windContext: {
      regime: "upwelling" | "downwelling" | "neutral";
      mean: { speed: number; dirDeg: number };
      risk: ("gale" | "swell" | "cross-wind")[];
    };
    bathymetryAlignment: number;
    vesselSignal?: {
      commercialCount?: number;
      recCount?: number;
      clusteringIndex?: number;
      note?: string;
    };
    dataQuality: {
      cloudCoverPct?: number;
      dataAgeHours?: number;
      gaps: string[];
    };
  };
  callsToAction: {
    primeWindows: string[];
    tactics: string[];
  };
  overlays?: {
    fronts?: GeoJSON.FeatureCollection;
    targetZones?: GeoJSON.FeatureCollection;
    notes?: GeoJSON.FeatureCollection;
  };
  hotspots?: {
    used: boolean;
    count?: number;
    note?: string;
  };
};

export type OceanDataPoint = {
  point?: [number, number];
  bbox?: BBox4326;
  date: string;
  data: {
    sst?: { value: number; units: string; source: string };
    chlor_a?: { value: number; units: string; source: string };
    bathy?: { value: number; units: string; source: string };
    wind?: { speed: number; dir: number; units: string; source: string };
    currents?: { u: number; v: number; units: string; source: string };
    salinity?: { value: number; units: string; source: string };
    wave_height?: { value: number; units: string; source: string };
  };
};
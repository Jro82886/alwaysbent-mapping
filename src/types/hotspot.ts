export type HotspotFeature = {
  type: "Feature";
  geometry: { type: "Polygon" | "Point"; coordinates: any };
  properties: {
    score: number;           // 0..100 overall
    sst_grad?: number;       // normalized 0..1
    sst_band?: number;       // 0..1 (in-window bonus)
    chl_grad?: number;       // 0..1
    chl_band?: number;       // 0..1
    edge_align?: number;     // 0..1
    vessel_rec?: number;     // 0..1
    vessel_com?: number;     // 0..1
    wind_penalty?: number;   // 0..1
    wave_penalty?: number;   // 0..1
    ts?: string;             // ISO time of evaluation
    src?: string;            // "env-v1" or similar
  };
};

export type HotspotFC = { 
  type: "FeatureCollection"; 
  features: HotspotFeature[] 
};
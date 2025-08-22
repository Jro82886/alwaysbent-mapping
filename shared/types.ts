export type WmsSource = {
  id: "sst_masked"|"sst_unmasked"|"chl_masked"|"chl_unmasked";
  capsUrl: string;
  layerName: string;   // e.g., "sst" or "chlor_a"
  title: string;
};

export type UserPrefs = {
  activeLayerId: string;
  opacity: number; // 0..1
  timeIdx: number; // 0..9
  extent: [number,number,number,number];
};

export type VesselFeature = {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: {
    id: string;
    name: string;
    type: "rec"|"trawler"|"longliner"|string;
    timestamp: string;
  };
};

export type VesselCollection = {
  type: "FeatureCollection";
  features: VesselFeature[];
};

export type HotspotFeature = {
  type: "Feature";
  geometry: {
    type: "Polygon";
    coordinates: number[][][];
  };
  properties: {
    score: number; // 0-100
    class: "low"|"med"|"high";
  };
};

export type HotspotCollection = {
  type: "FeatureCollection";
  features: HotspotFeature[];
};
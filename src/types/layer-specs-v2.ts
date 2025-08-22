export type Variant = { id: string; label: string };
export type FrameProvider = (variantId: string) => Promise<Date[]>;

export interface UILayerSpecV2 {
  key: string;
  group: "Environmental" | "Vessels" | "Intelligence" | "Reports & Community" | "Tools";
  order: number;
  label: string;
  defaultOn?: boolean;
  hasOpacity?: boolean;

  timeModel: {
    enabled: boolean;
    autoCycle?: boolean;
    maxFrames?: number;
    variants?: Variant[];
    getFrames: FrameProvider;
    initialVariantId?: string;
  };

  edge?: {
    enabled: boolean;
    label: string;
    compute: (opts: {variantId: string; time: Date}) => Promise<GeoJSON.LineString>;
    overview: (opts: {variantId: string; time: Date}) => Promise<EdgeOverviewData>;
  };
}

export interface EdgeOverviewData {
  gradientMax: string;
  edgeLengthNm: string;
  region: string;
  notes?: string;
}
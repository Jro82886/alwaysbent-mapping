export interface LayerSpec {
  kind: "wms" | "geojson";
  title: string;
  capsUrl?: string; // For WMS layers
  url?: string; // For GeoJSON layers
  layerName?: string; // For WMS layers
  options: {
    visible: boolean;
    opacity?: number;
    outFields?: string[];
  };
}

export interface WMSLayerSpec extends LayerSpec {
  kind: "wms";
  capsUrl: string;
  layerName: string;
}

export interface GeoJSONLayerSpec extends LayerSpec {
  kind: "geojson";
  url: string;
}
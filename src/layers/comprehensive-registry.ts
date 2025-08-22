import { GEOSERVER_WMS_BASE, GS_LAYERS, WMS_3857_DEFAULTS } from "@/layers/geoserver-layers";

export type LayerKey = "sst" | "chl" | "murSst" | "cwChl" | "rtofs" | "hotspots" | "vessels" | "weather";

export interface LayerRecord {
  key: LayerKey;
  title: string;
  type: "wms" | "feature" | "tile" | "arcgis";
  zIndex: number;
  defaultOpacity: number;
  color: string;
  category: "oceanographic" | "biological" | "vessels" | "weather";
  build: (map: L.Map) => L.Layer;
  setTime?: (layer: L.Layer, iso: string) => void;
  isLive?: boolean;
}

const buildWms = (layerName: string, opacity: number, zIndex: number) => (map: L.Map) => {
  const layer = L.tileLayer.wms(GEOSERVER_WMS_BASE, {
    ...WMS_3857_DEFAULTS,
    layers: layerName,
    opacity,
  });
  (layer as any).setZIndex?.(zIndex);
  return layer;
};

export const COMPREHENSIVE_REGISTRY: Record<LayerKey, LayerRecord> = {
  // Oceanographic layers (GeoServer reprojected)
  sst: {
    key: "sst",
    title: "SST (Rutgers)",
    type: "wms",
    zIndex: 210,
    defaultOpacity: 0.9,
    color: "#ff6b35",
    category: "oceanographic",
    build: buildWms(GS_LAYERS.rutgersSst, 0.9, 210),
    setTime: (l, iso) => (l as any).setParams?.({ TIME: iso })
  },
  murSst: {
    key: "murSst", 
    title: "SST (CoastWatch MUR)",
    type: "wms",
    zIndex: 200,
    defaultOpacity: 0.7,
    color: "#e74c3c",
    category: "oceanographic",
    build: buildWms(GS_LAYERS.coastwatchMurSst, 0.7, 200),
    setTime: (l, iso) => (l as any).setParams?.({ TIME: iso })
  },
  rtofs: {
    key: "rtofs",
    title: "RTOFS SST (Forecast)",
    type: "wms", 
    zIndex: 230,
    defaultOpacity: 0.6,
    color: "#f39c12",
    category: "oceanographic",
    build: buildWms(GS_LAYERS.rtofsSst, 0.6, 230),
    setTime: (l, iso) => (l as any).setParams?.({ TIME: iso })
  },
  // Biological layers
  chl: {
    key: "chl",
    title: "Chlorophyll (Rutgers)",
    type: "wms",
    zIndex: 220, 
    defaultOpacity: 0.8,
    color: "#27ae60",
    category: "biological",
    build: buildWms(GS_LAYERS.rutgersChl, 0.8, 220),
    setTime: (l, iso) => (l as any).setParams?.({ TIME: iso })
  },
  cwChl: {
    key: "cwChl",
    title: "Chl (CoastWatch)",
    type: "wms",
    zIndex: 205,
    defaultOpacity: 0.7,
    color: "#2ecc71",
    category: "biological", 
    build: buildWms(GS_LAYERS.coastwatchChl, 0.7, 205),
    setTime: (l, iso) => (l as any).setParams?.({ TIME: iso })
  },
  // Feature layers (ArcGIS native EPSG:3857)
  hotspots: {
    key: "hotspots",
    title: "Hotspots (ArcGIS)",
    type: "arcgis",
    zIndex: 300,
    defaultOpacity: 0.9,
    color: "#9b59b6",
    category: "biological",
    build: (map) => {
      // Placeholder - replace with actual ArcGIS layer
      return L.layerGroup();
    }
  },
  vessels: {
    key: "vessels", 
    title: "Vessel Traffic",
    type: "feature",
    zIndex: 350,
    defaultOpacity: 1.0,
    color: "#3498db",
    category: "vessels",
    isLive: true,
    build: (map) => {
      // Placeholder - replace with vessel layer
      return L.layerGroup();
    }
  },
  weather: {
    key: "weather",
    title: "Weather Overlay", 
    type: "tile",
    zIndex: 250,
    defaultOpacity: 0.6,
    color: "#95a5a6",
    category: "weather",
    build: (map) => {
      // Placeholder - replace with weather layer
      return L.layerGroup();
    }
  }
};

export class ComprehensiveLayerManager {
  private map: L.Map;
  private live = new Map<LayerKey, L.Layer>();
  
  constructor(map: L.Map) { 
    this.map = map; 
  }

  enable(key: LayerKey) {
    if (this.live.has(key)) return;
    const rec = COMPREHENSIVE_REGISTRY[key];
    const layer = rec.build(this.map);
    if ((layer as any).bringToFront) (layer as any).bringToFront();
    layer.addTo(this.map);
    this.live.set(key, layer);
  }

  disable(key: LayerKey) {
    const layer = this.live.get(key);
    if (!layer) return;
    this.map.removeLayer(layer);
    this.live.delete(key);
  }

  setOpacity(key: LayerKey, opacity: number) {
    const layer = this.live.get(key);
    if (!layer) return;
    (layer as any).setOpacity?.(opacity);
  }

  setTime(key: LayerKey, iso: string) {
    const rec = COMPREHENSIVE_REGISTRY[key];
    const layer = this.live.get(key);
    rec?.setTime?.(layer as any, iso);
  }

  isEnabled(key: LayerKey) { 
    return this.live.has(key); 
  }

  getAllByCategory(category: string) {
    return Object.values(COMPREHENSIVE_REGISTRY).filter(r => r.category === category);
  }
}
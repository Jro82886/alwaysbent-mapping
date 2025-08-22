import { GEOSERVER_WMS_BASE, WMS_3857_DEFAULTS } from "@/layers/geoserver-layers";

export type LayerKey = "sst" | "chl" | "murSst" | "cwChl" | "rtofs" | "hotspots";

type LayerRecord = {
  key: LayerKey; 
  title: string; 
  zIndex: number; 
  defaultOpacity: number;
  build: (map: L.Map) => L.Layer; 
  setTime?: (layer: L.Layer, iso: string) => void;
};

const GS_LAYERS = {
  rutgersSst: "alwaysbent:sst",
  rutgersChl: "alwaysbent:chlor_a", 
  coastwatchMurSst: "alwaysbent:analysed_sst",
  coastwatchChl: "alwaysbent:chlorophyll",
  rtofsSst: "alwaysbent:sea_surface_temperature",
} as const;

const wms = (layerName: string, opacity: number, z: number) => (map: L.Map) => {
  const l = (L as any).tileLayer.wms(GEOSERVER_WMS_BASE, { 
    ...WMS_3857_DEFAULTS, 
    layers: layerName, 
    opacity,
    crs: (L as any).CRS.EPSG3857
  });
  (l as any).setZIndex?.(z);
  return l;
};

export const LAYERS: Record<LayerKey, LayerRecord> = {
  sst: { 
    key: "sst", 
    title: "SST (Rutgers)", 
    zIndex: 210, 
    defaultOpacity: 0.9, 
    build: wms(GS_LAYERS.rutgersSst, 0.9, 210),
    setTime: (l, iso) => (l as any).setParams?.({ TIME: iso })
  },
  chl: { 
    key: "chl", 
    title: "Chlorophyll (Rutgers)", 
    zIndex: 220, 
    defaultOpacity: 0.8, 
    build: wms(GS_LAYERS.rutgersChl, 0.8, 220),
    setTime: (l, iso) => (l as any).setParams?.({ TIME: iso })
  },
  murSst: { 
    key: "murSst", 
    title: "SST (CoastWatch MUR)", 
    zIndex: 200, 
    defaultOpacity: 0.7, 
    build: wms(GS_LAYERS.coastwatchMurSst, 0.7, 200) 
  },
  cwChl: { 
    key: "cwChl", 
    title: "Chl (CoastWatch)", 
    zIndex: 205, 
    defaultOpacity: 0.7, 
    build: wms(GS_LAYERS.coastwatchChl, 0.7, 205) 
  },
  rtofs: { 
    key: "rtofs", 
    title: "RTOFS SST (Forecast)", 
    zIndex: 230, 
    defaultOpacity: 0.6, 
    build: wms(GS_LAYERS.rtofsSst, 0.6, 230) 
  },
  hotspots: {
    key: "hotspots", 
    title: "Hotspots (ArcGIS)", 
    zIndex: 300, 
    defaultOpacity: 0.9,
    build: (map: L.Map) => {
      const url = import.meta.env.VITE_ARCGIS_HOTSPOTS_URL;
      const lyr = (L as any).esri?.imageMapLayer({ url, opacity: 0.9 }) || (L as any).layerGroup();
      (lyr as any).setZIndex?.(300);
      return lyr;
    }
  }
};

export class LayerManager {
  private live = new Map<LayerKey, L.Layer>();

  constructor(private map: L.Map) {}

  enable(k: LayerKey) { 
    if (this.live.has(k)) return; 
    const l = LAYERS[k].build(this.map); 
    l.addTo(this.map); 
    this.live.set(k, l); 
  }

  disable(k: LayerKey) { 
    const l = this.live.get(k); 
    if (!l) return; 
    this.map.removeLayer(l); 
    this.live.delete(k); 
  }

  setOpacity(k: LayerKey, v: number) { 
    const l = this.live.get(k);
    if (l && (l as any).setOpacity) {
      (l as any).setOpacity(v);
    }
  }

  setTime(k: LayerKey, iso: string) { 
    const r = LAYERS[k]; 
    const l = this.live.get(k); 
    if (r?.setTime && l) {
      r.setTime(l, iso); 
    }
  }
}
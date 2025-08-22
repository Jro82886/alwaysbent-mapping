export type LayerKind = "wms" | "geojson" | "imagery";

export interface LayerSpec {
  id: string;
  kind: LayerKind;
  title: string;
  url: string;
  visible: boolean;
  opacity?: number;
  token?: string;
}

// Bathymetry layers
export const LAYER_BATHY_PUBLIC: LayerSpec = {
  id: "bathy-public",
  kind: "wms",
  title: "Bathymetry (GEBCO Shaded Relief)",
  url: import.meta.env.VITE_BATHY_PUBLIC_WMS!,
  visible: false, 
  opacity: 0.8
};

export const LAYER_BATHY_CONTOURS: LayerSpec = {
  id: "bathy-contours",
  kind: "wms",
  title: "Bathymetry Contours (GEBCO)",
  url: import.meta.env.VITE_BATHY_PUBLIC_CONTOURS!,
  visible: false, 
  opacity: 1.0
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
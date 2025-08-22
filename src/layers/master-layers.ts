// Master layer export combining all layer types
import { LayerSpec, LAYER_BATHY_PUBLIC, LAYER_BATHY_CONTOURS, LAYER_BATHY_AMENTUM } from './comprehensive-layer-specs';
import { LAYER_SST, LAYER_CHLORO, LAYER_CURRENTS, LAYER_WIND } from './oceanographic-layers';
import { LAYER_AIS, LAYER_GFW } from './vessel-layers';

export const ALL_LAYERS: LayerSpec[] = [
  LAYER_BATHY_PUBLIC,
  LAYER_BATHY_CONTOURS,
  LAYER_BATHY_AMENTUM,
  LAYER_SST, 
  LAYER_CHLORO, 
  LAYER_CURRENTS, 
  LAYER_WIND,
  LAYER_AIS, 
  LAYER_GFW
];

export const BATHYMETRY_LAYERS = [
  LAYER_BATHY_PUBLIC,
  LAYER_BATHY_CONTOURS,
  LAYER_BATHY_AMENTUM
];

export const OCEANOGRAPHIC_LAYERS = [
  LAYER_SST,
  LAYER_CHLORO,
  LAYER_CURRENTS,
  LAYER_WIND
];

export const VESSEL_LAYERS = [
  LAYER_AIS,
  LAYER_GFW
];
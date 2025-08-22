// Ocean Conditions Layer Registry

export interface OceanLayer {
  id: string;
  title: string;
  endpoint: string;
  supportsEPSG3857: boolean;
  defaultOpacity: number;
  zIndex: number;
  type: 'wms' | 'imageserver';
  layers?: string;
  format?: string;
}

export const OCEAN_CONDITIONS_LAYERS: OceanLayer[] = [
  {
    id: 'sst',
    title: 'Sea Surface Temperature',
    endpoint: 'https://coastwatch.pfeg.noaa.gov/erddap/wms/jplMURSST41/request',
    supportsEPSG3857: true,
    defaultOpacity: 0.7,
    zIndex: 10,
    type: 'wms',
    layers: 'analysed_sst',
    format: 'image/png'
  },
  {
    id: 'chlor_a',
    title: 'Chlorophyll-a',
    endpoint: 'https://coastwatch.pfeg.noaa.gov/erddap/wms/erdMH1chla1day/request',
    supportsEPSG3857: true,
    defaultOpacity: 0.7,
    zIndex: 11,
    type: 'wms',
    layers: 'chlorophyll',
    format: 'image/png'
  },
  {
    id: 'bathymetry',
    title: 'Bathymetry',
    endpoint: 'https://services.arcgisonline.com/arcgis/rest/services/Ocean/World_Ocean_Base/MapServer',
    supportsEPSG3857: true,
    defaultOpacity: 0.6,
    zIndex: 5,
    type: 'imageserver'
  },
  {
    id: 'wind',
    title: 'Wind Speed/Direction',
    endpoint: 'https://nomads.ncep.noaa.gov/cgi-bin/pgrb2_svc/pgrb2_0p25.pl',
    supportsEPSG3857: false,
    defaultOpacity: 0.7,
    zIndex: 15,
    type: 'wms'
  },
  {
    id: 'currents',
    title: 'Ocean Currents',
    endpoint: 'https://tds.marine.rutgers.edu/thredds/wms/roms/espresso/2013_da/his_Best/ESPRESSO_Real-Time_v2_History_Best',
    supportsEPSG3857: false,
    defaultOpacity: 0.7,
    zIndex: 12,
    type: 'wms'
  },
  {
    id: 'salinity',
    title: 'Salinity',
    endpoint: 'https://tds.marine.rutgers.edu/thredds/wms/roms/espresso/2013_da/his_Best/ESPRESSO_Real-Time_v2_History_Best',
    supportsEPSG3857: false,
    defaultOpacity: 0.7,
    zIndex: 13,
    type: 'wms'
  },
  {
    id: 'waves',
    title: 'Wave Height',
    endpoint: 'https://polar.ncep.noaa.gov/waves/viewer.shtml',
    supportsEPSG3857: false,
    defaultOpacity: 0.7,
    zIndex: 14,
    type: 'wms'
  }
];

export class OceanConditionsManager {
  private activeLayers = new Set<string>();
  private layerOpacities = new Map<string, number>();

  constructor() {
    OCEAN_CONDITIONS_LAYERS.forEach(layer => {
      this.layerOpacities.set(layer.id, layer.defaultOpacity);
    });
  }

  toggleLayer(layerId: string): boolean {
    if (this.activeLayers.has(layerId)) {
      this.activeLayers.delete(layerId);
      return false;
    } else {
      this.activeLayers.add(layerId);
      return true;
    }
  }

  setOpacity(layerId: string, opacity: number): void {
    this.layerOpacities.set(layerId, Math.max(0, Math.min(1, opacity)));
  }

  getActiveLayerIds(): string[] {
    return Array.from(this.activeLayers);
  }

  getLayerById(id: string): OceanLayer | undefined {
    return OCEAN_CONDITIONS_LAYERS.find(layer => layer.id === id);
  }

  getAllLayers(): OceanLayer[] {
    return OCEAN_CONDITIONS_LAYERS;
  }

  getOpacity(layerId: string): number {
    return this.layerOpacities.get(layerId) || 0.7;
  }
}

export const oceanConditionsManager = new OceanConditionsManager();
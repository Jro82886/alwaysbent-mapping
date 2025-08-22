declare const require: any;

import { WmsSource } from '../../shared/types';

export const WMS_SOURCES: WmsSource[] = [
  { 
    id: "sst_masked", 
    capsUrl: "https://marine.rutgers.edu/thredds/wms/regions/gulfstream/sst_masked.nc?service=WMS&request=GetCapabilities", 
    layerName: "sst", 
    title: "SST (Masked)" 
  },
  { 
    id: "sst_unmasked", 
    capsUrl: "https://marine.rutgers.edu/thredds/wms/regions/gulfstream/sst_unmasked.nc?service=WMS&request=GetCapabilities", 
    layerName: "sst", 
    title: "SST (Unmasked)" 
  },
  { 
    id: "chl_masked", 
    capsUrl: "https://marine.rutgers.edu/thredds/wms/regions/gulfstream/chl_masked.nc?service=WMS&request=GetCapabilities", 
    layerName: "chlor_a", 
    title: "Chlorophyll (Masked)" 
  },
  { 
    id: "chl_unmasked", 
    capsUrl: "https://marine.rutgers.edu/thredds/wms/regions/gulfstream/chl_unmasked.nc?service=WMS&request=GetCapabilities", 
    layerName: "chlor_a", 
    title: "Chlorophyll (Unmasked)" 
  }
];

export class WMSManager {
  private view: any;
  private layers = new Map<string, { layer: any; times: string[]; idx: number }>();
  private playbackInterval: number | null = null;

  constructor(view: any) {
    this.view = view;
  }

  async showLayer(id: string): Promise<void> {
    // Hide all other WMS layers
    this.layers.forEach((layerInfo, layerId) => {
      layerInfo.layer.visible = layerId === id;
    });

    if (!this.layers.has(id)) {
      await this.createLayer(id);
    }

    const layerInfo = this.layers.get(id);
    if (layerInfo) {
      layerInfo.layer.visible = true;
    }
  }

  private async createLayer(id: string): Promise<void> {
    const source = WMS_SOURCES.find(s => s.id === id);
    if (!source) return;

    return new Promise((resolve, reject) => {
      require(["esri/layers/WMSLayer"], async (WMSLayer: any) => {
        try {
          // Fetch available times
          const times = await this.fetchTimes(source.capsUrl, source.layerName);
          
          // Create WMS layer with EPSG:3857 and proper WMS 1.3.0 parameters
          const baseUrl = source.capsUrl.split('?')[0];
          const layer = new WMSLayer({
            url: `/api/wms/get?url=${encodeURIComponent(baseUrl)}`,
            sublayers: [{
              name: source.layerName, // Use layer Name, not Title
              title: source.title
            }],
            spatialReference: { wkid: 3857 }, // Force Web Mercator
            customParameters: {
              VERSION: '1.3.0',
              CRS: 'EPSG:3857',
              FORMAT: 'image/png',
              TRANSPARENT: 'TRUE',
              TIME: times[0] || new Date().toISOString()
            }
          });

          this.view.map.add(layer);
          this.layers.set(id, { layer, times, idx: 0 });
          resolve();
        } catch (error) {
          console.error(`Failed to create layer ${id}:`, error);
          reject(error);
        }
      });
    });
  }

  async fetchTimes(capsUrl: string, layerName: string): Promise<string[]> {
    try {
      const response = await fetch(`/api/wms/times?capsUrl=${encodeURIComponent(capsUrl)}&layerName=${encodeURIComponent(layerName)}`);
      const data = await response.json();
      return data.times || [];
    } catch (error) {
      console.error('Failed to fetch times:', error);
      return [];
    }
  }

  setOpacity(id: string, opacity: number): void {
    const layerInfo = this.layers.get(id);
    if (layerInfo) {
      layerInfo.layer.opacity = opacity;
    }
  }

  setTimeIndex(id: string, idx: number): void {
    const layerInfo = this.layers.get(id);
    if (layerInfo && layerInfo.times[idx]) {
      layerInfo.idx = idx;
      layerInfo.layer.customParameters = {
        ...layerInfo.layer.customParameters,
        TIME: layerInfo.times[idx]
      };
      layerInfo.layer.refresh();
    }
  }

  startPlayback(id: string, intervalMs: number = 1500): void {
    this.stopPlayback();
    
    this.playbackInterval = window.setInterval(() => {
      const layerInfo = this.layers.get(id);
      if (layerInfo) {
        const nextIdx = (layerInfo.idx + 1) % layerInfo.times.length;
        this.setTimeIndex(id, nextIdx);
      }
    }, intervalMs);
  }

  stopPlayback(): void {
    if (this.playbackInterval) {
      clearInterval(this.playbackInterval);
      this.playbackInterval = null;
    }
  }

  getTimes(id: string): string[] {
    return this.layers.get(id)?.times || [];
  }

  getCurrentTimeIndex(id: string): number {
    return this.layers.get(id)?.idx || 0;
  }

  isPlaying(): boolean {
    return this.playbackInterval !== null;
  }
}
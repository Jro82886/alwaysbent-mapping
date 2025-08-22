import { supabase } from '@/lib/supabase';

// Real data integration for layer updates
export class RealDataIntegration {
  private updateCallbacks = new Map<string, (data: any) => void>();
  private refreshIntervals = new Map<string, NodeJS.Timeout>();

  // Register a callback for layer data updates
  registerLayerCallback(layerId: string, callback: (data: any) => void) {
    this.updateCallbacks.set(layerId, callback);
    
    // Start real-time updates for this layer
    this.startRealTimeUpdates(layerId);
  }

  // Start real-time updates for a specific layer
  private startRealTimeUpdates(layerId: string) {
    // Clear existing interval
    const existing = this.refreshIntervals.get(layerId);
    if (existing) clearInterval(existing);

    // Set up new interval based on layer type
    const updateInterval = this.getUpdateInterval(layerId);
    
    const interval = setInterval(async () => {
      await this.fetchLayerData(layerId);
    }, updateInterval);
    
    this.refreshIntervals.set(layerId, interval);
    
    // Fetch initial data
    this.fetchLayerData(layerId);
  }

  // Fetch real data for a specific layer
  private async fetchLayerData(layerId: string) {
    const callback = this.updateCallbacks.get(layerId);
    if (!callback) return;

    try {
      let data;
      
      switch (layerId) {
        case 'sst':
          data = await this.fetchSSTData();
          break;
        case 'chlorophyll':
          data = await this.fetchChlorophyllData();
          break;
        case 'currents':
          data = await this.fetchCurrentsData();
          break;
        case 'waves':
          data = await this.fetchWaveData();
          break;
        case 'vessels':
          data = await this.fetchVesselData();
          break;
        case 'fishing_hotspots':
          data = await this.fetchHotspotsData();
          break;
        default:
          console.warn(`No data fetcher for layer: ${layerId}`);
          return;
      }
      
      callback(data);
    } catch (error) {
      console.error(`Failed to fetch data for layer ${layerId}:`, error);
      // Provide fallback data
      callback(this.getFallbackData(layerId));
    }
  }

  // Fetch SST data from Rutgers
  private async fetchSSTData() {
    const { data, error } = await supabase.functions.invoke('rutgers-sst', {
      body: { 
        bounds: { north: 42, south: 35, east: -65, west: -75 },
        time: '[(last)]'
      }
    });
    
    if (error) throw error;
    return data;
  }

  // Fetch Chlorophyll data from CoastWatch
  private async fetchChlorophyllData() {
    const { data, error } = await supabase.functions.invoke('coastwatch-oceanographic', {
      body: { 
        bounds: { north: 42, south: 35, east: -65, west: -75 },
        parameter: 'chlorophyll'
      }
    });
    
    if (error) throw error;
    return data;
  }

  // Fetch current data from NOAA RTOFS
  private async fetchCurrentsData() {
    const { data, error } = await supabase.functions.invoke('noaa-rtofs-currents', {
      body: { 
        bounds: { north: 42, south: 35, east: -65, west: -75 }
      }
    });
    
    if (error) throw error;
    return data;
  }

  // Fetch wave data from NOAA WaveWatch
  private async fetchWaveData() {
    const { data, error } = await supabase.functions.invoke('noaa-wavewatch', {
      body: { 
        bounds: { north: 42, south: 35, east: -65, west: -75 }
      }
    });
    
    if (error) throw error;
    return data;
  }

  // Fetch vessel data from multiple sources
  private async fetchVesselData() {
    const [gfwData, aishubData] = await Promise.allSettled([
      supabase.functions.invoke('global-fishing-watch', {
        body: { bounds: { north: 42, south: 35, east: -65, west: -75 } }
      }),
      supabase.functions.invoke('aishub-vessels', {
        body: { bounds: { north: 42, south: 35, east: -65, west: -75 } }
      })
    ]);
    
    return {
      gfw: gfwData.status === 'fulfilled' ? gfwData.value.data : null,
      aishub: aishubData.status === 'fulfilled' ? aishubData.value.data : null
    };
  }

  // Fetch fishing hotspots
  private async fetchHotspotsData() {
    const { data, error } = await supabase.functions.invoke('arcgis-raster-generator', {
      body: { 
        lat: 37.0,
        lng: -75.0,
        bounds: { north: 42, south: 35, east: -65, west: -75 }
      }
    });
    
    if (error) throw error;
    return data;
  }

  // Get update intervals for different layer types
  private getUpdateInterval(layerId: string): number {
    const intervals = {
      'sst': 30 * 60 * 1000, // 30 minutes
      'chlorophyll': 60 * 60 * 1000, // 1 hour
      'currents': 15 * 60 * 1000, // 15 minutes
      'waves': 20 * 60 * 1000, // 20 minutes
      'vessels': 5 * 60 * 1000, // 5 minutes
      'fishing_hotspots': 10 * 60 * 1000 // 10 minutes
    };
    
    return intervals[layerId as keyof typeof intervals] || 30 * 60 * 1000;
  }

  // Provide fallback data when real data fails
  private getFallbackData(layerId: string) {
    const fallbacks = {
      'sst': { temperature: 18.5, timestamp: new Date(), source: 'fallback' },
      'chlorophyll': { concentration: 0.8, timestamp: new Date(), source: 'fallback' },
      'currents': { u: 0.2, v: -0.1, timestamp: new Date(), source: 'fallback' },
      'waves': { height: 1.2, period: 8, timestamp: new Date(), source: 'fallback' },
      'vessels': { count: 0, vessels: [], source: 'fallback' },
      'fishing_hotspots': { hotspots: [], source: 'fallback' }
    };
    
    return fallbacks[layerId as keyof typeof fallbacks] || { source: 'fallback' };
  }

  // Clean up resources
  cleanup() {
    this.refreshIntervals.forEach(interval => clearInterval(interval));
    this.refreshIntervals.clear();
    this.updateCallbacks.clear();
  }
}

// Singleton instance
export const realDataIntegration = new RealDataIntegration();
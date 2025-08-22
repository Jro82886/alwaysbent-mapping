import { FISHING_REGIONS, DEFAULT_REGION, type FishingRegion } from '@/config/regions';
import { toLatLngBounds, isValidBBOX } from "@/lib/bbox";
export class RegionManager {
  private currentRegion: FishingRegion = DEFAULT_REGION;

  getCurrentRegion(): FishingRegion {
    if (!isValidBBOX(this.currentRegion.bbox)) throw new Error(`Invalid bbox for ${this.currentRegion.id}`);
    return this.currentRegion;
  }

  setRegion(regionId: string): FishingRegion {
    const region = FISHING_REGIONS[regionId.toUpperCase()];
    if (region) {
      this.currentRegion = region;
    }
    return this.currentRegion;
  }

  getCurrentBbox(): [number, number, number, number] {
    return this.currentRegion.bbox;
  }

  // Convert WGS84 bbox to EPSG:3857 for WMS requests
  getBboxEPSG3857(): string {
    const [minLon, minLat, maxLon, maxLat] = this.currentRegion.bbox;
    
    // Convert to Web Mercator (EPSG:3857)
    const minX = minLon * 20037508.34 / 180;
    const maxX = maxLon * 20037508.34 / 180;
    
    const minY = Math.log(Math.tan((90 + minLat) * Math.PI / 360)) / (Math.PI / 180);
    const maxY = Math.log(Math.tan((90 + maxLat) * Math.PI / 360)) / (Math.PI / 180);
    
    const minYMerc = minY * 20037508.34 / 180;
    const maxYMerc = maxY * 20037508.34 / 180;
    
    return `${minX},${minYMerc},${maxX},${maxYMerc}`;
  }

  // Generate WMS GetMap URL for testing
  generateTestUrl(baseUrl: string, layerName: string, width = 256, height = 256): string {
    const bbox = this.getBboxEPSG3857();
    const params = new URLSearchParams({
      service: 'WMS',
      version: '1.1.1',
      request: 'GetMap',
      layers: layerName,
      bbox,
      width: width.toString(),
      height: height.toString(),
      srs: 'EPSG:3857',
      format: 'image/png',
      transparent: 'true'
    });
    
    return `${baseUrl}?${params.toString()}`;
  }

  // Get all available regions
  getAvailableRegions(): FishingRegion[] {
    return Object.values(FISHING_REGIONS);
  }

  // Find region by coordinates
  findRegionByCoords(lat: number, lon: number): FishingRegion | null {
    for (const region of Object.values(FISHING_REGIONS)) {
      const [minLon, minLat, maxLon, maxLat] = region.bbox;
      if (lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat) {
        return region;
      }
    }
    return null;
  }
}

export const regionManager = new RegionManager();
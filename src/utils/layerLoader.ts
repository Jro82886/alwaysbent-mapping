import { buildWmsProxyUrl, buildEsriProxyUrl } from './urlBuilder';

export type RasterFrame = { t: Date; url: string };

export interface LoadContext {
  extent3857: [number, number, number, number]; // xmin,ymin,xmax,ymax in EPSG:3857
  width: number; 
  height: number; 
  dpr: number; 
  srWkid: number; // e.g., 3857
  time?: Date; 
  variantId?: string; 
  token?: string;
}

export interface ILayerSource {
  kind: "wms" | "imageserver" | "feature" | "vectortile";
  url: string; 
  layerName?: string; // for WMS
  timeField?: string; // for ImageServer/Feature
  renderingRule?: any; // ArcGIS
  mosaicRuleFactory?: (variantId: string, t?: Date) => any;
  getCapabilities?: () => Promise<any>;
  getTimeFrames?: (variantId: string) => Promise<Date[]>;
}

export interface ILayerLoader {
  getFrameUrl(ctx: LoadContext, src: ILayerSource): Promise<string>;
}

// WMS GetMap URL builder
export function buildWmsUrl(
  {extent3857, width, height, time}: LoadContext, 
  src: ILayerSource
): string {
  return buildWmsProxyUrl(
    src.url,
    src.layerName || "",
    extent3857,
    width,
    height,
    time
  );
}

// ArcGIS ImageServer exportImage URL builder
export function buildEsriExportUrl(
  {extent3857, width, height, dpr, time, variantId, token}: LoadContext, 
  src: ILayerSource
): string {
  return buildEsriProxyUrl(
    src.url,
    extent3857,
    width,
    height,
    {
      time,
      dpr,
      token,
      mosaicRule: src.mosaicRuleFactory ? src.mosaicRuleFactory(variantId || "", time) : undefined,
      renderingRule: src.renderingRule
    }
  );
}



// Unified layer loader implementation
export class LayerLoader implements ILayerLoader {
  private requestCache = new Map<string, Promise<string>>();
  private abortControllers = new Map<string, AbortController>();

  async getFrameUrl(ctx: LoadContext, src: ILayerSource): Promise<string> {
    const cacheKey = this.getCacheKey(ctx, src);
    
    // Cancel any existing request for this key
    const existingController = this.abortControllers.get(cacheKey);
    if (existingController) {
      existingController.abort();
    }

    // Check cache first
    const cached = this.requestCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    // Create new request
    const controller = new AbortController();
    this.abortControllers.set(cacheKey, controller);

    const promise = this.fetchFrameUrl(ctx, src, controller.signal);
    this.requestCache.set(cacheKey, promise);

    try {
      const result = await promise;
      return result;
    } catch (error) {
      // Remove failed request from cache
      this.requestCache.delete(cacheKey);
      this.abortControllers.delete(cacheKey);
      throw error;
    }
  }
  private async fetchFrameUrl(ctx: LoadContext, src: ILayerSource, signal: AbortSignal): Promise<string> {
    let url: string;

    switch (src.kind) {
      case "wms":
        url = buildWmsUrl(ctx, src);
        break;
      case "imageserver":
        url = buildEsriExportUrl(ctx, src);
        break;
      default:
        throw new Error(`Unsupported layer kind: ${src.kind}`);
    }

    // Fetch the image and validate it loads
    try {
      const response = await fetch(url, { signal });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      // Validate it's an image
      const contentType = response.headers.get('content-type');
      if (!contentType?.startsWith('image/')) {
        throw new Error(`Expected image, got ${contentType}`);
      }
      
      return url;
    } catch (error) {
      console.error(`Failed to load layer image from ${url}:`, error);
      throw error;
    }
  }

  private getCacheKey(ctx: LoadContext, src: ILayerSource): string {
    const {extent3857, width, height, time, variantId} = ctx;
    return `${src.url}:${extent3857.join(',')}:${width}x${height}:${time?.getTime() || 'no-time'}:${variantId || 'no-variant'}`;
  }

  cancelAll(): void {
    for (const controller of this.abortControllers.values()) {
      controller.abort();
    }
    this.abortControllers.clear();
    this.requestCache.clear();
  }
}

// Singleton instance
export const layerLoader = new LayerLoader();
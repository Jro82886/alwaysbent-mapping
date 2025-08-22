// Utility functions for WMS layer management and capabilities parsing

export interface WMSCapabilities {
  layers: Array<{
    name: string;
    title: string;
    abstract?: string;
    boundingBox?: {
      minx: number;
      miny: number;
      maxx: number;
      maxy: number;
    };
    dimensions?: Array<{
      name: string;
      units: string;
      default?: string;
      current?: boolean;
    }>;
  }>;
}

/**
 * Parse WMS GetCapabilities XML response
 */
export async function parseWMSCapabilities(url: string): Promise<WMSCapabilities> {
  try {
    const response = await fetch(url);
    const xmlText = await response.text();
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    
    const layers: WMSCapabilities['layers'] = [];
    const layerElements = xmlDoc.querySelectorAll('Layer[queryable="1"]');
    
    layerElements.forEach(layerEl => {
      const nameEl = layerEl.querySelector('Name');
      const titleEl = layerEl.querySelector('Title');
      const abstractEl = layerEl.querySelector('Abstract');
      
      if (nameEl?.textContent) {
        layers.push({
          name: nameEl.textContent,
          title: titleEl?.textContent || nameEl.textContent,
          abstract: abstractEl?.textContent
        });
      }
    });
    
    return { layers };
  } catch (error) {
    console.error('Failed to parse WMS capabilities:', error);
    return { layers: [] };
  }
}

/**
 * Get the latest time dimension value from a WMS layer
 */
export async function getLatestTime(wmsUrl: string, layerName: string): Promise<string | null> {
  try {
    const capabilities = await parseWMSCapabilities(`${wmsUrl}?service=WMS&request=GetCapabilities`);
    const layer = capabilities.layers.find(l => l.name === layerName);
    
    if (layer?.dimensions) {
      const timeDim = layer.dimensions.find(d => d.name.toLowerCase() === 'time');
      return timeDim?.default || timeDim?.current ? 'current' : null;
    }
    
    return null;
  } catch (error) {
    console.error('Failed to get latest time:', error);
    return null;
  }
}

/**
 * Build WMS GetMap URL with parameters
 */
export function buildWMSUrl(baseUrl: string, params: Record<string, string | number>): string {
  const url = new URL(baseUrl);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });
  return url.toString();
}
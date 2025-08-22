import fetch from 'node-fetch';
import { XMLParser } from 'fast-xml-parser';
import { kvGet, kvSet } from './cache';
import { VesselCollection } from '../shared/types';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_'
});

export async function fetchTimes(capsUrl: string, layerName: string): Promise<string[]> {
  const response = await fetch(capsUrl);
  const xml = await response.text();
  const parsed = parser.parse(xml);
  
  // Navigate XML structure to find time dimension
  const layers = parsed.WMS_Capabilities?.Capability?.Layer?.Layer || [];
  const layer = Array.isArray(layers) ? 
    layers.find((l: any) => l['@_name'] === layerName) : 
    (layers['@_name'] === layerName ? layers : null);
  
  if (!layer?.Dimension) return [];
  
  const timeDim = Array.isArray(layer.Dimension) ?
    layer.Dimension.find((d: any) => d['@_name'] === 'time') :
    (layer.Dimension['@_name'] === 'time' ? layer.Dimension : null);
  
  if (!timeDim || !timeDim['#text']) return [];
  
  const timeText = timeDim['#text'];
  
  // Parse time values (comma-separated or range)
  if (timeText.includes(',')) {
    return timeText.split(',').map((t: string) => t.trim());
  } else if (timeText.includes('/')) {
    // Handle start/end/period format
    const [start, end, period] = timeText.split('/');
    const times: string[] = [];
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    // Simple hourly increment for demo
    let current = new Date(startDate);
    while (current <= endDate && times.length < 100) {
      times.push(current.toISOString());
      current.setHours(current.getHours() + 1);
    }
    return times;
  }
  
  return [timeText];
}

export async function getLastTenTimes(capsUrl: string, layerName: string): Promise<string[]> {
  const key = `times:${capsUrl}::${layerName}`;
  const cached = await kvGet<string[]>(key);
  if (cached) return cached.slice(0, 10);
  
  const times = await fetchTimes(capsUrl, layerName);
  const lastTen = times.slice(-10).reverse();
  await kvSet(key, lastTen, 600);
  return lastTen;
}

export async function loadVessels(url: string): Promise<VesselCollection> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      // Return mock data if external feed fails
      return generateMockVessels();
    }
    return await response.json();
  } catch (error) {
    console.error(`Failed to load vessels from ${url}:`, error);
    return generateMockVessels();
  }
}

function generateMockVessels(): VesselCollection {
  const features = [];
  for (let i = 0; i < 20; i++) {
    features.push({
      type: "Feature" as const,
      geometry: {
        type: "Point" as const,
        coordinates: [-74 + Math.random() * 2, 39 + Math.random() * 2]
      },
      properties: {
        id: `vessel_${i}`,
        name: `Vessel ${i}`,
        type: Math.random() > 0.5 ? "rec" : "trawler",
        timestamp: new Date().toISOString()
      }
    });
  }
  return { type: "FeatureCollection", features };
}
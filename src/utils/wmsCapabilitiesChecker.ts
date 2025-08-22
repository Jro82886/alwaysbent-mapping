/**
 * WMS Capabilities Checker - Verifies EPSG:3857 support for GeoServer reprojected layers
 */

import { GEOSERVER_ENDPOINTS } from '../layers/geoserver-layers';

export interface WMSCapabilityResult {
  url: string;
  layerName: string;
  supportsEPSG3857: boolean;
  supportedCRS: string[];
  title: string;
  error?: string;
}

// GeoServer endpoints (replaces raw Rutgers/NOAA endpoints)
export const WMS_ENDPOINTS = GEOSERVER_ENDPOINTS;
/**
 * Check if a WMS service supports EPSG:3857 projection
 */
export async function checkWMSCapabilities(
  baseUrl: string, 
  layerName: string = 'temp',
  title: string = 'Unknown'
): Promise<WMSCapabilityResult> {
  const capabilitiesUrl = `${baseUrl}?service=WMS&request=GetCapabilities&version=1.3.0`;
  
  try {
    console.log(`Checking capabilities for: ${capabilitiesUrl}`);
    
    const response = await fetch(capabilitiesUrl);
    const xmlText = await response.text();
    
    // Parse XML to find supported CRS
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    
    // Find the specific layer
    const layers = xmlDoc.getElementsByTagName('Layer');
    let targetLayer = null;
    
    for (let i = 0; i < layers.length; i++) {
      const nameElement = layers[i].getElementsByTagName('Name')[0];
      if (nameElement && nameElement.textContent === layerName) {
        targetLayer = layers[i];
        break;
      }
    }
    
    // If no specific layer found, check root layer
    if (!targetLayer && layers.length > 0) {
      targetLayer = layers[0];
    }
    
    // Extract supported CRS
    const supportedCRS: string[] = [];
    const crsElements = targetLayer?.getElementsByTagName('CRS') || xmlDoc.getElementsByTagName('CRS');
    
    for (let i = 0; i < crsElements.length; i++) {
      const crs = crsElements[i].textContent?.trim();
      if (crs) supportedCRS.push(crs);
    }
    
    // Check for EPSG:3857 support (also check legacy EPSG:900913)
    const supportsEPSG3857 = supportedCRS.some(crs => 
      crs === 'EPSG:3857' || crs === 'EPSG:900913' || crs === 'CRS:84'
    );
    
    return {
      url: baseUrl,
      layerName,
      title,
      supportsEPSG3857,
      supportedCRS,
    };
    
  } catch (error) {
    return {
      url: baseUrl,
      layerName,
      title,
      supportsEPSG3857: false,
      supportedCRS: [],
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Check all known WMS endpoints for EPSG:3857 support
 */
export async function checkAllWMSCapabilities(): Promise<WMSCapabilityResult[]> {
  const results: WMSCapabilityResult[] = [];
  
  // Check GeoServer endpoints (reprojected layers)
  const endpoints = Object.entries(WMS_ENDPOINTS);
  
  for (const [key, endpoint] of endpoints) {
    results.push(await checkWMSCapabilities(
      endpoint.url, 
      endpoint.layer, 
      endpoint.title
    ));
  }
  
  return results;
}
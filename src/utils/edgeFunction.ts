import { supabase } from '@/lib/supabase';

/**
 * Enhanced edge function caller that extracts real HTTP status and error text
 */
export async function callEdgeFunction(name: string, body: any) {
  const { data, error } = await supabase.functions.invoke(name, {
    body,
    headers: { "Content-Type": "application/json" }
  });

  if (error) {
    const resp = (error as any)?.context?.response;
    const status = resp?.status;
    let text = "";
    try { 
      text = await resp?.text?.(); 
    } catch {}
    
    console.error("Edge function failed:", { 
      name, 
      status, 
      message: error.message, 
      serverResponse: text 
    });
    
    throw new Error(`Edge function ${name} ${status ?? ""}: ${text || error.message}`);
  }
  
  return data;
}

/**
 * Convenience wrapper for hotspot data
 */
export async function getHotspots(bbox: number[], date?: string, species?: string) {
  return callEdgeFunction("hotspots-api", { bbox, date, species });
}

/**
 * Convenience wrapper for weather data
 */
export async function getWeatherData(lat: number, lon: number) {
  return callEdgeFunction("weather-integration", { lat, lon });
}

/**
 * Convenience wrapper for vessel tracking
 */
export async function getVessels(bbox: number[]) {
  return callEdgeFunction("vessel-tracking-enhanced", { bbox });
}

/**
 * Convenience wrapper for fishing intelligence
 */
export async function getFishingIntelligence(lat: number, lon: number, species?: string) {
  return callEdgeFunction("fishing-intelligence", { lat, lon, species });
}
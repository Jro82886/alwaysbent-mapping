import { supabase } from '@/lib/supabase';

export async function callSupabaseFunction(name: string, body: any) {
  const { data, error } = await supabase.functions.invoke(name, {
    body,
    headers: { "Content-Type": "application/json" }
  });

  if (error) {
    // Extract HTTP status and response text from error context
    const resp = (error as any)?.context?.response;
    let text = "";
    try { 
      text = await resp?.text?.(); 
    } catch {}
    
    console.error("Edge function failed", {
      name, 
      status: resp?.status, 
      statusText: resp?.statusText,
      message: error.message, 
      serverText: text
    });
    
    throw new Error(text || error.message || `Edge function ${name} failed`);
  }
  
  return data;
}

export async function fetchHotspots(bbox: number[], date?: string, species?: string) {
  return callSupabaseFunction("hotspots-api", { bbox, date, species });
}

export async function fetchWeatherData(lat: number, lng: number) {
  return callSupabaseFunction("weather-integration", { lat, lng });
}

export async function fetchVesselData(bbox: number[]) {
  return callSupabaseFunction("vessel-tracking-enhanced", { bbox });
}

export async function fetchMLPredictions(lat: number, lng: number, conditions: any) {
  return callSupabaseFunction("ml-fish-predictions", { lat, lng, conditions });
}
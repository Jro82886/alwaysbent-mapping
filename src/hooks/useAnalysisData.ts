import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { HotspotReportResponse, OceanDataPoint } from '@/types/analysis';
import { oceanConditionsManager } from '@/layers/ocean-conditions-registry';

export function useAnalysisData() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<HotspotReportResponse | null>(null);

  const queryOceanData = useCallback(async (
    point?: [number, number], 
    bbox?: [number, number, number, number]
  ): Promise<OceanDataPoint> => {
    // Mock data collection from ocean conditions layers
    // In real implementation, this would query each WMS/ImageServer endpoint
    const layers = oceanConditionsManager.getAllLayers();
    const data: OceanDataPoint['data'] = {};

    // Simulate data collection from each layer
    for (const layer of layers) {
      try {
        // This would be actual WMS GetFeatureInfo or ImageServer identify calls
        switch (layer.id) {
          case 'sst':
            data.sst = { value: 26.7, units: '°C', source: 'NOAA CoastWatch' };
            break;
          case 'chlor_a':
            data.chlor_a = { value: 0.19, units: 'mg/m³', source: 'Rutgers' };
            break;
          case 'bathymetry':
            data.bathy = { value: -1220, units: 'm', source: 'GEBCO' };
            break;
          case 'wind':
            data.wind = { speed: 6.2, dir: 85, units: 'm/s, °', source: 'NOAA RTOFS' };
            break;
          case 'currents':
            data.currents = { u: -0.15, v: 0.32, units: 'm/s', source: 'RTOFS' };
            break;
          case 'salinity':
            data.salinity = { value: 35.4, units: 'psu', source: 'RTOFS' };
            break;
          case 'waves':
            data.wave_height = { value: 1.8, units: 'm', source: 'NOAA WaveWatch3' };
            break;
        }
      } catch (err) {
        console.warn(`Failed to query ${layer.id}:`, err);
      }
    }

    return {
      point,
      bbox,
      date: new Date().toISOString().split('T')[0],
      data
    };
  }, []);

  const requestAnalysis = useCallback(async (
    includeHotspots: boolean,
    horizons: number[],
    point?: [number, number],
    bbox?: [number, number, number, number]
  ) => {
    setLoading(true);
    setError(null);

    try {
      // Step 1: Collect ocean data
      const oceanData = await queryOceanData(point, bbox);

      // Step 2: Call fishing intelligence function
      const { data, error: fnError } = await supabase.functions.invoke('fishing-intelligence', {
        body: {
          oceanData,
          includeHotspots,
          horizons,
          region: 'Hudson Canyon' // This would come from region detection
        }
      });

      if (fnError) throw fnError;

      if (data?.ok) {
        setReport(data as HotspotReportResponse);
      } else {
        throw new Error(data?.error || 'Analysis failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
      console.error('Analysis error:', err);
    } finally {
      setLoading(false);
    }
  }, [queryOceanData]);

  const spotAnalysis = useCallback((point: [number, number], includeHotspots: boolean, horizons: number[]) => {
    return requestAnalysis(includeHotspots, horizons, point);
  }, [requestAnalysis]);

  const areaAnalysis = useCallback((bbox: [number, number, number, number], includeHotspots: boolean, horizons: number[]) => {
    return requestAnalysis(includeHotspots, horizons, undefined, bbox);
  }, [requestAnalysis]);

  return {
    loading,
    error,
    report,
    spotAnalysis,
    areaAnalysis,
    clearReport: () => setReport(null),
    clearError: () => setError(null)
  };
}
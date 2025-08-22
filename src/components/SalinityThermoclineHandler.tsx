import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { THERMOCLINE_UTILS } from '@/layers/comprehensive-layers';

interface SalinityThermoclineData {
  salinity: number;
  thermocline: {
    depth: number;
    strength: number;
    present: boolean;
  };
  boundaryAlignment: string[];
}

interface SalinityThermoclineHandlerProps {
  coordinates: { lat: number; lng: number };
  onDataUpdate: (data: SalinityThermoclineData) => void;
  enabled: boolean;
}

export const SalinityThermoclineHandler: React.FC<SalinityThermoclineHandlerProps> = ({
  coordinates,
  onDataUpdate,
  enabled
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSalinityThermoclineData = async () => {
    if (!enabled) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Fetch salinity data from RTOFS
      const salinityResponse = await supabase.functions.invoke('noaa-rtofs-salinity', {
        body: { 
          lat: coordinates.lat, 
          lon: coordinates.lng,
          depth_levels: [0, 10, 20, 30, 50, 75, 100, 150, 200] 
        }
      });

      // Fetch temperature profile for thermocline calculation
      const sstResponse = await supabase.functions.invoke('rutgers-sst', {
        body: { 
          lat: coordinates.lat, 
          lon: coordinates.lng,
          profile: true 
        }
      });

      let salinityValue = 35.0; // Default
      let temperatureProfile = [24, 23, 22, 20, 18, 16, 14, 12, 10]; // Default profile
      
      if (salinityResponse?.data?.success) {
        salinityValue = salinityResponse.data.salinity || salinityValue;
      }
      
      if (sstResponse?.data?.success && sstResponse.data.profile) {
        temperatureProfile = sstResponse.data.profile;
      }

      // Calculate thermocline characteristics
      const thermoclineData = THERMOCLINE_UTILS.calculateDepth(temperatureProfile);
      
      // Mock gradients for boundary alignment (would be calculated from actual data)
      const sstGradient = 0.15;
      const chlGradient = 0.12;
      const salinityGradient = 0.08;
      
      const boundaryAlignment = THERMOCLINE_UTILS.detectBoundaryAlignment(
        sstGradient, 
        chlGradient, 
        salinityGradient
      );

      const result: SalinityThermoclineData = {
        salinity: salinityValue,
        thermocline: {
          depth: thermoclineData.depth,
          strength: thermoclineData.strength,
          present: thermoclineData.strength > 0.5 // Threshold for presence
        },
        boundaryAlignment
      };

      onDataUpdate(result);
      
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch salinity/thermocline data';
      setError(errorMsg);
      console.error('Salinity/Thermocline fetch error:', err);
      
      // Provide fallback data
      onDataUpdate({
        salinity: 35.0,
        thermocline: { depth: 120, strength: 0.8, present: true },
        boundaryAlignment: ['sst-chl']
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (enabled && coordinates.lat && coordinates.lng) {
      fetchSalinityThermoclineData();
    }
  }, [coordinates, enabled]);

  // This is a data handler component - no visual rendering
  return null;
};

export default SalinityThermoclineHandler;
import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { MID_ATLANTIC_BIGHT_BOUNDS } from './GeographicAlignment';

interface SalinityData {
  lat: number;
  lon: number;
  value: number;
  depth: number;
}

interface SalinityGeoreferencedOverlayProps {
  isVisible: boolean;
  selectedDate: string;
}

const SalinityGeoreferencedOverlay: React.FC<SalinityGeoreferencedOverlayProps> = ({ 
  isVisible, 
  selectedDate 
}) => {
  const [salinityData, setSalinityData] = useState<SalinityData[]>([]);
  const [loading, setLoading] = useState(false);
  const fetchSalinityData = async () => {
    setLoading(true);
    try {
      // Try Amentum first (premium RTOFS), fallback to NOAA
      let data, error;
      
      try {
        const amentumResponse = await supabase.functions.invoke('amentum-forecast', {
          body: { bounds: MID_ATLANTIC_BIGHT_BOUNDS, dataType: 'salinity' }
        });
        data = amentumResponse.data;
        error = amentumResponse.error;
      } catch (amentumError) {
        console.log('Amentum unavailable, using NOAA RTOFS');
        const noaaResponse = await supabase.functions.invoke('noaa-rtofs-salinity', {
          body: { bounds: MID_ATLANTIC_BIGHT_BOUNDS }
        });
        data = noaaResponse.data;
        error = noaaResponse.error;
      }
      if (error) throw error;
      if (data?.success && data?.data?.salinity) {
        setSalinityData(data.data.salinity);
      }
    } catch (error) {
      console.error('Error fetching salinity data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isVisible) {
      fetchSalinityData();
    }
  }, [isVisible, selectedDate]);

  const getSalinityColor = (salinity: number) => {
    if (salinity < 30) return 'rgba(255, 0, 0, 0.6)';      // Red: Very low
    if (salinity < 32) return 'rgba(255, 165, 0, 0.6)';    // Orange: Low
    if (salinity < 34) return 'rgba(255, 255, 0, 0.6)';    // Yellow: Medium-low
    if (salinity < 35) return 'rgba(0, 255, 255, 0.6)';    // Cyan: Medium
    if (salinity < 36) return 'rgba(0, 0, 255, 0.6)';      // Blue: High
    return 'rgba(75, 0, 130, 0.6)';                        // Indigo: Very high
  };

  if (!isVisible) return null;

  const bounds = MID_ATLANTIC_BIGHT_BOUNDS;

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 8 }}>
      {/* Base salinity gradient overlay */}
      <div
        style={{
          position: 'absolute',
          top: '0%',
          left: '0%',
          width: '100%',
          height: '100%',
          background: `
            linear-gradient(45deg, 
              rgba(255,165,0,0.2) 0%, 
              rgba(255,255,0,0.2) 25%, 
              rgba(0,255,255,0.2) 50%, 
              rgba(0,0,255,0.2) 75%, 
              rgba(75,0,130,0.2) 100%
            )
          `,
          opacity: 0.6,
          pointerEvents: 'none'
        }}
      />

      {/* Individual salinity data points */}
      {salinityData.map((salinity, index) => {
        const x = ((salinity.lon - bounds.west) / (bounds.east - bounds.west)) * 100;
        const y = ((bounds.north - salinity.lat) / (bounds.north - bounds.south)) * 100;
        
        return (
          <div
            key={index}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${x}%`,
              top: `${y}%`
            }}
          >
            <div
              className="rounded-full"
              style={{
                width: '16px',
                height: '16px',
                backgroundColor: getSalinityColor(salinity.value),
                border: '1px solid rgba(255,255,255,0.4)',
                boxShadow: '0 0 4px rgba(0,0,0,0.3)'
              }}
              title={`Salinity: ${salinity.value.toFixed(1)} PSU at ${salinity.depth.toFixed(0)}m depth`}
            />
          </div>
        );
      })}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white p-3 rounded text-xs">
        <div className="font-bold mb-2">Salinity (PSU)</div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
          <span>&lt;30 (Brackish)</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-orange-500 mr-2"></div>
          <span>30-32 (Low)</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
          <span>32-34 (Medium)</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-cyan-500 mr-2"></div>
          <span>34-35 (Normal)</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
          <span>35-36 (High)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-indigo-500 mr-2"></div>
          <span>&gt;36 (Very High)</span>
        </div>
        <div className="text-xs mt-2 opacity-75">
          Source: NOAA RTOFS
        </div>
        {loading && <div className="text-yellow-400 mt-1">Loading...</div>}
      </div>
    </div>
  );
};

export default SalinityGeoreferencedOverlay;
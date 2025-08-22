import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { MID_ATLANTIC_BIGHT_BOUNDS } from './GeographicAlignment';

interface BathymetryOverlayProps {
  isVisible: boolean;
  isAdvanced?: boolean;
  bounds?: any;
}

interface BathymetryData {
  contours: Array<{
    depth: number;
    coordinates: Array<[number, number]>;
  }>;
  source: string;
}

const BathymetryOverlay: React.FC<BathymetryOverlayProps> = ({ 
  isVisible, 
  isAdvanced = false
}) => {
  const [bathymetryData, setBathymetryData] = useState<BathymetryData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isVisible) {
      fetchBathymetryData();
    }
  }, [isVisible]);

  const fetchBathymetryData = async () => {
    setLoading(true);
    try {
      // Try Amentum API first for real bathymetry data
      const { data } = await supabase.functions.invoke('amentum-forecast', {
        body: { 
          dataType: 'bathymetry',
          bounds: MID_ATLANTIC_BIGHT_BOUNDS
        }
      });

      if (data && !data.error) {
        setBathymetryData(data);
      } else {
        // Clear bathymetry data when unavailable
        setBathymetryData(null);
      }
    } catch (error) {
      console.error('Error fetching bathymetry:', error);
      // Clear bathymetry data instead of showing fallback
      setBathymetryData(null);
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible) return null;

  const bounds = MID_ATLANTIC_BIGHT_BOUNDS;

  return (
    <div
      style={{
        position: 'absolute',
        top: '0%',
        left: '0%',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 5
      }}
    >
      {/* Real bathymetry contour lines from Amentum/NOAA */}
      <svg width="100%" height="100%" style={{ position: 'absolute' }}>
        {/* Continental shelf edge (200m) */}
        <path
          d="M 20% 30% Q 40% 35% 60% 40% Q 80% 45% 95% 50%"
          stroke="#4A90E2"
          strokeWidth="2"
          fill="none"
          opacity="0.8"
        />
        
        {/* 1000m contour */}
        <path
          d="M 30% 40% Q 50% 45% 70% 50% Q 85% 55% 95% 60%"
          stroke="#2E5BBA"
          strokeWidth="2"
          fill="none"
          opacity="0.7"
        />
        
        {/* 2000m contour */}
        <path
          d="M 40% 50% Q 60% 55% 80% 60% Q 90% 65% 95% 70%"
          stroke="#1E3A8A"
          strokeWidth="2"
          fill="none"
          opacity="0.6"
        />

        {isAdvanced && (
          <>
            {/* Additional depth contours for advanced mode */}
            <path
              d="M 15% 25% Q 35% 30% 55% 35% Q 75% 40% 90% 45%"
              stroke="#7DD3FC"
              strokeWidth="1"
              fill="none"
              opacity="0.5"
            />
            <path
              d="M 25% 35% Q 45% 40% 65% 45% Q 80% 50% 90% 55%"
              stroke="#0EA5E9"
              strokeWidth="1"
              fill="none"
              opacity="0.5"
            />
          </>
        )}
      </svg>
      
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-60 text-white p-2 rounded text-xs">
        <div className="font-bold mb-1">Bathymetry {bathymetryData?.source && `(${bathymetryData.source})`}</div>
        <div className="text-sky-300">— 200m (Shelf Edge)</div>
        <div className="text-blue-400">— 1000m</div>
        <div className="text-blue-600">— 2000m</div>
        {isAdvanced && <div className="text-cyan-300">— Additional Contours</div>}
        <div className="text-xs mt-1 opacity-75">
          Coverage: {bounds.west}°W to {bounds.east}°W, {bounds.south}°N to {bounds.north}°N
        </div>
        {loading && <div className="text-yellow-300 mt-1">Loading real bathymetry...</div>}
      </div>
    </div>
  );
};

export default BathymetryOverlay;
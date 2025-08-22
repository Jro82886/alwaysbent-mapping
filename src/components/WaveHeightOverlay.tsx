import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { MID_ATLANTIC_BIGHT_BOUNDS } from './GeographicAlignment';
import WaveDirectionArrows from './WaveDirectionArrows';

interface WaveData {
  lat: number;
  lon: number;
  height: number;
  period: number;
  direction: number;
}

interface WaveHeightOverlayProps {
  isVisible: boolean;
  selectedDate: string;
}

const WaveHeightOverlay: React.FC<WaveHeightOverlayProps> = ({ 
  isVisible, 
  selectedDate 
}) => {
  const [waveData, setWaveData] = useState<WaveData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isVisible) {
      fetchWaveData();
    }
  }, [isVisible, selectedDate]);

  const fetchWaveData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('noaa-wavewatch', {
        body: { bounds: MID_ATLANTIC_BIGHT_BOUNDS }
      });

      if (error) throw error;
      if (data?.success && data?.data?.waves) {
        setWaveData(data.data.waves);
      }
    } catch (error) {
      console.error('Error fetching wave data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWaveColor = (height: number) => {
    if (height < 1) return 'rgba(0, 255, 0, 0.6)';      // Green: 0-1m
    if (height < 2) return 'rgba(255, 255, 0, 0.6)';    // Yellow: 1-2m  
    if (height < 3) return 'rgba(255, 165, 0, 0.6)';    // Orange: 2-3m
    if (height < 4) return 'rgba(255, 0, 0, 0.6)';      // Red: 3-4m
    return 'rgba(139, 0, 139, 0.6)';                    // Purple: 4m+
  };

  if (!isVisible) return null;

  const bounds = MID_ATLANTIC_BIGHT_BOUNDS;

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 10 }}>
      {/* Wave height grid overlay */}
      <div
        style={{
          position: 'absolute',
          top: '0%',
          left: '0%', 
          width: '100%',
          height: '100%',
          background: `
            radial-gradient(circle at 20% 30%, rgba(0,255,0,0.2) 0%, transparent 40%),
            radial-gradient(circle at 40% 60%, rgba(255,255,0,0.2) 0%, transparent 40%),
            radial-gradient(circle at 70% 40%, rgba(255,165,0,0.2) 0%, transparent 40%),
            radial-gradient(circle at 80% 70%, rgba(255,0,0,0.2) 0%, transparent 40%)
          `,
          opacity: 0.8,
          pointerEvents: 'none'
        }}
      />

      {/* Individual wave data points */}
      {waveData.map((wave, index) => {
        const x = ((wave.lon - bounds.west) / (bounds.east - bounds.west)) * 100;
        const y = ((bounds.north - wave.lat) / (bounds.north - bounds.south)) * 100;
        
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
              className="rounded-full animate-pulse"
              style={{
                width: `${Math.max(12, wave.height * 8)}px`,
                height: `${Math.max(12, wave.height * 8)}px`,
                backgroundColor: getWaveColor(wave.height),
                border: '1px solid rgba(255,255,255,0.3)'
              }}
              title={`Wave Height: ${wave.height.toFixed(1)}m, Period: ${wave.period.toFixed(1)}s`}
            />
          </div>
        );
      })}

      {/* Wave direction arrows */}
      <WaveDirectionArrows waveData={waveData} bounds={bounds} />

      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 text-white p-3 rounded text-xs">
        <div className="font-bold mb-2">Wave Height (m)</div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
          <span>0-1m (Calm)</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
          <span>1-2m (Light)</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-orange-500 mr-2"></div>
          <span>2-3m (Moderate)</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
          <span>3-4m (Rough)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-purple-500 mr-2"></div>
          <span>4m+ (Very Rough)</span>
        </div>
        {loading && <div className="text-yellow-400 mt-2">Loading...</div>}
      </div>
    </div>
  );
};

export default WaveHeightOverlay;
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

interface CurrentVector {
  lat: number;
  lng: number;
  direction: number; // degrees
  speed: number; // knots
}

interface CurrentVectorArrowsProps {
  isVisible: boolean;
  selectedDate: string;
}

const CurrentVectorArrows: React.FC<CurrentVectorArrowsProps> = ({ 
  isVisible,
  selectedDate
}) => {
  const [vectors, setVectors] = useState<CurrentVector[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isVisible) {
      fetchCurrentVectors();
    }
  }, [isVisible, selectedDate]);

  const fetchCurrentVectors = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.functions.invoke('coastwatch-oceanographic', {
        body: { 
          type: 'currents',
          date: selectedDate,
          bounds: {
            north: 42.0,
            south: 32.0,
            east: -70.0,
            west: -80.0
          }
        }
      });

      if (data?.currents) {
        setVectors(data.currents);
      } else {
        // Clear vectors when data unavailable
        setVectors([]);
      }
    } catch (error) {
      console.error('Error fetching current vectors:', error);
      // Clear vectors instead of showing fallback data
      setVectors([]);
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible) return null;

  const getSpeedColor = (speed: number) => {
    if (speed < 1) return '#0040ff';
    if (speed < 2) return '#0080ff';
    if (speed < 3) return '#00c0ff';
    return '#00ffff';
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg width="100%" height="100%" className="absolute inset-0">
        {vectors.map((vector, index) => {
          // Convert lat/lng to screen coordinates (simplified)
          const x = ((vector.lng + 180) / 360) * 100;
          const y = ((90 - vector.lat) / 180) * 100;
          const length = Math.min(vector.speed * 4, 20);
          
          const endX = x + length * Math.cos((vector.direction - 90) * Math.PI / 180);
          const endY = y + length * Math.sin((vector.direction - 90) * Math.PI / 180);
          
          return (
            <g key={index}>
              <line
                x1={`${x}%`}
                y1={`${y}%`}
                x2={`${endX}%`}
                y2={`${endY}%`}
                stroke={getSpeedColor(vector.speed)}
                strokeWidth="3"
                opacity="0.9"
              />
              <polygon
                points={`${endX}%,${endY}% ${endX - 1.5}%,${endY - 3}% ${endX + 1.5}%,${endY - 3}%`}
                fill={getSpeedColor(vector.speed)}
                opacity="0.9"
                transform={`rotate(${vector.direction} ${endX}% ${endY}%)`}
              />
            </g>
          );
        })}
      </svg>
      {loading && (
        <div className="absolute top-4 right-4 bg-black/70 text-white px-2 py-1 rounded text-xs">
          Loading currents...
        </div>
      )}
    </div>
  );
};

export default CurrentVectorArrows;
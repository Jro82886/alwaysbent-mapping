import React from 'react';

interface ThermalFront {
  type: string;
  frontType: string;
  confidence: number;
  temperature_diff: number;
  coordinates: number[][];
  style: {
    color: string;
    weight: number;
    opacity: number;
  };
}

interface EnhancedHotspotOverlayProps {
  thermalFronts: ThermalFront[];
  hotspots: Array<{ lat: number; lng: number; score: number }>;
  onHotspotClick: (hotspot: any) => void;
}

export const EnhancedHotspotOverlay: React.FC<EnhancedHotspotOverlayProps> = ({
  thermalFronts,
  hotspots,
  onHotspotClick
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Thermal Front Lines */}
      {thermalFronts.map((front, idx) => (
        <svg
          key={`front-${idx}`}
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ zIndex: 10 }}
        >
          <polyline
            points={front.coordinates.map(([lng, lat]) => {
              // Convert to screen coordinates (simplified)
              const x = ((lng + 74) / 0.4) * 100; // Rough conversion
              const y = ((lat - 40.5) / 0.4) * 100;
              return `${x}%,${y}%`;
            }).join(' ')}
            fill="none"
            stroke={front.style.color}
            strokeWidth={front.style.weight}
            opacity={front.style.opacity}
            className="drop-shadow-lg"
          />
        </svg>
      ))}

      {/* Enhanced Hotspots */}
      {hotspots.map((spot, idx) => {
        const nearThermalFront = thermalFronts.some(front => 
          front.coordinates.some(([lng, lat]) => 
            Math.abs(lng - spot.lng) < 0.1 && Math.abs(lat - spot.lat) < 0.1
          )
        );

        return (
          <div
            key={idx}
            className={`absolute w-8 h-8 rounded-full cursor-pointer border-2 border-white pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 ${
              nearThermalFront 
                ? 'bg-gradient-to-r from-red-500 to-yellow-500 animate-pulse shadow-lg shadow-yellow-500/50' 
                : 'bg-red-500 animate-pulse'
            }`}
            style={{ 
              left: `${30 + idx * 20}%`, 
              top: `${40 + idx * 10}%`,
              zIndex: 20
            }}
            onClick={() => onHotspotClick(spot)}
          >
            {nearThermalFront && (
              <div className="absolute -inset-2 bg-yellow-400/20 rounded-full animate-ping" />
            )}
            <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2">
              <div className="bg-black/90 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                {(spot.score * 100).toFixed(0)}%
                {nearThermalFront && (
                  <span className="ml-1 text-yellow-400">🔥</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
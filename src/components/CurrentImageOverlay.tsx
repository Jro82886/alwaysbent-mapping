import React from 'react';
import { MID_ATLANTIC_BIGHT_BOUNDS } from './GeographicAlignment';

interface CurrentImageOverlayProps {
  isVisible: boolean;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

const CurrentImageOverlay: React.FC<CurrentImageOverlayProps> = ({ isVisible }) => {
  if (!isVisible) return null;

  // Use Mid Atlantic Bight bounds for perfect alignment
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
        zIndex: 12
      }}
    >
      {/* Current vectors visualization covering entire Mid Atlantic Bight */}
      <svg width="100%" height="100%" style={{ position: 'absolute' }}>
        {/* Sample current vectors across the region */}
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i}>
            <line
              x1={`${10 + (i % 5) * 20}%`}
              y1={`${20 + Math.floor(i / 5) * 20}%`}
              x2={`${15 + (i % 5) * 20}%`}
              y2={`${15 + Math.floor(i / 5) * 20}%`}
              stroke="#00FFFF"
              strokeWidth="2"
              opacity="0.8"
            />
            <polygon
              points={`${15 + (i % 5) * 20}%,${15 + Math.floor(i / 5) * 20}% ${13 + (i % 5) * 20}%,${17 + Math.floor(i / 5) * 20}% ${13 + (i % 5) * 20}%,${13 + Math.floor(i / 5) * 20}%`}
              fill="#00FFFF"
              opacity="0.8"
            />
          </g>
        ))}
      </svg>
      
      <div className="absolute top-4 right-4 bg-black bg-opacity-60 text-white p-2 rounded text-xs">
        <div className="font-bold mb-1">Ocean Currents</div>
        <div className="text-cyan-400">→ Current Direction</div>
        <div className="text-xs mt-1 opacity-75">
          Coverage: {bounds.west}°W to {bounds.east}°W, {bounds.south}°N to {bounds.north}°N
        </div>
      </div>
    </div>
  );
};

export default CurrentImageOverlay;
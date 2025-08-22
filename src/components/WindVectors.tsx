import React from 'react';

interface WindVector {
  lat: number;
  lon: number;
  speed: number;
  direction: number;
}

interface WindVectorsProps {
  windData: WindVector[];
  bounds: { north: number; south: number; east: number; west: number };
}

const WindVectors: React.FC<WindVectorsProps> = ({ windData, bounds }) => {
  if (!windData || windData.length === 0) return null;

  const latRange = bounds.north - bounds.south;
  const lonRange = bounds.east - bounds.west;

  return (
    <svg 
      className="absolute inset-0 pointer-events-none z-20"
      style={{ width: '100%', height: '100%' }}
    >
      {windData.map((wind, index) => {
        const x = ((wind.lon - bounds.west) / lonRange) * 100;
        const y = ((bounds.north - wind.lat) / latRange) * 100;
        
        // Convert wind direction to arrow rotation
        const rotation = wind.direction;
        const length = Math.min(wind.speed * 2, 20);
        
        return (
          <g key={index}>
            <line
              x1={`${x}%`}
              y1={`${y}%`}
              x2={`${x + (length * Math.sin(rotation * Math.PI / 180)) / 5}%`}
              y2={`${y - (length * Math.cos(rotation * Math.PI / 180)) / 5}%`}
              stroke="#10b981"
              strokeWidth="2"
              opacity="0.8"
            />
            <polygon
              points={`${x + (length * Math.sin(rotation * Math.PI / 180)) / 5},${y - (length * Math.cos(rotation * Math.PI / 180)) / 5} ${x + ((length - 3) * Math.sin((rotation - 15) * Math.PI / 180)) / 5},${y - ((length - 3) * Math.cos((rotation - 15) * Math.PI / 180)) / 5} ${x + ((length - 3) * Math.sin((rotation + 15) * Math.PI / 180)) / 5},${y - ((length - 3) * Math.cos((rotation + 15) * Math.PI / 180)) / 5}`}
              fill="#10b981"
              opacity="0.8"
            />
            <text
              x={`${x}%`}
              y={`${y + 1}%`}
              fontSize="8"
              fill="#10b981"
              textAnchor="middle"
              className="font-mono"
            >
              {Math.round(wind.speed)}kt
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default WindVectors;
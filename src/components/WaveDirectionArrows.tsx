import React from 'react';

interface WaveData {
  lat: number;
  lon: number;
  height: number;
  period: number;
  direction: number;
}

interface WaveDirectionArrowsProps {
  waveData: WaveData[];
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

const WaveDirectionArrows: React.FC<WaveDirectionArrowsProps> = ({ 
  waveData, 
  bounds 
}) => {
  const getArrowColor = (height: number) => {
    if (height < 1) return '#00ff00';
    if (height < 2) return '#ffff00';
    if (height < 3) return '#ffa500';
    if (height < 4) return '#ff0000';
    return '#8b008b';
  };

  return (
    <>
      {waveData.map((wave, index) => {
        const x = ((wave.lon - bounds.west) / (bounds.east - bounds.west)) * 100;
        const y = ((bounds.north - wave.lat) / (bounds.north - bounds.south)) * 100;
        
        // Convert meteorological direction to mathematical angle
        const angle = (450 - wave.direction) % 360;
        
        return (
          <div
            key={`arrow-${index}`}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: `translate(-50%, -50%) rotate(${angle}deg)`
            }}
          >
            <svg
              width={Math.max(16, wave.height * 4)}
              height={Math.max(16, wave.height * 4)}
              viewBox="0 0 24 24"
              fill="none"
              stroke={getArrowColor(wave.height)}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2l8 8-8 8v-6H4v-4h8V2z" fill={getArrowColor(wave.height)} />
            </svg>
          </div>
        );
      })}
    </>
  );
};

export default WaveDirectionArrows;
import React from 'react';
import { Button } from './ui/button';

interface MapLayer {
  id: string;
  name: string;
  enabled: boolean;
  opacity: number;
  color: string;
}

interface FishingSpot {
  id: string;
  lat: number;
  lng: number;
  name: string;
  score: number;
}

interface MapRendererProps {
  layers: MapLayer[];
  fishingSpots: FishingSpot[];
  selectedSpot: string | null;
  mapCenter: { lat: number; lng: number };
  zoom: number;
  onMapClick: (event: React.MouseEvent<HTMLDivElement>) => void;
  onSpotClick: (spotId: string) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

export const MapRenderer: React.FC<MapRendererProps> = ({
  layers,
  fishingSpots,
  selectedSpot,
  mapCenter,
  zoom,
  onMapClick,
  onSpotClick,
  onZoomIn,
  onZoomOut
}) => {
  return (
    <div className="flex-1 relative">
      <div 
        className="w-full h-full bg-blue-100 relative cursor-crosshair overflow-hidden"
        onClick={onMapClick}
      >
        {/* Base Ocean Map */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-200 via-blue-300 to-blue-500">
          <div className="absolute inset-0 opacity-20">
            <svg width="100%" height="100%">
              <defs>
                <pattern id="waves" width="60" height="30" patternUnits="userSpaceOnUse">
                  <path d="M0,15 Q15,5 30,15 T60,15" fill="none" stroke="#ffffff" strokeWidth="1" opacity="0.4"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#waves)" />
            </svg>
          </div>
        </div>

        {/* Render Active Layers */}
        {layers.filter(layer => layer.enabled).map((layer, index) => (
          <div
            key={layer.id}
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundColor: layer.color,
              opacity: layer.opacity / 100,
              mixBlendMode: index === 0 ? 'multiply' : 'overlay'
            }}
          >
            {/* Layer Pattern Overlay */}
            <div className="absolute inset-0">
              {layer.id === 'sst' && (
                <div className="absolute inset-0 bg-gradient-radial from-red-400/30 via-orange-400/20 to-transparent" />
              )}
              {layer.id === 'currents' && (
                <svg width="100%" height="100%" className="absolute inset-0">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <line
                      key={i}
                      x1={i * 50}
                      y1="20"
                      x2={i * 50 + 30}
                      y2="20"
                      stroke={layer.color}
                      strokeWidth="2"
                      markerEnd="url(#arrowhead)"
                    />
                  ))}
                  <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" 
                            refX="9" refY="3.5" orient="auto">
                      <polygon points="0 0, 10 3.5, 0 7" fill={layer.color} />
                    </marker>
                  </defs>
                </svg>
              )}
            </div>
            
            <div className="absolute top-4 left-4 bg-white/90 px-3 py-1 rounded-full text-xs font-medium shadow-sm">
              {layer.name}
            </div>
          </div>
        ))}

        {/* Fishing Spots - Properly Georeferenced */}
        {fishingSpots.map(spot => {
          // Get the container dimensions
          const containerRef = document.querySelector('.w-full.h-full.bg-blue-100');
          const containerWidth = containerRef?.clientWidth || window.innerWidth;
          const containerHeight = containerRef?.clientHeight || window.innerHeight;
          
          // Calculate the geographic extent based on zoom level
          // More realistic zoom scaling for geographic coordinates
          const degreesPerPixel = 0.00001 * Math.pow(2, 15 - zoom);
          const latExtent = (containerHeight * degreesPerPixel) / 2;
          const lngExtent = (containerWidth * degreesPerPixel) / 2;
          
          // Calculate bounds from current map center
          const north = mapCenter.lat + latExtent;
          const south = mapCenter.lat - latExtent;
          const east = mapCenter.lng + lngExtent;
          const west = mapCenter.lng - lngExtent;
          
          // Check if spot is within visible bounds
          if (spot.lat < south || spot.lat > north || spot.lng < west || spot.lng > east) {
            return null; // Don't render spots outside visible area
          }
          
          // Convert geographic coordinates to screen pixels using proper projection
          const x = ((spot.lng - west) / (east - west)) * containerWidth;
          const y = ((north - spot.lat) / (north - south)) * containerHeight;
          
          // Ensure coordinates are valid numbers
          if (isNaN(x) || isNaN(y) || x < 0 || y < 0) {
            return null;
          }
          
          return (
            <div
              key={spot.id}
              className={`absolute w-6 h-6 rounded-full cursor-pointer transform -translate-x-3 -translate-y-3 transition-all duration-200 ${
                selectedSpot === spot.id 
                  ? 'bg-yellow-400 ring-4 ring-yellow-200 scale-125' 
                  : 'bg-red-500 hover:bg-red-400 hover:scale-110'
              } shadow-lg`}
              style={{ 
                left: `${x}px`, 
                top: `${y}px`,
                position: 'absolute',
                zIndex: 100
              }}
              onClick={(e) => {
                e.stopPropagation();
                onSpotClick(spot.id);
              }}
              title={`${spot.name} - Score: ${spot.score} - Lat: ${spot.lat.toFixed(4)}, Lng: ${spot.lng.toFixed(4)}`}
            >
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 hover:opacity-100 transition-opacity">
                {spot.name}
              </div>
            </div>
          );
        })}

        {/* Map Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <Button size="sm" onClick={onZoomIn} className="w-8 h-8 p-0">+</Button>
          <Button size="sm" onClick={onZoomOut} className="w-8 h-8 p-0">-</Button>
        </div>

        {/* Coordinates Display */}
        <div className="absolute bottom-4 left-4 bg-black/80 text-white px-3 py-2 rounded-lg text-sm font-mono">
          <div>Lat: {mapCenter?.lat?.toFixed(4) || '0.0000'}</div>
          <div>Lng: {mapCenter?.lng?.toFixed(4) || '0.0000'}</div>
          <div>Zoom: {zoom}</div>
        </div>

        {/* Scale Bar */}
        <div className="absolute bottom-4 right-4 bg-white/90 px-3 py-1 rounded text-xs">
          Scale: 1:{Math.round(1000000 / zoom)}
        </div>
      </div>
    </div>
  );
};
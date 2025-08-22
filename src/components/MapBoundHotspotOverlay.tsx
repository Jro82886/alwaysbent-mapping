import React, { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Fish, MapPin } from 'lucide-react';

interface Hotspot {
  id: string;
  lat: number;
  lng: number;
  score: number;
  species: string[];
  confidence: number;
  prediction: string;
}

interface MapBoundHotspotOverlayProps {
  isVisible: boolean;
  bounds: [[number, number], [number, number]];
  onHotspotClick?: (hotspot: Hotspot) => void;
}

const MapBoundHotspotOverlay: React.FC<MapBoundHotspotOverlayProps> = ({ 
  isVisible, 
  bounds, 
  onHotspotClick 
}) => {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [mapBounds, setMapBounds] = useState(bounds);
  const overlayRef = useRef<HTMLDivElement>(null);

  // Update hotspots when bounds change (map moves)
  useEffect(() => {
    if (isVisible && bounds) {
      setMapBounds(bounds);
      generateFixedHotspots();
    }
  }, [isVisible, bounds]);

  const generateFixedHotspots = () => {
    // Generate hotspots at fixed geographic coordinates
    const fixedHotspots: Hotspot[] = [
      {
        id: 'hotspot-1',
        lat: 39.5,
        lng: -73.8,
        score: 0.85,
        species: ['Striped Bass', 'Bluefish'],
        confidence: 0.92,
        prediction: 'increasing'
      },
      {
        id: 'hotspot-2', 
        lat: 40.2,
        lng: -73.5,
        score: 0.72,
        species: ['Fluke', 'Sea Bass'],
        confidence: 0.78,
        prediction: 'stable'
      },
      {
        id: 'hotspot-3',
        lat: 39.8,
        lng: -74.1,
        score: 0.68,
        species: ['Tuna', 'Mahi'],
        confidence: 0.84,
        prediction: 'increasing'
      },
      {
        id: 'hotspot-4',
        lat: 40.5,
        lng: -73.2,
        score: 0.91,
        species: ['Striped Bass'],
        confidence: 0.95,
        prediction: 'stable'
      }
    ];
    
    setHotspots(fixedHotspots);
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return 'bg-red-500';
    if (score >= 0.7) return 'bg-orange-500';
    return 'bg-yellow-500';
  };

  const handleHotspotClick = (hotspot: Hotspot) => {
    setSelectedHotspot(hotspot);
    onHotspotClick?.(hotspot);
  };

  if (!isVisible || !bounds) return null;

  return (
    <div 
      ref={overlayRef}
      className="absolute inset-0 z-40 pointer-events-none"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      {hotspots.map(hotspot => {
        const [sw, ne] = mapBounds;
        if (!sw || !ne || sw.length < 2 || ne.length < 2) return null;
        
        // Proper coordinate transformation - sw[0] is west lng, sw[1] is south lat
        // Fixed coordinate transformation - bounds are [[south, west], [north, east]]
        // bounds[0] = [south, west] = [35.0, -75.0]
        // bounds[1] = [north, east] = [42.0, -65.0]
        const south = sw[0]; // 35.0
        const west = sw[1];  // -75.0
        const north = ne[0]; // 42.0
        const east = ne[1];  // -65.0
        
        // Calculate position as percentage of container
        const x = ((hotspot.lng - west) / (east - west)) * 100;
        const y = ((north - hotspot.lat) / (north - south)) * 100;
        
        // Only render if hotspot is within visible bounds
        if (x < 0 || x > 100 || y < 0 || y > 100) return null;
        return (
          <div
            key={hotspot.id}
            className="absolute pointer-events-auto cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
            style={{ 
              left: `${x}%`, 
              top: `${y}%`,
              zIndex: 50
            }}
            onClick={() => handleHotspotClick(hotspot)}
          >
            <div className={`w-8 h-8 rounded-full ${getScoreColor(hotspot.score)} 
              opacity-90 border-3 border-white shadow-xl animate-pulse hover:scale-110 transition-transform`}>
              <div className="absolute inset-0 rounded-full bg-white opacity-40"></div>
            </div>
            
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2">
              <Badge variant="secondary" className="text-xs bg-black/90 text-white font-bold">
                {(hotspot.score * 100).toFixed(0)}%
              </Badge>
            </div>
          </div>
        );
      })}
      
      {selectedHotspot && (
        <div className="absolute top-4 left-4 pointer-events-auto z-50">
          <Card className="bg-slate-800 text-white border-slate-700 w-80 shadow-2xl">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className="font-medium">AI Fishing Hotspot</span>
                </div>
                <Badge className={getScoreColor(selectedHotspot.score)}>
                  {(selectedHotspot.score * 100).toFixed(0)}% Score
                </Badge>
              </div>
              
              <div className="flex items-center gap-2 mb-2 text-sm text-gray-300">
                <MapPin className="w-3 h-3" />
                {selectedHotspot.lat.toFixed(4)}°N, {Math.abs(selectedHotspot.lng).toFixed(4)}°W
              </div>
              
              <div className="flex items-center gap-2 mb-3">
                <Fish className="w-4 h-4" />
                <span className="text-sm">
                  {selectedHotspot.species.join(', ')}
                </span>
              </div>
              
              <div className="text-xs text-gray-400 space-y-1">
                <div>Confidence: {(selectedHotspot.confidence * 100).toFixed(0)}%</div>
                <div>Trend: {selectedHotspot.prediction}</div>
              </div>
              
              <button
                onClick={() => setSelectedHotspot(null)}
                className="absolute top-2 right-2 text-gray-400 hover:text-white text-lg"
              >
                ×
              </button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default MapBoundHotspotOverlay;
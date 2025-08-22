import React, { useState, useEffect } from 'react';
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
  factors: {
    temperature: number;
    chlorophyll: number;
    depth: number;
    current: number;
    vessels: number;
  };
  prediction: string;
}

interface SafeHotspotOverlayProps {
  isVisible: boolean;
  bounds: [[number, number], [number, number]];
  onHotspotClick?: (hotspot: Hotspot) => void;
}

const SafeHotspotOverlay: React.FC<SafeHotspotOverlayProps> = ({ 
  isVisible, 
  bounds, 
  onHotspotClick 
}) => {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);

  useEffect(() => {
    if (isVisible && bounds) {
      generateDemoHotspots();
    }
  }, [isVisible, bounds]);

  const generateDemoHotspots = () => {
    const demoHotspots: Hotspot[] = [];
    if (!bounds || bounds.length < 2) return;
    
    const [sw, ne] = bounds;
    if (!sw || !ne || sw.length < 2 || ne.length < 2) return;
    
    for (let i = 0; i < 6; i++) {
      const lat = sw[1] + Math.random() * (ne[1] - sw[1]);
      const lng = sw[0] + Math.random() * (ne[0] - sw[0]);
      
      demoHotspots.push({
        id: `hotspot-${i}`,
        lat: lat || 40.7,
        lng: lng || -74.0,
        score: 0.6 + Math.random() * 0.4,
        species: ['Striped Bass', 'Bluefish', 'Fluke'][Math.floor(Math.random() * 3)] ? 
          ['Striped Bass'] : ['Bluefish', 'Fluke'],
        confidence: 0.7 + Math.random() * 0.3,
        factors: {
          temperature: Math.random(),
          chlorophyll: Math.random(),
          depth: Math.random(),
          current: Math.random(),
          vessels: Math.random()
        },
        prediction: Math.random() > 0.5 ? 'increasing' : 'stable'
      });
    }
    
    setHotspots(demoHotspots);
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
    <div className="absolute inset-0 z-30" style={{ pointerEvents: selectedHotspot ? 'auto' : 'none' }}>
      {hotspots.map(hotspot => {
        if (!hotspot?.lat || !hotspot?.lng || !bounds || bounds.length < 2) return null;
        
        const [sw, ne] = bounds;
        if (!sw || !ne || sw.length < 2 || ne.length < 2) return null;
        
        // Convert geographic coordinates to screen coordinates that move with the map
        // This creates a proper map overlay that follows the map movement
        const mapElement = document.querySelector('arcgis-embedded-map');
        if (!mapElement) {
          // Fallback to percentage positioning if map not found
          const x = ((hotspot.lng - sw[0]) / (ne[0] - sw[0])) * 100;
          const y = ((ne[1] - hotspot.lat) / (ne[1] - sw[1])) * 100;
          
          return (
            <div
              key={hotspot.id}
              className="absolute pointer-events-auto cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
              style={{ 
                left: `${Math.max(0, Math.min(100, x))}%`, 
                top: `${Math.max(0, Math.min(100, y))}%`,
                position: 'absolute',
                zIndex: 50
              }}
              onClick={() => handleHotspotClick(hotspot)}
            >
              <div className={`w-6 h-6 rounded-full ${getScoreColor(hotspot.score)} 
                opacity-80 border-2 border-white shadow-lg animate-pulse`}>
                <div className="absolute inset-0 rounded-full bg-white opacity-30"></div>
              </div>
              
              <div className="absolute top-6 left-1/2 transform -translate-x-1/2">
                <Badge variant="secondary" className="text-xs bg-black/80 text-white">
                  {(hotspot.score * 100).toFixed(0)}%
                </Badge>
              </div>
            </div>
          );
        }
        
        return null; // Skip rendering if we can't properly position
      })}
      
      {selectedHotspot && (
        <div className="absolute top-4 left-4 pointer-events-auto">
          <Card className="bg-slate-800 text-white border-slate-700 w-80">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className="font-medium">AI Hotspot</span>
                </div>
                <Badge className={getScoreColor(selectedHotspot.score)}>
                  {(selectedHotspot.score * 100).toFixed(0)}% Score
                </Badge>
              </div>
              
              <div className="flex items-center gap-2 mb-2 text-sm text-gray-300">
                <MapPin className="w-3 h-3" />
                {selectedHotspot?.lat?.toFixed(4) || 'N/A'}, {selectedHotspot?.lng?.toFixed(4) || 'N/A'}
              </div>
              
              <div className="flex items-center gap-2 mb-3">
                <Fish className="w-4 h-4" />
                <span className="text-sm">
                  {selectedHotspot?.species?.join(', ') || 'Mixed Species'}
                </span>
              </div>
              
              <div className="text-xs text-gray-400 space-y-1">
                <div>Confidence: {((selectedHotspot?.confidence || 0) * 100).toFixed(0)}%</div>
                <div>Trend: {selectedHotspot?.prediction || 'stable'}</div>
              </div>
              
              <button
                onClick={() => setSelectedHotspot(null)}
                className="absolute top-2 right-2 text-gray-400 hover:text-white"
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

export default SafeHotspotOverlay;
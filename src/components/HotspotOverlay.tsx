import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, Fish, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';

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

interface HotspotOverlayProps {
  isVisible: boolean;
  bounds: [[number, number], [number, number]];
  onHotspotClick?: (hotspot: Hotspot) => void;
}

const HotspotOverlay: React.FC<HotspotOverlayProps> = ({ 
  isVisible, 
  bounds, 
  onHotspotClick 
}) => {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);

  useEffect(() => {
    if (isVisible) {
      fetchHotspots();
    }
  }, [isVisible, bounds]);

  const fetchHotspots = async () => {
    setLoading(true);
    try {
      // Use the existing hotspots-api Supabase function
      const [sw, ne] = bounds;
      const bbox = `${sw[0]},${sw[1]},${ne[0]},${ne[1]}`;
      
      const { data, error } = await supabase.functions.invoke('arcgis-raster-generator', {
        body: { 
          lat: (sw[1] + ne[1]) / 2,
          lng: (sw[0] + ne[0]) / 2,
          bbox,
          format: 'geojson'
        }
      });
      
      if (error) throw error;
      
      // Convert GeoJSON features to hotspot format
      const hotspotsFromAPI = data?.features?.map((feature: any, index: number) => ({
        id: feature.id || `hotspot-${index}`,
        lat: feature.geometry.coordinates[0][0][1], // Get first coordinate of polygon
        lng: feature.geometry.coordinates[0][0][0],
        score: feature.properties?.score || 0.8,
        species: [feature.properties?.species || 'Mixed Species'],
        confidence: feature.properties?.score || 0.85,
        factors: feature.properties?.explain || {
          temperature: 0.8,
          chlorophyll: 0.7,
          depth: 0.6,
          current: 0.5,
          vessels: 0.9
        },
        prediction: 'stable'
      })) || [];
      
      setHotspots(hotspotsFromAPI);
    } catch (error) {
      console.error('Failed to fetch hotspots from API:', error);
      // Fallback to demo data
      setHotspots(generateDemoHotspots());
    } finally {
      setLoading(false);
    }
  };

  const generateDemoHotspots = (): Hotspot[] => {
    const demoHotspots: Hotspot[] = [];
    const [sw, ne] = bounds;
    
    for (let i = 0; i < 8; i++) {
      const lat = sw[1] + Math.random() * (ne[1] - sw[1]);
      const lng = sw[0] + Math.random() * (ne[0] - sw[0]);
      
      demoHotspots.push({
        id: `hotspot-${i}`,
        lat,
        lng,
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
    
    return demoHotspots;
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

  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-30">
      {hotspots.map(hotspot => {
        // Convert lat/lng to pixel coordinates (simplified)
        const [sw, ne] = bounds;
        const x = ((hotspot.lng - sw[0]) / (ne[0] - sw[0])) * 100;
        const y = ((ne[1] - hotspot.lat) / (ne[1] - sw[1])) * 100;
        
        return (
          <div
            key={hotspot.id}
            className="absolute pointer-events-auto cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${x}%`, top: `${y}%` }}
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
                {selectedHotspot?.lat?.toFixed(4) || '0.0000'}, {selectedHotspot?.lng?.toFixed(4) || '0.0000'}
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

export default HotspotOverlay;
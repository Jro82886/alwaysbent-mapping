import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Thermometer, Waves, TrendingUp } from 'lucide-react';
import { callFn } from '@/lib/callFn';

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

interface SSTThermalFrontsProps {
  bbox: number[];
  onFrontsDetected: (fronts: ThermalFront[]) => void;
}

export const SSTThermalFronts: React.FC<SSTThermalFrontsProps> = ({ bbox, onFrontsDetected }) => {
  const [thermalFronts, setThermalFronts] = useState<ThermalFront[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detectThermalFronts = async () => {
    if (!bbox || bbox.length !== 4) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [lonMin, latMin, lonMax, latMax] = bbox;
      const data = await callFn('sst-edge-detection', {
        bbox: [lonMin, latMin, lonMax, latMax],
        date: new Date().toISOString(),
        model: 'rutgers',
        crs: 'EPSG:4326'
      });
      
      if (!data.ok) {
        throw new Error(data.error || 'SST edge detection failed');
      }
      
      let fronts: ThermalFront[] = [];
      
      if (data.type === 'FeatureCollection') {
        fronts = data.features.map((feature: any) => ({
          type: feature.properties.type,
          frontType: feature.properties.frontType,
          confidence: feature.properties.confidence,
          temperature_diff: feature.properties.temperature_diff,
          coordinates: feature.geometry.coordinates,
          style: feature.properties.style
        }));
      } else if (data.type === 'Feature') {
        fronts = [{
          type: data.properties.type,
          frontType: data.properties.frontType || 'primary',
          confidence: data.properties.confidence,
          temperature_diff: data.properties.temperature_diff || 1.0,
          coordinates: data.geometry.coordinates,
          style: data.properties.style || { color: '#00FFFF', weight: 2, opacity: 0.8 }
        }];
      }
      
      setThermalFronts(fronts);
      onFrontsDetected(fronts);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to detect thermal fronts');
      console.error('Thermal front detection error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (bbox && bbox.length === 4) {
      detectThermalFronts();
    }
  }, [bbox]);

  const getFrontIcon = (frontType: string) => {
    switch (frontType) {
      case 'primary': return <TrendingUp className="w-4 h-4" />;
      case 'upwelling': return <Waves className="w-4 h-4" />;
      default: return <Thermometer className="w-4 h-4" />;
    }
  };

  const getFrontColor = (frontType: string) => {
    switch (frontType) {
      case 'primary': return 'bg-cyan-500';
      case 'secondary': return 'bg-blue-400';
      case 'upwelling': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="bg-black/90 backdrop-blur-lg border-blue-500/30 text-white">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center">
            <Thermometer className="w-5 h-5 mr-2 text-cyan-400" />
            Thermal Fronts
          </h3>
          <Button 
            size="sm" 
            onClick={detectThermalFronts}
            disabled={loading}
            className="bg-cyan-600 hover:bg-cyan-700"
          >
            {loading ? 'Detecting...' : 'Refresh'}
          </Button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-500/50 rounded text-red-200">
            {error}
          </div>
        )}

        {thermalFronts.length > 0 && (
          <div className="space-y-3">
            {thermalFronts.map((front, idx) => (
              <div key={idx} className="p-3 bg-slate-800/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    {getFrontIcon(front.frontType)}
                    <span className="font-medium capitalize">
                      {front.frontType} Front
                    </span>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${getFrontColor(front.frontType)}`} />
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-400">Confidence:</span>
                    <Badge variant="outline" className="ml-2 text-xs">
                      {(front.confidence * 100).toFixed(0)}%
                    </Badge>
                  </div>
                  <div>
                    <span className="text-gray-400">Temp Diff:</span>
                    <span className="ml-2 text-cyan-300">
                      {front.temperature_diff?.toFixed(1)}°C
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && thermalFronts.length === 0 && !error && (
          <div className="text-center text-gray-400 py-4">
            No thermal fronts detected in current area
          </div>
        )}
      </div>
    </Card>
  );
};
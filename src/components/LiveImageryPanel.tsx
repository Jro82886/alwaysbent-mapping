import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Eye, EyeOff, Waves, Thermometer, Droplets, Activity } from 'lucide-react';

interface LiveImageryPanelProps {
  onLayerToggle: (layer: string, visible: boolean) => void;
  activeLayers: Set<string>;
}

const LiveImageryPanel: React.FC<LiveImageryPanelProps> = ({ 
  onLayerToggle, 
  activeLayers 
}) => {
  const [opacity, setOpacity] = useState(0.7);
  const [collapsed, setCollapsed] = useState(false);

  const imageryLayers = [
    { 
      id: 'sst', 
      name: 'Sea Surface Temperature', 
      icon: <Thermometer className="w-4 h-4" />,
      color: 'bg-red-500',
      description: 'Live NOAA SST data'
    },
    { 
      id: 'chlorophyll', 
      name: 'Chlorophyll-a', 
      icon: <Activity className="w-4 h-4" />,
      color: 'bg-green-500',
      description: 'Marine productivity'
    },
    { 
      id: 'currents', 
      name: 'Ocean Currents', 
      icon: <Waves className="w-4 h-4" />,
      color: 'bg-blue-500',
      description: 'Current vectors & speed'
    },
    { 
      id: 'salinity', 
      name: 'Salinity', 
      icon: <Droplets className="w-4 h-4" />,
      color: 'bg-cyan-500',
      description: 'Water salinity levels'
    },
    { 
      id: 'waveHeight', 
      name: 'Wave Height', 
      icon: <Waves className="w-4 h-4" />,
      color: 'bg-purple-500',
      description: 'Significant wave heights'
    }
  ];

  return (
    <Card className="bg-slate-900/95 border-slate-700 text-white">
      <div className="flex items-center justify-between p-3 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="font-semibold text-sm">Live Imagery</span>
          <Badge variant="secondary" className="text-xs">
            {activeLayers.size} active
          </Badge>
        </div>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setCollapsed(!collapsed)}
          className="h-6 w-6 p-0"
        >
          {collapsed ? '▼' : '▲'}
        </Button>
      </div>

      {!collapsed && (
        <div className="space-y-3 p-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400">Global Opacity</span>
              <span className="text-xs text-gray-300">{Math.round(opacity * 100)}%</span>
            </div>
            <Slider
              value={[opacity * 100]}
              onValueChange={([value]) => setOpacity(value / 100)}
              max={100}
              step={5}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            {imageryLayers.map((layer) => {
              const isActive = activeLayers.has(layer.id);
              return (
                <div
                  key={layer.id}
                  className={`flex items-center justify-between p-2 rounded-md border transition-colors ${
                    isActive 
                      ? 'bg-slate-800 border-slate-600' 
                      : 'bg-slate-800/50 border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded ${layer.color} ${isActive ? 'opacity-100' : 'opacity-50'}`} />
                    <div className="flex items-center gap-1">
                      {layer.icon}
                      <span className="text-sm font-medium">{layer.name}</span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => onLayerToggle(layer.id, !isActive)}
                    className="h-6 w-6 p-0"
                  >
                    {isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="text-xs text-gray-400 pt-2 border-t border-slate-700">
            <div>Real-time oceanographic data</div>
            <div>Updated every 6 hours</div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default LiveImageryPanel;
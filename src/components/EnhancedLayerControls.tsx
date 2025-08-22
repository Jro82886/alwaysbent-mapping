import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Layers, Thermometer, Waves, Fish, Clock } from 'lucide-react';

interface LayerConfig {
  id: string;
  name: string;
  enabled: boolean;
  opacity: number;
  icon: React.ReactNode;
  category: 'oceanographic' | 'biological' | 'forecast';
}

interface EnhancedLayerControlsProps {
  onLayerToggle: (layerId: string, enabled: boolean) => void;
  onOpacityChange: (layerId: string, opacity: number) => void;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
  currentDate: string;
  currentTime: string;
}

export const EnhancedLayerControls: React.FC<EnhancedLayerControlsProps> = ({
  onLayerToggle,
  onOpacityChange,
  onDateChange,
  onTimeChange,
  currentDate,
  currentTime
}) => {
  const [layers, setLayers] = useState<LayerConfig[]>([
    {
      id: 'sst',
      name: 'Sea Surface Temperature',
      enabled: true,
      opacity: 0.7,
      icon: <Thermometer className="w-4 h-4" />,
      category: 'oceanographic'
    },
    {
      id: 'chlorophyll',
      name: 'Chlorophyll-a',
      enabled: false,
      opacity: 0.6,
      icon: <Waves className="w-4 h-4 text-green-500" />,
      category: 'biological'
    },
    {
      id: 'hotspots',
      name: 'Fishing Hotspots',
      enabled: true,
      opacity: 0.9,
      icon: <Fish className="w-4 h-4 text-orange-500" />,
      category: 'biological'
    }
  ]);

  const handleToggle = (layerId: string, enabled: boolean) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, enabled } : layer
    ));
    onLayerToggle(layerId, enabled);
  };

  const handleOpacity = (layerId: string, opacity: number) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, opacity: opacity / 100 } : layer
    ));
    onOpacityChange(layerId, opacity / 100);
  };

  const categoryGroups = {
    oceanographic: layers.filter(l => l.category === 'oceanographic'),
    biological: layers.filter(l => l.category === 'biological'),
    forecast: layers.filter(l => l.category === 'forecast')
  };

  return (
    <Card className="w-80 bg-white/95 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Layers className="w-5 h-5" />
          Layer Controls
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Temporal Controls */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span className="text-sm font-medium">Date & Time</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={currentDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="px-2 py-1 border rounded text-sm"
            />
            <input
              type="time"
              value={currentTime}
              onChange={(e) => onTimeChange(e.target.value)}
              className="px-2 py-1 border rounded text-sm"
            />
          </div>
        </div>

        {/* Layer Categories */}
        {Object.entries(categoryGroups).map(([category, categoryLayers]) => (
          categoryLayers.length > 0 && (
            <div key={category} className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700 capitalize border-b pb-1">
                {category}
              </h4>
              
              {categoryLayers.map(layer => (
                <div key={layer.id} className="space-y-2 p-2 bg-gray-50 rounded">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {layer.icon}
                      <span className="text-sm">{layer.name}</span>
                    </div>
                    <Switch
                      checked={layer.enabled}
                      onCheckedChange={(checked) => handleToggle(layer.id, checked)}
                    />
                  </div>
                  
                  {layer.enabled && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>Opacity</span>
                        <span>{Math.round(layer.opacity * 100)}%</span>
                      </div>
                      <Slider
                        value={[layer.opacity * 100]}
                        onValueChange={([value]) => handleOpacity(layer.id, value)}
                        max={100}
                        step={10}
                        className="w-full"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ))}
      </CardContent>
    </Card>
  );
};
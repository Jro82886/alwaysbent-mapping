import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { ChevronLeft, ChevronRight, Layers, Eye, EyeOff } from 'lucide-react';

interface OverlayControlsProps {
  overlays: {
    sst: boolean;
    chlorophyll: boolean;
    commercialFishingTracks: boolean;
    bathymetry: boolean;
    advancedBathymetry: boolean;
    userLocation: boolean;
    userTracking: boolean;
    currentVectors: boolean;
    waveHeight: boolean;
    salinity: boolean;
    fishAggregations: boolean;
    vesselTracking: boolean;
  };
  onToggleOverlay: (overlay: string) => void;
  chronoIndex: number;
  onChronoChange: (direction: 'prev' | 'next') => void;
  temperatureUnit: 'celsius' | 'fahrenheit';
  depthUnit: 'meters' | 'fathoms' | 'feet';
  onTemperatureUnitChange: (unit: 'celsius' | 'fahrenheit') => void;
  onDepthUnitChange: (unit: 'meters' | 'fathoms' | 'feet') => void;
  opacity?: number;
  onOpacityChange?: (opacity: number) => void;
}

const OverlayControls: React.FC<OverlayControlsProps> = ({
  overlays,
  onToggleOverlay,
  chronoIndex,
  onChronoChange,
  temperatureUnit,
  depthUnit,
  onTemperatureUnitChange,
  onDepthUnitChange,
  opacity = 80,
  onOpacityChange
}) => {
  const overlayGroups = [
    {
      title: 'Ocean Data',
      items: [
        { key: 'sst', label: 'Sea Surface Temperature', icon: '🌡️' },
        { key: 'chlorophyll', label: 'Chlorophyll', icon: '🌿' },
        { key: 'salinity', label: 'Salinity', icon: '🧂' },
        { key: 'currentVectors', label: 'Current Vectors', icon: '🌊' },
      ]
    },
    {
      title: 'Marine Life & Vessels',
      items: [
        { key: 'commercialFishingTracks', label: 'Fishing Vessels', icon: '🚢' },
        { key: 'fishAggregations', label: 'Fish Aggregations', icon: '🐟' },
      ]
    },
    {
      title: 'Environmental',
      items: [
        { key: 'waveHeight', label: 'Wave Height', icon: '🌊' },
        { key: 'bathymetry', label: 'Bathymetry', icon: '🗻' },
        { key: 'advancedBathymetry', label: 'Advanced Bathymetry', icon: '🏔️' },
      ]
    },
  ];

  return (
    <Card className="w-80 bg-slate-800/95 border-slate-700 backdrop-blur-sm">
      <CardContent className="p-4 space-y-4">
        <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
          <Layers className="h-4 w-4" />
          Data Overlays
        </h3>
        
        {/* Global Opacity Control */}
        {onOpacityChange && (
          <div className="space-y-2 pb-3 border-b border-slate-600">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 text-sm">Global Opacity</span>
              <span className="text-slate-400 text-xs">{opacity}%</span>
            </div>
            <Slider
              value={[opacity]}
              onValueChange={(value) => onOpacityChange(value[0])}
              max={100}
              min={10}
              step={10}
              className="w-full"
            />
          </div>
        )}

        {/* Overlay Groups */}
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {overlayGroups.map((group) => (
            <div key={group.title} className="space-y-2">
              <h4 className="text-slate-400 text-xs font-medium uppercase tracking-wide">
                {group.title}
              </h4>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <div key={item.key} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-slate-300 text-sm flex items-center gap-2">
                        <span>{item.icon}</span>
                        {item.label}
                      </label>
                      <Switch 
                        checked={overlays[item.key as keyof typeof overlays]} 
                        onCheckedChange={() => onToggleOverlay(item.key)} 
                      />
                    </div>
                    
                     {/* Nested controls */}
                    
                    {item.key === 'commercialFishingTracks' && overlays.commercialFishingTracks && (
                      <div className="flex items-center justify-between ml-6">
                        <label className="text-slate-300 text-sm">Vessel Tracking</label>
                        <Switch 
                          checked={overlays.vesselTracking} 
                          onCheckedChange={() => onToggleOverlay('vesselTracking')} 
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        {/* Controls Section */}
        <div className="pt-3 border-t border-slate-600 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-slate-300 text-sm">Temperature Unit</span>
              <span className="text-slate-400 text-xs">Display Format</span>
            </div>
            <Select value={temperatureUnit} onValueChange={onTemperatureUnitChange}>
              <SelectTrigger className="w-24 h-8 bg-slate-700 border-slate-600">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="celsius">°C</SelectItem>
                <SelectItem value="fahrenheit">°F</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-slate-300 text-sm">Depth Unit</span>
              <span className="text-slate-400 text-xs">Bathymetry Format</span>
            </div>
            <Select value={depthUnit} onValueChange={onDepthUnitChange}>
              <SelectTrigger className="w-24 h-8 bg-slate-700 border-slate-600">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="meters">m</SelectItem>
                <SelectItem value="fathoms">fm</SelectItem>
                <SelectItem value="feet">ft</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OverlayControls;

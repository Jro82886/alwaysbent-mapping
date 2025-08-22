import React, { useState } from 'react';
import { Slider } from '@/components/ui/slider';

interface Layer {
  id: string;
  name: string;
  enabled: boolean;
  opacity: number;
}

interface EnhancedSidebarControlsProps {
  layers: Layer[];
  onLayerToggle: (id: string, enabled: boolean) => void;
  onOpacityChange: (id: string, opacity: number) => void;
  onTimeChange: (time: string) => void;
  onSharpEdgeToggle?: (id: string, enabled: boolean) => void;
}

export default function EnhancedSidebarControls({
  layers,
  onLayerToggle,
  onOpacityChange,
  onTimeChange,
  onSharpEdgeToggle
}: EnhancedSidebarControlsProps) {
  const [selectedDay, setSelectedDay] = useState(0);
  const [sharpEdgeStates, setSharpEdgeStates] = useState<{[key: string]: boolean}>({});

  // Generate 0-9 day options
  const dayOptions = Array.from({ length: 10 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return {
      label: i === 0 ? 'Today' : `${i} days ago`,
      value: date.toISOString().split('T')[0],
      day: i
    };
  });

  const handleTimeSliderChange = (value: number[]) => {
    const day = value[0];
    setSelectedDay(day);
    onTimeChange(dayOptions[day].value);
    console.log(`🕒 Time slider: ${day} days ago (${dayOptions[day].value})`);
  };

  const handleSharpEdgeToggle = (layerId: string, enabled: boolean) => {
    setSharpEdgeStates(prev => ({ ...prev, [layerId]: enabled }));
    onSharpEdgeToggle?.(layerId, enabled);
    console.log(`🔧 Sharp edge ${enabled ? 'enabled' : 'disabled'} for ${layerId}`);
  };

  return (
    <div className="w-80 h-full bg-white border-r border-gray-200 flex flex-col shadow-lg">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-blue-50">
        <h2 className="text-lg font-semibold text-blue-900">Live Ocean Data</h2>
        <p className="text-xs text-blue-700">Interactive SST & Chlorophyll + GFW + Hotspots</p>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Time Slider (0-9 days) */}
        <div className="space-y-3 bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-sm text-gray-800">Time Control</h3>
          <div className="space-y-3">
            <div className="text-sm font-medium text-blue-600">
              {dayOptions[selectedDay]?.label} ({dayOptions[selectedDay]?.value})
            </div>
            <Slider
              value={[selectedDay]}
              onValueChange={handleTimeSliderChange}
              max={9}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Today</span>
              <span>9 days ago</span>
            </div>
          </div>
        </div>

        {/* All Layers */}
        <div className="space-y-4">
          <h3 className="font-semibold text-sm text-gray-800">Ocean Layers</h3>
          
          {layers.map((layer) => (
            <div key={layer.id} className={`space-y-3 p-4 rounded-lg border ${
              layer.id === 'sst' || layer.id === 'chl' ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <label className={`text-sm font-semibold ${
                  layer.id === 'sst' || layer.id === 'chl' ? 'text-blue-900' : 'text-gray-700'
                }`}>{layer.name}</label>
                <input
                  type="checkbox"
                  checked={layer.enabled}
                  onChange={(e) => onLayerToggle(layer.id, e.target.checked)}
                  className="w-4 h-4 text-blue-600"
                />
              </div>
              
              {layer.enabled && (
                <div className="space-y-3">
                  {/* Opacity Control */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-700">
                      <span>Opacity</span>
                      <span className="font-medium">{Math.round(layer.opacity * 100)}%</span>
                    </div>
                    <Slider
                      value={[layer.opacity]}
                      onValueChange={(value) => onOpacityChange(layer.id, value[0])}
                      max={1}
                      step={0.05}
                      className="w-full"
                    />
                  </div>

                  {/* Sharp Edge Toggle for SST/Chl only */}
                  {(layer.id === 'sst' || layer.id === 'chl') && (
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-gray-700">Sharp Edge Enhancement</label>
                      <input
                        type="checkbox"
                        checked={sharpEdgeStates[layer.id] || false}
                        onChange={(e) => handleSharpEdgeToggle(layer.id, e.target.checked)}
                        className="w-3 h-3 text-blue-600"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
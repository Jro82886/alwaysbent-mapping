"use client";
import { useState } from "react";
import { Slider } from "./ui/slider";

interface Layer {
  id: string;
  name: string;
  enabled: boolean;
  opacity: number;
  layer?: L.Layer;
}

interface SidebarLayerControlsProps {
  layers: Layer[];
  onLayerToggle: (id: string, enabled: boolean) => void;
  onOpacityChange: (id: string, opacity: number) => void;
  onTimeChange: (time: string) => void;
}

export default function SidebarLayerControls({
  layers,
  onLayerToggle,
  onOpacityChange,
  onTimeChange
}: SidebarLayerControlsProps) {
  const [selectedTime, setSelectedTime] = useState(0);

  // Generate time options (last 10 days)
  const timeOptions = Array.from({ length: 10 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return {
      label: date.toLocaleDateString(),
      value: date.toISOString().split('T')[0]
    };
  });

  const handleTimeChange = (value: number[]) => {
    const timeIndex = value[0];
    setSelectedTime(timeIndex);
    onTimeChange(timeOptions[timeIndex].value);
  };

  return (
    <div className="w-80 h-full bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold">Layer Controls</h2>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Time Control */}
        <div className="space-y-3">
          <h3 className="font-medium text-sm text-gray-700">Time Control</h3>
          <div className="space-y-2">
            <div className="text-xs text-gray-600">
              Selected: {timeOptions[selectedTime]?.label}
            </div>
            <Slider
              value={[selectedTime]}
              onValueChange={handleTimeChange}
              max={timeOptions.length - 1}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500">
              <span>Today</span>
              <span>10 days ago</span>
            </div>
          </div>
        </div>

        {/* Layer Controls */}
        <div className="space-y-4">
          <h3 className="font-medium text-sm text-gray-700">Layers</h3>
          
          {layers.map((layer) => (
            <div key={layer.id} className="space-y-2 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">{layer.name}</label>
                <input
                  type="checkbox"
                  checked={layer.enabled}
                  onChange={(e) => onLayerToggle(layer.id, e.target.checked)}
                  className="w-4 h-4"
                />
              </div>
              
              {layer.enabled && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Opacity</span>
                    <span>{Math.round(layer.opacity * 100)}%</span>
                  </div>
                  <Slider
                    value={[layer.opacity]}
                    onValueChange={(value) => onOpacityChange(layer.id, value[0])}
                    max={1}
                    step={0.1}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
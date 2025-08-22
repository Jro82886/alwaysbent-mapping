import React from 'react';
import { Card } from '@/components/ui/card';

interface SSTTemperatureLegendProps {
  visible: boolean;
  unit?: 'celsius' | 'fahrenheit';
}

const SSTTemperatureLegend: React.FC<SSTTemperatureLegendProps> = ({ 
  visible, 
  unit = 'fahrenheit' 
}) => {
  if (!visible) return null;

  const tempRanges = unit === 'celsius' 
    ? [
        { temp: '30°C', color: '#8B0000', label: 'Very Hot' },
        { temp: '25°C', color: '#FF0000', label: 'Hot' },
        { temp: '20°C', color: '#FF8C00', label: 'Warm' },
        { temp: '15°C', color: '#FFD700', label: 'Moderate' },
        { temp: '10°C', color: '#00FF00', label: 'Cool' },
        { temp: '5°C', color: '#00BFFF', label: 'Cold' },
        { temp: '0°C', color: '#0000FF', label: 'Very Cold' }
      ]
    : [
        { temp: '90°F', color: '#8B0000', label: 'Very Hot' },
        { temp: '85°F', color: '#FF0000', label: 'Hot' },
        { temp: '80°F', color: '#FF4500', label: 'Warm' },
        { temp: '75°F', color: '#FF8C00', label: 'Moderate' },
        { temp: '70°F', color: '#FFD700', label: 'Cool' },
        { temp: '65°F', color: '#ADFF2F', label: 'Cold' },
        { temp: '60°F', color: '#00BFFF', label: 'Very Cold' }
      ];

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <Card className="bg-black/80 border-gray-700 p-3">
         <div className="text-white text-sm font-semibold mb-2">
           GOES-19 Sea Surface Temperature
         </div>
        <div className="space-y-1">
          {tempRanges.map((range, index) => (
            <div key={index} className="flex items-center gap-2">
              <div 
                className="w-4 h-4 border border-gray-500" 
                style={{ backgroundColor: range.color }}
              />
              <span className="text-xs text-white min-w-[40px]">
                {range.temp}
              </span>
              <span className="text-xs text-gray-300">
                {range.label}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default SSTTemperatureLegend;
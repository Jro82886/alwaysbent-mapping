import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface SSTColorFiltersProps {
  currentFilter: string;
  onFilterChange: (filter: string) => void;
  isVisible: boolean;
}

const SSTColorFilters: React.FC<SSTColorFiltersProps> = ({ 
  currentFilter, 
  onFilterChange, 
  isVisible 
}) => {
  if (!isVisible) return null;

  const filterOptions = [
    { value: 'enhanced', label: 'Enhanced Colors', filter: 'contrast(1.2) saturate(1.4) hue-rotate(15deg) brightness(1.1)' },
    { value: 'natural', label: 'Natural Colors', filter: 'contrast(1.0) saturate(1.0) brightness(1.0)' },
    { value: 'thermal', label: 'Thermal View', filter: 'contrast(1.3) saturate(1.6) hue-rotate(-10deg) brightness(1.2)' },
    { value: 'high-contrast', label: 'High Contrast', filter: 'contrast(1.5) saturate(1.2) brightness(1.1)' },
    { value: 'blue-enhanced', label: 'Blue Enhanced', filter: 'contrast(1.2) saturate(1.3) hue-rotate(-15deg) brightness(1.0)' },
    { value: 'warm-tones', label: 'Warm Tones', filter: 'contrast(1.1) saturate(1.5) hue-rotate(25deg) brightness(1.1)' }
  ];

  return (
    <div className="absolute top-28 right-4 bg-black/90 rounded-lg p-3 pointer-events-auto">
      <div className="text-white text-sm font-medium mb-2">
        SST Color Filter
      </div>
      <Select value={currentFilter} onValueChange={onFilterChange}>
        <SelectTrigger className="w-40 h-8 bg-gray-700 border-gray-600 text-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-gray-800 border-gray-600">
          {filterOptions.map((option) => (
            <SelectItem 
              key={option.value} 
              value={option.value}
              className="text-white hover:bg-gray-700"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export { SSTColorFilters };
export type { SSTColorFiltersProps };
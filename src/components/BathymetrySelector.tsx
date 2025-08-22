import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LayerSpec } from '@/types/layers';

interface BathymetrySelectorProps {
  bathymetryLayers: LayerSpec[];
  selectedLayer: string | null;
  onLayerSelect: (layerId: string) => void;
}

export const BathymetrySelector: React.FC<BathymetrySelectorProps> = ({
  bathymetryLayers,
  selectedLayer,
  onLayerSelect
}) => {
  return (
    <div className="ml-6 space-y-2 py-1">
      <div className="text-xs text-gray-400 mb-2">Select Bathymetry Layer:</div>
      <Select value={selectedLayer || ""} onValueChange={onLayerSelect}>
        <SelectTrigger className="w-full h-8 text-xs bg-gray-800 border-gray-600">
          <SelectValue placeholder="Choose bathymetry layer" />
        </SelectTrigger>
        <SelectContent className="bg-gray-800 border-gray-600">
          {bathymetryLayers.map((layer) => (
            <SelectItem 
              key={layer.id} 
              value={layer.id}
              className="text-xs text-white hover:bg-gray-700"
            >
              {layer.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
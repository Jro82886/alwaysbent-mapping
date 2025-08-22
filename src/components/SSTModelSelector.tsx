import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';

interface SSTModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  className?: string;
}

const SSTModelSelector: React.FC<SSTModelSelectorProps> = ({
  selectedModel,
  onModelChange,
  className = ""
}) => {
  const models = [
    { id: 'mur', name: 'JPL MUR SST (High-Res)', description: 'Multi-scale Ultra-high Resolution' },
    { id: 'modis', name: 'MODIS Aqua SST', description: 'Daily satellite imagery' },
    { id: 'avhrr', name: 'AVHRR Pathfinder', description: '14-day composite' }
  ];

  return (
    <Card className={`bg-black/80 border-gray-700 p-3 ${className}`}>
      <div className="space-y-2">
        <label className="text-xs text-white font-medium">SST Data Source</label>
        <Select value={selectedModel} onValueChange={onModelChange}>
          <SelectTrigger className="w-full h-8 text-xs bg-gray-800 border-gray-600">
            <SelectValue placeholder="Select SST model" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-600">
            {models.map((model) => (
              <SelectItem key={model.id} value={model.id} className="text-xs">
                <div>
                  <div className="font-medium">{model.name}</div>
                  <div className="text-gray-400 text-xs">{model.description}</div>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </Card>
  );
};

export default SSTModelSelector;
import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface BoundaryControlsProps {
  boundaryTypes: {
    eez: boolean;
    stateWaters: boolean;
    noaaZones: boolean;
    sanctuaries: boolean;
    closures: boolean;
  };
  onBoundaryToggle: (type: keyof BoundaryControlsProps['boundaryTypes'], enabled: boolean) => void;
  visible: boolean;
}

export const BoundaryControls: React.FC<BoundaryControlsProps> = ({
  boundaryTypes,
  onBoundaryToggle,
  visible
}) => {
  if (!visible) return null;

  const boundaryOptions = [
    { key: 'eez' as const, label: 'EEZ Boundaries', color: 'text-blue-500' },
    { key: 'stateWaters' as const, label: 'State Waters (3nm)', color: 'text-orange-500' },
    { key: 'noaaZones' as const, label: 'NOAA Fishing Zones', color: 'text-green-500' },
    { key: 'sanctuaries' as const, label: 'Marine Sanctuaries', color: 'text-purple-500' },
    { key: 'closures' as const, label: 'Seasonal Closures', color: 'text-red-500' }
  ];

  return (
    <Card className="absolute top-4 right-4 w-64 bg-white/95 backdrop-blur-sm shadow-lg z-50">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Maritime Boundaries</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {boundaryOptions.map(({ key, label, color }) => (
          <div key={key} className="flex items-center justify-between">
            <Label htmlFor={key} className={`text-xs ${color} cursor-pointer`}>
              {label}
            </Label>
            <Switch
              id={key}
              checked={boundaryTypes[key]}
              onCheckedChange={(checked) => onBoundaryToggle(key, checked)}
              className="scale-75"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

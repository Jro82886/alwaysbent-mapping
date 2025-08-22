import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface LayerControlsProps {
  onOpacityChange: (layerKey: string, opacity: number) => void;
  onToggleLayer: (layerKey: string, enabled: boolean) => void;
  layers: Record<string, { name: string; opacity: number; enabled: boolean }>;
}

export const LayerOpacityControls: React.FC<LayerControlsProps> = ({
  onOpacityChange,
  onToggleLayer,
  layers
}) => {
  return (
    <Card className="absolute top-4 left-4 w-80 bg-white/90 backdrop-blur-sm z-1000">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Layer Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(layers).map(([key, layer]) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium">{layer.name}</Label>
              <Switch
                checked={layer.enabled}
                onCheckedChange={(checked) => onToggleLayer(key, checked)}
                className="scale-75"
              />
            </div>
            {layer.enabled && (
              <div className="px-2">
                <Slider
                  value={[layer.opacity * 100]}
                  onValueChange={(value) => onOpacityChange(key, value[0] / 100)}
                  max={100}
                  min={0}
                  step={5}
                  className="w-full"
                />
                <div className="text-xs text-gray-500 mt-1">
                  Opacity: {Math.round(layer.opacity * 100)}%
                </div>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
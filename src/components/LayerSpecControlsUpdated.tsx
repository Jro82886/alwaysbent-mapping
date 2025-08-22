import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Eye, EyeOff } from 'lucide-react';
import { LayerSpec } from '@/types/layers';

interface LayerSpecControlsProps {
  layers: LayerSpec[];
  layerStates: Record<string, { visible: boolean; opacity: number }>;
  onToggleLayer: (layerTitle: string) => void;
  onOpacityChange: (layerTitle: string, opacity: number) => void;
}

export const LayerSpecControls: React.FC<LayerSpecControlsProps> = ({
  layers,
  layerStates,
  onToggleLayer,
  onOpacityChange
}) => {
  const [showControls, setShowControls] = useState(true);

  return (
    <Card className="bg-black/90 border-gray-700 text-white p-3 min-w-64">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Data Layers</h3>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setShowControls(!showControls)}
          className="h-6 w-6 p-0"
        >
          {showControls ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
        </Button>
      </div>

      {showControls && (
        <div className="space-y-3">
          {layers.map((layer) => {
            const state = layerStates[layer.title] || { visible: false, opacity: 0.75 };
            return (
              <div key={layer.title} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={state.visible}
                      onCheckedChange={() => onToggleLayer(layer.title)}
                    />
                    <span className="text-xs">{layer.title}</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    {layer.kind.toUpperCase()}
                  </div>
                </div>
                
                {state.visible && (
                  <div className="ml-6 space-y-1">
                    <div className="text-xs text-gray-400">
                      Opacity: {Math.round(state.opacity * 100)}%
                    </div>
                    <Slider
                      value={[state.opacity * 100]}
                      onValueChange={([value]) => onOpacityChange(layer.title, value / 100)}
                      max={100}
                      step={5}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
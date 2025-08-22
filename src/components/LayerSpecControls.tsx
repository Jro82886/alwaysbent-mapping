import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Eye, EyeOff, Settings } from 'lucide-react';
import { LayerSpec } from '@/types/layers';
import { ALL_LAYERS } from '@/layers/layer-specs';

interface LayerState {
  visible: boolean;
  opacity: number;
}

interface LayerSpecControlsProps {
  onLayerToggle?: (layerSpec: LayerSpec, visible: boolean) => void;
  onOpacityChange?: (layerSpec: LayerSpec, opacity: number) => void;
}

const LayerSpecControls: React.FC<LayerSpecControlsProps> = ({
  onLayerToggle,
  onOpacityChange
}) => {
  const [showControls, setShowControls] = useState(true);
  const [layerStates, setLayerStates] = useState<Record<string, LayerState>>(() => {
    const initial: Record<string, LayerState> = {};
    ALL_LAYERS.forEach(layer => {
      initial[layer.title] = {
        visible: layer.options?.visible ?? false,
        opacity: (layer.options?.opacity ?? 0.75) * 100
      };
    });
    return initial;
  });

  const toggleLayer = (layer: LayerSpec) => {
    const currentState = layerStates[layer.title];
    const newVisible = !currentState.visible;
    
    setLayerStates(prev => ({
      ...prev,
      [layer.title]: { ...prev[layer.title], visible: newVisible }
    }));
    
    onLayerToggle?.(layer, newVisible);
  };

  const updateOpacity = (layer: LayerSpec, opacity: number) => {
    setLayerStates(prev => ({
      ...prev,
      [layer.title]: { ...prev[layer.title], opacity }
    }));
    
    onOpacityChange?.(layer, opacity / 100);
  };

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
          {ALL_LAYERS.map((layer) => {
            const state = layerStates[layer.title];
            return (
              <div key={layer.title} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={state.visible}
                      onCheckedChange={() => toggleLayer(layer)}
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
                      Opacity: {Math.round(state.opacity)}%
                    </div>
                    <Slider
                      value={[state.opacity]}
                      onValueChange={([value]) => updateOpacity(layer, value)}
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

export default LayerSpecControls;
export { LayerSpecControls };
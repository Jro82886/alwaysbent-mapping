import React from 'react';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { WMS_LAYER_SPECS } from '@/layers/wms-endpoints';
import { LayerSpec } from '@/layers/comprehensive-layer-specs';

interface WMSLayerControlsProps {
  layers: (LayerSpec & { opacity?: number })[];
  onToggleLayer: (layerId: string) => void;
  onUpdateOpacity: (layerId: string, opacity: number) => void;
}

export const WMSLayerControls: React.FC<WMSLayerControlsProps> = ({
  layers,
  onToggleLayer,
  onUpdateOpacity
}) => {
  return (
    <Card className="w-80 p-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Oceanographic Layers</h3>
        <p className="text-sm text-muted-foreground">Direct WMS feeds from Rutgers & NOAA</p>
      </div>
      
      <div className="space-y-4">
        {WMS_LAYER_SPECS.map(layer => {
          const layerState = layers.find(l => l.id === layer.id);
          const opacity = layerState?.opacity || 70;
          
          return (
            <div key={layer.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor={layer.id} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-sm">{layer.title}</span>
                </Label>
                <Switch
                  id={layer.id}
                  checked={layer.visible}
                  onCheckedChange={() => onToggleLayer(layer.id)}
                />
              </div>
              
              {layer.visible && (
                <div className="ml-5 space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    Opacity: {opacity}%
                  </Label>
                  <Slider
                    value={[opacity]}
                    onValueChange={([value]) => onUpdateOpacity(layer.id, value)}
                    max={100}
                    step={10}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
};
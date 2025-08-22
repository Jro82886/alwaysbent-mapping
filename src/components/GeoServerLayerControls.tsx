import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { GEOSERVER_LAYERS } from '@/layers/geoserver-layers';
import { GeoServerWMSLayer } from './GeoServerWMSLayer';

interface LayerState {
  visible: boolean;
  opacity: number;
}

export function GeoServerLayerControls() {
  const [layers, setLayers] = useState<Record<string, LayerState>>(() => {
    const initial: Record<string, LayerState> = {};
    Object.keys(GEOSERVER_LAYERS).forEach(key => {
      initial[key] = { visible: false, opacity: GEOSERVER_LAYERS[key as keyof typeof GEOSERVER_LAYERS].opacity };
    });
    return initial;
  });

  const [currentTime, setCurrentTime] = useState<string>("");

  const toggleLayer = (layerKey: string) => {
    setLayers(prev => ({
      ...prev,
      [layerKey]: { ...prev[layerKey], visible: !prev[layerKey].visible }
    }));
  };

  const updateOpacity = (layerKey: string, opacity: number) => {
    setLayers(prev => ({
      ...prev,
      [layerKey]: { ...prev[layerKey], opacity: opacity / 100 }
    }));
  };

  const temperatureLayers = Object.entries(GEOSERVER_LAYERS).filter(([_, layer]) => 
    layer.category === 'temperature'
  );

  const biologyLayers = Object.entries(GEOSERVER_LAYERS).filter(([_, layer]) => 
    layer.category === 'biology'
  );

  return (
    <>
      {/* Render active layers */}
      {Object.entries(layers).map(([key, state]) => {
        if (!state.visible) return null;
        const layer = GEOSERVER_LAYERS[key as keyof typeof GEOSERVER_LAYERS];
        return (
          <GeoServerWMSLayer
            key={key}
            layerName={layer.name}
            opacity={state.opacity}
            visible={state.visible}
            timeParam={currentTime}
          />
        );
      })}

      {/* Controls Panel */}
      <Card className="w-80">
        <CardHeader>
          <CardTitle>GeoServer Layers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          
          {/* Temperature Layers */}
          <div>
            <h4 className="font-semibold mb-2">Sea Surface Temperature</h4>
            {temperatureLayers.map(([key, layer]) => (
              <div key={key} className="space-y-2 mb-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">{layer.title}</Label>
                  <Switch
                    checked={layers[key]?.visible || false}
                    onCheckedChange={() => toggleLayer(key)}
                  />
                </div>
                {layers[key]?.visible && (
                  <div className="pl-4">
                    <Label className="text-xs">Opacity: {Math.round((layers[key]?.opacity || 0) * 100)}%</Label>
                    <Slider
                      value={[(layers[key]?.opacity || 0) * 100]}
                      onValueChange={([value]) => updateOpacity(key, value)}
                      max={100}
                      step={5}
                      className="mt-1"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Biology Layers */}
          <div>
            <h4 className="font-semibold mb-2">Chlorophyll</h4>
            {biologyLayers.map(([key, layer]) => (
              <div key={key} className="space-y-2 mb-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm">{layer.title}</Label>
                  <Switch
                    checked={layers[key]?.visible || false}
                    onCheckedChange={() => toggleLayer(key)}
                  />
                </div>
                {layers[key]?.visible && (
                  <div className="pl-4">
                    <Label className="text-xs">Opacity: {Math.round((layers[key]?.opacity || 0) * 100)}%</Label>
                    <Slider
                      value={[(layers[key]?.opacity || 0) * 100]}
                      onValueChange={([value]) => updateOpacity(key, value)}
                      max={100}
                      step={5}
                      className="mt-1"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

        </CardContent>
      </Card>
    </>
  );
}
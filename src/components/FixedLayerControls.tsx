import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import L from 'leaflet';

interface LayerControlsProps {
  layers: {
    sst?: L.TileLayer.WMS;
    chl?: L.TileLayer.WMS;
    bathy?: L.Layer;
    contours?: L.Layer;
    surveys?: L.Layer;
    hotspots?: L.Layer;
  };
  map: L.Map | null;
}


export default function FixedLayerControls({ layers, map }: LayerControlsProps) {
  const [layerStates, setLayerStates] = useState({
    sst: { visible: false, opacity: 0.9 },
    chl: { visible: false, opacity: 0.75 },
    bathy: { visible: false, opacity: 0.6 },
    contours: { visible: false, opacity: 0.7 },
    surveys: { visible: false, opacity: 0.8 },
    hotspots: { visible: false, opacity: 0.8 }
  });

  const [timeOffset, setTimeOffset] = useState(0);

  // Handle layer visibility
  const toggleLayer = (layerKey: keyof typeof layers) => {
    if (!map || !layers[layerKey]) return;
    
    const layer = layers[layerKey];
    const isVisible = layerStates[layerKey].visible;
    
    try {
      if (isVisible) {
        map.removeLayer(layer as any);
      } else {
        if ('addTo' in layer) {
          (layer as any).addTo(map);
        } else {
          map.addLayer(layer as any);
        }
      }
      
      setLayerStates(prev => ({
        ...prev,
        [layerKey]: { ...prev[layerKey], visible: !isVisible }
      }));
    } catch (error) {
      console.error(`Error toggling ${layerKey}:`, error);
    }
  };

  // Handle opacity changes
  const updateOpacity = (layerKey: keyof typeof layers, opacity: number) => {
    if (!layers[layerKey]) return;
    
    const layer = layers[layerKey];
    try {
      if ('setOpacity' in layer) {
        (layer as any).setOpacity(opacity);
      }
      
      setLayerStates(prev => ({
        ...prev,
        [layerKey]: { ...prev[layerKey], opacity }
      }));
    } catch (error) {
      console.error(`Error setting opacity for ${layerKey}:`, error);
    }
  };

  // Handle time changes for WMS layers
  const updateTimeOffset = (days: number) => {
    setTimeOffset(days);
    const targetDate = new Date();
    targetDate.setUTCDate(targetDate.getUTCDate() - days);
    const isoTime = targetDate.toISOString();
    
    try {
      if (layers.sst && 'setParams' in layers.sst) {
        (layers.sst as any).setParams({ time: isoTime });
      }
      if (layers.chl && 'setParams' in layers.chl) {
        (layers.chl as any).setParams({ time: isoTime });
      }
    } catch (error) {
      console.error("Error updating time parameters:", error);
    }
  };

  return (
    <Card className="bg-white/95 backdrop-blur-sm w-80">
      <CardHeader>
        <CardTitle>Ocean Data Layers</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Time Control */}
        <div className="space-y-2 p-3 border rounded-lg">
          <label className="text-sm font-medium">Time: {timeOffset} days ago</label>
          <Slider
            value={[timeOffset]}
            onValueChange={([value]) => updateTimeOffset(value)}
            max={10}
            min={0}
            step={1}
            className="w-full"
          />
        </div>

        {/* Layer Controls */}
        <div className="space-y-3">
           {[
            { key: 'hotspots', name: 'Real-time Hotspots', color: 'text-red-600' },
            { key: 'chl', name: 'Chlorophyll-a', color: 'text-green-600' },
            { key: 'bathy', name: 'Bathymetry Relief', color: 'text-blue-600' },
            { key: 'contours', name: 'Depth Contours', color: 'text-purple-600' },
            { key: 'surveys', name: 'Hydro Surveys', color: 'text-orange-600' }
           ].map(({ key, name, color }) => {
            const layerKey = key as keyof typeof layers;
            const state = layerStates[layerKey];
            const hasLayer = !!layers[layerKey];
            
            return (
              <div key={key} className="space-y-2 p-3 border rounded-lg">
                <div className="flex items-center justify-between">
                  <label className={`font-medium ${color} text-sm`}>{name}</label>
                  <Switch
                    checked={state.visible && hasLayer}
                    onCheckedChange={() => toggleLayer(layerKey)}
                    disabled={!hasLayer}
                  />
                </div>
                
                {state.visible && hasLayer && (
                  <div className="space-y-2">
                    <label className="text-sm text-gray-600">
                      Opacity: {Math.round(state.opacity * 100)}%
                    </label>
                    <Slider
                      value={[state.opacity]}
                      onValueChange={([value]) => updateOpacity(layerKey, value)}
                      max={1}
                      min={0}
                      step={0.05}
                      className="w-full"
                    />
                  </div>
                )}
                
                {!hasLayer && (
                  <Badge variant="secondary" className="text-xs">Not Available</Badge>
                )}
              </div>
            );
          })}

          {/* SST Toggle */}
          <div className="space-y-2 p-3 border rounded-lg">
            <div className="flex items-center justify-between">
              <label className="font-medium text-red-500 text-sm">Sea Surface Temperature</label>
              <Switch
                checked={layerStates.sst.visible && !!layers.sst}
                onCheckedChange={() => toggleLayer('sst')}
                disabled={!layers.sst}
              />
            </div>
            
            {layerStates.sst.visible && layers.sst && (
              <div className="space-y-2">
                <label className="text-sm text-gray-600">
                  Opacity: {Math.round(layerStates.sst.opacity * 100)}%
                </label>
                <Slider
                  value={[layerStates.sst.opacity]}
                  onValueChange={([value]) => updateOpacity('sst', value)}
                  max={1}
                  min={0}
                  step={0.05}
                  className="w-full"
                />
              </div>
            )}
            
            {!layers.sst && (
              <Badge variant="secondary" className="text-xs">Not Available</Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
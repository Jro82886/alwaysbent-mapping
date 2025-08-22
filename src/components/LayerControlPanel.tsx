import React, { useState } from "react";
import { Card } from "./ui/card";
import { Switch } from "./ui/switch";
import { Slider } from "./ui/slider";
import { Label } from "./ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import VesselControlsWithFlag from "./VesselControlsWithFlag";
import L from "leaflet";

interface LayerControlPanelProps {
  layers: {
    sst: L.TileLayer.WMS | null;
    chl: L.TileLayer.WMS | null;
    bathyRelief: L.Layer | null;
    bathyContours: L.Layer | null;
    hydroSurvey: L.Layer | null;
  };
  map: L.Map | null;
}

const LAYER_CONFIG = {
  sst: { opacity: 0.9, name: "Sea Surface Temperature" },
  chl: { opacity: 0.85, name: "Chlorophyll-a" },
  bathyRelief: { opacity: 0.6, name: "Bathymetry Relief" },
  bathyContours: { opacity: 0.7, name: "Bathymetric Contours" }
};

export default function LayerControlPanel({ layers, map }: LayerControlPanelProps) {
  const [layerStates, setLayerStates] = useState({
    sst: { visible: true, opacity: LAYER_CONFIG.sst.opacity },
    chl: { visible: true, opacity: LAYER_CONFIG.chl.opacity },
    bathyRelief: { visible: true, opacity: LAYER_CONFIG.bathyRelief.opacity },
    bathyContours: { visible: true, opacity: LAYER_CONFIG.bathyContours.opacity }
  });

  const [vesselStates, setVesselStates] = useState({
    showVessels: true,
    showCommercial: true,
    showRecreational: false
  });

  const toggleLayer = (layerKey: keyof typeof layers) => {
    if (!map || !layers[layerKey]) return;
    
    const layer = layers[layerKey];
    const isVisible = layerStates[layerKey].visible;
    
    if (isVisible) {
      map.removeLayer(layer as any);
    } else {
      (layer as any).addTo(map);
    }
    
    setLayerStates(prev => ({
      ...prev,
      [layerKey]: { ...prev[layerKey], visible: !isVisible }
    }));
  };

  const updateOpacity = (layerKey: keyof typeof layers, opacity: number) => {
    if (!layers[layerKey]) return;
    
    const layer = layers[layerKey];
    if ('setOpacity' in layer) {
      (layer as any).setOpacity(opacity);
    }
    
    setLayerStates(prev => ({
      ...prev,
      [layerKey]: { ...prev[layerKey], opacity }
    }));
  };

  const [timeOffset, setTimeOffset] = useState(0);

  const updateTimeOffset = (days: number) => {
    setTimeOffset(days);
    const targetDate = new Date();
    targetDate.setUTCDate(targetDate.getUTCDate() - days);
    const isoTime = targetDate.toISOString();
    
    // Update WMS layers with new time
    if (layers.sst && 'setParams' in layers.sst) {
      (layers.sst as any).setParams({ time: isoTime });
    }
    if (layers.chl && 'setParams' in layers.chl) {
      (layers.chl as any).setParams({ time: isoTime });
    }
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="layers" className="w-80">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="layers">Layers</TabsTrigger>
          <TabsTrigger value="vessels">Vessels</TabsTrigger>
        </TabsList>
        
        <TabsContent value="layers">
          <Card className="bg-white/95 backdrop-blur-sm">
            <div className="p-4 space-y-4">
              <h3 className="text-lg font-semibold">Ocean Layers</h3>
              
              {/* Time Slider */}
              <div className="space-y-2">
                <Label>Time: {timeOffset} days ago</Label>
                <Slider
                  value={[timeOffset]}
                  onValueChange={([value]) => updateTimeOffset(value)}
                  max={10}
                  min={0}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Layer Toggles */}
              {Object.entries(LAYER_CONFIG).map(([key, config]) => {
                const layerKey = key as keyof typeof layers;
                const state = layerStates[layerKey];
                
                return (
                  <div key={key} className="space-y-3 p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">{config.name}</Label>
                      <Switch
                        checked={state.visible}
                        onCheckedChange={() => toggleLayer(layerKey)}
                      />
                    </div>
                    
                    {state.visible && (
                      <div className="space-y-2">
                        <Label className="text-sm text-gray-600">
                          Opacity: {Math.round(state.opacity * 100)}%
                        </Label>
                        <Slider
                          value={[state.opacity]}
                          onValueChange={([value]) => updateOpacity(layerKey, value)}
                          max={1}
                          min={0}
                          step={0.1}
                          className="w-full"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>
        
        <TabsContent value="vessels">
          <VesselControlsWithFlag
            showVessels={vesselStates.showVessels}
            onToggleVessels={(enabled) => setVesselStates(prev => ({ ...prev, showVessels: enabled }))}
            showCommercial={vesselStates.showCommercial}
            onToggleCommercial={(enabled) => setVesselStates(prev => ({ ...prev, showCommercial: enabled }))}
            showRecreational={vesselStates.showRecreational}
            onToggleRecreational={(enabled) => setVesselStates(prev => ({ ...prev, showRecreational: enabled }))}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
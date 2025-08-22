import React, { useState, useEffect } from 'react';
import LeafletMap from './LeafletMap';
import LeafletWMSOverlay from './LeafletWMSOverlay';
import LeafletHotspotOverlay from './LeafletHotspotOverlay';
import { ALL_LAYERS, OCEANOGRAPHIC_LAYERS } from '@/layers/master-layers';
import { LayerSpec } from '@/layers/comprehensive-layer-specs';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import L from 'leaflet';

const UnifiedMapApplication: React.FC = () => {
  const [activeLayers, setActiveLayers] = useState<Set<string>>(new Set());
  const [showHotspots, setShowHotspots] = useState(true);
  const [forecastHours, setForecastHours] = useState<6 | 36>(6);
  const [mapBounds, setMapBounds] = useState<[[number, number], [number, number]]>([
    [40.0, -75.0], [41.0, -73.0]
  ]);
  const [map, setMap] = useState<L.Map | null>(null);

  // Filter WMS layers only
  const wmsLayers = ALL_LAYERS.filter(layer => layer.kind === 'wms');

  const toggleLayer = (layerId: string) => {
    const newActiveLayers = new Set(activeLayers);
    if (newActiveLayers.has(layerId)) {
      newActiveLayers.delete(layerId);
    } else {
      newActiveLayers.add(layerId);
    }
    setActiveLayers(newActiveLayers);
  };

  const enableAllOceanographic = () => {
    const oceanIds = OCEANOGRAPHIC_LAYERS.map(layer => layer.id);
    setActiveLayers(new Set([...activeLayers, ...oceanIds]));
  };

  const clearAllLayers = () => {
    setActiveLayers(new Set());
  };

  return (
    <div className="w-full h-screen relative bg-gray-900">
      {/* Real Leaflet Map */}
      <LeafletMap
        center={[40.5, -74.0]}
        zoom={8}
        onBoundsChange={setMapBounds}
        onMapReady={setMap}
        className="w-full h-full"
      />


      {/* Control Panel */}
      <Card className="absolute top-4 left-4 p-4 max-w-sm bg-white/90 backdrop-blur">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Unified Fishing Map</h3>
            <Button size="sm" onClick={clearAllLayers}>Clear All</Button>
          </div>

          {/* Hotspot Controls */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Daily Hotspots</span>
              <Switch 
                checked={showHotspots}
                onCheckedChange={setShowHotspots}
              />
            </div>
            
            <div className="space-y-2">
              <div className="text-xs text-gray-600">
                {forecastHours === 6 ? 
                  'Current eddy & edge detection' :
                  'Predicted eddies for next 3 days'
                }
              </div>
              <Select value={forecastHours.toString()} onValueChange={(v) => setForecastHours(Number(v) as 6 | 36)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="6">Today's Edges (6h)</SelectItem>
                  <SelectItem value="36">Future Eddies (36h)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {/* Quick Layer Groups */}
          <div className="space-y-2">
            <Button 
              size="sm" 
              variant="outline" 
              onClick={enableAllOceanographic}
              className="w-full"
            >
              Enable Ocean Data
            </Button>
          </div>

          {/* Individual Layer Controls */}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            <h4 className="text-sm font-medium">WMS Layers</h4>
            {wmsLayers.map(layer => (
              <div key={layer.id} className="flex items-center justify-between">
                <span className="text-xs">{layer.name}</span>
                <Switch
                  checked={activeLayers.has(layer.id)}
                  onCheckedChange={() => toggleLayer(layer.id)}
                />
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Status Indicator */}
      <div className="absolute bottom-4 right-4 bg-black/70 text-white p-2 rounded text-sm">
        Active: {activeLayers.size} WMS layers + {showHotspots ? '1' : '0'} hotspot
      </div>
    </div>
  );
};

export default UnifiedMapApplication;
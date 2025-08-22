import React, { useRef, useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ALL_LAYERS, OCEANOGRAPHIC_LAYERS } from '@/layers/master-layers';

const ArcGISUnifiedFishingMap: React.FC = () => {
  const mapDiv = useRef<HTMLDivElement>(null);
  const [mapView, setMapView] = useState<any>(null);
  const [activeLayers, setActiveLayers] = useState<Set<string>>(new Set());
  const [showHotspots, setShowHotspots] = useState(true);
  const [forecastHours, setForecastHours] = useState<6 | 36>(6);

  // Initialize ArcGIS Map
  useEffect(() => {
    const initializeMap = async () => {
      try {
        const [Map, MapView, TileLayer] = await Promise.all([
          import('@arcgis/core/Map').then(m => m.default),
          import('@arcgis/core/views/MapView').then(m => m.default),
          import('@arcgis/core/layers/TileLayer').then(m => m.default)
        ]);

        const map = new Map({
          basemap: 'satellite'
        });

        const view = new MapView({
          container: mapDiv.current!,
          map: map,
          center: [-74.0, 40.5],
          zoom: 8
        });

        await view.when();
        setMapView(view);
        
        console.log('✅ ArcGIS Map initialized');
      } catch (error) {
        console.error('❌ Failed to initialize ArcGIS Map:', error);
      }
    };

    if (mapDiv.current) {
      initializeMap();
    }

    return () => {
      if (mapView) {
        mapView.destroy();
      }
    };
  }, []);

  // Add WMS Layers
  useEffect(() => {
    if (!mapView) return;

    const addWMSLayers = async () => {
      try {
        const { default: WMSLayer } = await import('@arcgis/core/layers/WMSLayer');
        
        // Remove existing layers
        mapView.map.removeAll();

        // Add active WMS layers
        for (const layerId of activeLayers) {
          const layer = ALL_LAYERS.find(l => l.id === layerId && l.kind === 'wms');
          if (layer) {
            const wmsLayer = new WMSLayer({
              url: layer.capsUrl,
              sublayers: [{
                name: layer.name,
                title: layer.title || layer.name
              }]
            });
            mapView.map.add(wmsLayer);
          }
        }
      } catch (error) {
        console.error('❌ Failed to add WMS layers:', error);
      }
    };

    addWMSLayers();
  }, [mapView, activeLayers]);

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

  const wmsLayers = ALL_LAYERS.filter(layer => layer.kind === 'wms');

  return (
    <div className="w-full h-screen relative">
      {/* ArcGIS Map Container */}
      <div ref={mapDiv} className="w-full h-full" />

      {/* Control Panel */}
      <Card className="absolute top-4 left-4 p-4 max-w-sm bg-white/90 backdrop-blur">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">ArcGIS Fishing Map</h3>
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

          {/* Quick Actions */}
          <Button 
            size="sm" 
            variant="outline" 
            onClick={enableAllOceanographic}
            className="w-full"
          >
            Enable Ocean Data
          </Button>

          {/* Layer Controls */}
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

      {/* Status */}
      <div className="absolute bottom-4 right-4 bg-black/70 text-white p-2 rounded text-sm">
        Active: {activeLayers.size} layers + {showHotspots ? '1' : '0'} hotspot
      </div>
    </div>
  );
};

export default ArcGISUnifiedFishingMap;
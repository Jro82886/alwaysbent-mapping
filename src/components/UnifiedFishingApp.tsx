import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
import ArcGISMap from './ArcGISMap';
import WMSGeoreferencedOverlay from './WMSGeoreferencedOverlay';
import { ComprehensiveLayerControls } from './ComprehensiveLayerControls';
import { oceanographicLayers } from '@/layers/oceanographic-layers';
import { MID_ATLANTIC_BIGHT_BOUNDS, MID_ATLANTIC_CENTER } from './GeographicAlignment';

const UnifiedFishingApp: React.FC = () => {
  const isMobile = useIsMobile();
  const [mapView, setMapView] = useState<__esri.MapView | null>(null);
  const [activeLayers, setActiveLayers] = useState<string[]>([]);
  const [layerOpacities, setLayerOpacities] = useState<Record<string, number>>({});
  const [currentTime, setCurrentTime] = useState<string>(new Date().toISOString().split('T')[0]);

  const bounds: [[number, number], [number, number]] = [
    [MID_ATLANTIC_BIGHT_BOUNDS.west, MID_ATLANTIC_BIGHT_BOUNDS.south],
    [MID_ATLANTIC_BIGHT_BOUNDS.east, MID_ATLANTIC_BIGHT_BOUNDS.north]
  ];

  const handleMapReady = (view: __esri.MapView) => {
    console.log('ArcGIS Map ready - enabling WMS overlays');
    setMapView(view);
  };

  const handleLayerToggle = (layerId: string) => {
    setActiveLayers(prev => 
      prev.includes(layerId) 
        ? prev.filter(id => id !== layerId)
        : [...prev, layerId]
    );
  };

  const handleOpacityChange = (layerId: string, opacity: number) => {
    setLayerOpacities(prev => ({ ...prev, [layerId]: opacity }));
  };

  const visibleLayers = oceanographicLayers.filter(layer => 
    activeLayers.includes(layer.id)
  ).map(layer => ({
    ...layer,
    visible: true
  }));

  return (
    <div className="h-screen w-full relative bg-gray-900 overflow-hidden">
      {/* ArcGIS Base Map */}
      <ArcGISMap
        className="absolute inset-0"
        center={MID_ATLANTIC_CENTER}
        scale={18489297.737236}
        onMapReady={handleMapReady}
      />
      
      {/* WMS Overlays - Georeferenced to ArcGIS */}
      {visibleLayers.map(layer => (
        <WMSGeoreferencedOverlay
          key={layer.id}
          layer={layer}
          opacity={layerOpacities[layer.id] || 0.7}
          bounds={bounds}
          time={currentTime}
          mapView={mapView}
        />
      ))}

      {/* Desktop Controls */}
      {!isMobile && (
        <div className="absolute top-4 left-4 z-30 space-y-2">
          <div className="bg-black/80 text-white px-4 py-2 rounded-lg">
            <h1 className="text-lg font-bold">Always Bent Fishing Intelligence</h1>
            <p className="text-sm text-gray-300">WMS Overlays on ArcGIS Base Map</p>
          </div>
          
          <WMSLayerControls
            layers={oceanographicLayers.map(layer => ({ 
              ...layer, 
              opacity: layerOpacities[layer.id] || 70,
              visible: activeLayers.includes(layer.id)
            }))}
            onToggleLayer={handleLayerToggle}
            onUpdateOpacity={handleOpacityChange}
          />
        </div>
      )}

      {/* Time Controls */}
      <div className="absolute bottom-4 left-4 z-30">
        <Card className="bg-black/80 text-white">
          <CardContent className="p-3">
            <label className="text-sm font-medium">Date:</label>
            <input
              type="date"
              value={currentTime}
              onChange={(e) => setCurrentTime(e.target.value)}
              className="ml-2 bg-gray-700 text-white rounded px-2 py-1 text-sm"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UnifiedFishingApp;
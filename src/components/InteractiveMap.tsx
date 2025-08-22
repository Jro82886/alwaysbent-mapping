import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { LayerControls } from './LayerControls';
import { MapRenderer } from './MapRenderer';
import { MobileBottomSheet } from './MobileBottomSheet';
import { LogCatch } from './LogCatch';
import SpotAnalysisPanel from './SpotAnalysisPanel';
import MapMarker from './MapMarker';
import { downloadGPX } from '../utils/gpx';
import { MID_ATLANTIC_CENTER } from './GeographicAlignment';
interface MapLayer {
  id: string;
  name: string;
  enabled: boolean;
  opacity: number;
  color: string;
}

interface FishingSpot {
  id: string;
  lat: number;
  lng: number;
  name: string;
  score: number;
}

export const InteractiveMap: React.FC = () => {
  const [layers, setLayers] = useState<MapLayer[]>([
    { id: 'sst', name: 'Sea Surface Temperature', enabled: true, opacity: 70, color: '#ff4444' },
    { id: 'currents', name: 'Ocean Currents', enabled: false, opacity: 60, color: '#4444ff' },
    { id: 'chlorophyll', name: 'Chlorophyll', enabled: false, opacity: 50, color: '#44ff44' },
    { id: 'bathymetry', name: 'Bathymetry', enabled: false, opacity: 80, color: '#8844ff' }
  ]);

  // Update fishing spots to Gulf Stream region coordinates
  const [fishingSpots] = useState<FishingSpot[]>([
    { id: '1', lat: 35.2, lng: -75.5, name: 'Cape Hatteras', score: 85 },
    { id: '2', lat: 36.0, lng: -75.0, name: 'Gulf Stream Edge', score: 92 },
    { id: '3', lat: 35.8, lng: -74.8, name: 'Outer Banks', score: 78 }
  ]);

  const [selectedSpot, setSelectedSpot] = useState<string | null>(null);
  // Use proper Gulf Stream region center coordinates to match SST data
  const [mapCenter, setMapCenter] = useState({ 
    lat: MID_ATLANTIC_CENTER.latitude, 
    lng: MID_ATLANTIC_CENTER.longitude 
  });
  const [zoom, setZoom] = useState(10);
  const [showLogCatch, setShowLogCatch] = useState(false);
  const [logCatchLocation, setLogCatchLocation] = useState<{lat: number, lng: number} | null>(null);
  
  // Spot analysis state
  const [showSpotAnalysis, setShowSpotAnalysis] = useState(false);
  const [analysisCoordinates, setAnalysisCoordinates] = useState<{lat: number, lng: number} | null>(null);
  
  // Vessel controls state
  const [aisEnabled, setAisEnabled] = useState(true);
  const [gfwEnabled, setGfwEnabled] = useState(true);
  const [aisOpacity, setAisOpacity] = useState(0.8);
  const [gfwOpacity, setGfwOpacity] = useState(0.8);

  const toggleLayer = (layerId: string) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, enabled: !layer.enabled } : layer
    ));
  };

  const updateOpacity = (layerId: string, opacity: number) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId ? { ...layer, opacity } : layer
    ));
  };

  const addLayer = () => {
    const newLayer: MapLayer = {
      id: `layer-${Date.now()}`,
      name: `Custom Layer ${layers.length + 1}`,
      enabled: true,
      opacity: 50,
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`
    };
    setLayers(prev => [...prev, newLayer]);
  };

  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Fixed coordinate calculation to match the improved MapRenderer logic
    const degreesPerPixel = 0.00001 * Math.pow(2, 15 - zoom);
    const latExtent = (rect.height * degreesPerPixel) / 2;
    const lngExtent = (rect.width * degreesPerPixel) / 2;
    
    const lat = mapCenter.lat + latExtent - (y / rect.height) * (2 * latExtent);
    const lng = mapCenter.lng - lngExtent + (x / rect.width) * (2 * lngExtent);
    
    // Open spot analysis instead of just logging
    setAnalysisCoordinates({ lat, lng });
    setShowSpotAnalysis(true);
    console.log(`Clicked at: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  };

  const handleMapRightClick = (event: React.MouseEvent<HTMLDivElement>) => {
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const lat = mapCenter.lat + (rect.height / 2 - y) * (0.001 / zoom);
    const lng = mapCenter.lng + (x - rect.width / 2) * (0.001 / zoom);
    
    setLogCatchLocation({ lat, lng });
    setShowLogCatch(true);
  };
  const handleSpotClick = (spotId: string) => {
    setSelectedSpot(spotId);
    const spot = fishingSpots.find(s => s.id === spotId);
    if (spot) {
      setMapCenter({ lat: spot.lat, lng: spot.lng });
    }
  };

  const zoomIn = () => setZoom(Math.min(zoom + 1, 15));
  const zoomOut = () => setZoom(Math.max(zoom - 1, 5));

  return (
    <div className="flex h-screen">
      <LayerControls
        layers={layers}
        onToggleLayer={toggleLayer}
        onUpdateOpacity={updateOpacity}
        onAddLayer={addLayer}
      />

      <div className="flex-1 flex flex-col">
        <MapRenderer
          layers={layers}
          fishingSpots={fishingSpots}
          selectedSpot={selectedSpot}
          mapCenter={mapCenter}
          zoom={zoom}
          onMapClick={handleMapClick}
          onSpotClick={handleSpotClick}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
        />

        {/* Spot Details Panel */}
        {selectedSpot && (
          <Card className="m-4 p-4">
            {(() => {
              const spot = fishingSpots.find(s => s.id === selectedSpot);
              return spot ? (
                <div>
                  <h3 className="text-lg font-semibold">{spot.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    Location: {spot?.lat?.toFixed(4) || '0.0000'}, {spot?.lng?.toFixed(4) || '0.0000'}
                  </p>
                  <p className="text-sm">Fishing Score: {spot.score}/100</p>
                  <Button 
                    size="sm" 
                    className="mt-2"
                    onClick={() => setSelectedSpot(null)}
                  >
                    Close
                  </Button>
                </div>
              ) : null;
            })()}
          </Card>
        )}
        
        {/* Spot Analysis Panel */}
        {showSpotAnalysis && analysisCoordinates && (
          <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/20 backdrop-blur-sm">
            <SpotAnalysisPanel
              coordinates={analysisCoordinates}
              onClose={() => {
                setShowSpotAnalysis(false);
                setAnalysisCoordinates(null);
              }}
              currentUser={{ id: 'demo-user', name: 'Demo User' }}
            />
          </div>
        )}

        {/* Map Marker for clicked location */}
        {showSpotAnalysis && analysisCoordinates && (
          <div className="absolute inset-0 pointer-events-none z-25">
            <MapMarker
              lat={analysisCoordinates.lat}
              lng={analysisCoordinates.lng}
              onClose={() => {
                setShowSpotAnalysis(false);
                setAnalysisCoordinates(null);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

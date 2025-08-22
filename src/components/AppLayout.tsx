import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import ArcGISMap from './ArcGISMap';
import OverlayPanel from './OverlayPanel';
import VesselFilter from './VesselFilter';
import WeatherPanel from './WeatherPanel';
import SpotScoreCalculator from './SpotScoreCalculator';
import LayerSpecControls from './LayerSpecControls';
import LayerRenderer from './LayerRenderer';
import { LayerSpec } from '@/types/layers';
import { ALL_LAYERS } from '@/layers/layer-specs';
import WMSOverlay from './WMSOverlay';
import FishingReportsPanel from './FishingReportsPanel';
import PelagicActivityPredictor from './PelagicActivityPredictor';
import OffshoreIntelligence from './OffshoreIntelligence';
import EnhancedTidalPanel from './EnhancedTidalPanel';
import SpotAnalysisPanel from './SpotAnalysisPanel';
import ScaledArcGISHotspotOverlay from './ScaledArcGISHotspotOverlay';
import NavigationHandoff from './NavigationHandoff';
import LiveImageryPanel from './LiveImageryPanel';
import DataOverlays from './DataOverlays';
import { useOceanographicLayers } from '@/hooks/useOceanographicLayers';
import { MapBoundsProvider, useMapBounds } from './DynamicBoundsProvider';
interface SpotScoreData {
  lat: number;
  lng: number;
  vesselDensity: number;
  tempGradient: number;
  userReports: number;
  sst: number;
  chlorophyll: number;
  waveHeight: number;
  totalScore: number;
}

const AppLayout: React.FC = () => {
  const [selectedSpot, setSelectedSpot] = useState<SpotScoreData | null>(null);
  const [currentUser] = useState({ id: '1', name: 'Captain Fisher' });
  const [showHotspots, setShowHotspots] = useState(true);
  const [activeLayers, setActiveLayers] = useState<Map<string, { visible: boolean; opacity: number }>>(new Map());
  const [activeImageryLayers, setActiveImageryLayers] = useState<Set<string>>(new Set());
  const { layers, toggleLayer, selectModel, toggleExpanded } = useOceanographicLayers();

  const handleMapClick = (lat: number, lng: number) => {
    // Simulate spot data calculation
    const spotData: SpotScoreData = {
      lat,
      lng,
      vesselDensity: Math.floor(Math.random() * 15) + 1,
      tempGradient: Math.random() * 2,
      userReports: Math.floor(Math.random() * 5),
      sst: 65 + Math.random() * 15,
      chlorophyll: Math.random() * 1.5,
      waveHeight: 1 + Math.random() * 4,
      totalScore: 0
    };
    setSelectedSpot(spotData);
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="relative w-full h-screen">
        <ArcGISMap 
          className="w-full h-full"
          onMapClick={handleMapClick}
        />
        
        {/* WMS Oceanographic overlays */}
        {layers.filter(layer => layer.enabled).map(layer => (
          <WMSOverlay
            key={`${layer.id}-${layer.selectedModel}`}
            layerId={layer.id}
            model={layer.selectedModel}
            bounds={[[-75.0, 35.0], [-65.0, 42.0]]}
            opacity={0.6}
          />
        ))}
          
        {/* New LayerSpec-based layers */}
        {ALL_LAYERS.map(layerSpec => {
          const layerState = activeLayers.get(layerSpec.title);
          return layerState?.visible ? (
            <LayerRenderer
              key={layerSpec.title}
              layerSpec={layerSpec}
              visible={layerState.visible}
              opacity={layerState.opacity}
              bounds={[[-75.0, 35.0], [-65.0, 42.0]]}
            />
          ) : null;
        })}
        
        {/* Live Data Overlays */}
        <DataOverlays
          overlays={{
            sst: activeImageryLayers.has('sst'),
            chlorophyll: activeImageryLayers.has('chlorophyll'),
            currentVectors: activeImageryLayers.has('currents'),
            salinity: activeImageryLayers.has('salinity'),
            waveHeight: activeImageryLayers.has('waveHeight'),
            bathymetry: false,
            vessels: false,
            userLocation: false,
            fishAggregations: false
          }}
          bounds={[[-75.0, 35.0], [-65.0, 42.0]]}
          selectedDate={new Date().toISOString().split('T')[0]}
          daysToShow={7}
          onMapClick={handleMapClick}
          selectedLocation={selectedSpot ? { lat: selectedSpot.lat, lon: selectedSpot.lng } : undefined}
        />
        
        {/* Scaled ArcGIS Hotspot Overlay - Only shows when user location available */}
        <ScaledArcGISHotspotOverlay
          isVisible={showHotspots}
        />
        
        {/* Control panel with proper styling */}
        <div id="control-panel" className="z-20">
          <div className="panel-header">
            <div className="text-white text-sm font-medium">
              Always Bent Fishing Intelligence
            </div>
          </div>
          <div className="panel-body">
            <LiveImageryPanel 
              onLayerToggle={(layer, visible) => {
                setActiveImageryLayers(prev => {
                  const newSet = new Set(prev);
                  if (visible) {
                    newSet.add(layer);
                  } else {
                    newSet.delete(layer);
                  }
                  return newSet;
                });
              }}
              activeLayers={activeImageryLayers}
            />
            <LayerSpecControls
               onLayerToggle={(layerSpec, visible) => {
                 setActiveLayers(prev => {
                   const newMap = new Map(prev);
                   const current = newMap.get(layerSpec.title) || { visible: false, opacity: 0.75 };
                   newMap.set(layerSpec.title, { ...current, visible });
                   return newMap;
                 });
               }}
               onOpacityChange={(layerSpec, opacity) => {
                 setActiveLayers(prev => {
                   const newMap = new Map(prev);
                   const current = newMap.get(layerSpec.title) || { visible: false, opacity: 0.75 };
                   newMap.set(layerSpec.title, { ...current, opacity });
                   return newMap;
                 });
               }}
            />
          </div>
        </div>

        {/* Spot Analysis Panel - contextual on map click */}
        {selectedSpot && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30">
            <SpotAnalysisPanel
              coordinates={{ lat: selectedSpot.lat, lng: selectedSpot.lng }}
              onClose={() => setSelectedSpot(null)}
              currentUser={currentUser}
            />
          </div>
        )}

        {/* Left side panels for fishing features */}
        <div className="absolute bottom-4 left-4 space-y-4 z-50">
          <FishingReportsPanel 
            currentUser={currentUser}
            currentLocation={selectedSpot ? { lat: selectedSpot.lat, lng: selectedSpot.lng } : undefined}
          />
          <PelagicActivityPredictor 
            location={selectedSpot ? { lat: selectedSpot.lat, lng: selectedSpot.lng } : null}
            oceanData={selectedSpot}
          />
        </div>

        {/* Right side advanced panels */}
        <div className="absolute bottom-4 right-4 space-y-4 z-50">
          <NavigationHandoff 
            destination={selectedSpot ? { 
              lat: selectedSpot.lat, 
              lng: selectedSpot.lng,
              name: `Fishing Spot (Score: ${(selectedSpot.totalScore * 100).toFixed(0)}%)`
            } : undefined}
            currentLocation={{ lat: 40.0, lng: -70.0 }}
          />
          <OffshoreIntelligence 
            coordinates={selectedSpot ? { lat: selectedSpot.lat, lng: selectedSpot.lng } : null}
          />
          <EnhancedTidalPanel 
            coordinates={selectedSpot ? { lat: selectedSpot.lat, lng: selectedSpot.lng } : null}
          />
        </div>

        {/* Map click handler overlay - transparent */}
        <div 
          className="absolute inset-0 cursor-crosshair z-10"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Convert pixel coordinates using EXACT BOUNDS
            // North: 42.0°N, South: 35.0°N, East: -65.0°W, West: -75.0°W
            const lat = 42.0 - ((y / rect.height) * 7.0); // 42 to 35 = 7 degrees
            const lng = -75.0 + ((x / rect.width) * 10.0); // -75 to -65 = 10 degrees
            
            handleMapClick(lat, lng);
          }}
        />
      </div>
    </div>
  );
};

export { AppLayout };
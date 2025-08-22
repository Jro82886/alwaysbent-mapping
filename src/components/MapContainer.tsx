import React, { useState } from 'react';
import ArcGISMap from './ArcGISMap';
import MapSyncManager, { GeographicBounds } from './MapSyncManager';
import DataOverlays from './DataOverlays';
import { MID_ATLANTIC_BIGHT_BOUNDS, MID_ATLANTIC_CENTER } from './GeographicAlignment';
import { Vessel, CurrentVector, WaveData, SalinityData, FishAggregation, SSTImage } from '@/hooks/useDataFetching';

interface MapContainerProps {
  vessels: Vessel[];
  sstImages: SSTImage[];
  currentVectors: CurrentVector[];
  waveData: WaveData[];
  salinityData: SalinityData[];
  fishAggregations: FishAggregation[];
  overlays: any;
  onMapClick?: (lat: number, lng: number) => void;
  onDataPointClick?: (data: any, type: string) => void;
  depthUnit?: 'meters' | 'fathoms' | 'feet';
}

const MapContainer: React.FC<MapContainerProps> = ({
  vessels,
  sstImages,
  currentVectors,
  waveData,
  salinityData,
  fishAggregations,
  overlays,
  onMapClick,
  onDataPointClick
}) => {
  const [mapCenter, setMapCenter] = useState({ 
    lat: MID_ATLANTIC_CENTER.latitude, 
    lng: MID_ATLANTIC_CENTER.longitude 
  });
  const [mapScale, setMapScale] = useState(4622324.434309);
  
  const handleMapSync = (bounds: GeographicBounds) => {
    setMapCenter(bounds.center);
    setMapScale(bounds.scale);
  };

  return (
    <div className="relative h-full w-full">
      <MapSyncManager 
        sstEnabled={overlays.sst || false}
        onMapSync={handleMapSync}
      />
      
      <ArcGISMap 
        onMapClick={onMapClick}
        center={mapCenter}
        scale={mapScale}
      />

      <DataOverlays
        vessels={vessels}
        sstImages={sstImages}
        currentVectors={currentVectors}
        waveData={waveData}
        salinityData={salinityData}
        fishAggregations={fishAggregations}
        overlays={overlays}
        bounds={MID_ATLANTIC_BIGHT_BOUNDS}
        selectedDate={new Date().toISOString().split('T')[0]}
        daysToShow={5}
        onMapClick={onMapClick}
      />
    </div>
  );
};

export default MapContainer;
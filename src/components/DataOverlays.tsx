import React from 'react';
import SSTGeoreferencedOverlay from './SSTGeoreferencedOverlay';
import VesselOverlay from './VesselOverlay';
import BathymetryOverlay from './BathymetryOverlay';
import OceanCurrentsImageOverlay from './OceanCurrentsImageOverlay';
import SalinityImageOverlay from './SalinityImageOverlay';
import WaveHeightImageOverlay from './WaveHeightImageOverlay';
import UserLocationOverlay from './UserLocationOverlay';
import CurrentImageOverlay from './CurrentImageOverlay';
import ChlorophyllImageOverlay from './ChlorophyllImageOverlay';
import WMSImageOverlay from './WMSImageOverlay';
import FishAggregationOverlay from './FishAggregationOverlay';
import FishingAlerts from './FishingAlerts';

import { Vessel, SSTImage, CurrentVector, WaveData, SalinityData, FishAggregation } from '@/hooks/useDataFetching';

interface DataOverlaysProps {
  vessels?: Vessel[];
  currentVectors?: CurrentVector[];
  waveData?: WaveData[];
  salinityData?: SalinityData[];
  fishAggregations?: FishAggregation[];
  sstImages?: SSTImage[];
  overlays: {
    sst?: boolean;
    bathymetry?: boolean;
    currentVectors?: boolean;
    vessels?: boolean;
    chlorophyll?: boolean;
    userLocation?: boolean;
    userTracking?: boolean;
    waveHeight?: boolean;
    salinity?: boolean;
    fishAggregations?: boolean;
    vesselTracking?: boolean;
  };
  bounds: any;
  selectedDate: string;
  daysToShow: number;
  onMapClick?: (lat: number, lng: number) => void;
  userLocation?: { lat: number; lon: number };
  selectedLocation?: { lat: number; lon: number };
}

const DataOverlays: React.FC<DataOverlaysProps> = ({
  vessels = [],
  currentVectors = [],
  waveData = [],
  salinityData = [],
  fishAggregations = [],
  sstImages = [],
  overlays,
  bounds,
  selectedDate,
  daysToShow,
  onMapClick,
  userLocation,
  selectedLocation
}) => {
  console.log('DataOverlays render:', { 
    overlaysState: overlays, 
    sstImagesCount: sstImages.length,
    vesselsCount: vessels.length,
    currentVectorsCount: currentVectors.length,
    waveDataCount: waveData.length,
    salinityDataCount: salinityData.length,
    fishAggregationsCount: fishAggregations.length
  });

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Sea Surface Temperature Images - Georeferenced */}
      <SSTGeoreferencedOverlay 
        visible={overlays.sst || false}
        onVisibilityChange={() => {}}
      />
      {/* Chlorophyll Concentration */}
      <ChlorophyllImageOverlay
        visible={overlays.chlorophyll || false}
        onVisibilityChange={() => {}}
        selectedDate={selectedDate}
      />

      {/* Ocean Currents with Arrows */}
      <OceanCurrentsImageOverlay
        visible={overlays.currentVectors || false}
        onVisibilityChange={() => {}}
        selectedDate={selectedDate}
      />

      {/* Fish Aggregations with Water Conditions Report */}
      <FishAggregationOverlay
        isVisible={overlays.fishAggregations || false}
        selectedDate={selectedDate}
        daysToShow={daysToShow}
        onLocationClick={onMapClick}
      />

      {/* Commercial Fishing Vessels */}
      <VesselOverlay
        vessels={vessels}
        isVisible={overlays.vessels || overlays.commercialFishingTracks || false}
        showTracks={overlays.vesselTracking || false}
        bounds={bounds}
      />

      {/* User Location */}
      <UserLocationOverlay
        isVisible={overlays.userLocation || false}
      />

      {/* Bathymetry */}
      <BathymetryOverlay
        isVisible={overlays.bathymetry || false}
        isAdvanced={false}
        depthUnit="meters"
        bounds={bounds}
      />
      {/* Salinity - Full Image Overlay */}
      <SalinityImageOverlay
        visible={overlays.salinity || false}
        onVisibilityChange={() => {}}
        selectedDate={selectedDate}
      />

      {/* Wave Height - Full Image Overlay */}
      <WaveHeightImageOverlay
        visible={overlays.waveHeight || false}
        onVisibilityChange={() => {}}
        selectedDate={selectedDate}
      />

      {/* Real-time Fishing Alerts */}
      <FishingAlerts
        userLocation={userLocation}
        bounds={bounds}
      />

      {/* Advanced Spot Scoring */}
      <div className="absolute bottom-4 left-4 pointer-events-auto">
        <AdvancedSpotScoring
          selectedLocation={selectedLocation}
          bounds={bounds}
        />
      </div>
    </div>
  );
};

export default DataOverlays;
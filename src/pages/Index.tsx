import React, { useState, useEffect } from 'react';
import MapContainer from '@/components/MapContainer';
import OverlayControls from '@/components/OverlayControls';
import SpotScorePanel from '@/components/SpotScorePanel';
import WeatherPanel from '@/components/WeatherPanel';
import HistoricalChart from '@/components/HistoricalChart';
import VesselFilter from '@/components/VesselFilter';
import UserAuth from '@/components/UserAuth';
import UserTrackingPanel from '@/components/UserTrackingPanel';
import TidalPanel from '@/components/TidalPanel';
import HistoricalDataControls from '@/components/HistoricalDataControls';
import EnhancedDataPanel from '@/components/EnhancedDataPanel';
import DateTimeControls from '@/components/DateTimeControls';
import { MLPredictionPanel } from '@/components/MLPredictionPanel';
import { MarineDataPanel } from '@/components/MarineDataPanel';
import { HistoricalMLPanel } from '@/components/HistoricalMLPanel';
import MembersPanel from '@/components/MembersPanel';
import SSTControls from '@/components/SSTControls';
import SSTTemperatureLegend from '@/components/SSTTemperatureLegend';
import SSTGeoreferencedOverlay from '@/components/SSTGeoreferencedOverlay';
import { UnifiedLayerControls } from '@/components/UnifiedLayerControls';
import { OnboardingModal } from '@/components/OnboardingModal';
import StatsigExample from '@/components/StatsigExample';
import { AppProvider, useAppContext } from '@/contexts/AppContext';
import { useMapClick } from '@/hooks/useMapClick';
import { useDataFetching } from '@/hooks/useDataFetching';
import { supabase } from '@/lib/supabase';
const IndexContent = () => {
  const { overlays, toggleOverlay, chronoIndex, setChronoIndex } = useAppContext();
  const { clickedCoords, spotData, weatherData, loading, handleMapClick } = useMapClick();
  const { 
    vessels,
    sstImages,
    currentVectors,
    waveData,
    salinityData,
    fishAggregations,
    fetchVessels, 
    fetchSST, 
    fetchCurrentVectors, 
    fetchWaveData,
    fetchSalinityData,
    fetchFishAggregations,
    startAutoUpdates,
    stopAutoUpdates
  } = useDataFetching();
  
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userLocationEnabled, setUserLocationEnabled] = useState(false);
  const [userTrackingEnabled, setUserTrackingEnabled] = useState(false);
  const [commercialFishingTracksEnabled, setCommercialFishingTracksEnabled] = useState(false);
  const [vesselTrackingEnabled, setVesselTrackingEnabled] = useState(false);
  const [temperatureUnit, setTemperatureUnit] = useState<'celsius' | 'fahrenheit'>('fahrenheit');
  const [depthUnit, setDepthUnit] = useState<'meters' | 'fathoms' | 'feet'>('fathoms');
  const [currentDate, setCurrentDate] = useState(new Date('2024-08-03')); // Default to August 3rd
  const [daysToShow, setDaysToShow] = useState(5); // Show 5 days of data
  const [globalOpacity, setGlobalOpacity] = useState(80);
  const [vesselFilters, setVesselFilters] = useState({
    source: ['AISHub', 'GFW'],
    dateRange: [0, 30] as [number, number],
    searchTerm: '',
    vesselTypes: ['fishing boats', 'long liners', 'trawlers', 'pole and line', 'purse seiners', 'drifting long line', 'setting long line', 'recreational']
  });
  
  const [showDataOverlays, setShowDataOverlays] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [homePort, setHomePort] = useState<string | null>(null);

  // Check if user needs onboarding
  useEffect(() => {
    const checkUserProfile = async () => {
      try {
        const { data } = await supabase.functions.invoke('user-profile', {
          body: { action: 'get' }
        });
        
        if (!data?.home_port) {
          setShowOnboarding(true);
        } else {
          setHomePort(data.home_port);
        }
      } catch (error) {
        console.error('Error checking user profile:', error);
        setShowOnboarding(true);
      }
    };

    checkUserProfile();
  }, []);

  const handleChronoChange = (direction: 'prev' | 'next') => {
    setChronoIndex(direction === 'next' ? chronoIndex + 1 : Math.max(0, chronoIndex - 1));
  };

  const handleToggleUserLocation = () => {
    const newState = !userLocationEnabled;
    setUserLocationEnabled(newState);
    if (!newState) {
      setUserTrackingEnabled(false);
      setCurrentUser(null);
    }
  };

  const handleToggleUserTracking = () => {
    setUserTrackingEnabled(!userTrackingEnabled);
  };

  const handleToggleCommercialFishingTracks = () => {
    const newState = !commercialFishingTracksEnabled;
    setCommercialFishingTracksEnabled(newState);
    if (!newState) {
      setVesselTrackingEnabled(false);
    }
  };

  const handleToggleVesselTracking = () => {
    setVesselTrackingEnabled(!vesselTrackingEnabled);
  };

  const handleOverlayToggle = (overlay: string) => {
    if (overlay === 'userLocation') {
      handleToggleUserLocation();
    } else if (overlay === 'userTracking') {
      handleToggleUserTracking();
    } else if (overlay === 'commercialFishingTracks') {
      handleToggleCommercialFishingTracks();
    } else if (overlay === 'vesselTracking') {
      handleToggleVesselTracking();
    } else {
      toggleOverlay(overlay);
    }
  };

  // Historical data state
  const [isHistoricalPlaying, setIsHistoricalPlaying] = useState(false);
  const [currentTimeQuery, setCurrentTimeQuery] = useState('[(last)]');

  const handleTimeChange = (time: string) => {
    setCurrentTimeQuery(time);
    // Re-fetch data with new time parameter
    const defaultBounds = { north: 42, south: 35, east: -70, west: -80 };
    fetchSST(defaultBounds, time);
  };

  // Start automatic updates on component mount
  useEffect(() => {
    const defaultBounds = { north: 42, south: 35, east: -70, west: -80 };
    fetchVessels(defaultBounds);
    fetchSST(defaultBounds, currentTimeQuery);
    fetchCurrentVectors(defaultBounds);
    fetchWaveData(defaultBounds);
    fetchSalinityData(defaultBounds);
    fetchFishAggregations(defaultBounds);
    
    // Start automatic updates every 5 minutes
    startAutoUpdates(defaultBounds, 300000);
    
    return () => {
      stopAutoUpdates();
    };
  }, [currentDate, daysToShow, currentTimeQuery]); // Re-fetch when date, days, or time query changes

  const filteredVessels = (vessels || []).filter(vessel => {
    if (!vesselFilters.source.includes(vessel.source)) return false;
    if (vesselFilters.searchTerm && !vessel.name.toLowerCase().includes(vesselFilters.searchTerm.toLowerCase())) return false;
    if (!vesselFilters.vesselTypes.some(type => vessel.type?.toLowerCase().includes(type.toLowerCase()))) return false;
    return true;
  });

  return (
    <div className="h-screen flex flex-col bg-slate-900">
      <div className="flex-1 relative">
        <MapContainer 
          vessels={filteredVessels}
          sstImages={sstImages}
          currentVectors={currentVectors}
          waveData={waveData}
          salinityData={salinityData}
          fishAggregations={fishAggregations}
          overlays={{
            sst: overlays.sst?.enabled || false,
            chlorophyll: overlays.chlorophyll?.enabled || false,
            commercialFishingTracks: commercialFishingTracksEnabled,
            vessels: commercialFishingTracksEnabled, // Add vessels overlay state
            bathymetry: overlays.bathymetry?.enabled || false,
            advancedBathymetry: overlays.advancedBathymetry?.enabled || false,
            userLocation: userLocationEnabled,
            userTracking: userTrackingEnabled,
            currentVectors: overlays.currentVectors?.enabled || false,
            waveHeight: overlays.waveHeight?.enabled || false,
            salinity: overlays.salinity?.enabled || false,
            fishAggregations: overlays.fishAggregations?.enabled || false,
            vesselTracking: vesselTrackingEnabled
          }}
          onMapClick={handleMapClick}
          onDataPointClick={(data, type) => {
            if (type === 'sst') {
            }
          }}
        />
        
        <div className="absolute top-4 left-4 z-10 space-y-2">
          <UnifiedLayerControls 
            onLayerStateChange={(layerKey, state) => {
              console.log(`Layer ${layerKey} state changed:`, state);
              // Handle layer state changes here
            }}
            onReset={() => {
              console.log('Reset layers');
              // Handle reset here
            }}
          />
        </div>
        </div>
        
        {/* Statsig Example Component */}
        <div className="absolute top-20 left-4 z-10">
          <StatsigExample />
        </div>
        <div className="absolute top-4 right-4 z-10 space-y-2">
          <UserAuth 
            onAuthChange={setCurrentUser} 
            userLocationEnabled={userLocationEnabled}
            onToggleUserLocation={handleToggleUserLocation}
          />
          <UserTrackingPanel 
            userTrackingEnabled={userTrackingEnabled}
            onToggleUserTracking={handleToggleUserTracking}
          />
          {currentUser && <MembersPanel currentUser={currentUser} />}
        </div>

        {/* Onboarding Modal */}
        <OnboardingModal
          isOpen={showOnboarding}
          onComplete={(port, coords) => {
            setHomePort(port);
            setShowOnboarding(false);
            // TODO: Fly map to coords and enable default layers
            console.log(`Home port set to ${port} at`, coords);
          }}
        />

        {clickedCoords && (
          <div className="absolute top-40 right-4 z-10 space-y-4">
            <EnhancedDataPanel 
              selectedLocation={clickedCoords}
              currentDate={currentDate}
              daysToShow={daysToShow}
            />
            <SpotScorePanel 
              spotData={spotData} 
              coordinates={clickedCoords}
              loading={loading}
            />
            <TidalPanel coordinates={clickedCoords} />
            <MLPredictionPanel coordinates={clickedCoords} />
          </div>
        )}

        {weatherData && (
          <div className="absolute bottom-4 left-4 z-10">
            <WeatherPanel weatherData={weatherData} />
          </div>
        )}

        {commercialFishingTracksEnabled && (
          <div className="absolute bottom-4 right-4 z-10">
            <VesselFilter 
              onFilterChange={setVesselFilters}
              vesselCount={filteredVessels.length}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const Index = () => {
  return (
    <AppProvider>
      <IndexContent />
    </AppProvider>
  );
};

export default Index;
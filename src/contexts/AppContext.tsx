import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Vessel {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: string;
  speed: number;
  heading: number;
  source: 'aishub' | 'globalfishingwatch' | 'user';
  timestamp: string;
}

interface OverlayState {
  enabled: boolean;
  timeIndex?: number;
  opacity?: number;
}

interface Overlays {
  sst?: OverlayState;
  chlorophyll?: OverlayState;
  vessels?: OverlayState;
  bathymetry?: OverlayState;
  advancedBathymetry?: OverlayState;
  currentVectors?: OverlayState;
  waveHeight?: OverlayState;
  salinity?: OverlayState;
  fishAggregations?: OverlayState;
  userLocation?: OverlayState;
  userTracking?: OverlayState;
  commercialFishingTracks?: OverlayState;
  vesselTracking?: OverlayState;
}

interface AppContextType {
  overlays: Overlays;
  updateOverlay: (type: string, state: Partial<OverlayState>) => void;
  toggleOverlay: (type: string) => void;
  chronoIndex: number;
  setChronoIndex: (index: number) => void;
  vessels: Vessel[];
  sstImages: any;
  loading: boolean;
}

const defaultAppContext: AppContextType = {
  overlays: {},
  updateOverlay: () => {},
  toggleOverlay: () => {},
  chronoIndex: 0,
  setChronoIndex: () => {},
  vessels: [],
  sstImages: null,
  loading: false,
};

const AppContext = createContext<AppContextType>(defaultAppContext);

export const useAppContext = () => useContext(AppContext);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [overlays, setOverlays] = useState<Overlays>({
    sst: { enabled: false, opacity: 0.8 }, // Start with SST disabled
    userLocation: { enabled: false, opacity: 1.0 } // Hide user location by default
  });
  const [vessels, setVessels] = useState<Vessel[]>([
    // Sample vessels for testing
    { id: '1', name: 'Fishing Vessel Alpha', lat: 37.5, lng: -75.2, type: 'fishing boat', speed: 8, heading: 45, source: 'aishub', timestamp: new Date().toISOString() },
    { id: '2', name: 'Tuna Hunter', lat: 37.3, lng: -75.0, type: 'long liner', speed: 12, heading: 180, source: 'globalfishingwatch', timestamp: new Date().toISOString() },
    { id: '3', name: 'Ocean Explorer', lat: 37.6, lng: -74.8, type: 'trawler', speed: 6, heading: 270, source: 'aishub', timestamp: new Date().toISOString() },
  ]);
  const [sstData, setSstData] = useState({ active: true, temperature: 72 });
  const [loading, setLoading] = useState(false);
  const [chronoIndex, setChronoIndex] = useState(0);

  const updateOverlay = (type: string, state: Partial<OverlayState>) => {
    setOverlays(prev => ({
      ...prev,
      [type]: { ...prev[type as keyof Overlays], ...state }
    }));
  };

  const toggleOverlay = (type: string) => {
    setOverlays(prev => ({
      ...prev,
      [type]: { 
        ...prev[type as keyof Overlays], 
        enabled: !prev[type as keyof Overlays]?.enabled 
      }
    }));
  };

  return (
    <AppContext.Provider
      value={{
        overlays,
        updateOverlay,
        toggleOverlay,
        chronoIndex,
        setChronoIndex,
        vessels,
        sstImages: sstData,
        loading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

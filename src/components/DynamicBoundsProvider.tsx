import React, { useState, useEffect, createContext, useContext } from 'react';

interface GeographicBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

interface MapBoundsContextType {
  bounds: GeographicBounds;
  updateBounds: (newBounds: GeographicBounds) => void;
  getBoundsArray: () => [[number, number], [number, number]];
}

const MapBoundsContext = createContext<MapBoundsContextType | null>(null);

export const useMapBounds = () => {
  const context = useContext(MapBoundsContext);
  if (!context) {
    throw new Error('useMapBounds must be used within a MapBoundsProvider');
  }
  return context;
};

interface MapBoundsProviderProps {
  children: React.ReactNode;
  initialBounds?: GeographicBounds;
}

export const MapBoundsProvider: React.FC<MapBoundsProviderProps> = ({ 
  children, 
  initialBounds = { north: 42.0, south: 35.0, east: -65.0, west: -75.0 }
}) => {
  const [bounds, setBounds] = useState<GeographicBounds>(initialBounds);

  const updateBounds = (newBounds: GeographicBounds) => {
    setBounds(newBounds);
  };

  const getBoundsArray = (): [[number, number], [number, number]] => {
    return [[bounds.south, bounds.west], [bounds.north, bounds.east]];
  };

  return (
    <MapBoundsContext.Provider value={{ bounds, updateBounds, getBoundsArray }}>
      {children}
    </MapBoundsContext.Provider>
  );
};
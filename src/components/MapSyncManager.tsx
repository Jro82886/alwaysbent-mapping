import React, { useEffect } from 'react';

interface MapSyncManagerProps {
  sstEnabled: boolean;
  onMapSync: (bounds: GeographicBounds) => void;
}

export interface GeographicBounds {
  north: number;
  south: number;
  east: number;
  west: number;
  center: { lat: number; lng: number };
  scale: number;
}

// Larger scale bounds for better SST/ArcGIS alignment with zoomed out view
const SST_OPTIMAL_BOUNDS: GeographicBounds = {
  north: 45.0,  // Extended north to Maine/Nova Scotia
  south: 32.0,  // Extended south to Georgia/Florida
  east: -60.0,  // Extended east to include more ocean
  west: -85.0,  // Extended west to include more coastline
  center: { lat: 38.5, lng: -72.5 }, // Centered on Mid-Atlantic
  scale: 6000000  // Zoomed out more for larger scale view
};

const MapSyncManager: React.FC<MapSyncManagerProps> = ({ 
  sstEnabled, 
  onMapSync 
}) => {
  useEffect(() => {
    if (sstEnabled) {
      // Automatically sync maps when SST is enabled
      onMapSync(SST_OPTIMAL_BOUNDS);
    }
  }, [sstEnabled, onMapSync]);

  return null; // This is a logic-only component
};

export default MapSyncManager;
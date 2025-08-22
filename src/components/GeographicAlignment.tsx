import React from 'react';

// EPSG:3857 Web Mercator projection constants for ArcGIS/Leaflet alignment
export const PROJECTION_CONFIG = {
  crs: 'EPSG:3857', // Web Mercator - standard for web maps
  srs: 'EPSG:3857',
  format: 'image/png',
  transparent: true,
  version: '1.3.0'
};

// Mid-Atlantic Bight geographic bounds in WGS84 (EPSG:4326)
export const MID_ATLANTIC_BIGHT_BOUNDS = {
  north: 41.5,
  south: 34.0,
  east: -70.0,
  west: -77.0
};

export const MID_ATLANTIC_CENTER = {
  lat: 37.75,
  lng: -73.5
};

// Convert WGS84 bounds to Web Mercator for WMS requests
export const convertBoundsToWebMercator = (bounds: [[number, number], [number, number]]) => {
  const [[west, south], [east, north]] = bounds;
  
  // Web Mercator conversion (simplified)
  const webMercatorBounds = {
    west: west * 20037508.34 / 180,
    south: Math.log(Math.tan((90 + south) * Math.PI / 360)) / (Math.PI / 180) * 20037508.34 / 180,
    east: east * 20037508.34 / 180,
    north: Math.log(Math.tan((90 + north) * Math.PI / 360)) / (Math.PI / 180) * 20037508.34 / 180
  };
  
  return `${webMercatorBounds.west},${webMercatorBounds.south},${webMercatorBounds.east},${webMercatorBounds.north}`;
};

// Geographic alignment component for WMS overlays on ArcGIS
interface GeographicAlignmentProps {
  children: React.ReactNode;
  bounds: [[number, number], [number, number]];
}

const GeographicAlignment: React.FC<GeographicAlignmentProps> = ({ children, bounds }) => {
  const [[west, south], [east, north]] = bounds;
  
  // Calculate position and size based on geographic bounds
  const style = {
    position: 'absolute' as const,
    left: `${((west - MID_ATLANTIC_BIGHT_BOUNDS.west) / (MID_ATLANTIC_BIGHT_BOUNDS.east - MID_ATLANTIC_BIGHT_BOUNDS.west)) * 100}%`,
    top: `${((MID_ATLANTIC_BIGHT_BOUNDS.north - north) / (MID_ATLANTIC_BIGHT_BOUNDS.north - MID_ATLANTIC_BIGHT_BOUNDS.south)) * 100}%`,
    width: `${((east - west) / (MID_ATLANTIC_BIGHT_BOUNDS.east - MID_ATLANTIC_BIGHT_BOUNDS.west)) * 100}%`,
    height: `${((north - south) / (MID_ATLANTIC_BIGHT_BOUNDS.north - MID_ATLANTIC_BIGHT_BOUNDS.south)) * 100}%`,
    zIndex: 10,
    pointerEvents: 'none' as const
  };
  
  return (
    <div style={style}>
      {children}
    </div>
  );
};

export default GeographicAlignment;
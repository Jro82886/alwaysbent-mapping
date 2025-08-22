import React, { useEffect, useRef, useState } from 'react';
import { MID_ATLANTIC_BIGHT_BOUNDS, MID_ATLANTIC_CENTER } from '@/components/GeographicAlignment';

interface BoundaryData {
  eez: any[];
  stateWaters: any[];
  noaaZones: any[];
  sanctuaries: any[];
  closures: any[];
}

interface ArcGISMapProps {
  className?: string;
  onMapClick?: (lat: number, lng: number) => void;
  onMapReady?: (mapView: __esri.MapView) => void;
  onBoundaryDataReady?: (boundaries: BoundaryData) => void;
  center?: { lat: number; lng: number };
  scale?: number;
}

const ArcGISMap: React.FC<ArcGISMapProps> = ({ 
  className = '', 
  onMapClick,
  onMapReady,
  onBoundaryDataReady,
  center = { lat: 35.2, lng: -75.5 },
  scale = 18489297.737236
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [boundaryData, setBoundaryData] = useState<BoundaryData | null>(null);
  
  // Initialize boundary data that the whole system will understand
  const initializeBoundaryData = async () => {
    try {
      // Load boundary data from hotspots-api
      const response = await fetch('/api/boundaries');
      if (response.ok) {
        const boundaries = await response.json();
        setBoundaryData(boundaries);
        if (onBoundaryDataReady) {
          onBoundaryDataReady(boundaries);
        }
      } else {
        // Fallback to mock data for system consistency
        const mockBoundaries: BoundaryData = {
          eez: [{ 
            geometry: { rings: [[[-74.5, 40.0], [-73.5, 40.0], [-73.5, 41.0], [-74.5, 41.0], [-74.5, 40.0]]] },
            attributes: { name: 'EEZ Zone', type: 'eez' }
          }],
          stateWaters: [{
            geometry: { rings: [[[-74.3, 40.2], [-73.7, 40.2], [-73.7, 40.8], [-74.3, 40.8], [-74.3, 40.2]]] },
            attributes: { name: 'State Waters', type: 'stateWaters' }
          }],
          noaaZones: [{
            geometry: { rings: [[[-74.0, 40.1], [-73.8, 40.1], [-73.8, 40.6], [-74.0, 40.6], [-74.0, 40.1]]] },
            attributes: { name: 'NOAA Zone', type: 'noaaZones' }
          }],
          sanctuaries: [{
            geometry: { rings: [[[-74.2, 40.3], [-73.9, 40.3], [-73.9, 40.5], [-74.2, 40.5], [-74.2, 40.3]]] },
            attributes: { name: 'Marine Sanctuary', type: 'sanctuaries' }
          }],
          closures: [{
            geometry: { rings: [[[-74.1, 40.4], [-73.95, 40.4], [-73.95, 40.45], [-74.1, 40.45], [-74.1, 40.4]]] },
            attributes: { name: 'Seasonal Closure', type: 'closures' }
          }]
        };
        setBoundaryData(mockBoundaries);
        if (onBoundaryDataReady) {
          onBoundaryDataReady(mockBoundaries);
        }
      }
    } catch (error) {
      console.error('Error loading boundary data:', error);
    }
  };

  useEffect(() => {
    console.log('ArcGIS Map - Initializing with boundary system integration');
    
    // Create the ArcGIS embedded map element
    const mapElement = document.createElement('arcgis-embedded-map');
    mapElement.setAttribute('style', 'height:100%;width:100%;');
    mapElement.setAttribute('item-id', 'e77cf508129c42b297ec0b78c210d236');
    mapElement.setAttribute('theme', 'light');
    mapElement.setAttribute('center', `${center.lng},${center.lat}`);
    mapElement.setAttribute('scale', scale.toString());
    mapElement.setAttribute('portal-url', 'https://abfi.maps.arcgis.com');
    mapElement.setAttribute('zoom-controls', 'true');
    mapElement.setAttribute('navigation-controls', 'true');
    mapElement.setAttribute('popup-enabled', 'false');
    
    // Enhanced click handler with boundary awareness
    mapElement.addEventListener('click', (event: any) => {
      event.preventDefault();
      event.stopPropagation();
      if (onMapClick && event.detail) {
        const { latitude, longitude } = event.detail;
        
        // Check if click is within any boundary
        let withinBoundary = false;
        if (boundaryData) {
          Object.values(boundaryData).flat().forEach(boundary => {
            // Simple point-in-polygon check (simplified for demo)
            const rings = boundary.geometry.rings[0];
            if (isPointInPolygon([longitude, latitude], rings)) {
              withinBoundary = true;
            }
          });
        }
        
        console.log('Map click:', { latitude, longitude, withinBoundary });
        onMapClick(latitude, longitude);
      }
    });

    // Enhanced map ready handler with boundary system integration
    mapElement.addEventListener('arcgisViewReadyChange', (event: any) => {
      if (event.detail && event.detail.view) {
        const mapView = event.detail.view;
        (window as any).globalArcGISMap = mapView;
        (window as any).globalBoundaryData = boundaryData;
        
        console.log('ArcGIS map ready with boundary system integration');
        
        // Initialize boundary data
        initializeBoundaryData();
        
        if (onMapReady) {
          onMapReady(mapView);
        }
      }
    });
    
    (window as any).arcgisMapElement = mapElement;
    
    if (mapRef.current) {
      mapRef.current.innerHTML = '';
      mapRef.current.appendChild(mapElement);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.innerHTML = '';
      }
      (window as any).arcgisMapElement = null;
      (window as any).globalBoundaryData = null;
    };
  }, [center.lat, center.lng, scale]);

  return (
    <div 
      ref={mapRef}
      className={`w-full h-full ${className}`}
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1
      }}
    >
      <div className="absolute inset-0 bg-blue-900 flex items-center justify-center">
        <div className="text-white text-lg">Loading Boundary-Aware Map...</div>
      </div>
    </div>
  );
};

// Simple point-in-polygon check
function isPointInPolygon(point: number[], polygon: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    if (((polygon[i][1] > point[1]) !== (polygon[j][1] > point[1])) &&
        (point[0] < (polygon[j][0] - polygon[i][0]) * (point[1] - polygon[i][1]) / (polygon[j][1] - polygon[i][1]) + polygon[i][0])) {
      inside = !inside;
    }
  }
  return inside;
}

export default ArcGISMap;
export { ArcGISMap, type BoundaryData };
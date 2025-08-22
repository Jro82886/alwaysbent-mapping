import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface LeafletMapProps {
  center?: [number, number];
  zoom?: number;
  onBoundsChange?: (bounds: [[number, number], [number, number]]) => void;
  onMapReady?: (map: L.Map) => void;
  className?: string;
}

const LeafletMap: React.FC<LeafletMapProps> = ({
  center = [40.5, -74.0], // Default to NY/NJ coast
  zoom = 8,
  onBoundsChange,
  onMapReady,
  className = "w-full h-full"
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current || map) return;

    // Initialize Leaflet map
    const leafletMap = L.map(mapRef.current, {
      center,
      zoom,
      zoomControl: true,
      attributionControl: false
    });

    // Add base tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(leafletMap);

    // Handle bounds changes
    if (onBoundsChange) {
      const updateBounds = () => {
        const bounds = leafletMap.getBounds();
        onBoundsChange([
          [bounds.getSouth(), bounds.getWest()],
          [bounds.getNorth(), bounds.getEast()]
        ]);
      };

      leafletMap.on('moveend', updateBounds);
      leafletMap.on('zoomend', updateBounds);
      
      // Initial bounds
      updateBounds();
    }

    setMap(leafletMap);
    if (onMapReady) onMapReady(leafletMap);

    return () => {
      leafletMap.remove();
      setMap(null);
    };
  }, []);

  // Update center/zoom when props change
  useEffect(() => {
    if (map) {
      map.setView(center, zoom);
    }
  }, [map, center, zoom]);

  return (
    <div className={className}>
      <div ref={mapRef} className="w-full h-full" />
    </div>
  );
};

export default LeafletMap;
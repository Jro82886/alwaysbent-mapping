import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import VesselOverlay from './VesselOverlay';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Ship, Layers, Target, Navigation } from 'lucide-react';

// Fix Leaflet markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface Vessel {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  speed?: number;
  course?: number;
  type?: string;
  source?: string;
}

interface Hotspot {
  lat: number;
  lng: number;
  score: number;
}

interface IntegratedFishingMapProps {
  hotspots?: Hotspot[];
  thermalFronts?: any[];
  onHotspotClick?: (hotspot: Hotspot) => void;
  showVessels?: boolean;
  showHotspots?: boolean;
  center?: [number, number];
  zoom?: number;
}

export const IntegratedFishingMap: React.FC<IntegratedFishingMapProps> = ({
  hotspots = [],
  thermalFronts = [],
  onHotspotClick,
  showVessels = true,
  showHotspots = true,
  center = [40.5, -74.0],
  zoom = 8
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [selectedVessel, setSelectedVessel] = useState<Vessel | null>(null);
  const [bounds, setBounds] = useState({
    north: 42, south: 32, east: -70, west: -80
  });

  useEffect(() => {
    if (!mapRef.current || map) return;

    const leafletMap = L.map(mapRef.current, {
      center,
      zoom,
      zoomControl: true,
      attributionControl: false
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
      maxZoom: 18
    }).addTo(leafletMap);

    const updateBounds = () => {
      const mapBounds = leafletMap.getBounds();
      setBounds({
        north: mapBounds.getNorth(),
        south: mapBounds.getSouth(),
        east: mapBounds.getEast(),
        west: mapBounds.getWest()
      });
    };

    leafletMap.on('moveend', updateBounds);
    leafletMap.on('zoomend', updateBounds);
    updateBounds();

    setMap(leafletMap);

    return () => {
      leafletMap.remove();
      setMap(null);
    };
  }, []);

  // Add hotspot markers
  useEffect(() => {
    if (!map || !showHotspots) return;

    const markers: L.Marker[] = [];
    
    hotspots.forEach((hotspot, idx) => {
      const marker = L.marker([hotspot.lat, hotspot.lng], {
        icon: L.divIcon({
          className: 'hotspot-marker',
          html: `<div class="w-6 h-6 bg-red-500 rounded-full border-2 border-white animate-pulse cursor-pointer flex items-center justify-center">
                   <div class="w-2 h-2 bg-white rounded-full"></div>
                 </div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      });

      marker.on('click', () => onHotspotClick?.(hotspot));
      marker.addTo(map);
      markers.push(marker);
    });

    return () => {
      markers.forEach(marker => marker.remove());
    };
  }, [map, hotspots, showHotspots, onHotspotClick]);

  const handleVesselClick = (vessel: Vessel) => {
    setSelectedVessel(vessel);
    if (map) {
      map.setView([vessel.latitude, vessel.longitude], 12);
    }
  };

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full" />
      
      {/* Vessel Overlay */}
      {showVessels && (
        <VesselOverlay
          isVisible={showVessels}
          bounds={bounds}
          onVesselClick={handleVesselClick}
        />
      )}

      {/* Selected Vessel Info */}
      {selectedVessel && (
        <Card className="absolute top-4 right-4 w-80 bg-black/90 text-white border-blue-500/30">
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <Ship className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold">{selectedVessel.name}</h3>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setSelectedVessel(null)}
                className="text-white hover:bg-white/10"
              >
                ×
              </Button>
            </div>
            <div className="space-y-1 text-sm">
              <div>Position: {selectedVessel.latitude.toFixed(4)}, {selectedVessel.longitude.toFixed(4)}</div>
              {selectedVessel.speed && <div>Speed: {selectedVessel.speed.toFixed(1)} kts</div>}
              {selectedVessel.course && <div>Course: {selectedVessel.course}°</div>}
              <Badge variant="outline" className="text-xs">
                {selectedVessel.source}
              </Badge>
            </div>
            <Button
              size="sm"
              className="w-full mt-3 bg-green-600 hover:bg-green-700"
              onClick={() => {
                const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedVessel.latitude},${selectedVessel.longitude}`;
                window.open(url, '_blank');
              }}
            >
              <Navigation className="w-3 h-3 mr-1" />
              Navigate
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
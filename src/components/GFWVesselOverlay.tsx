import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

interface GFWVesselOverlayProps {
  isVisible: boolean;
}

interface Vessel {
  id: string;
  lat: number;
  lon: number;
  vessel_name?: string;
  flag?: string;
  vessel_type?: string;
  speed?: number;
  course?: number;
}

const GFWVesselOverlay: React.FC<GFWVesselOverlayProps> = ({ isVisible }) => {
  const map = useMap();
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [vesselMarkers, setVesselMarkers] = useState<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!isVisible) {
      if (vesselMarkers) {
        map.removeLayer(vesselMarkers);
      }
      return;
    }

    const fetchVessels = async () => {
      try {
        const bounds = map.getBounds();
        const response = await fetch(`/api/gfw-vessels?bbox=${bounds.getWest()},${bounds.getSouth()},${bounds.getEast()},${bounds.getNorth()}`);
        
        if (!response.ok) {
          console.warn('GFW API not available, using demo data');
          // Use demo data if API not available
          const demoVessels: Vessel[] = [
            { id: '1', lat: 39.5, lon: -74.0, vessel_name: 'Atlantic Fisher', flag: 'US', vessel_type: 'Fishing', speed: 8.5, course: 180 },
            { id: '2', lat: 39.3, lon: -73.8, vessel_name: 'Ocean Hunter', flag: 'CA', vessel_type: 'Trawler', speed: 12.2, course: 90 },
            { id: '3', lat: 39.7, lon: -74.2, vessel_name: 'Sea Explorer', flag: 'US', vessel_type: 'Research', speed: 6.1, course: 270 }
          ];
          setVessels(demoVessels);
          return;
        }

        const data = await response.json();
        setVessels(data.vessels || []);
      } catch (error) {
        console.error('Error fetching GFW vessels:', error);
        setVessels([]);
      }
    };

    fetchVessels();
  }, [isVisible, map]);

  useEffect(() => {
    if (!isVisible || vessels.length === 0) return;

    // Remove existing markers
    if (vesselMarkers) {
      map.removeLayer(vesselMarkers);
    }

    // Create new layer group
    const layerGroup = L.layerGroup();

    vessels.forEach(vessel => {
      const vesselIcon = L.divIcon({
        className: 'gfw-vessel-marker',
        html: `<div class="w-3 h-3 bg-orange-500 rounded-full border-2 border-white shadow-lg"></div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6]
      });

      const marker = L.marker([vessel.lat, vessel.lon], { icon: vesselIcon });
      
      marker.bindPopup(`
        <div class="p-2">
          <h3 class="font-bold text-sm">${vessel.vessel_name || 'Unknown Vessel'}</h3>
          <p class="text-xs text-gray-600">Flag: ${vessel.flag || 'Unknown'}</p>
          <p class="text-xs text-gray-600">Type: ${vessel.vessel_type || 'Unknown'}</p>
          ${vessel.speed ? `<p class="text-xs text-gray-600">Speed: ${vessel.speed} kts</p>` : ''}
          ${vessel.course ? `<p class="text-xs text-gray-600">Course: ${vessel.course}°</p>` : ''}
        </div>
      `);

      layerGroup.addLayer(marker);
    });

    map.addLayer(layerGroup);
    setVesselMarkers(layerGroup);

    return () => {
      if (layerGroup) {
        map.removeLayer(layerGroup);
      }
    };
  }, [vessels, isVisible, map]);

  return null;
};

export default GFWVesselOverlay;
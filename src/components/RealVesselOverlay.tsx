import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

interface RealVesselOverlayProps {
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
  mmsi?: string;
}

const RealVesselOverlay: React.FC<RealVesselOverlayProps> = ({ isVisible }) => {
  const map = useMap();
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [markerCluster, setMarkerCluster] = useState<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!isVisible) {
      if (markerCluster) {
        map.removeLayer(markerCluster);
      }
      return;
    }

    const fetchRealVessels = async () => {
      try {
        const bounds = map.getBounds();
        const bbox = `${bounds.getWest()},${bounds.getSouth()},${bounds.getEast()},${bounds.getNorth()}`;
        
        // Call our Supabase edge function
        const response = await fetch(`https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1/global-fishing-watch`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ bbox })
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        console.log(`✅ Fetched ${data.vessels?.length || 0} vessels from GFW`);
        setVessels(data.vessels || []);
        
      } catch (error) {
        console.error('❌ GFW vessel fetch failed:', error);
        // Fallback to demo data
        const bounds = map.getBounds();
        const demoVessels: Vessel[] = [
          {
            id: 'demo-1',
            lat: bounds.getCenter().lat + 0.1,
            lon: bounds.getCenter().lng - 0.2,
            vessel_name: 'Atlantic Fisher',
            flag: 'US',
            vessel_type: 'Fishing',
            speed: 8.5,
            course: 180,
            mmsi: '123456789'
          },
          {
            id: 'demo-2',
            lat: bounds.getCenter().lat - 0.1,
            lon: bounds.getCenter().lng + 0.1,
            vessel_name: 'Ocean Hunter',
            flag: 'CA',
            vessel_type: 'Trawler',
            speed: 12.2,
            course: 90,
            mmsi: '987654321'
          }
        ];
        setVessels(demoVessels);
      }
    };

    fetchRealVessels();
  }, [isVisible, map]);

  useEffect(() => {
    if (!isVisible || vessels.length === 0) return;

    // Remove existing cluster
    if (markerCluster) {
      map.removeLayer(markerCluster);
    }

    // Create clustered layer group
    const cluster = L.layerGroup();

    vessels.forEach(vessel => {
      const vesselIcon = L.divIcon({
        className: 'real-vessel-marker',
        html: `<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                 <div class="w-2 h-2 bg-white rounded-full"></div>
               </div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      const marker = L.marker([vessel.lat, vessel.lon], { icon: vesselIcon });
      
      marker.bindPopup(`
        <div class="p-3 min-w-48">
          <h3 class="font-bold text-sm text-blue-800">${vessel.vessel_name || 'Unknown Vessel'}</h3>
          <div class="mt-2 space-y-1">
            <p class="text-xs text-gray-600"><strong>Flag:</strong> ${vessel.flag || 'Unknown'}</p>
            <p class="text-xs text-gray-600"><strong>Type:</strong> ${vessel.vessel_type || 'Unknown'}</p>
            ${vessel.mmsi ? `<p class="text-xs text-gray-600"><strong>MMSI:</strong> ${vessel.mmsi}</p>` : ''}
            ${vessel.speed ? `<p class="text-xs text-gray-600"><strong>Speed:</strong> ${vessel.speed} kts</p>` : ''}
            ${vessel.course ? `<p class="text-xs text-gray-600"><strong>Course:</strong> ${vessel.course}°</p>` : ''}
          </div>
        </div>
      `);

      cluster.addLayer(marker);
    });

    map.addLayer(cluster);
    setMarkerCluster(cluster);

    return () => {
      if (cluster) {
        map.removeLayer(cluster);
      }
    };
  }, [vessels, isVisible, map]);

  return null;
};

export default RealVesselOverlay;
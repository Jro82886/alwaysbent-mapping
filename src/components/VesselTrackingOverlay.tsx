import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { getVesselTypeColor } from './VesselTypeColors';

interface VesselTrack {
  vesselId: string;
  positions: Array<{
    lat: number;
    lng: number;
    timestamp: number;
    speed?: number;
    course?: number;
  }>;
  vesselName?: string;
  vesselType?: string;
}

interface VesselTrackingOverlayProps {
  isVisible: boolean;
  opacity?: number;
  selectedVesselId?: string;
  trackDuration?: number; // hours
}

const VesselTrackingOverlay: React.FC<VesselTrackingOverlayProps> = ({
  isVisible,
  opacity = 1,
  selectedVesselId,
  trackDuration = 24
}) => {
  const map = useMap();
  const [trackLayers, setTrackLayers] = useState<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!isVisible) {
      if (trackLayers) {
        map.removeLayer(trackLayers);
      }
      return;
    }

    const loadVesselTracks = async () => {
      try {
        // Mock vessel track data - in production, fetch from GFW API
        const mockTracks: VesselTrack[] = [
          {
            vesselId: 'vessel_001',
            vesselName: 'Atlantic Fisher',
            vesselType: 'fishing',
            positions: generateMockTrack(39.5, -74.0, 24)
          },
          {
            vesselId: 'vessel_002', 
            vesselName: 'Ocean Hunter',
            vesselType: 'trawler',
            positions: generateMockTrack(39.3, -73.8, 24)
          }
        ];

        const layerGroup = L.layerGroup();

        mockTracks.forEach(track => {
          if (selectedVesselId && track.vesselId !== selectedVesselId) return;

          const color = getVesselTypeColor(track.vesselType || 'unknown');
          const positions = track.positions.map(p => [p.lat, p.lng] as [number, number]);

          // Create track polyline
          const trackLine = L.polyline(positions, {
            color: color,
            weight: 3,
            opacity: opacity * 0.7,
            dashArray: '5, 5'
          });

          // Add track points
          track.positions.forEach((pos, index) => {
            if (index % 4 === 0) { // Show every 4th point
              const marker = L.circleMarker([pos.lat, pos.lng], {
                radius: 3,
                fillColor: color,
                color: '#ffffff',
                weight: 1,
                opacity: opacity,
                fillOpacity: opacity * 0.8
              });

              const timeAgo = Math.round((Date.now() - pos.timestamp) / (1000 * 60 * 60));
              marker.bindPopup(`
                <div class="p-2">
                  <h4 class="font-bold text-xs">${track.vesselName}</h4>
                  <p class="text-xs text-gray-600">${timeAgo}h ago</p>
                  ${pos.speed ? `<p class="text-xs">Speed: ${pos.speed} kts</p>` : ''}
                </div>
              `);

              layerGroup.addLayer(marker);
            }
          });

          layerGroup.addLayer(trackLine);
        });

        map.addLayer(layerGroup);
        setTrackLayers(layerGroup);

      } catch (error) {
        console.error('Failed to load vessel tracks:', error);
      }
    };

    loadVesselTracks();

    return () => {
      if (trackLayers) {
        map.removeLayer(trackLayers);
      }
    };
  }, [isVisible, opacity, selectedVesselId, trackDuration, map]);

  return null;
};

// Generate mock track data
function generateMockTrack(startLat: number, startLng: number, hours: number) {
  const positions = [];
  const now = Date.now();
  
  for (let i = 0; i < hours * 4; i++) { // Every 15 minutes
    const time = now - (i * 15 * 60 * 1000);
    const lat = startLat + (Math.random() - 0.5) * 0.1;
    const lng = startLng + (Math.random() - 0.5) * 0.1;
    
    positions.unshift({
      lat,
      lng,
      timestamp: time,
      speed: 5 + Math.random() * 10,
      course: Math.random() * 360
    });
  }
  
  return positions;
}

export default VesselTrackingOverlay;
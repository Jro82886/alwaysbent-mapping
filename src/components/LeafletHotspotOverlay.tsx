import React, { useEffect, useState } from 'react';
import L from 'leaflet';
import { supabase } from '@/lib/supabase';

interface Hotspot {
  id: string;
  latitude: number;
  longitude: number;
  score: number;
  type: string;
  species: string[];
  confidence: number;
  algorithm: string;
}

interface LeafletHotspotOverlayProps {
  map: L.Map | null;
  isVisible: boolean;
  forecastHours: 6 | 36;
}

const LeafletHotspotOverlay: React.FC<LeafletHotspotOverlayProps> = ({
  map,
  isVisible,
  forecastHours
}) => {
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [markers, setMarkers] = useState<L.Marker[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch hotspots from Supabase function
  useEffect(() => {
    if (!isVisible) return;

    const fetchHotspots = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('hotspots-api', {
          body: { forecastHours }
        });

        if (error) throw error;

        if (data?.success && data?.hotspots) {
          setHotspots(data.hotspots);
          console.log(`🎯 Loaded ${data.hotspots.length} ${forecastHours}h hotspots using ${data.metadata?.algorithm}`);
        }
      } catch (error) {
        console.error('Failed to fetch hotspots:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHotspots();
  }, [isVisible, forecastHours]);

  // Update map markers
  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => map.removeLayer(marker));
    setMarkers([]);

    if (!isVisible || !hotspots.length) return;

    // Add new markers
    const newMarkers = hotspots.map(hotspot => {
      const color = forecastHours === 6 ? '#ff6b35' : '#4a90e2'; // Orange for current, blue for future
      const icon = L.divIcon({
        html: `<div style="background: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
        className: 'custom-hotspot-marker',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      const marker = L.marker([hotspot.latitude, hotspot.longitude], { icon })
        .bindPopup(`
          <div class="p-2">
            <h3 class="font-bold">${hotspot.type.replace('_', ' ').toUpperCase()}</h3>
            <p><strong>Score:</strong> ${hotspot.score.toFixed(1)}</p>
            <p><strong>Species:</strong> ${hotspot.species.join(', ')}</p>
            <p><strong>Confidence:</strong> ${(hotspot.confidence * 100).toFixed(0)}%</p>
            <p><strong>Algorithm:</strong> ${hotspot.algorithm}</p>
          </div>
        `);

      return marker;
    });

    newMarkers.forEach(marker => marker.addTo(map));
    setMarkers(newMarkers);

  }, [map, hotspots, isVisible, forecastHours]);

  return null; // This component doesn't render anything directly
};

export default LeafletHotspotOverlay;
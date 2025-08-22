import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

interface IntelligenceHotspotOverlayProps {
  isVisible: boolean;
  opacity?: number;
  sstData?: any;
  chlData?: any;
  vesselData?: any[];
}

interface Hotspot {
  lat: number;
  lng: number;
  intensity: number;
  temperature?: number;
  chlorophyll?: number;
  vesselCount?: number;
  confidence: number;
}

const IntelligenceHotspotOverlay: React.FC<IntelligenceHotspotOverlayProps> = ({
  isVisible,
  opacity = 0.6,
  sstData,
  chlData,
  vesselData = []
}) => {
  const map = useMap();
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [hotspotLayer, setHotspotLayer] = useState<L.LayerGroup | null>(null);

  // Algorithm to compute fishing hotspots from SST + Chlorophyll + Vessel data
  const computeHotspots = (): Hotspot[] => {
    const bounds = map.getBounds();
    const hotspots: Hotspot[] = [];

    // Grid-based analysis
    const gridSize = 0.05; // ~5km resolution
    const latStep = gridSize;
    const lngStep = gridSize;

    for (let lat = bounds.getSouth(); lat <= bounds.getNorth(); lat += latStep) {
      for (let lng = bounds.getWest(); lng <= bounds.getEast(); lng += lngStep) {
        
        // Mock SST and Chlorophyll values (in real app, query WMS data)
        const temperature = 18 + Math.random() * 8; // 18-26°C
        const chlorophyll = 0.1 + Math.random() * 2.0; // 0.1-2.1 mg/m³
        
        // Count nearby vessels
        const vesselCount = vesselData.filter(vessel => 
          Math.abs(vessel.lat - lat) < gridSize && 
          Math.abs(vessel.lon - lng) < gridSize
        ).length;

        // Hotspot scoring algorithm
        let score = 0;
        
        // Temperature gradient (thermal fronts are productive)
        if (temperature >= 19 && temperature <= 24) score += 30;
        
        // Chlorophyll concentration (higher = more productive)
        if (chlorophyll > 0.5) score += chlorophyll * 20;
        
        // Vessel activity (indicates known fishing areas)
        score += vesselCount * 15;
        
        // Bathymetry preference (mock: continental shelf)
        const distanceFromShore = Math.abs(lng + 74); // Mock distance calc
        if (distanceFromShore > 0.5 && distanceFromShore < 2.0) score += 25;
        
        // Seasonal factors (mock)
        const month = new Date().getMonth();
        if (month >= 4 && month <= 9) score += 10; // Summer boost

        if (score > 40) { // Threshold for hotspot
          hotspots.push({
            lat,
            lng,
            intensity: Math.min(score, 100),
            temperature,
            chlorophyll,
            vesselCount,
            confidence: score > 70 ? 0.9 : score > 55 ? 0.7 : 0.5
          });
        }
      }
    }

    return hotspots.sort((a, b) => b.intensity - a.intensity).slice(0, 20); // Top 20
  };

  useEffect(() => {
    if (!isVisible) {
      if (hotspotLayer) {
        map.removeLayer(hotspotLayer);
      }
      return;
    }

    console.log('🎯 Computing fishing hotspots...');
    const computedHotspots = computeHotspots();
    setHotspots(computedHotspots);
    console.log(`✅ Generated ${computedHotspots.length} hotspots`);
  }, [isVisible, vesselData, map]);

  useEffect(() => {
    if (!isVisible || hotspots.length === 0) return;

    // Remove existing layer
    if (hotspotLayer) {
      map.removeLayer(hotspotLayer);
    }

    // Create new hotspot layer
    const layer = L.layerGroup();

    hotspots.forEach((hotspot, index) => {
      const radius = Math.max(8, hotspot.intensity / 5);
      const color = hotspot.confidence > 0.8 ? '#ff4444' : 
                   hotspot.confidence > 0.6 ? '#ff8844' : '#ffaa44';
      
      const circle = L.circle([hotspot.lat, hotspot.lng], {
        radius: radius * 1000, // Convert to meters
        fillColor: color,
        color: color,
        weight: 2,
        opacity: opacity,
        fillOpacity: opacity * 0.6
      });

      circle.bindPopup(`
        <div class="p-3 min-w-48">
          <h3 class="font-bold text-sm text-red-700">🎯 Fishing Hotspot #${index + 1}</h3>
          <div class="mt-2 space-y-1">
            <p class="text-xs"><strong>Intensity:</strong> ${Math.round(hotspot.intensity)}/100</p>
            <p class="text-xs"><strong>Confidence:</strong> ${Math.round(hotspot.confidence * 100)}%</p>
            <p class="text-xs"><strong>Temperature:</strong> ${hotspot.temperature?.toFixed(1)}°C</p>
            <p class="text-xs"><strong>Chlorophyll:</strong> ${hotspot.chlorophyll?.toFixed(2)} mg/m³</p>
            <p class="text-xs"><strong>Nearby Vessels:</strong> ${hotspot.vesselCount}</p>
          </div>
          <div class="mt-2 text-xs text-gray-600">
            Based on SST, Chlorophyll-a, and vessel activity analysis
          </div>
        </div>
      `);

      layer.addLayer(circle);
    });

    map.addLayer(layer);
    setHotspotLayer(layer);

    return () => {
      if (layer) {
        map.removeLayer(layer);
      }
    };
  }, [hotspots, isVisible, opacity, map]);

  return null;
};

export default IntelligenceHotspotOverlay;
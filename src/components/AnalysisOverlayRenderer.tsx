import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

interface AnalysisOverlayRendererProps {
  map: L.Map | null;
  overlays: {
    fronts?: GeoJSON.FeatureCollection;
    targetZones?: GeoJSON.FeatureCollection;
  } | null;
}

export const AnalysisOverlayRenderer: React.FC<AnalysisOverlayRendererProps> = ({
  map,
  overlays
}) => {
  const overlayLayersRef = useRef<L.Layer[]>([]);

  useEffect(() => {
    if (!map) return;

    // Clear existing overlay layers
    overlayLayersRef.current.forEach(layer => {
      map.removeLayer(layer);
    });
    overlayLayersRef.current = [];

    if (!overlays) return;

    // Add fronts layer
    if (overlays.fronts) {
      const frontsLayer = L.geoJSON(overlays.fronts, {
        style: (feature) => ({
          color: feature?.properties?.type === 'thermal_front' ? '#00ffff' : '#3b82f6',
          weight: 3,
          opacity: 0.8,
          dashArray: feature?.properties?.strength < 0.5 ? '5,5' : undefined
        }),
        onEachFeature: (feature, layer) => {
          if (feature.properties) {
            layer.bindPopup(`
              <div class="text-sm">
                <strong>Thermal Front</strong><br/>
                Strength: ${(feature.properties.strength * 100).toFixed(0)}%<br/>
                Type: ${feature.properties.type || 'thermal_front'}
              </div>
            `);
          }
        }
      });
      
      frontsLayer.addTo(map);
      overlayLayersRef.current.push(frontsLayer);
    }

    // Add target zones layer
    if (overlays.targetZones) {
      const zonesLayer = L.geoJSON(overlays.targetZones, {
        style: {
          color: '#f59e0b',
          weight: 2,
          opacity: 0.7,
          fillOpacity: 0.2,
          fillColor: '#fbbf24'
        },
        onEachFeature: (feature, layer) => {
          if (feature.properties) {
            layer.bindPopup(`
              <div class="text-sm">
                <strong>Target Zone</strong><br/>
                Score: ${feature.properties.score || 'N/A'}<br/>
                Confidence: ${feature.properties.confidence || 'N/A'}
              </div>
            `);
          }
        }
      });
      
      zonesLayer.addTo(map);
      overlayLayersRef.current.push(zonesLayer);
    }

    return () => {
      overlayLayersRef.current.forEach(layer => {
        if (map.hasLayer(layer)) {
          map.removeLayer(layer);
        }
      });
      overlayLayersRef.current = [];
    };
  }, [map, overlays]);

  return null; // This component only manages map layers
};
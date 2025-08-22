import React, { useEffect, useRef, useState } from 'react';
import { LayerManager, LAYERS, LayerKey } from '@/layers/registry';
import { regionManager } from '@/utils/regionManager';
import { oceanConditionsManager } from '@/layers/ocean-conditions-registry';

interface SimpleRegistryMapProps {
  activeLayers?: string[];
  onMapClick?: (latlng: { lat: number; lng: number }) => void;
  analysisOverlays?: {
    fronts?: GeoJSON.FeatureCollection;
    targetZones?: GeoJSON.FeatureCollection;
    notes?: GeoJSON.FeatureCollection;
  };
  initialCenter?: [number, number];
  initialZoom?: number;
}

export const SimpleRegistryMap: React.FC<SimpleRegistryMapProps> = ({ 
  activeLayers = [], 
  onMapClick,
  analysisOverlays,
  initialCenter = [-74, 39.5],
  initialZoom = 8
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<L.Map | null>(null);
  const [mgr, setMgr] = useState<LayerManager | null>(null);
  const [overlayLayers, setOverlayLayers] = useState<L.Layer[]>([]);

  useEffect(() => {
    if (!mapRef.current || map) return;

    // Initialize map with fixed Esri basemap
    const leafletMap = (L as any).map(mapRef.current, { crs: (L as any).CRS.EPSG3857 }).setView([initialCenter[1], initialCenter[0]], initialZoom);
    
    // Fixed Esri Oceans basemap - no UI control
    const baseLayer = (L as any).esri?.basemapLayer("Oceans", { opacity: 1.0 });
    if (baseLayer) {
      baseLayer.addTo(leafletMap);
      // Lock it - no opacity changes
      (baseLayer as any).setOpacity = () => {};
    }

    // Add click handler
    if (onMapClick) {
      leafletMap.on('click', (e: any) => {
        onMapClick(e.latlng);
      });
    }

    const manager = new LayerManager(leafletMap);
    
    setMap(leafletMap);
    setMgr(manager);

    // Fit to default region
    try {
      regionManager.fit("MID_ATLANTIC");
    } catch (e) {
      console.warn("Region fit failed:", e);
    }

    return () => {
      leafletMap.remove();
    };
  }, [onMapClick]);

  // Handle ocean conditions layers
  useEffect(() => {
    if (!map) return;

    // Remove existing ocean condition layers
    overlayLayers.forEach(layer => {
      map.removeLayer(layer);
    });

    const newLayers: L.Layer[] = [];

    // Add active ocean condition layers
    activeLayers.forEach(layerId => {
      const layerConfig = oceanConditionsManager.getLayerById(layerId);
      if (!layerConfig) return;

      try {
        let layer: L.Layer;
        
        if (layerConfig.type === 'wms') {
          layer = (L as any).tileLayer.wms(layerConfig.endpoint, {
            layers: layerConfig.layers || layerId,
            format: layerConfig.format || 'image/png',
            transparent: true,
            opacity: oceanConditionsManager.getOpacity(layerId),
            zIndex: layerConfig.zIndex
          });
        } else {
          // For ImageServer, use a simple tile layer approach
          layer = (L as any).tileLayer(layerConfig.endpoint + '/tile/{z}/{y}/{x}', {
            opacity: oceanConditionsManager.getOpacity(layerId),
            zIndex: layerConfig.zIndex
          });
        }

        layer.addTo(map);
        newLayers.push(layer);
      } catch (err) {
        console.warn(`Failed to add layer ${layerId}:`, err);
      }
    });

    setOverlayLayers(newLayers);
  }, [map, activeLayers]);

  // Handle analysis overlays
  useEffect(() => {
    if (!map || !analysisOverlays) return;

    const analysisLayers: L.Layer[] = [];

    // Add fronts
    if (analysisOverlays.fronts) {
      const frontsLayer = (L as any).geoJSON(analysisOverlays.fronts, {
        style: (feature: any) => ({
          weight: 3,
          dashArray: feature.properties?.type === "CHL" ? "6,4" : undefined,
          color: feature.properties?.type === "CHL" ? "#22c55e" : "#3b82f6"
        })
      });
      frontsLayer.addTo(map);
      analysisLayers.push(frontsLayer);
    }

    // Add target zones
    if (analysisOverlays.targetZones) {
      const zonesLayer = (L as any).geoJSON(analysisOverlays.targetZones, {
        style: {
          weight: 1,
          fillOpacity: 0.35,
          color: "#f59e0b"
        }
      });
      zonesLayer.addTo(map);
      analysisLayers.push(zonesLayer);
    }

    return () => {
      analysisLayers.forEach(layer => map.removeLayer(layer));
    };
  }, [map, analysisOverlays]);

  return <div ref={mapRef} className="w-full h-full" />;
};
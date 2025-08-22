"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import * as EL from "esri-leaflet";
import { WMS, ARCGIS } from "../config/wms";
import SidebarLayerControls from "./SidebarLayerControls";
import "leaflet/dist/leaflet.css";

interface Layer {
  id: string;
  name: string;
  enabled: boolean;
  opacity: number;
  layer?: L.Layer;
}

export default function EnhancedLiveMap() {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState({ lat: 39.5, lng: -73.5, zoom: 6 });
  const [layers, setLayers] = useState<Layer[]>([
    { id: 'sst', name: 'Sea Surface Temperature', enabled: true, opacity: 0.9 },
    { id: 'chl', name: 'Chlorophyll', enabled: true, opacity: 0.75 },
    { id: 'bathy', name: 'Bathymetry Relief', enabled: true, opacity: 0.6 },
    { id: 'contours', name: 'Bathymetric Contours', enabled: true, opacity: 0.7 }
  ]);

  // Fetch home port center from profile
  useEffect(() => {
    fetch('/api/profile')
      .then(res => res.json())
      .then(data => {
        if (data.home_center) {
          console.log("✅ Loaded home port center:", data.home_center);
          setCenter({
            lat: data.home_center.lat,
            lng: data.home_center.lng,
            zoom: data.home_center.zoom || 8
          });
        }
      })
      .catch(() => {
        console.log("Using default center (Mid-Atlantic)");
      });
  }, []);

  // Initialize map
  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom: center.zoom,
      zoomControl: true,
    });

    // Base layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    mapRef.current = map;

    // Initialize layers
    const layerInstances: { [key: string]: L.Layer } = {};

    // SST Layer
    layerInstances.sst = L.tileLayer.wms(WMS.sst.base, {
      layers: WMS.sst.layer,
      format: "image/png",
      transparent: true,
      opacity: 0.9,
    }).setZIndex(500);

    // Chlorophyll Layer
    layerInstances.chl = L.tileLayer.wms(WMS.chl.base, {
      layers: WMS.chl.layer,
      format: "image/png",
      transparent: true,
      opacity: 0.75,
    }).setZIndex(510);

    // Bathymetry Layers
    layerInstances.bathy = EL.imageMapLayer({ 
      url: ARCGIS.bathyRelief, 
      opacity: 0.6 
    });

    layerInstances.contours = EL.dynamicMapLayer({ 
      url: ARCGIS.bathyContours, 
      opacity: 0.7 
    });

    // Add tile error logging
    Object.entries(layerInstances).forEach(([id, layer]) => {
      if ('on' in layer) {
        (layer as any).on('tileerror', (e: any) => {
          console.warn(`[${id.toUpperCase()}] Tile failed to load:`, e.tile?.src || 'Unknown tile');
        });
      }
    });

    // Update layers state with instances
    setLayers(prev => prev.map(layer => ({
      ...layer,
      layer: layerInstances[layer.id]
    })));

    // Add enabled layers to map
    layers.forEach(layer => {
      if (layer.enabled && layerInstances[layer.id]) {
        try {
          layerInstances[layer.id].addTo(map);
          console.info(`✅ ${layer.name} layer added successfully`);
        } catch (e) {
          console.error(`❌ ${layer.name} layer failed:`, e);
        }
      }
    });

    return () => {
      map.remove();
    };
  }, [center]);

  const handleLayerToggle = (id: string, enabled: boolean) => {
    setLayers(prev => prev.map(layer => {
      if (layer.id === id) {
        const updatedLayer = { ...layer, enabled };
        
        if (mapRef.current && layer.layer) {
          if (enabled) {
            layer.layer.addTo(mapRef.current);
            console.log(`✅ Enabled ${layer.name}`);
          } else {
            mapRef.current.removeLayer(layer.layer);
            console.log(`❌ Disabled ${layer.name}`);
          }
        }
        
        return updatedLayer;
      }
      return layer;
    }));
  };

  const handleOpacityChange = (id: string, opacity: number) => {
    setLayers(prev => prev.map(layer => {
      if (layer.id === id) {
        const updatedLayer = { ...layer, opacity };
        
        if (layer.layer && 'setOpacity' in layer.layer) {
          (layer.layer as any).setOpacity(opacity);
        }
        
        return updatedLayer;
      }
      return layer;
    }));
  };

  const handleTimeChange = (time: string) => {
    console.log(`🕒 Setting WMS time to: ${time}`);
    
    layers.forEach(layer => {
      if ((layer.id === 'sst' || layer.id === 'chl') && layer.layer && 'setParams' in layer.layer) {
        try {
          (layer.layer as any).setParams({ time: `${time}T12:00:00Z` });
          console.log(`✅ Updated ${layer.name} time to ${time}`);
        } catch (e) {
          console.error(`❌ Failed to update ${layer.name} time:`, e);
        }
      }
    });
  };

  return (
    <div className="flex h-screen">
      <SidebarLayerControls
        layers={layers}
        onLayerToggle={handleLayerToggle}
        onOpacityChange={handleOpacityChange}
        onTimeChange={handleTimeChange}
      />
      <div className="flex-1 relative">
        <div ref={containerRef} className="w-full h-full" />
      </div>
    </div>
  );
}
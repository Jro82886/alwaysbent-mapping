"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, LayersControl } from "react-leaflet";
import L from "leaflet";
import * as EL from "esri-leaflet";
import { WMS_ENDPOINTS, WMS_PARAMS, LAYER_CONFIG } from "../config/wms";
import { ARCGIS_SERVICES, type ArcGISServiceKey } from "../config/arcgis";

// Fix Leaflet default icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

type HomeCenter = { lat: number; lng: number; zoom?: number };
type Profile = {
  home_center?: HomeCenter;
  [key: string]: any;
};

export default function MapClientEnhanced({ profile }: { profile?: Profile }) {
  const defaultCenter: HomeCenter = { lat: 39.5, lng: -73.5, zoom: 6 };
  const [center, setCenter] = useState<HomeCenter>(profile?.home_center ?? defaultCenter);
  const mapRef = useRef<L.Map | null>(null);
  const [arcgisLayers, setArcgisLayers] = useState<Record<string, any>>({});

  // Create WMS layers
  const wmsLayers = useMemo(() => {
    const sst = L.tileLayer.wms(WMS_ENDPOINTS.sst.url, {
      layers: WMS_ENDPOINTS.sst.layer,
      ...WMS_PARAMS,
      opacity: LAYER_CONFIG.sst.opacity
    });

    const chl = L.tileLayer.wms(WMS_ENDPOINTS.chlorophyll.url, {
      layers: WMS_ENDPOINTS.chlorophyll.layer,
      ...WMS_PARAMS,
      opacity: LAYER_CONFIG.chlorophyll.opacity
    });

    sst.setZIndex(LAYER_CONFIG.sst.zIndex);
    chl.setZIndex(LAYER_CONFIG.chlorophyll.zIndex);
    return { sst, chl };
  }, []);

  // Create ArcGIS layers
  const createArcGISLayers = useMemo(() => {
    const layers: Record<string, any> = {};
    
    Object.entries(ARCGIS_SERVICES).forEach(([key, config]) => {
      if (config.type === "imageMapLayer") {
        layers[key] = EL.imageMapLayer({
          url: config.url,
          opacity: config.opacity,
        });
      } else if (config.type === "dynamicMapLayer") {
        layers[key] = EL.dynamicMapLayer({
          url: config.url,
          opacity: config.opacity,
        });
      }
    });
    
    return layers;
  }, []);

  // Apply center if profile changes
  useEffect(() => {
    if (!profile?.home_center) return;
    setCenter(profile.home_center);
    if (mapRef.current) {
      mapRef.current.setView([profile.home_center.lat, profile.home_center.lng], profile.home_center.zoom ?? 7);
    }
  }, [profile?.home_center]);

  // Add layers to map once it exists
  function onMapReady(map: L.Map) {
    mapRef.current = map;
    
    // Add WMS layers
    wmsLayers.sst.addTo(map);
    wmsLayers.chl.addTo(map);
    
    // Add ArcGIS layers
    Object.entries(createArcGISLayers).forEach(([key, layer]) => {
      layer.addTo(map);
    });
    
    setArcgisLayers(createArcGISLayers);
  }

  // Handle layer toggles
  useEffect(() => {
    if (!mapRef.current) return;
    
    function onAdd(e: any) {
      const n = e.name as string;
      if (n.includes("Chlorophyll")) wmsLayers.chl.addTo(mapRef.current!);
      if (n.includes("Sea Surface Temperature")) wmsLayers.sst.addTo(mapRef.current!);
      
      // Handle ArcGIS layers
      Object.entries(ARCGIS_SERVICES).forEach(([key, config]) => {
        if (n.includes(config.name) && arcgisLayers[key]) {
          arcgisLayers[key].addTo(mapRef.current!);
        }
      });
    }
    
    function onRemove(e: any) {
      const n = e.name as string;
      if (n.includes("Chlorophyll")) mapRef.current!.removeLayer(wmsLayers.chl);
      if (n.includes("Sea Surface Temperature")) mapRef.current!.removeLayer(wmsLayers.sst);
      
      // Handle ArcGIS layers
      Object.entries(ARCGIS_SERVICES).forEach(([key, config]) => {
        if (n.includes(config.name) && arcgisLayers[key]) {
          mapRef.current!.removeLayer(arcgisLayers[key]);
        }
      });
    }
    
    mapRef.current.on("overlayadd", onAdd);
    mapRef.current.on("overlayremove", onRemove);
    
    return () => {
      mapRef.current?.off("overlayadd", onAdd);
      mapRef.current?.off("overlayremove", onRemove);
    };
  }, [wmsLayers, arcgisLayers]);

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={center.zoom ?? 6}
      style={{ height: "100vh", width: "100%" }}
      whenCreated={onMapReady}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name="OpenStreetMap">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        </LayersControl.BaseLayer>
        
        <LayersControl.Overlay checked name={LAYER_CONFIG.sst.name}>
          <TileLayer url="about:blank" />
        </LayersControl.Overlay>
        <LayersControl.Overlay checked name={LAYER_CONFIG.chlorophyll.name}>
          <TileLayer url="about:blank" />
        </LayersControl.Overlay>
        
        {Object.entries(ARCGIS_SERVICES).map(([key, config]) => (
          <LayersControl.Overlay key={key} checked name={config.name}>
            <TileLayer url="about:blank" />
          </LayersControl.Overlay>
        ))}
      </LayersControl>
    </MapContainer>
  );
}
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, LayersControl } from "react-leaflet";
import L from "leaflet";
import { WMS_ENDPOINTS, WMS_PARAMS, LAYER_CONFIG } from "../config/wms";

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

export default function MapClient({ profile }: { profile?: Profile }) {
  const defaultCenter: HomeCenter = { lat: 39.5, lng: -73.5, zoom: 6 };
  const [center, setCenter] = useState<HomeCenter>(profile?.home_center ?? defaultCenter);
  const mapRef = useRef<L.Map | null>(null);

  // Create WMS layers with real endpoints
  const layers = useMemo(() => {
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

  // Apply center if profile changes
  useEffect(() => {
    if (!profile?.home_center) return;
    setCenter(profile.home_center);
    if (mapRef.current) {
      mapRef.current.setView([profile.home_center.lat, profile.home_center.lng], profile.home_center.zoom ?? 7);
    }
  }, [profile?.home_center]);

  // Add WMS layers to map once it exists
  function onMapReady(map: L.Map) {
    mapRef.current = map;
    layers.sst.addTo(map);
    layers.chl.addTo(map);
  }

  // Handle layer toggles
  useEffect(() => {
    if (!mapRef.current) return;
    
    function onAdd(e: any) {
      const n = e.name as string;
      if (n.includes("Chlorophyll") || n.includes("Chlorophyll-a")) layers.chl.addTo(mapRef.current!);
      if (n.includes("Sea Surface Temperature")) layers.sst.addTo(mapRef.current!);
    }
    
    function onRemove(e: any) {
      const n = e.name as string;
      if (n.includes("Chlorophyll") || n.includes("Chlorophyll-a")) mapRef.current!.removeLayer(layers.chl);
      if (n.includes("Sea Surface Temperature")) mapRef.current!.removeLayer(layers.sst);
    }
    
    mapRef.current.on("overlayadd", onAdd);
    mapRef.current.on("overlayremove", onRemove);
    
    return () => {
      mapRef.current?.off("overlayadd", onAdd);
      mapRef.current?.off("overlayremove", onRemove);
    };
  }, [layers]);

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
        <LayersControl.Overlay checked name={LAYER_CONFIG.sst.name}>
          <TileLayer url="about:blank" />
        </LayersControl.Overlay>
        <LayersControl.Overlay checked name={LAYER_CONFIG.chlorophyll.name}>
          <TileLayer url="about:blank" />
        </LayersControl.Overlay>
      </LayersControl>
    </MapContainer>
  );
}
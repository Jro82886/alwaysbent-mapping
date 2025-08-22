"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type HomeCenter = { lat: number; lng: number; zoom?: number };

export default function SimpleMapWithControls({ center }: { center: HomeCenter }) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [layers, setLayers] = useState<{ sst?: L.TileLayer.WMS; chl?: L.TileLayer.WMS }>({});
  const [opacity, setOpacity] = useState({ sst: 0.9, chl: 0.85 });
  const [visible, setVisible] = useState({ sst: true, chl: true });

  useEffect(() => {
    if (!containerRef.current) return;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom: center.zoom ?? 6,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap"
    }).addTo(map);

    // SST Layer
    const sst = L.tileLayer.wms("https://hfr.marine.rutgers.edu/erddap/wms/jplMURSST41/request", {
      layers: "jplMURSST41:analysed_sst",
      format: "image/png",
      transparent: true,
      opacity: 0.9,
    });

    // Chlorophyll Layer  
    const chl = L.tileLayer.wms("https://coastwatch.pfeg.noaa.gov/erddap/wms/erdVH3chla1day/request", {
      layers: "erdVH3chla1day:chla",
      format: "image/png", 
      transparent: true,
      opacity: 0.85,
    });

    sst.addTo(map);
    chl.addTo(map);

    setLayers({ sst, chl });
    mapRef.current = map;

    return () => map.remove();
  }, []);

  useEffect(() => {
    if (!layers.sst) return;
    visible.sst ? layers.sst.addTo(mapRef.current!) : mapRef.current!.removeLayer(layers.sst);
  }, [visible.sst, layers.sst]);

  useEffect(() => {
    if (!layers.chl) return;
    visible.chl ? layers.chl.addTo(mapRef.current!) : mapRef.current!.removeLayer(layers.chl);
  }, [visible.chl, layers.chl]);

  useEffect(() => {
    layers.sst?.setOpacity(opacity.sst);
  }, [opacity.sst, layers.sst]);

  useEffect(() => {
    layers.chl?.setOpacity(opacity.chl);
  }, [opacity.chl, layers.chl]);

  return (
    <div className="relative w-full h-screen">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute top-4 right-4 bg-white p-4 rounded shadow-lg z-[1000]">
        <h3 className="font-bold mb-2">Layers</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2">
            <input 
              type="checkbox" 
              checked={visible.sst}
              onChange={(e) => setVisible(prev => ({ ...prev, sst: e.target.checked }))}
            />
            SST
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.1" 
              value={opacity.sst}
              onChange={(e) => setOpacity(prev => ({ ...prev, sst: parseFloat(e.target.value) }))}
              className="ml-2"
            />
          </label>
          <label className="flex items-center gap-2">
            <input 
              type="checkbox" 
              checked={visible.chl}
              onChange={(e) => setVisible(prev => ({ ...prev, chl: e.target.checked }))}
            />
            Chlorophyll
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.1" 
              value={opacity.chl}
              onChange={(e) => setOpacity(prev => ({ ...prev, chl: parseFloat(e.target.value) }))}
              className="ml-2"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
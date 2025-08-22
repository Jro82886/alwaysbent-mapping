"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import * as EL from "esri-leaflet";
import { WMS, ARCGIS } from "../config/wms";

// Import Leaflet CSS
import "leaflet/dist/leaflet.css";

export default function LiveMapPage() {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [center, setCenter] = useState({ lat: 39.5, lng: -73.5, zoom: 6 });

  useEffect(() => {
    // Fetch user's home port from profile API
    fetch('/api/profile')
      .then(res => res.json())
      .then(data => {
        if (data.home_center) {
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

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Leaflet map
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

    // ✅ LIVE SST (Rutgers ERDDAP MUR)
    const sstLayer = L.tileLayer.wms(WMS.sst.base, {
      layers: WMS.sst.layer,
      format: "image/png",
      transparent: true,
      opacity: 0.9,
    }).setZIndex(500);

    // ✅ LIVE Chlorophyll (NOAA CoastWatch VIIRS)
    const chlLayer = L.tileLayer.wms(WMS.chl.base, {
      layers: WMS.chl.layer,
      format: "image/png",
      transparent: true,
      opacity: 0.75,
    }).setZIndex(510);

    // NOAA Bathymetry Relief
    const bathyLayer = EL.imageMapLayer({ 
      url: ARCGIS.bathyRelief, 
      opacity: 0.6 
    });

    // NOAA Bathymetric Contours
    const contoursLayer = EL.dynamicMapLayer({ 
      url: ARCGIS.bathyContours, 
      opacity: 0.7 
    });

    // Add layers to map
    try {
      sstLayer.addTo(map);
      console.info("✅ SST layer added successfully");
    } catch (e) {
      console.error("❌ SST layer failed:", e);
    }

    try {
      chlLayer.addTo(map);
      console.info("✅ Chlorophyll layer added successfully");
    } catch (e) {
      console.error("❌ Chlorophyll layer failed:", e);
    }

    try {
      bathyLayer.addTo(map);
      console.info("✅ Bathymetry layer added successfully");
    } catch (e) {
      console.error("❌ Bathymetry layer failed:", e);
    }

    try {
      contoursLayer.addTo(map);
      console.info("✅ Contours layer added successfully");
    } catch (e) {
      console.error("❌ Contours layer failed:", e);
    }

    // Add tile error logging
    sstLayer.on('tileerror', (e: any) => {
      console.warn("[SST] Tile failed to load:", e.tile.src);
    });

    chlLayer.on('tileerror', (e: any) => {
      console.warn("[Chlorophyll] Tile failed to load:", e.tile.src);
    });

    return () => {
      map.remove();
    };
  }, [center]);

  return (
    <div className="relative w-full h-screen">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute top-4 left-4 bg-black/80 text-white p-3 rounded-lg backdrop-blur-sm z-[1000]">
        <h3 className="font-bold mb-2">Live Ocean Data</h3>
        <div className="text-sm space-y-1">
          <div>✅ SST (Rutgers MUR)</div>
          <div>✅ Chlorophyll (NOAA VIIRS)</div>
          <div>✅ Bathymetry (NOAA)</div>
          <div>✅ Contours (NOAA)</div>
        </div>
      </div>
    </div>
  );
}
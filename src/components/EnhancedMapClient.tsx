"use client";
import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import * as EL from "esri-leaflet";
import { WMS, ARCGIS } from "../config/wms";
import { SidebarControls } from "./SidebarControls";

// Import Leaflet CSS
import "leaflet/dist/leaflet.css";

type HomeCenter = { lat: number; lng: number; zoom?: number };

// Feature flag helpers
const flag = (k: string) => process.env[`NEXT_PUBLIC_${k}`] === "true";

// Add tile error logging
if (typeof window !== "undefined") {
  const origImage = window.Image;
  (window as any).Image = function() {
    const img = new origImage();
    img.addEventListener("error", () => {
      console.warn("[tiles] image failed:", img.src);
    });
    return img;
  };
}

// Safe layer addition with error handling
async function safeAddLayer<T extends L.Layer>(
  build: () => Promise<T> | T,
  addTo: (layer: T) => void,
  label: string,
  opts: { retries?: number; timeoutMs?: number; onFail?: (err:any)=>void } = {}
) {
  const retries = opts.retries ?? 1;
  const timeoutMs = opts.timeoutMs ?? 12000;

  function withTimeout<P>(p: Promise<P>) {
    return new Promise<P>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error(`timeout after ${timeoutMs}ms`)), timeoutMs);
      p.then(v => { clearTimeout(t); resolve(v); }).catch(e => { clearTimeout(t); reject(e); });
    });
  }

  let lastErr: any;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const layer = await withTimeout(Promise.resolve(build()));
      addTo(layer);
      console.info(`[layers] ${label}: added (attempt ${attempt+1}/${retries+1})`);
      return layer;
    } catch (e) {
      lastErr = e;
      console.warn(`[layers] ${label}: failed attempt ${attempt+1}/${retries+1}`, e);
      await new Promise(r => setTimeout(r, 600));
    }
  }
  opts.onFail?.(lastErr);
  throw lastErr;
}

interface EnhancedMapClientProps {
  center: HomeCenter;
  onLayersReady?: (layers: any) => void;
  onMapReady?: (map: L.Map) => void;
}

export default function EnhancedMapClient({ center, onLayersReady, onMapReady }: EnhancedMapClientProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [layers, setLayers] = useState<{
    sst?: L.TileLayer.WMS;
    chl?: L.TileLayer.WMS;
    bathy?: L.Layer;
    contours?: L.Layer;
    surveys?: L.Layer;
  }>({});

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Leaflet map
    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom: center.zoom ?? 6,
      zoomControl: true,
    });

    // ArcGIS Base layer instead of OpenStreetMap
    EL.basemapLayer("Oceans").addTo(map);

    mapRef.current = map;
    onMapReady?.(map);

    // Load oceanographic layers
    (async () => {
      const newLayers: any = {};
      
      try {
        // SST Layer - don't add to map initially
        const sstLayer = await safeAddLayer(
          () => L.tileLayer.wms(WMS.sst.base, {
            layers: WMS.sst.layer,
            format: "image/png",
            transparent: true,
            opacity: 0.9,
          }).setZIndex(500),
          () => {}, // Don't add to map initially
          "SST (MUR)",
          { 
            retries: 1, 
            onFail: (err) => console.error("❌ SST layer failed to load:", err)
          }
        );
        newLayers.sst = sstLayer;
        // Chlorophyll Layer - don't add to map initially
        const chlLayer = await safeAddLayer(
          () => L.tileLayer.wms(WMS.chl.base, {
            layers: WMS.chl.layer,
            format: "image/png",
            transparent: true,
            opacity: 0.75,
          }).setZIndex(510),
          () => {}, // Don't add to map initially
          "Chlorophyll (VIIRS)",
          { 
            retries: 1, 
            onFail: (err) => console.error("❌ Chlorophyll layer failed to load:", err)
          }
        );
        newLayers.chl = chlLayer;

        // Bathymetry Relief - don't add to map initially
        const bathyLayer = await safeAddLayer(
          () => EL.imageMapLayer({ url: ARCGIS.bathyRelief, opacity: 0.6 }),
          () => {}, // Don't add to map initially
          "Bathymetry",
          { onFail: (err) => console.error("❌ Bathymetry failed:", err) }
        );
        newLayers.bathy = bathyLayer;

        // Bathymetric Contours - don't add to map initially
        const contoursLayer = await safeAddLayer(
          () => EL.dynamicMapLayer({ url: ARCGIS.bathyContours, opacity: 0.7 }),
          () => {}, // Don't add to map initially
          "Bathymetric Contours",
          { onFail: (err) => console.error("❌ Contours failed:", err) }
        );
        newLayers.contours = contoursLayer;

        // Hydro Surveys (optional)
        if (flag("ENABLE_ADVANCED_LAYERS")) {
          const surveysLayer = await safeAddLayer(
            () => EL.dynamicMapLayer({ url: ARCGIS.hydroSurvey, opacity: 0.8 }),
            () => {}, // Don't add to map initially
            "Hydro Surveys",
            { onFail: (err) => console.error("❌ Hydro Surveys failed:", err) }
          );
          newLayers.surveys = surveysLayer;
        }

        setLayers(newLayers);
        onLayersReady?.(newLayers);

      } catch (e) {
        console.error("[layers] fatal init error", e);
      }
    })();

    return () => {
      map.remove();
    };
  }, [center, onLayersReady, onMapReady]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
"use client";
import { useEffect, useState } from "react";
import L from "leaflet";

interface LayerSet {
  sst?: L.TileLayer.WMS;
  chl?: L.TileLayer.WMS;
  bathy?: L.Layer;
  contours?: L.Layer;
  surveys?: L.Layer;
}

interface MapControlsProps {
  map: L.Map;
  layers: LayerSet;
}

export function MapControls({ map, layers }: MapControlsProps) {
  const { sst, chl, bathy, contours, surveys } = layers;
  const [on, setOn] = useState({ 
    sst: true, 
    chl: true, 
    bathy: true, 
    contours: true, 
    surveys: false 
  });
  const [op, setOp] = useState({ 
    sst: 0.9, 
    chl: 0.75, 
    bathy: 0.6, 
    contours: 0.7, 
    surveys: 0.8 
  });
  const [daysBack, setDaysBack] = useState(0);

  // Layer toggles
  useEffect(() => { 
    if (sst) on.sst ? sst.addTo(map) : map.removeLayer(sst); 
  }, [on.sst, sst]);
  
  useEffect(() => { 
    if (chl) on.chl ? chl.addTo(map) : map.removeLayer(chl); 
  }, [on.chl, chl]);
  
  useEffect(() => { 
    if (bathy) on.bathy ? (bathy as any).addTo?.(map) : map.removeLayer(bathy); 
  }, [on.bathy, bathy]);
  
  useEffect(() => { 
    if (contours) on.contours ? (contours as any).addTo?.(map) : map.removeLayer(contours); 
  }, [on.contours, contours]);
  
  useEffect(() => { 
    if (surveys) on.surveys ? (surveys as any).addTo?.(map) : map.removeLayer(surveys); 
  }, [on.surveys, surveys]);

  // Opacity controls
  useEffect(() => { sst && (sst as any).setOpacity?.(op.sst); }, [op.sst, sst]);
  useEffect(() => { chl && (chl as any).setOpacity?.(op.chl); }, [op.chl, chl]);
  useEffect(() => { bathy && (bathy as any).setOpacity?.(op.bathy); }, [op.bathy, bathy]);
  useEffect(() => { contours && (contours as any).setOpacity?.(op.contours); }, [op.contours, contours]);
  useEffect(() => { (surveys as any)?.setOpacity?.(op.surveys); }, [op.surveys, surveys]);

  // Time slider for WMS layers
  useEffect(() => {
    const iso = new Date(Date.now() - daysBack * 86400000).toISOString();
    (sst as any)?.setParams?.({ time: iso });
    (chl as any)?.setParams?.({ time: iso });
  }, [daysBack, sst, chl]);

  // Simple floating control panel
  useEffect(() => {
    const div = L.DomUtil.create("div", "leaflet-control");
    div.style.cssText = `
      background: rgba(0,0,0,0.8);
      color: white;
      padding: 12px;
      border-radius: 8px;
      min-width: 280px;
      backdrop-filter: blur(4px);
    `;
    
    div.innerHTML = `
      <div>
        <strong>Ocean Layers</strong>
        <label style="display:flex;align-items:center;gap:8px;margin:8px 0;">
          <input type="checkbox" data-k="sst" ${on.sst ? "checked" : ""}/> 
          SST &nbsp;
          <input type="range" data-k="sst-op" min="0" max="1" step="0.05" value="${op.sst}" style="width:120px"/>
        </label>
        <label style="display:flex;align-items:center;gap:8px;margin:8px 0;">
          <input type="checkbox" data-k="chl" ${on.chl ? "checked" : ""}/> 
          Chlorophyll &nbsp;
          <input type="range" data-k="chl-op" min="0" max="1" step="0.05" value="${op.chl}" style="width:120px"/>
        </label>
        <label style="display:flex;align-items:center;gap:8px;margin:8px 0;">
          <input type="checkbox" data-k="bathy" ${on.bathy ? "checked" : ""}/> 
          Bathymetry &nbsp;
          <input type="range" data-k="bathy-op" min="0" max="1" step="0.05" value="${op.bathy}" style="width:120px"/>
        </label>
        <label style="display:flex;align-items:center;gap:8px;margin:8px 0;">
          <input type="checkbox" data-k="contours" ${on.contours ? "checked" : ""}/> 
          Contours &nbsp;
          <input type="range" data-k="contours-op" min="0" max="1" step="0.05" value="${op.contours}" style="width:120px"/>
        </label>
        <hr style="margin:12px 0;border:1px solid rgba(255,255,255,0.3)"/>
        <strong>Time (days back)</strong>
        <input type="range" data-k="time" min="0" max="9" step="1" value="${daysBack}" style="width:100%;margin:8px 0"/>
        <div style="font-size:12px;color:#ccc">Newest → 9 days ago</div>
      </div>
    `;

    const Control = L.Control.extend({ 
      onAdd: () => div, 
      onRemove: () => {} 
    });
    const ctl = new Control({ position: "topright" }); 
    map.addControl(ctl);

    function onInput(e: Event) {
      const t = e.target as HTMLInputElement;
      const k = t.getAttribute("data-k")!;
      if (k === "time") return setDaysBack(parseInt(t.value, 10));
      if (k.endsWith("-op")) {
        const layer = k.replace("-op", "") as keyof typeof op;
        setOp(prev => ({ ...prev, [layer]: parseFloat(t.value) }));
      } else {
        const key = k as keyof typeof on;
        setOn(prev => ({ ...prev, [key]: t.checked }));
      }
    }
    
    div.addEventListener("input", onInput);
    return () => { 
      div.removeEventListener("input", onInput); 
      map.removeControl(ctl); 
    };
  }, [map]);

  return null;
}
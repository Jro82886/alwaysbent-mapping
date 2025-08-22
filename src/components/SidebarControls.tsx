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

interface SidebarControlsProps {
  map: L.Map;
  layers: LayerSet;
}

export function SidebarControls({ map, layers }: SidebarControlsProps) {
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

  return (
    <div className="fixed left-4 top-4 w-80 bg-black/80 text-white p-4 rounded-lg backdrop-blur-sm max-h-[calc(100vh-2rem)] overflow-y-auto z-[1000]">
      <h3 className="text-lg font-bold mb-4">Ocean Layers</h3>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={on.sst}
                onChange={(e) => setOn(prev => ({...prev, sst: e.target.checked}))}
                className="w-4 h-4"
              />
              <span>SST</span>
            </div>
            <input 
              type="range" 
              min="0" max="1" step="0.05" 
              value={op.sst}
              onChange={(e) => setOp(prev => ({...prev, sst: parseFloat(e.target.value)}))}
              className="w-24"
            />
          </label>
          
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={on.chl}
                onChange={(e) => setOn(prev => ({...prev, chl: e.target.checked}))}
                className="w-4 h-4"
              />
              <span>Chlorophyll</span>
            </div>
            <input 
              type="range" 
              min="0" max="1" step="0.05" 
              value={op.chl}
              onChange={(e) => setOp(prev => ({...prev, chl: parseFloat(e.target.value)}))}
              className="w-24"
            />
          </label>
          
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={on.bathy}
                onChange={(e) => setOn(prev => ({...prev, bathy: e.target.checked}))}
                className="w-4 h-4"
              />
              <span>Bathymetry</span>
            </div>
            <input 
              type="range" 
              min="0" max="1" step="0.05" 
              value={op.bathy}
              onChange={(e) => setOp(prev => ({...prev, bathy: parseFloat(e.target.value)}))}
              className="w-24"
            />
          </label>
          
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={on.contours}
                onChange={(e) => setOn(prev => ({...prev, contours: e.target.checked}))}
                className="w-4 h-4"
              />
              <span>Contours</span>
            </div>
            <input 
              type="range" 
              min="0" max="1" step="0.05" 
              value={op.contours}
              onChange={(e) => setOp(prev => ({...prev, contours: parseFloat(e.target.value)}))}
              className="w-24"
            />
          </label>
          
          <label className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={on.surveys}
                onChange={(e) => setOn(prev => ({...prev, surveys: e.target.checked}))}
                className="w-4 h-4"
              />
              <span>Hydro Surveys</span>
            </div>
            <input 
              type="range" 
              min="0" max="1" step="0.05" 
              value={op.surveys}
              onChange={(e) => setOp(prev => ({...prev, surveys: parseFloat(e.target.value)}))}
              className="w-24"
            />
          </label>
        </div>
        
        <hr className="border-white/30" />
        
        <div>
          <h4 className="font-semibold mb-2">Time Control</h4>
          <label className="block">
            <span className="text-sm text-gray-300">Days back: {daysBack}</span>
            <input 
              type="range" 
              min="0" max="9" step="1" 
              value={daysBack}
              onChange={(e) => setDaysBack(parseInt(e.target.value))}
              className="w-full mt-1"
            />
            <div className="text-xs text-gray-400 mt-1">Newest → 9 days ago</div>
          </label>
        </div>
      </div>
    </div>
  );
}
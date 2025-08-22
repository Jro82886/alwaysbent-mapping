import React, { useState, useEffect } from 'react';
import { ago } from '../utils/time';
import { ALL_LAYERS, LayerSpec } from '../layers/layer-specs';

const LiveDot = ({ live }: { live: boolean }) => (
  <span style={{
    display: "inline-block",
    width: 8,
    height: 8,
    borderRadius: 9999,
    background: live ? "#10b981" : "#6b7280",
    marginRight: 6
  }} />
);

// Persistence helpers
const loadPrefs = () => JSON.parse(localStorage.getItem("abfi_layer_prefs") || "{}");
const savePrefs = (p: any) => localStorage.setItem("abfi_layer_prefs", JSON.stringify(p));

interface LiveLayerControlsProps {
  onLayerToggle: (layerId: string, visible: boolean) => void;
  onOpacityChange: (layerId: string, opacity: number) => void;
}

export const LiveLayerControls: React.FC<LiveLayerControlsProps> = ({
  onLayerToggle,
  onOpacityChange
}) => {
  const [prefs, setPrefs] = useState(loadPrefs());
  const [lastUpdated, setLastUpdated] = useState<{ais: number; gfw: number}>({ais: 0, gfw: 0});

  useEffect(() => {
    // Fetch vessel data and update timestamps
    const fetchVesselData = async () => {
      const API = import.meta.env.VITE_API_BASE || "";
      
      try {
        await fetch(`${API}/api/ais/recreational`).then(r => r.json()).then(() => {
          setLastUpdated(x => ({...x, ais: Date.now()}));
        });
      } catch (e) {
        console.error("AIS fetch failed:", e);
      }

      try {
        await fetch(`${API}/api/gfw/vessels?bbox=-76,36,-69,41.5`).then(r => r.json()).then(() => {
          setLastUpdated(x => ({...x, gfw: Date.now()}));
        });
      } catch (e) {
        console.error("GFW fetch failed:", e);
      }
    };

    fetchVesselData();
    const interval = setInterval(fetchVesselData, 30000); // 30s polling
    return () => clearInterval(interval);
  }, []);

  const setPref = (id: string, patch: any) => {
    const next = { ...prefs, [id]: { ...(prefs[id] || {}), ...patch } };
    setPrefs(next);
    savePrefs(next);
  };

  const handleToggle = (layer: LayerSpec, checked: boolean) => {
    setPref(layer.id, { visible: checked });
    onLayerToggle(layer.id, checked);
  };

  const handleOpacity = (layer: LayerSpec, opacity: number) => {
    setPref(layer.id, { opacity });
    onOpacityChange(layer.id, opacity);
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow space-y-3">
      <h3 className="font-semibold text-lg">Live Layers</h3>
      
      {ALL_LAYERS.map(layer => {
        const layerPrefs = prefs[layer.id] || {};
        const visible = layerPrefs.visible ?? layer.visible;
        const opacity = layerPrefs.opacity ?? layer.opacity ?? 0.8;
        
        const isVesselLayer = layer.id === 'ais-rec' || layer.id === 'gfw-vessels';
        const isLive = isVesselLayer ? 
          (layer.id === 'ais-rec' ? 
            (Date.now() - lastUpdated.ais) < 60_000 :
            (Date.now() - lastUpdated.gfw) < 60_000
          ) : false;

        return (
          <div key={layer.id} className="space-y-2">
            <label className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={visible} 
                onChange={(e) => handleToggle(layer, e.target.checked)}
              />
              {isVesselLayer && <LiveDot live={isLive} />}
              <span className="flex-1">
                {layer.title}
                {isVesselLayer && ` · ${ago(layer.id === 'ais-rec' ? lastUpdated.ais : lastUpdated.gfw)}`}
              </span>
            </label>
            
            {visible && (
              <div className="ml-6 flex items-center gap-2">
                <span className="text-sm text-gray-600">Opacity:</span>
                <input 
                  type="range" 
                  min={0} 
                  max={1} 
                  step={0.05}
                  value={opacity}
                  onChange={(e) => handleOpacity(layer, Number(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm text-gray-600 w-8">{Math.round(opacity * 100)}%</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
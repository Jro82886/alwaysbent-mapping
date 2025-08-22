import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { ago } from '../utils/time';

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

interface MapLayer {
  id: string;
  name: string;
  enabled: boolean;
  opacity: number;
  color: string;
  isVessel?: boolean;
}

interface LayerControlsProps {
  layers: MapLayer[];
  onToggleLayer: (layerId: string) => void;
  onUpdateOpacity: (layerId: string, opacity: number) => void;
  onAddLayer: () => void;
}

export const LayerControls: React.FC<LayerControlsProps> = ({
  layers,
  onToggleLayer,
  onUpdateOpacity,
  onAddLayer
}) => {
  const [lastUpdated, setLastUpdated] = useState<{ais: number; gfw: number}>({ais: 0, gfw: 0});

  useEffect(() => {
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
    const interval = setInterval(fetchVesselData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="w-80 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Map Layers</h3>
        <Button size="sm" onClick={onAddLayer}>
          Add Layer
        </Button>
      </div>
      
      <div className="space-y-4">
        {layers.map(layer => {
          const isAis = layer.id.includes('ais') || layer.name.toLowerCase().includes('recreational');
          const isGfw = layer.id.includes('gfw') || layer.name.toLowerCase().includes('commercial');
          const isLive = (isAis && (Date.now() - lastUpdated.ais) < 60_000) || 
                        (isGfw && (Date.now() - lastUpdated.gfw) < 60_000);
          
          return (
            <div key={layer.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor={layer.id} className="flex items-center gap-2">
                  {(isAis || isGfw) && <LiveDot live={isLive} />}
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: layer.color }}
                  />
                  <span>
                    {layer.name}
                    {isAis && ` · ${ago(lastUpdated.ais)}`}
                    {isGfw && ` · ${ago(lastUpdated.gfw)}`}
                  </span>
                </Label>
                <Switch
                  id={layer.id}
                  checked={layer.enabled}
                  onCheckedChange={() => onToggleLayer(layer.id)}
                />
              </div>
              
              {layer.enabled && (
                <div className="ml-5 space-y-2">
                  <Label className="text-sm text-muted-foreground">
                    Opacity: {layer.opacity}%
                  </Label>
                  <Slider
                    value={[layer.opacity]}
                    onValueChange={([value]) => onUpdateOpacity(layer.id, value)}
                    max={100}
                    step={5}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          );
        })}
        
        {layers.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No layers available. Click "Add Layer" to get started.
          </p>
        )}
      </div>
    </Card>
  );
};
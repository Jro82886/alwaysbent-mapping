import React, { useState, useEffect, useMemo } from 'react';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { ComprehensiveLayerManager, COMPREHENSIVE_REGISTRY, LayerKey } from '@/layers/comprehensive-registry';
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

interface ComprehensiveLayerControlsProps {
  map: L.Map;
}

export const ComprehensiveLayerControls: React.FC<ComprehensiveLayerControlsProps> = ({ map }) => {
  const mgr = useMemo(() => new ComprehensiveLayerManager(map), [map]);
  
  const [enabled, setEnabled] = useState<Record<LayerKey, boolean>>({
    sst: true,
    chl: false, 
    murSst: false,
    cwChl: false,
    rtofs: false,
    hotspots: true,
    vessels: false,
    weather: false
  });

  const [opacities, setOpacities] = useState<Record<LayerKey, number>>(() => {
    const initial: Record<LayerKey, number> = {} as any;
    Object.values(COMPREHENSIVE_REGISTRY).forEach(rec => {
      initial[rec.key] = rec.defaultOpacity * 100;
    });
    return initial;
  });

  const [lastUpdated, setLastUpdated] = useState<{vessels: number}>({vessels: 0});

  const toggle = (key: LayerKey) => {
    setEnabled((s) => {
      const next = { ...s, [key]: !s[key] };
      if (next[key]) mgr.enable(key); else mgr.disable(key);
      return next;
    });
  };

  const setOpacity = (key: LayerKey, value: number) => {
    setOpacities(s => ({ ...s, [key]: value }));
    mgr.setOpacity(key, value / 100);
  };

  const setTime = (iso: string) => {
    (["sst","chl","murSst","cwChl","rtofs"] as LayerKey[]).forEach(k => mgr.setTime(k, iso));
  };

  // Initialize defaults
  useEffect(() => {
    Object.entries(enabled).forEach(([k, on]) => {
      if (on) mgr.enable(k as LayerKey);
    });
  }, [mgr]);

  // Mock vessel data updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated({ vessels: Date.now() });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const categories = ["oceanographic", "biological", "vessels", "weather"];

  return (
    <Card className="w-80 p-4 max-h-[80vh] overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Map Layers</h3>
      </div>

      {/* Time Control */}
      <div className="mb-4 p-2 bg-gray-50 rounded">
        <Label className="text-sm font-medium mb-2 block">Time Control</Label>
        <input 
          type="datetime-local" 
          className="w-full p-1 text-xs border rounded"
          onChange={(e) => {
            const iso = new Date(e.target.value).toISOString();
            setTime(iso);
          }}
        />
      </div>

      {categories.map(category => {
        const categoryLayers = Object.values(COMPREHENSIVE_REGISTRY)
          .filter(rec => rec.category === category)
          .sort((a, b) => b.zIndex - a.zIndex);

        if (categoryLayers.length === 0) return null;

        return (
          <div key={category} className="mb-4">
            <h4 className="text-sm font-medium mb-2 capitalize">{category}</h4>
            <div className="space-y-3">
              {categoryLayers.map(rec => {
                const isLive = rec.isLive && (Date.now() - lastUpdated.vessels) < 60_000;
                
                return (
                  <div key={rec.key} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor={rec.key} className="flex items-center gap-2">
                        {rec.isLive && <LiveDot live={isLive} />}
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: rec.color }}
                        />
                        <span className="text-sm">
                          {rec.title}
                          {rec.isLive && ` · ${ago(lastUpdated.vessels)}`}
                        </span>
                      </Label>
                      <Switch
                        id={rec.key}
                        checked={enabled[rec.key]}
                        onCheckedChange={() => toggle(rec.key)}
                      />
                    </div>
                    
                    {enabled[rec.key] && (
                      <div className="ml-5 space-y-2">
                        <Label className="text-xs text-muted-foreground">
                          Opacity: {opacities[rec.key]}%
                        </Label>
                        <Slider
                          value={[opacities[rec.key]]}
                          onValueChange={([value]) => setOpacity(rec.key, value)}
                          max={100}
                          step={5}
                          className="w-full"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <Separator className="mt-3" />
          </div>
        );
      })}
    </Card>
  );
};
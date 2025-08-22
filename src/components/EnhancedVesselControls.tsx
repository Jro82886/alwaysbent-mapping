import React, { useState, useEffect } from 'react';
import { ago } from '../utils/time';

interface VesselData {
  type: string;
  features: any[];
}

interface LastUpdated {
  ais: number;
  gfw: number;
}

interface VesselControlsProps {
  onAisToggle: (enabled: boolean) => void;
  onGfwToggle: (enabled: boolean) => void;
  onAisOpacityChange: (opacity: number) => void;
  onGfwOpacityChange: (opacity: number) => void;
  aisEnabled: boolean;
  gfwEnabled: boolean;
  aisOpacity: number;
  gfwOpacity: number;
}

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

export const EnhancedVesselControls: React.FC<VesselControlsProps> = ({
  onAisToggle,
  onGfwToggle,
  onAisOpacityChange,
  onGfwOpacityChange,
  aisEnabled,
  gfwEnabled,
  aisOpacity,
  gfwOpacity
}) => {
  const [lastUpdated, setLastUpdated] = useState<LastUpdated>({ ais: 0, gfw: 0 });
  const [aisData, setAisData] = useState<VesselData | null>(null);
  const [gfwData, setGfwData] = useState<VesselData | null>(null);

  const API = import.meta.env.VITE_API_BASE || "";

  const fetchAisData = async () => {
    try {
      const response = await fetch(`${API}/api/ais/recreational`);
      const data = await response.json();
      setAisData(data);
      setLastUpdated(prev => ({ ...prev, ais: Date.now() }));
    } catch (error) {
      console.error('Error fetching AIS data:', error);
    }
  };

  const fetchGfwData = async () => {
    try {
      const response = await fetch(`${API}/api/gfw/vessels?bbox=-76,36,-69,41.5`);
      const data = await response.json();
      setGfwData(data);
      setLastUpdated(prev => ({ ...prev, gfw: Date.now() }));
    } catch (error) {
      console.error('Error fetching GFW data:', error);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchAisData();
    fetchGfwData();

    // Poll every 30 seconds
    const interval = setInterval(() => {
      if (aisEnabled) fetchAisData();
      if (gfwEnabled) fetchGfwData();
    }, 30000);

    return () => clearInterval(interval);
  }, [aisEnabled, gfwEnabled, API]);

  const isAisLive = (Date.now() - lastUpdated.ais) < 60000;
  const isGfwLive = (Date.now() - lastUpdated.gfw) < 60000;

  return (
    <div className="space-y-4 p-4 bg-white rounded-lg shadow">
      <h3 className="font-semibold text-lg">Live Vessel Tracking</h3>
      
      {/* AIS Hub Recreational */}
      <div className="space-y-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={aisEnabled}
            onChange={(e) => onAisToggle(e.target.checked)}
            className="rounded"
          />
          <LiveDot live={isAisLive} />
          <span className="text-sm">
            AIS Hub (Recreational) · {ago(lastUpdated.ais)}
            {aisData && (
              <span className="text-gray-500 ml-2">
                ({aisData.features?.length || 0} vessels)
              </span>
            )}
          </span>
        </label>
        
        {aisEnabled && (
          <div className="ml-6">
            <label className="flex items-center gap-2 text-sm">
              <span className="w-16">Opacity:</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={aisOpacity}
                onChange={(e) => onAisOpacityChange(Number(e.target.value))}
                className="flex-1"
              />
              <span className="w-8 text-xs">{Math.round(aisOpacity * 100)}%</span>
            </label>
          </div>
        )}
      </div>

      {/* GFW Commercial */}
      <div className="space-y-2">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={gfwEnabled}
            onChange={(e) => onGfwToggle(e.target.checked)}
            className="rounded"
          />
          <LiveDot live={isGfwLive} />
          <span className="text-sm">
            GFW (Commercial) · {ago(lastUpdated.gfw)}
            {gfwData && (
              <span className="text-gray-500 ml-2">
                ({gfwData.features?.length || 0} vessels)
              </span>
            )}
          </span>
        </label>
        
        {gfwEnabled && (
          <div className="ml-6">
            <label className="flex items-center gap-2 text-sm">
              <span className="w-16">Opacity:</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={gfwOpacity}
                onChange={(e) => onGfwOpacityChange(Number(e.target.value))}
                className="flex-1"
              />
              <span className="w-8 text-xs">{Math.round(gfwOpacity * 100)}%</span>
            </label>
          </div>
        )}
      </div>

      <div className="text-xs text-gray-500 pt-2 border-t">
        Live indicators show green when data is less than 1 minute old
      </div>
    </div>
  );
};
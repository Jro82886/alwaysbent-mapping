import React from 'react';
import { Card } from './ui/card';

interface OverlayLegendProps {
  overlays: {
    sst?: { enabled: boolean };
    chlorophyll?: { enabled: boolean };
    bathymetry?: { enabled: boolean };
    vessels?: { enabled: boolean };
    advancedBathymetry?: { enabled: boolean };
  };
}

const OverlayLegend: React.FC<OverlayLegendProps> = ({ overlays }) => {
  const activeOverlays = overlays ? Object.entries(overlays).filter(([_, state]) => state?.enabled) : [];
  
  if (activeOverlays.length === 0) return null;

  return (
    <Card className="absolute bottom-4 left-4 p-3 bg-white/90 backdrop-blur-sm z-[1000] min-w-[200px]">
      <h3 className="font-semibold text-sm mb-2">Active Overlays</h3>
      <div className="space-y-2">
        {overlays?.sst?.enabled && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-red-500 rounded"></div>
            <span className="text-xs">SST: 15°C (Blue) → 30°C (Red)</span>
          </div>
        )}
        {overlays?.chlorophyll?.enabled && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-xs">Chlorophyll: High productivity</span>
          </div>
        )}
        {overlays?.bathymetry?.enabled && (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gradient-to-r from-amber-600 to-blue-900 rounded"></div>
            <span className="text-xs">Depth: Shallow → Deep</span>
          </div>
        )}
        {overlays?.vessels?.enabled && (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full border border-white"></div>
              <span className="text-xs">AISHub Vessels</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full border border-white"></div>
              <span className="text-xs">Global Fishing Watch</span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default OverlayLegend;
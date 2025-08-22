import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Ship, Clock, Navigation } from 'lucide-react';

interface Vessel {
  id: string;
  name: string;
  lat: number;
  lng: number;
  speed: number;
  heading: number;
  source: string;
}

interface VesselTrackerProps {
  vessels: Vessel[];
  timeRange: string;
  onTimeRangeChange: (range: string) => void;
  onToggleVesselType: (type: string) => void;
  activeTypes: string[];
}

const VesselTracker: React.FC<VesselTrackerProps> = ({
  vessels,
  timeRange,
  onTimeRangeChange,
  onToggleVesselType,
  activeTypes
}) => {
  return (
    <div className="bg-slate-900/95 backdrop-blur-sm text-white p-4 rounded-lg">
      <div className="flex items-center space-x-2 mb-4">
        <Ship className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-bold text-cyan-400">Vessel Tracking</h3>
      </div>

      {/* Time Range Controls */}
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-2">
          <Clock className="w-4 h-4 text-cyan-400" />
          <span className="text-sm">Time Range</span>
        </div>
        <div className="flex space-x-2">
          {['1h', '6h', '24h', '7d'].map(range => (
            <Button
              key={range}
              size="sm"
              variant={timeRange === range ? "default" : "ghost"}
              onClick={() => onTimeRangeChange(range)}
              className="text-xs"
            >
              {range}
            </Button>
          ))}
        </div>
      </div>
      {/* Vessel List */}
      <div className="space-y-2 max-h-48 overflow-y-auto">
        <div className="flex items-center justify-between text-sm text-slate-300">
          <span>Active Vessels: {vessels.length}</span>
          <Navigation className="w-4 h-4" />
        </div>
        
        {vessels.slice(0, 8).map(vessel => (
          <div
            key={vessel.id}
            className="p-2 rounded bg-slate-800/50 hover:bg-slate-700/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${
                  vessel.source === 'AISHub' ? 'bg-green-400' : 'bg-orange-400'
                }`} />
                <span className="text-sm font-medium truncate">{vessel.name}</span>
              </div>
              <Badge variant="outline" className="text-xs">
                {vessel.speed.toFixed(1)} kts
              </Badge>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {vessel?.lat?.toFixed(4) || 'N/A'}°N, {Math.abs(vessel?.lng || 0).toFixed(4)}°W
            </div>
            <div className="text-xs text-cyan-400">
              {vessel.source}
            </div>
          </div>
        ))}
        
        {vessels.length === 0 && (
          <div className="text-center text-slate-400 py-4">
            <Ship className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No vessels detected</p>
            <p className="text-xs">Enable vessel tracking to see data</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VesselTracker;
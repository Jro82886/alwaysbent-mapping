import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw, Eye, EyeOff, Database } from 'lucide-react';
import VesselTrackingOverlay from './VesselTrackingOverlay';
import { DataCleanupPanel } from './DataCleanupPanel';
import { UserReportsPanel } from './UserReportsPanel';
interface OverlayPanelProps {
  overlays: any;
  onToggleOverlay: (overlay: string, enabled: boolean) => void;
  onTimeIndexChange: (overlay: string, direction: 'prev' | 'next') => void;
}

const OverlayPanel: React.FC<OverlayPanelProps> = ({
  overlays,
  onToggleOverlay,
  onTimeIndexChange
}) => {
  const [showControls, setShowControls] = useState(true);
  
  const handleOverlayToggle = (overlayType: string, enabled: boolean) => {
    onToggleOverlay(overlayType, enabled);
  };

  return (
    <Card className="w-80 bg-slate-800/90 border-slate-700">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white">Data Overlays</CardTitle>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowControls(!showControls)}
            className="h-8 w-8 p-0 text-white hover:bg-slate-700"
          >
            {showControls ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      {showControls && (
        <CardContent className="space-y-4">
          {/* Sea Surface Temperature */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-slate-300 text-sm">Sea Surface Temperature</span>
                <span className="text-slate-400 text-xs">NOAA CoastWatch</span>
              </div>
              <Switch
                checked={overlays.sst?.enabled || false}
                onCheckedChange={(checked) => handleOverlayToggle('sst', checked)}
              />
            </div>
            {overlays.sst?.enabled && (
              <div className="flex items-center gap-2 ml-6">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onTimeIndexChange('sst', 'prev')}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs text-slate-300 min-w-[80px] text-center">
                  {overlays.sst?.timeIndex || 0} days ago
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onTimeIndexChange('sst', 'next')}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
          {/* Chlorophyll */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-slate-300 text-sm">Chlorophyll Concentration</span>
                <span className="text-slate-400 text-xs">NASA MODIS</span>
              </div>
              <Switch
                checked={overlays.chlorophyll?.enabled || false}
                onCheckedChange={(checked) => handleOverlayToggle('chlorophyll', checked)}
              />
            </div>
          </div>

          {/* Current Vectors */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-slate-300 text-sm">Ocean Currents</span>
                <span className="text-slate-400 text-xs">NOAA RTOFS</span>
              </div>
              <Switch
                checked={overlays.currentVectors?.enabled || false}
                onCheckedChange={(checked) => handleOverlayToggle('currentVectors', checked)}
              />
            </div>
          </div>

          {/* Wave Height */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-slate-300 text-sm">Wave Height</span>
                <span className="text-slate-400 text-xs">NOAA WaveWatch III</span>
              </div>
              <Switch
                checked={overlays.waveHeight?.enabled || false}
                onCheckedChange={(checked) => handleOverlayToggle('waveHeight', checked)}
              />
            </div>
          </div>

          {/* Salinity */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-slate-300 text-sm">Salinity</span>
                <span className="text-slate-400 text-xs">NOAA RTOFS</span>
              </div>
              <Switch
                checked={overlays.salinity?.enabled || false}
                onCheckedChange={(checked) => handleOverlayToggle('salinity', checked)}
              />
            </div>
          </div>

          {/* Fish Aggregations */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-slate-300 text-sm">Fish Aggregations</span>
                <span className="text-slate-400 text-xs">ML Predictions</span>
              </div>
              <Switch
                checked={overlays.fishAggregations?.enabled || false}
                onCheckedChange={(checked) => handleOverlayToggle('fishAggregations', checked)}
              />
            </div>
          </div>

          {/* Vessel Tracking */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-slate-300 text-sm">Vessel Tracking</span>
                <span className="text-slate-400 text-xs">GFW + AIS Hub</span>
              </div>
              <Switch
                checked={overlays.vesselTracking?.enabled || false}
                onCheckedChange={(checked) => handleOverlayToggle('vesselTracking', checked)}
              />
            </div>
          </div>

          {/* User Reports */}
          <div className="mt-6 pt-4 border-t border-slate-600">
            <UserReportsPanel />
          </div>

          {/* Data Cleanup */}
          <div className="mt-6 pt-4 border-t border-slate-600">
            <DataCleanupPanel />
          </div>
        </CardContent>
        )}
      </Card>
    )
  };

export default OverlayPanel;
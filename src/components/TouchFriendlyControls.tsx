import React, { useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Button } from '@/components/ui/button';
interface TouchControlsProps {
  onLayerToggle: () => void;
  onGPSToggle: () => void;
  onCatchLogToggle: () => void;
  layers: Record<string, boolean>;
  gpsEnabled: boolean;
  catchLogOpen: boolean;
}


export const TouchFriendlyControls: React.FC<TouchControlsProps> = ({
  onLayerToggle,
  onGPSToggle,
  onCatchLogToggle,
  layers,
  gpsEnabled,
  catchLogOpen
}) => {
  const isMobile = useIsMobile();
  const [activePanel, setActivePanel] = useState<'layers' | 'tools' | null>(null);

  if (!isMobile) return null;

  const layerButtons = [
    { key: 'sst', label: 'SST', icon: '🌡️' },
    { key: 'chlorophyll', label: 'Chlorophyll', icon: '🟢' },
    { key: 'currents', label: 'Currents', icon: '➡️' },
    { key: 'waves', label: 'Waves', icon: '🌊' },
    { key: 'hotspots', label: 'Hotspots', icon: '🔥' },
    { key: 'vessels', label: 'Vessels', icon: '🚢' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur border-t border-slate-700">
      {/* Main Control Bar */}
      <div className="flex items-center justify-around p-3">
        <Button
          variant={activePanel === 'layers' ? 'default' : 'ghost'}
          size="lg"
          onClick={() => setActivePanel(activePanel === 'layers' ? null : 'layers')}
          className="flex-1 mx-1 h-12 text-white"
        >
          <span className="mr-2">🗺️</span>
          Layers
        </Button>
        
        <Button
          variant={gpsEnabled ? 'default' : 'ghost'}
          size="lg"
          onClick={onGPSToggle}
          className="flex-1 mx-1 h-12 text-white"
        >
          <span className="mr-2">📍</span>
          GPS
        </Button>
        
        <Button
          variant={activePanel === 'tools' ? 'default' : 'ghost'}
          size="lg"
          onClick={() => setActivePanel(activePanel === 'tools' ? null : 'tools')}
          className="flex-1 mx-1 h-12 text-white"
        >
          <span className="mr-2">🎣</span>
          Tools
        </Button>
      </div>

      {/* Expandable Panels */}
      {activePanel === 'layers' && (
        <div className="m-3 p-4 bg-slate-800 border border-slate-600 rounded-lg">
          <Button
            variant="default"
            size="lg"
            onClick={onLayerToggle}
            className="w-full h-12 text-white bg-emerald-600 hover:bg-emerald-700"
          >
            <span className="mr-2">🗺️</span>
            Open Layer Panel
          </Button>
        </div>
      )}

      {activePanel === 'tools' && (
        <div className="m-3 p-4 bg-slate-800 border border-slate-600 rounded-lg">
          <div className="space-y-3">
            <Button
              variant={catchLogOpen ? 'default' : 'outline'}
              size="lg"
              onClick={onCatchLogToggle}
              className="w-full h-12 text-white border-slate-600"
            >
              <span className="mr-2">📝</span>
              Catch Log
            </Button>
            
            <Button
              variant="outline"
              size="lg"
              className="w-full h-12 text-white border-slate-600"
            >
              <span className="mr-2">📊</span>
              Analysis
            </Button>
            
            <Button
              variant="outline"
              size="lg"
              className="w-full h-12 text-white border-slate-600"
            >
              <span className="mr-2">🌤️</span>
              Weather
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
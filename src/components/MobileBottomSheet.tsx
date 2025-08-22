import React, { useState } from 'react';
import { EnhancedVesselControls } from './EnhancedVesselControls';
import { LayerControls } from './LayerControls';

interface MobileBottomSheetProps {
  onAisToggle: (enabled: boolean) => void;
  onGfwToggle: (enabled: boolean) => void;
  onAisOpacityChange: (opacity: number) => void;
  onGfwOpacityChange: (opacity: number) => void;
  aisEnabled: boolean;
  gfwEnabled: boolean;
  aisOpacity: number;
  gfwOpacity: number;
}

export const MobileBottomSheet: React.FC<MobileBottomSheetProps> = (props) => {
  const [activeTab, setActiveTab] = useState<'vessels' | 'layers' | 'data'>('vessels');
  const [isExpanded, setIsExpanded] = useState(false);

  const tabs = [
    { id: 'vessels' as const, label: 'Vessels', icon: '🚢' },
    { id: 'layers' as const, label: 'Layers', icon: '🗺️' },
    { id: 'data' as const, label: 'Data', icon: '📊' }
  ];

  return (
    <div className={`absolute inset-x-0 bottom-0 bg-slate-950/95 backdrop-blur border-t border-slate-700 transition-all duration-300 md:hidden ${
      isExpanded ? 'h-96' : 'h-20'
    }`}>
      {/* Handle */}
      <div 
        className="flex justify-center py-2 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="w-12 h-1 bg-slate-600 rounded-full" />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-3 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-emerald-400 border-b-2 border-emerald-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="mr-1">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {isExpanded && (
        <div className="p-4 overflow-y-auto max-h-80">
          {activeTab === 'vessels' && (
            <div className="text-white">
              <EnhancedVesselControls {...props} />
            </div>
          )}
          
          {activeTab === 'layers' && (
            <div className="text-white">
              <LayerControls />
            </div>
          )}
          
          {activeTab === 'data' && (
            <div className="text-white space-y-3">
              <h3 className="font-semibold">Live Data Status</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Sea Surface Temperature</span>
                  <span className="text-green-400">Live</span>
                </div>
                <div className="flex justify-between">
                  <span>Chlorophyll</span>
                  <span className="text-green-400">Live</span>
                </div>
                <div className="flex justify-between">
                  <span>Ocean Currents</span>
                  <span className="text-green-400">Live</span>
                </div>
                <div className="flex justify-between">
                  <span>Wave Heights</span>
                  <span className="text-green-400">Live</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
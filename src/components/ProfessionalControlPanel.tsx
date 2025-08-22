import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Layers, Thermometer, Droplets, Waves, Wind, Ship, Target, Calendar, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import type { LayerSpec } from '@/layers/layer-specs';

interface ProfessionalControlPanelProps {
  layers: LayerSpec[];
  layerStates: Record<string, { visible: boolean; opacity: number }>;
  onToggleLayer: (layerId: string) => void;
  onOpacityChange: (layerId: string, opacity: number) => void;
  selectedSpot?: any;
}

export const ProfessionalControlPanel: React.FC<ProfessionalControlPanelProps> = ({
  layers,
  layerStates,
  onToggleLayer,
  onOpacityChange,
  selectedSpot
}) => {
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [isMinimized, setIsMinimized] = useState(false);
  const getLayerIcon = (title: string) => {
    if (title.toLowerCase().includes('sst') || title.toLowerCase().includes('temperature')) return <Thermometer className="w-4 h-4" />;
    if (title.toLowerCase().includes('chlorophyll')) return <Droplets className="w-4 h-4" />;
    if (title.toLowerCase().includes('salinity')) return <Droplets className="w-4 h-4" />;
    if (title.toLowerCase().includes('bathymetry') || title.toLowerCase().includes('depth')) return <Waves className="w-4 h-4" />;
    if (title.toLowerCase().includes('current') || title.toLowerCase().includes('wind')) return <Wind className="w-4 h-4" />;
    if (title.toLowerCase().includes('vessel') || title.toLowerCase().includes('ais')) return <Ship className="w-4 h-4" />;
    return <Layers className="w-4 h-4" />;
  };

  const oceanographicLayers = layers.filter(l => 
    l.title.toLowerCase().includes('sst') || 
    l.title.toLowerCase().includes('chlorophyll') || 
    l.title.toLowerCase().includes('salinity') || 
    l.title.toLowerCase().includes('bathymetry') ||
    l.title.toLowerCase().includes('current') ||
    l.title.toLowerCase().includes('wind') ||
    l.title.toLowerCase().includes('optical') ||
    l.title.toLowerCase().includes('sar')
  );

  const vesselLayers = layers.filter(l => 
    l.title.toLowerCase().includes('vessel') || 
    l.title.toLowerCase().includes('ais') || 
    l.title.toLowerCase().includes('gfw')
  );

  return (
    <div className={`fixed top-20 left-4 z-40 transition-all duration-300 ${isMinimized ? 'w-12' : 'w-80'}`}>
      {isMinimized ? (
        <Button
          onClick={() => setIsMinimized(false)}
          className="w-12 h-12 bg-black/90 backdrop-blur-lg border border-blue-500/30 text-white hover:bg-black/80"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      ) : (
        <Card className="w-80 h-[calc(100vh-6rem)] bg-black/90 backdrop-blur-lg border-blue-500/30 text-white">
          <div className="p-4 border-b border-blue-500/30">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Control Center</h2>
              <div className="flex items-center space-x-2">
                <Badge variant="outline" className="text-blue-400 border-blue-400">
                  {Object.values(layerStates).filter(s => s.visible).length} Active
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsMinimized(true)}
                  className="h-6 w-6 p-0 text-slate-400 hover:text-white"
                >
                  <ChevronLeft className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
      <div className="flex-1 overflow-hidden">
        <Tabs defaultValue="layers" className="h-full flex flex-col">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800/50 mx-4 mt-2">
            <TabsTrigger value="layers" className="text-xs">Layers</TabsTrigger>
            <TabsTrigger value="hotspots" className="text-xs">Hotspots</TabsTrigger>
            <TabsTrigger value="analysis" className="text-xs">Analysis</TabsTrigger>
            <TabsTrigger value="settings" className="text-xs">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="layers" className="flex-1 overflow-auto px-4 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium">Data Date</span>
              </div>
              <input
                type="date"
                value={currentDate}
                onChange={(e) => setCurrentDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded text-sm"
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-blue-400 flex items-center">
                <Thermometer className="w-4 h-4 mr-2" />
                Oceanographic
              </h3>
              {oceanographicLayers.map((layer) => {
                const state = layerStates[layer.title] || { visible: false, opacity: 0.75 };
                return (
                  <div key={layer.title} className="space-y-2 p-3 bg-slate-800/30 rounded">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getLayerIcon(layer.title)}
                        <span className="text-sm">{layer.title}</span>
                      </div>
                      <Switch
                        checked={state.visible}
                        onCheckedChange={() => onToggleLayer(layer.title)}
                      />
                    </div>
                    {state.visible && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-400">
                          <span>Opacity</span>
                          <span>{Math.round(state.opacity * 100)}%</span>
                        </div>
                        <Slider
                          value={[state.opacity]}
                          onValueChange={([value]) => onOpacityChange(layer.title, value)}
                          max={1}
                          min={0}
                          step={0.1}
                          className="w-full"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-green-400 flex items-center">
                <Ship className="w-4 h-4 mr-2" />
                Vessel Traffic
              </h3>
              {vesselLayers.map((layer) => {
                const state = layerStates[layer.title] || { visible: false, opacity: 0.75 };
                return (
                  <div key={layer.title} className="space-y-2 p-3 bg-slate-800/30 rounded">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getLayerIcon(layer.title)}
                        <span className="text-sm">{layer.title}</span>
                      </div>
                      <Switch
                        checked={state.visible}
                        onCheckedChange={() => onToggleLayer(layer.title)}
                      />
                    </div>
                    {state.visible && (
                      <Slider
                        value={[state.opacity]}
                        onValueChange={([value]) => onOpacityChange(layer.title, value)}
                        max={1}
                        min={0}
                        step={0.1}
                        className="w-full"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="hotspots" className="flex-1 overflow-auto px-4 space-y-4">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-yellow-400 flex items-center">
                <Target className="w-4 h-4 mr-2" />
                AI Hotspots
              </h3>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  Current Conditions
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  6-Hour Forecast
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  24-Hour Forecast
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="flex-1 overflow-auto px-4 space-y-4">
            {selectedSpot ? (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-purple-400">Spot Analysis</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Coordinates:</span>
                    <span>{selectedSpot.lat?.toFixed(4)}, {selectedSpot.lng?.toFixed(4)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Score:</span>
                    <Badge variant="outline">{selectedSpot.score?.toFixed(1)}</Badge>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-400 py-8">
                <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Click on map to analyze spot</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="settings" className="flex-1 overflow-auto px-4 space-y-4">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-400 flex items-center">
                <Settings className="w-4 h-4 mr-2" />
                Preferences
              </h3>
              <Button variant="outline" size="sm" className="w-full">
                Reset All Layers
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
        </Card>
      )}
    </div>
  );
};
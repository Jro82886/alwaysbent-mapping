import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { LayerSpec } from '@/types/layers';
import { RotateCcw, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';
import { BathymetrySelector } from './BathymetrySelector';
import { BATHYMETRY_LAYERS } from '@/layers/master-layers';

interface LayerControlsEnhancedProps {
  layers: LayerSpec[];
  layerStates: Record<string, { visible: boolean; opacity: number }>;
  onToggleLayer: (layerTitle: string) => void;
  onOpacityChange: (layerTitle: string, opacity: number) => void;
  onReset: () => void;
}

export const LayerControlsEnhanced: React.FC<LayerControlsEnhancedProps> = ({
  layers,
  layerStates,
  onToggleLayer,
  onOpacityChange,
  onReset
}) => {
  const [bathymetryEnabled, setBathymetryEnabled] = useState(false);
  const [selectedBathymetryLayer, setSelectedBathymetryLayer] = useState<string | null>(null);
  const [scrollPosition, setScrollPosition] = useState(0);

  const visibleCount = Object.values(layerStates).filter(state => state.visible).length;

  // Filter out bathymetry layers from regular layers
  const bathymetryLayerIds = BATHYMETRY_LAYERS.map(layer => layer.title);
  const nonBathymetryLayers = layers.filter(layer => !bathymetryLayerIds.includes(layer.title));
  
  // Group layers by category
  const oceanographicLayers = nonBathymetryLayers.filter(layer => 
    layer.title.toLowerCase().includes('sst') ||
    layer.title.toLowerCase().includes('chlorophyll') ||
    layer.title.toLowerCase().includes('current') ||
    layer.title.toLowerCase().includes('wind') ||
    layer.title.toLowerCase().includes('optical') ||
    layer.title.toLowerCase().includes('sar')
  );
  
  const vesselLayers = nonBathymetryLayers.filter(layer => 
    layer.title.toLowerCase().includes('vessel') ||
    layer.title.toLowerCase().includes('ais') ||
    layer.title.toLowerCase().includes('gfw')
  );

  const handleBathymetryToggle = (enabled: boolean) => {
    setBathymetryEnabled(enabled);
    if (!enabled) {
      // Turn off all bathymetry layers
      BATHYMETRY_LAYERS.forEach(layer => {
        if (layerStates[layer.title]?.visible) {
          onToggleLayer(layer.title);
        }
      });
      setSelectedBathymetryLayer(null);
    }
  };

  const handleBathymetryLayerSelect = (layerId: string) => {
    // Turn off current bathymetry layer if any
    if (selectedBathymetryLayer) {
      const currentLayer = BATHYMETRY_LAYERS.find(l => l.id === selectedBathymetryLayer);
      if (currentLayer && layerStates[currentLayer.title]?.visible) {
        onToggleLayer(currentLayer.title);
      }
    }
    
    // Turn on selected bathymetry layer
    const newLayer = BATHYMETRY_LAYERS.find(l => l.id === layerId);
    if (newLayer && !layerStates[newLayer.title]?.visible) {
      onToggleLayer(newLayer.title);
    }
    
    setSelectedBathymetryLayer(layerId);
  };

  const scrollUp = () => {
    const container = document.querySelector('[data-layers-scroll]');
    if (container) {
      container.scrollBy({ top: -100, behavior: 'smooth' });
    }
  };

  const scrollDown = () => {
    const container = document.querySelector('[data-layers-scroll]');
    if (container) {
      container.scrollBy({ top: 100, behavior: 'smooth' });
    }
  };

  const renderLayerGroup = (groupLayers: LayerSpec[], groupTitle: string) => {
    if (groupLayers.length === 0) return null;
    
    return (
      <div className="space-y-2 mb-4">
        <div className="text-xs font-semibold text-gray-300 uppercase tracking-wide border-b border-gray-700 pb-1">
          {groupTitle}
        </div>
        {groupLayers.map((layer) => {
          const state = layerStates[layer.title] || { visible: false, opacity: 0.75 };
          
          return (
            <div key={layer.title} className="space-y-2">
              <div className="flex items-center justify-between h-8">
                <div className="flex items-center gap-2">
                  {state.visible ? (
                    <Eye className="h-4 w-4 text-blue-400 flex-shrink-0" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-gray-500 flex-shrink-0" />
                  )}
                  <span className="text-sm font-medium">{layer.title}</span>
                  <span className="text-xs text-gray-500 bg-gray-800 px-1 rounded">
                    {layer.kind.toUpperCase()}
                  </span>
                </div>
                <Switch
                  checked={state.visible}
                  onCheckedChange={() => onToggleLayer(layer.title)}
                />
              </div>
              
              {state.visible && (
                <div className="ml-6 space-y-2 py-1">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>Opacity</span>
                    <span>{Math.round(state.opacity * 100)}%</span>
                  </div>
                  <Slider
                    value={[state.opacity]}
                    onValueChange={([value]) => onOpacityChange(layer.title, value)}
                    max={1}
                    min={0.1}
                    step={0.1}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Card className="w-full bg-transparent border-0 text-white">
      <CardHeader className="px-0 py-0 pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <span>Fishing Layers</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">{visibleCount} active</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-6 w-6 p-0 text-gray-400 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0 py-0">
        <div className="space-y-2">
          {/* Scroll Controls */}
          <div className="flex justify-between mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={scrollUp}
              className="h-6 w-6 p-0 text-gray-400 hover:text-white"
            >
              <ChevronUp className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={scrollDown}
              className="h-6 w-6 p-0 text-gray-400 hover:text-white"
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </div>

          {/* Bathymetry Section */}
          <div className="space-y-2 mb-4">
            <div className="text-xs font-semibold text-gray-300 uppercase tracking-wide border-b border-gray-700 pb-1">
              Bathymetry
            </div>
            <div className="flex items-center justify-between h-8">
              <div className="flex items-center gap-2">
                {bathymetryEnabled ? (
                  <Eye className="h-4 w-4 text-blue-400 flex-shrink-0" />
                ) : (
                  <EyeOff className="h-4 w-4 text-gray-500 flex-shrink-0" />
                )}
                <span className="text-sm font-medium">Bathymetry Layers</span>
              </div>
              <Switch
                checked={bathymetryEnabled}
                onCheckedChange={handleBathymetryToggle}
              />
            </div>
            
            {bathymetryEnabled && (
              <BathymetrySelector
                bathymetryLayers={BATHYMETRY_LAYERS}
                selectedLayer={selectedBathymetryLayer}
                onLayerSelect={handleBathymetryLayerSelect}
              />
            )}
          </div>

          {/* Other Layer Groups */}
          {renderLayerGroup(oceanographicLayers, 'Oceanographic')}
          {renderLayerGroup(vesselLayers, 'Vessels')}
          
          {layers.length === 0 && (
            <div className="text-center text-gray-500 py-4">
              No layers available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
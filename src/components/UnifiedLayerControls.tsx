import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { RotateCcw, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';
import { UILayerSpecV2, EdgeOverviewData } from '@/types/layer-specs-v2';
import { TimeModelBrowser } from './TimeModelBrowser';
import { EdgeControls } from './EdgeControls';
import { UI_LAYERS_V2 } from '@/layers/ui-layers-v2';

interface LayerState {
  visible: boolean;
  opacity: number;
  selectedVariant: string;
  frameIndex: number;
  frames: Date[];
  isPlaying: boolean;
  edgeEnabled: boolean;
  edgeData?: EdgeOverviewData;
}

interface UnifiedLayerControlsProps {
  onLayerStateChange?: (layerKey: string, state: LayerState) => void;
  onReset?: () => void;
}

export const UnifiedLayerControls: React.FC<UnifiedLayerControlsProps> = ({
  onLayerStateChange,
  onReset
}) => {
  const [layerStates, setLayerStates] = useState<Record<string, LayerState>>({});

  // Initialize layer states
  useEffect(() => {
    const initialStates: Record<string, LayerState> = {};
    
    UI_LAYERS_V2.forEach(spec => {
      initialStates[spec.key] = {
        visible: spec.defaultOn || false,
        opacity: 0.75,
        selectedVariant: spec.timeModel.initialVariantId || spec.timeModel.variants?.[0]?.id || '',
        frameIndex: 0,
        frames: [],
        isPlaying: false,
        edgeEnabled: false
      };
    });
    
    setLayerStates(initialStates);
  }, []);

  // Load frames when variant changes
  useEffect(() => {
    const loadFramesForLayers = async () => {
      for (const spec of UI_LAYERS_V2) {
        if (spec.timeModel.enabled) {
          const state = layerStates[spec.key];
          if (state && state.selectedVariant) {
            try {
              const frames = await spec.timeModel.getFrames(state.selectedVariant);
              setLayerStates(prev => ({
                ...prev,
                [spec.key]: { ...prev[spec.key], frames }
              }));
            } catch (error) {
              console.error(`Failed to load frames for ${spec.key}:`, error);
            }
          }
        }
      }
    };

    if (Object.keys(layerStates).length > 0) {
      loadFramesForLayers();
    }
  }, [layerStates]);

  const handleToggleLayer = (layerKey: string) => {
    setLayerStates(prev => {
      const newState = {
        ...prev,
        [layerKey]: { ...prev[layerKey], visible: !prev[layerKey].visible }
      };
      onLayerStateChange?.(layerKey, newState[layerKey]);
      return newState;
    });
  };

  const handleOpacityChange = (layerKey: string, opacity: number) => {
    setLayerStates(prev => {
      const newState = {
        ...prev,
        [layerKey]: { ...prev[layerKey], opacity }
      };
      onLayerStateChange?.(layerKey, newState[layerKey]);
      return newState;
    });
  };

  const handleVariantChange = (layerKey: string, variantId: string) => {
    setLayerStates(prev => ({
      ...prev,
      [layerKey]: { ...prev[layerKey], selectedVariant: variantId, frameIndex: 0 }
    }));
  };

  const handleFrameChange = (layerKey: string, frameIndex: number) => {
    setLayerStates(prev => {
      const newState = {
        ...prev,
        [layerKey]: { ...prev[layerKey], frameIndex }
      };
      onLayerStateChange?.(layerKey, newState[layerKey]);
      return newState;
    });
  };

  const handlePlayToggle = (layerKey: string) => {
    setLayerStates(prev => ({
      ...prev,
      [layerKey]: { ...prev[layerKey], isPlaying: !prev[layerKey].isPlaying }
    }));
  };

  const handleEdgeToggle = async (layerKey: string, enabled: boolean) => {
    const spec = UI_LAYERS_V2.find(s => s.key === layerKey);
    const state = layerStates[layerKey];
    
    if (!spec?.edge || !state) return;

    let edgeData: EdgeOverviewData | undefined;
    
    if (enabled && state.frames.length > 0) {
      try {
        const currentTime = state.frames[state.frameIndex];
        edgeData = await spec.edge.overview({
          variantId: state.selectedVariant,
          time: currentTime
        });
      } catch (error) {
        console.error(`Failed to compute edge overview for ${layerKey}:`, error);
      }
    }

    setLayerStates(prev => ({
      ...prev,
      [layerKey]: { ...prev[layerKey], edgeEnabled: enabled, edgeData }
    }));
  };

  const visibleCount = Object.values(layerStates).filter(state => state.visible).length;

  const scrollUp = () => {
    const container = document.querySelector('[data-unified-layers-scroll]');
    if (container) {
      container.scrollBy({ top: -100, behavior: 'smooth' });
    }
  };

  const scrollDown = () => {
    const container = document.querySelector('[data-unified-layers-scroll]');
    if (container) {
      container.scrollBy({ top: 100, behavior: 'smooth' });
    }
  };

  const groupedLayers = UI_LAYERS_V2.reduce((groups, spec) => {
    if (!groups[spec.group]) {
      groups[spec.group] = [];
    }
    groups[spec.group].push(spec);
    return groups;
  }, {} as Record<string, UILayerSpecV2[]>);

  // Sort layers within each group by order
  Object.values(groupedLayers).forEach(group => {
    group.sort((a, b) => a.order - b.order);
  });

  const renderLayerGroup = (group: string, specs: UILayerSpecV2[]) => (
    <div key={group} className="space-y-2 mb-4">
      <div className="text-xs font-semibold text-gray-300 uppercase tracking-wide border-b border-gray-700 pb-1">
        {group}
      </div>
      {specs.map(spec => {
        const state = layerStates[spec.key];
        if (!state) return null;

        return (
          <div key={spec.key} className="space-y-1">
            {/* Main Layer Toggle */}
            <div className="flex items-center justify-between h-8">
              <div className="flex items-center gap-2">
                {state.visible ? (
                  <Eye className="h-4 w-4 text-blue-400 flex-shrink-0" />
                ) : (
                  <EyeOff className="h-4 w-4 text-gray-500 flex-shrink-0" />
                )}
                <span className="text-xs font-medium">{spec.label}</span>
              </div>
              <Switch
                checked={state.visible}
                onCheckedChange={() => handleToggleLayer(spec.key)}
              />
            </div>

            {state.visible && (
              <>
                {/* Opacity Slider */}
                {spec.hasOpacity && (
                  <div className="ml-6 space-y-2 py-1">
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>Opacity</span>
                      <span>{Math.round(state.opacity * 100)}%</span>
                    </div>
                    <Slider
                      value={[state.opacity]}
                      onValueChange={([value]) => handleOpacityChange(spec.key, value)}
                      max={1}
                      min={0.1}
                      step={0.1}
                      className="w-full"
                    />
                  </div>
                )}

                {/* Time & Model Browser */}
                {spec.timeModel.enabled && (
                  <TimeModelBrowser
                    spec={spec}
                    selectedVariant={state.selectedVariant}
                    frameIndex={state.frameIndex}
                    frames={state.frames}
                    isPlaying={state.isPlaying}
                    onVariantChange={(variantId) => handleVariantChange(spec.key, variantId)}
                    onFrameChange={(index) => handleFrameChange(spec.key, index)}
                    onPlayToggle={() => handlePlayToggle(spec.key)}
                  />
                )}

                {/* Edge Controls */}
                <EdgeControls
                  spec={spec}
                  edgeEnabled={state.edgeEnabled}
                  edgeData={state.edgeData}
                  onEdgeToggle={(enabled) => handleEdgeToggle(spec.key, enabled)}
                />
              </>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <Card className="w-56 h-[60vh] bg-gray-900/95 border-gray-700 text-white">
      <CardHeader className="px-3 py-2">
        <CardTitle className="flex items-center justify-between text-sm">
          <span>Fishing Intelligence</span>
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
      <CardContent className="px-3 py-0 h-full overflow-hidden">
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

        <div 
          className="h-full overflow-y-auto space-y-2 pr-2"
          data-unified-layers-scroll
        >
          {Object.entries(groupedLayers).map(([group, specs]) =>
            renderLayerGroup(group, specs)
          )}
        </div>
      </CardContent>
    </Card>
  );
};
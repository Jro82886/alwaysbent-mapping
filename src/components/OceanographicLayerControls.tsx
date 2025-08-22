import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Eye, EyeOff, Settings } from 'lucide-react';
import SSTGeoreferencedOverlay from './SSTGeoreferencedOverlay';

interface Layer {
  id: string;
  name: string;
  enabled: boolean;
  expanded: boolean;
  selectedModel: string;
  models: string[];
  description: string;
}

interface OceanographicLayerControlsProps {
  layers: Layer[];
  onToggleLayer: (layerId: string) => void;
  onSelectModel: (layerId: string, model: string) => void;
  onToggleExpanded: (layerId: string) => void;
}

const OceanographicLayerControls: React.FC<OceanographicLayerControlsProps> = ({
  layers,
  onToggleLayer,
  onSelectModel,
  onToggleExpanded
}) => {
  const [showControls, setShowControls] = useState(true);
  const [sstVisible, setSstVisible] = useState(false);

  return (
    <>
      <Card className="bg-black/90 border-gray-700 text-white p-3 min-w-64">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Data Layers</h3>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowControls(!showControls)}
            className="h-6 w-6 p-0"
          >
            {showControls ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          </Button>
        </div>

        {showControls && (
          <div className="space-y-2">
            {layers.map((layer) => (
              <div key={layer.id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={layer.id === 'sst' ? sstVisible : layer.enabled}
                    onCheckedChange={() => {
                      if (layer.id === 'sst') {
                        setSstVisible(!sstVisible);
                      } else {
                        onToggleLayer(layer.id);
                      }
                    }}
                  />
                  <span className="text-xs">{layer.name}</span>
                </div>
                {layer.id === 'sst' && sstVisible && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 w-6 p-0 text-slate-400 hover:text-white"
                  >
                    <Settings className="w-3 h-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <SSTGeoreferencedOverlay 
        visible={sstVisible}
        onVisibilityChange={setSstVisible}
      />
    </>
  );
};

export default OceanographicLayerControls;
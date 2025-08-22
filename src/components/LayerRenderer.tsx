import React, { useEffect, useState } from 'react';
import { LayerSpec } from '@/layers/layer-specs';
import { Loader2, AlertCircle } from 'lucide-react';
import { ImageryOverlay } from './ImageryOverlay';
import { WMSImageOverlay } from './WMSImageOverlay';
import { realDataIntegration } from '@/utils/realDataIntegration';

interface LayerRendererProps {
  layer: LayerSpec;
  visible: boolean;
  opacity: number;
  bounds?: [[number, number], [number, number]];
}

interface LayerState {
  loading: boolean;
  error: string | null;
  data?: any;
  lastUpdate?: Date;
}

export const LayerRenderer: React.FC<LayerRendererProps> = ({
  layer,
  visible,
  opacity,
  bounds = [[-75, 35], [-65, 42]]
}) => {
  const [state, setState] = useState<LayerState>({ loading: false, error: null });
  useEffect(() => {
    if (!visible) return;

    // Register for real-time data updates
    const layerId = layer.title.toLowerCase().replace(/\s+/g, '_');
    realDataIntegration.registerLayerCallback(layerId, (data) => {
      setState(prev => ({ 
        ...prev, 
        data: { ...prev.data, realData: data }, 
        lastUpdate: new Date(),
        error: null 
      }));
    });

    const loadLayer = async () => {
      setState({ loading: true, error: null });
      
      try {
        if (layer.kind === 'geojson') {
          const response = await fetch(layer.url);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data = await response.json();
          setState({ loading: false, error: null, data, lastUpdate: new Date() });
        } else if (layer.kind === 'wms') {
          // WMS layers get real data updates
          setState({ loading: false, error: null, data: { wmsReady: true }, lastUpdate: new Date() });
        } else if (layer.kind === 'imagery') {
          // Imagery layers get real data updates
          setState({ loading: false, error: null, data: { imageryReady: true }, lastUpdate: new Date() });
        }
      } catch (error) {
        setState({ 
          loading: false, 
          error: error instanceof Error ? error.message : 'Failed to load layer',
          lastUpdate: new Date()
        });
      }
    };

    loadLayer();
  }, [layer, visible]);

  if (!visible) return null;

  return (
    <div 
      className="absolute inset-0 pointer-events-none z-20" 
      style={{ opacity }}
    >
      {/* Layer Title with Real Data Indicator */}
      <div className="absolute top-2 left-2 bg-blue-500/20 text-blue-200 px-2 py-1 rounded text-xs backdrop-blur-sm">
        {layer.title}
        {state.data?.realData && (
          <span className="inline-block w-2 h-2 bg-green-400 rounded-full ml-2 animate-pulse" title="Live Data" />
        )}
        {state.lastUpdate && (
          <div className="text-blue-300/70 text-[10px]">
            {state.lastUpdate.toLocaleTimeString()}
          </div>
        )}
        {state.loading && <Loader2 className="inline w-3 h-3 ml-1 animate-spin" />}
        {state.error && <AlertCircle className="inline w-3 h-3 ml-1 text-red-400" />}
      </div>
      {/* WMS Layer Rendering */}
      {layer.kind === 'wms' && state.data?.wmsReady && (
        <WMSImageOverlay 
          layer={layer}
          bounds={bounds}
          opacity={opacity}
        />
      )}

      {/* Imagery Layer Rendering */}
      {layer.kind === 'imagery' && state.data?.imageryReady && (
        <ImageryOverlay 
          layer={layer}
          bounds={bounds}
          opacity={opacity}
        />
      )}

      {/* GeoJSON Layer Visualization */}
      {layer.kind === 'geojson' && state.data?.features && (
        <div className="absolute inset-0">
          {state.data.features.slice(0, 20).map((feature: any, idx: number) => (
            <div
              key={idx}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-pulse"
              style={{
                left: `${((feature.geometry?.coordinates?.[0] || -70) + 75) / 10 * 100}%`,
                top: `${(42 - (feature.geometry?.coordinates?.[1] || 40)) / 7 * 100}%`,
              }}
            />
          ))}
          <div className="absolute bottom-2 left-2 text-xs text-white/70">
            {state.data.features.length} features
          </div>
        </div>
      )}

      {/* Error State */}
      {state.error && (
        <div className="absolute top-8 left-2 bg-red-500/20 text-red-200 px-2 py-1 rounded text-xs backdrop-blur-sm">
          Error: {state.error}
        </div>
      )}

      {/* Loading State */}
      {state.loading && (
        <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
          <div className="bg-black/50 text-white px-3 py-2 rounded flex items-center">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Loading {layer.title}...
          </div>
        </div>
      )}
    </div>
  );
};
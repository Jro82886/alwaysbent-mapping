import React, { useState, useEffect } from 'react';
import { LayerSpec } from '@/layers/layer-specs';
import { buildExportImageUrl, calculateTileBounds } from '../utils/imagery';

interface ImageryOverlayProps {
  layer: LayerSpec;
  bounds?: [[number, number], [number, number]];
  opacity?: number;
}

export function ImageryOverlay({ layer, bounds, opacity = 0.8 }: ImageryOverlayProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!layer.url || layer.kind !== 'imagery') return;

    const loadImagery = async () => {
      setLoading(true);
      setError(null);

      try {
        // For ArcGIS services, try direct access first
        if (layer.url.includes('arcgisonline.com') || layer.url.includes('MapServer')) {
          const directUrl = layer.url.replace(/.*url=/, '').replace(/%2F/g, '/').replace(/%3A/g, ':');
          const tileBounds = bounds ? calculateTileBounds(bounds) : [-8237642, 4852834, -8234722, 4855754];
          const exportUrl = buildExportImageUrl(directUrl, tileBounds, 512, 512);
          setImageUrl(exportUrl);
        } else {
          // For other services, use the provided URL
          setImageUrl(layer.url);
        }
        setLoading(false);
      } catch (err) {
        setError('Failed to load imagery');
        setLoading(false);
      }
    };

    loadImagery();
  }, [layer.url, bounds]);

  if (!layer.url || layer.kind !== 'imagery') return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {imageUrl && !loading && !error && (
        <img
          src={imageUrl}
          alt={layer.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: opacity || layer.opacity || 0.8 }}
          onError={() => setError('Image failed to load')}
        />
      )}
      
      {loading && (
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/30 to-purple-500/30 rounded-lg flex items-center justify-center">
          <div className="bg-black/50 text-white px-3 py-2 rounded text-sm">
            🔄 Loading {layer.title}...
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/30 to-red-500/30 rounded-lg flex items-center justify-center">
          <div className="bg-black/50 text-white px-3 py-2 rounded text-sm">
            ⚠️ {layer.title} - {error}
          </div>
        </div>
      )}

      {!loading && !error && !imageUrl && (
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/30 to-blue-500/30 rounded-lg">
          <div className="absolute bottom-2 left-2 text-xs text-white/70">
            📡 {layer.title} Ready
          </div>
          <div className="absolute top-2 right-2 text-xs text-white/50">
            {layer.token ? 'Authenticated' : 'Public'}
          </div>
        </div>
      )}
    </div>
  );
}
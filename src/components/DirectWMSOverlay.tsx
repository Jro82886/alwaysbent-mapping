import React, { useEffect, useState } from 'react';
import { LayerSpec } from '@/layers/comprehensive-layer-specs';

interface DirectWMSOverlayProps {
  layer: LayerSpec & { 
    layers?: string;
    format?: string;
    transparent?: boolean;
  };
  opacity?: number;
  bounds: [[number, number], [number, number]];
  time?: string;
}

const DirectWMSOverlay: React.FC<DirectWMSOverlayProps> = ({
  layer,
  opacity = 0.7,
  bounds,
  time
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!layer.visible) {
      setImageUrl(null);
      return;
    }

    const fetchWMSImage = async () => {
      setLoading(true);
      try {
        const [[west, south], [east, north]] = bounds;
        const bbox = `${west},${south},${east},${north}`;
        
        const params = new URLSearchParams({
          service: 'WMS',
          version: '1.3.0',
          request: 'GetMap',
          layers: layer.layers || 'default',
          styles: '',
          crs: 'EPSG:3857',
          bbox,
          width: '512',
          height: '512',
          format: layer.format || 'image/png',
          transparent: layer.transparent ? 'true' : 'false'
        });

        if (time) {
          params.set('time', time);
        }

        const wmsUrl = `${layer.url}?${params.toString()}`;
        
        const response = await fetch(wmsUrl);
        
        if (response.ok) {
          const blob = await response.blob();
          const imageObjectUrl = URL.createObjectURL(blob);
          setImageUrl(imageObjectUrl);
        } else {
          console.error(`WMS error for ${layer.title}:`, response.status);
        }
      } catch (error) {
        console.error(`Error fetching WMS for ${layer.title}:`, error);
      } finally {
        setLoading(false);
      }
    };

    fetchWMSImage();
  }, [layer, bounds, time]);

  if (!layer.visible || loading || !imageUrl) {
    return null;
  }

  return (
    <div 
      className="absolute pointer-events-none z-20"
      style={{
        left: 0,
        top: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: '100% 100%',
        backgroundRepeat: 'no-repeat',
        opacity: opacity,
        mixBlendMode: 'multiply'
      }}
    />
  );
};

export default DirectWMSOverlay;
import React, { useEffect, useState } from 'react';
import { LayerSpec } from '@/layers/comprehensive-layer-specs';
import { PROJECTION_CONFIG, convertBoundsToWebMercator } from './GeographicAlignment';

interface WMSGeoreferencedOverlayProps {
  layer: LayerSpec & { 
    layers?: string;
    format?: string;
    transparent?: boolean;
  };
  opacity?: number;
  bounds: [[number, number], [number, number]];
  time?: string;
  mapView?: __esri.MapView;
}

const WMSGeoreferencedOverlay: React.FC<WMSGeoreferencedOverlayProps> = ({
  layer,
  opacity = 0.7,
  bounds,
  time,
  mapView
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mapBounds, setMapBounds] = useState<string>('');

  useEffect(() => {
    if (mapView) {
      const updateBounds = () => {
        const extent = mapView.extent;
        const bbox = `${extent.xmin},${extent.ymin},${extent.xmax},${extent.ymax}`;
        setMapBounds(bbox);
      };

      updateBounds();
      mapView.watch('extent', updateBounds);
    }
  }, [mapView]);

  useEffect(() => {
    if (!layer.visible || !mapBounds) {
      setImageUrl(null);
      return;
    }

    const fetchWMSImage = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          service: 'WMS',
          version: PROJECTION_CONFIG.version,
          request: 'GetMap',
          layers: layer.layers || 'default',
          styles: '',
          crs: PROJECTION_CONFIG.crs,
          bbox: mapBounds,
          width: '1024',
          height: '1024',
          format: PROJECTION_CONFIG.format,
          transparent: PROJECTION_CONFIG.transparent ? 'true' : 'false'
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
  }, [layer, mapBounds, time]);

  if (!layer.visible || loading || !imageUrl || !mapView) {
    return null;
  }

  return (
    <div 
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        opacity: opacity,
        zIndex: 20,
        mixBlendMode: 'multiply'
      }}
    />
  );
};

export default WMSGeoreferencedOverlay;
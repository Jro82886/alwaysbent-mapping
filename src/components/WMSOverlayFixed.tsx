import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

interface WMSOverlayFixedProps {
  url: string;
  layers: string;
  format?: string;
  transparent?: boolean;
  isVisible: boolean;
  opacity?: number;
  time?: string;
}

const WMSOverlayFixed: React.FC<WMSOverlayFixedProps> = ({
  url,
  layers,
  format = 'image/png',
  transparent = true,
  isVisible,
  opacity = 0.7,
  time
}) => {
  const map = useMap();
  const [wmsLayer, setWmsLayer] = useState<L.TileLayer.WMS | null>(null);

  useEffect(() => {
    if (!isVisible) {
      if (wmsLayer) {
        map.removeLayer(wmsLayer);
        setWmsLayer(null);
      }
      return;
    }

    // Create WMS layer with proper parameters
    const wmsOptions: L.WMSOptions = {
      layers,
      format,
      transparent,
      opacity,
      attribution: `WMS: ${new URL(url).hostname}`,
      maxZoom: 18,
      errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    };

    // Add time parameter if provided
    if (time) {
      wmsOptions.time = time;
    }

    const layer = L.tileLayer.wms(url, wmsOptions);

    // Add error handling
    layer.on('tileerror', (e: any) => {
      console.warn(`WMS tile error for ${layers}:`, e.tile.src);
    });

    layer.on('tileload', () => {
      console.log(`✅ WMS tile loaded: ${layers}`);
    });

    layer.on('loading', () => {
      console.log(`🔄 Loading WMS tiles: ${layers}`);
    });

    map.addLayer(layer);
    setWmsLayer(layer);

    return () => {
      if (layer) {
        map.removeLayer(layer);
      }
    };
  }, [url, layers, format, transparent, isVisible, opacity, time, map]);

  // Update opacity when changed
  useEffect(() => {
    if (wmsLayer && isVisible) {
      wmsLayer.setOpacity(opacity);
    }
  }, [opacity, wmsLayer, isVisible]);

  return null;
};

export default WMSOverlayFixed;
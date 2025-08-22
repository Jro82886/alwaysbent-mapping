import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { GEOSERVER_WMS_BASE, WMS_3857_DEFAULTS } from '@/layers/geoserver-layers';

interface GeoServerWMSLayerProps {
  layerName: string;
  opacity?: number;
  visible?: boolean;
  timeParam?: string;
}

export function GeoServerWMSLayer({ 
  layerName, 
  opacity = 0.8, 
  visible = true,
  timeParam 
}: GeoServerWMSLayerProps) {
  const map = useMap();
  const layerRef = useRef<L.TileLayer.WMS | null>(null);

  useEffect(() => {
    if (!visible) {
      if (layerRef.current && map.hasLayer(layerRef.current)) {
        map.removeLayer(layerRef.current);
      }
      return;
    }

    // Create WMS layer with GeoServer endpoint
    const wmsOptions: L.WMSOptions = {
      ...WMS_3857_DEFAULTS,
      layers: layerName,
      opacity,
      crs: L.CRS.EPSG3857
    };

    // Add time parameter if provided
    if (timeParam) {
      (wmsOptions as any).time = timeParam;
    }

    const wmsLayer = L.tileLayer.wms(GEOSERVER_WMS_BASE, wmsOptions);
    
    layerRef.current = wmsLayer;
    wmsLayer.addTo(map);

    return () => {
      if (layerRef.current && map.hasLayer(layerRef.current)) {
        map.removeLayer(layerRef.current);
      }
    };
  }, [map, layerName, opacity, visible, timeParam]);

  // Update opacity when it changes
  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.setOpacity(opacity);
    }
  }, [opacity]);

  // Update time parameter
  useEffect(() => {
    if (layerRef.current && timeParam) {
      (layerRef.current as any).setParams?.({ TIME: timeParam });
    }
  }, [timeParam]);

  return null;
}
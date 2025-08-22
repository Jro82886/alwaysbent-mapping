import { useEffect } from 'react';
import L from 'leaflet';

interface EsriHotspotOverlayProps {
  map: L.Map | null;
  isVisible: boolean;
  opacity?: number;
  url?: string;
}

export const EsriHotspotOverlay: React.FC<EsriHotspotOverlayProps> = ({
  map,
  isVisible,
  opacity = 0.8,
  url = "https://services.arcgis.com/sample/hotspots/ImageServer"
}) => {
  useEffect(() => {
    if (!map || !isVisible) return;

    // Use standard WMS tile layer instead of esri-leaflet to avoid dependency issues
    const hotspotLayer = L.tileLayer.wms(url, {
      layers: 'hotspots',
      format: 'image/png',
      transparent: true,
      opacity,
      attribution: 'ArcGIS Hotspot Data'
    });

    hotspotLayer.addTo(map);

    return () => {
      if (map.hasLayer(hotspotLayer)) {
        map.removeLayer(hotspotLayer);
      }
    };
  }, [map, isVisible, opacity, url]);

  return null;
};
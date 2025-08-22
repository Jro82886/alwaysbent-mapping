import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

interface ArcGISHotspotRasterProps {
  isVisible: boolean;
  opacity?: number;
}

const ArcGISHotspotRaster: React.FC<ArcGISHotspotRasterProps> = ({ 
  isVisible, 
  opacity = 0.7 
}) => {
  const map = useMap();
  const [rasterLayer, setRasterLayer] = useState<L.TileLayer | null>(null);

  useEffect(() => {
    if (!isVisible) {
      if (rasterLayer) {
        map.removeLayer(rasterLayer);
        setRasterLayer(null);
      }
      return;
    }

    // Create ArcGIS hotspot raster layer
    const hotspotRasterUrl = 'https://services.arcgisonline.com/ArcGIS/rest/services/Specialty/Soil_Survey_Map/MapServer/tile/{z}/{y}/{x}';
    
    // Alternative: Use NOAA fishing activity raster if available
    const noaaFishingUrl = 'https://gis.ngdc.noaa.gov/arcgis/rest/services/web_mercator/hazards/MapServer/tile/{z}/{y}/{x}';
    
    const layer = L.tileLayer(hotspotRasterUrl, {
      opacity: opacity,
      attribution: '© ArcGIS Online',
      maxZoom: 18,
      errorTileUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='
    });

    // Add error handling
    layer.on('tileerror', (e: any) => {
      console.warn('ArcGIS hotspot raster tile error:', e.tile.src);
    });

    layer.on('tileload', () => {
      console.log('ArcGIS hotspot raster tile loaded successfully');
    });

    map.addLayer(layer);
    setRasterLayer(layer);

    return () => {
      if (layer) {
        map.removeLayer(layer);
      }
    };
  }, [isVisible, opacity, map]);

  // Update opacity when changed
  useEffect(() => {
    if (rasterLayer) {
      rasterLayer.setOpacity(opacity);
    }
  }, [opacity, rasterLayer]);

  return null;
};

export default ArcGISHotspotRaster;
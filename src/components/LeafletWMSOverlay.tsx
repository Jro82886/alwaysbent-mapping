import React, { useEffect, useState } from 'react';
import L from 'leaflet';
import { LayerSpec } from '@/layers/layer-specs';
import { supabase } from '@/lib/supabase';

interface LeafletWMSOverlayProps {
  layer: LayerSpec;
  map: L.Map | null;
  bounds: [[number, number], [number, number]];
  opacity?: number;
}

export const LeafletWMSOverlay: React.FC<LeafletWMSOverlayProps> = ({
  layer,
  map,
  bounds,
  opacity = 0.7
}) => {
  const [wmsLayer, setWmsLayer] = useState<L.TileLayer.WMS | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!map || !layer.url || layer.kind !== 'wms') return;

    const addWMSLayer = async () => {
      setLoading(true);

      try {
        let wmsOptions: L.WMSOptions = {
          layers: '',
          format: 'image/png',
          transparent: true,
          opacity: opacity,
          attribution: layer.title
        };

        let baseUrl = '';

        // Configure WMS based on layer type
        if (layer.title.toLowerCase().includes('sst') || layer.title.toLowerCase().includes('temperature')) {
          baseUrl = 'https://marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his/ESPRESSO_Real-Time_v2_History_Best';
          wmsOptions.layers = 'temp';
          wmsOptions.styles = 'boxfill/rainbow';
        } 
        else if (layer.title.toLowerCase().includes('chlorophyll')) {
          baseUrl = 'https://coastwatch.pfeg.noaa.gov/erddap/wms/erdMH1chla8day/request';
          wmsOptions.layers = 'erdMH1chla8day:chlorophyll';
          wmsOptions.styles = 'boxfill/greyscale';
        }
        else if (layer.title.toLowerCase().includes('current')) {
          baseUrl = 'https://nomads.ncep.noaa.gov/thredds/wms/rtofs_global';
          wmsOptions.layers = 'u_velocity,v_velocity';
          wmsOptions.styles = 'vector/rainbow';
        }
        else if (layer.title.toLowerCase().includes('wave')) {
          baseUrl = 'https://nomads.ncep.noaa.gov/thredds/wms/gfs_wave_global';
          wmsOptions.layers = 'Significant_height_of_combined_wind_waves_and_swell_surface';
          wmsOptions.styles = 'boxfill/rainbow';
        }

        if (baseUrl && wmsOptions.layers) {
          const newWmsLayer = L.tileLayer.wms(baseUrl, wmsOptions);
          newWmsLayer.addTo(map);
          setWmsLayer(newWmsLayer);
          
          console.log(`✅ Added WMS layer: ${layer.title}`);
        }

        setLoading(false);
      } catch (error) {
        console.error(`Failed to add WMS layer ${layer.title}:`, error);
        setLoading(false);
      }
    };

    addWMSLayer();

    return () => {
      if (wmsLayer && map) {
        map.removeLayer(wmsLayer);
        setWmsLayer(null);
      }
    };
  }, [layer, map, opacity]);

  // Update opacity when it changes
  useEffect(() => {
    if (wmsLayer) {
      wmsLayer.setOpacity(opacity);
    }
  }, [wmsLayer, opacity]);

  return null; // This component doesn't render anything directly
};

export default LeafletWMSOverlay;
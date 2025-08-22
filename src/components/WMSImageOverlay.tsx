import React, { useState, useEffect } from 'react';
import { LayerSpec } from '@/layers/layer-specs';

import { supabase } from '@/lib/supabase';
import { convertToWebMercator, buildWMSGetMapURL, formatBbox, logBboxDebug, WMSBounds } from '@/utils/wmsUtils';
import { wms3857 } from '@/utils/projectionUtils';

interface WMSImageOverlayProps {
  layer: LayerSpec;
  bounds?: [[number, number], [number, number]];
  opacity?: number;
  viewWidth?: number;
  viewHeight?: number;
}

export function WMSImageOverlay({ 
  layer, 
  bounds, 
  opacity = 0.8,
  viewWidth = 512,
  viewHeight = 512
}: WMSImageOverlayProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageBounds, setImageBounds] = useState<WMSBounds | null>(null);

  useEffect(() => {
    if (!layer.url || layer.kind !== 'wms') return;

    const loadWMSImage = async () => {
      setLoading(true);
      setError(null);

      try {
        // Convert lat/lng bounds to EPSG:3857 - ALWAYS render imagery regardless of location
        const latLngBounds = bounds 
          ? { 
              north: Math.max(bounds[0][1], bounds[1][1]),
              south: Math.min(bounds[0][1], bounds[1][1]),
              east: Math.max(bounds[0][0], bounds[1][0]),
              west: Math.min(bounds[0][0], bounds[1][0])
            }
          : { north: 42, south: 35, east: -65, west: -75 }; // Default East Coast fishing area

        const webMercatorBounds = convertToWebMercator(latLngBounds);
        
        let wmsUrl = '';
        let functionName = '';

        // Use standardized wms3857 function for consistent EPSG:3857 requests
        if (layer.title.toLowerCase().includes('sst') || layer.title.toLowerCase().includes('temperature')) {
          functionName = 'rutgers-sst';
          const bbox3857: [number, number, number, number] = [
            webMercatorBounds.west, webMercatorBounds.south, 
            webMercatorBounds.east, webMercatorBounds.north
          ];
          wmsUrl = wms3857(
            'https://marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his/ESPRESSO_Real-Time_v2_History_Best',
            'temp',
            bbox3857,
            viewWidth,
            viewHeight
          );
        } 
        else if (layer.title.toLowerCase().includes('chlorophyll')) {
          functionName = 'coastwatch-oceanographic';
          wmsUrl = buildWMSGetMapURL('https://coastwatch.pfeg.noaa.gov/erddap/wms/erdMH1chla8day/request', {
            layers: 'erdMH1chla8day:chlorophyll',
            bbox: formatBbox(webMercatorBounds),
            width: viewWidth,
            height: viewHeight
          });
        }
        else if (layer.title.toLowerCase().includes('current')) {
          functionName = 'noaa-rtofs-currents';
          wmsUrl = buildWMSGetMapURL('https://nomads.ncep.noaa.gov/thredds/wms/rtofs_global', {
            layers: 'u_velocity,v_velocity',
            bbox: formatBbox(webMercatorBounds),
            width: viewWidth,
            height: viewHeight
          });
        }
        else if (layer.title.toLowerCase().includes('wave')) {
          functionName = 'noaa-wavewatch';
          wmsUrl = buildWMSGetMapURL('https://nomads.ncep.noaa.gov/thredds/wms/gfs_wave_global', {
            layers: 'Significant_height_of_combined_wind_waves_and_swell_surface',
            bbox: formatBbox(webMercatorBounds),
            width: viewWidth,
            height: viewHeight
          });
        }
        else {
          // Default to SST
          functionName = 'rutgers-sst';
          wmsUrl = buildWMSGetMapURL('https://marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his/ESPRESSO_Real-Time_v2_History_Best', {
            layers: 'temp',
            bbox: formatBbox(webMercatorBounds),
            width: viewWidth,
            height: viewHeight,
            time: '[(last)]'
          });
        }

        console.log(`🌊 ${layer.title} WMS GetMap URL (EPSG:3857):`, wmsUrl);
        logBboxDebug(webMercatorBounds, webMercatorBounds, layer.title);

        // Use direct WMS GetMap URL - draw to exact bbox requested
        setImageUrl(wmsUrl);
        setImageBounds(webMercatorBounds);
        
        console.log(`✅ ${layer.title} WMS image loaded with exact bbox match`);
        setLoading(false);
        
      } catch (err) {
        console.error(`${layer.title} WMS error:`, err);
        setError(`Failed to load ${layer.title}: ${err instanceof Error ? err.message : 'Unknown error'}`);
        setLoading(false);
      }
    };

    loadWMSImage();
  }, [layer, bounds, viewWidth, viewHeight]);

  if (!layer.url || layer.kind !== 'wms') return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {imageUrl && !loading && !error && (
        <img
          src={imageUrl}
          alt={layer.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity: opacity || layer.opacity || 0.8 }}
          onLoad={() => {
            console.log(`✅ ${layer.title} image rendered to exact bbox (no Gulf Stream forcing)`);
            if (imageBounds) {
              logBboxDebug(imageBounds, imageBounds, `${layer.title} (rendered)`);
            }
          }}
          onError={(e) => {
            console.error('WMS image load error:', e, 'URL:', imageUrl);
            setError('WMS image failed to load');
          }}
        />
      )}
      
      {loading && (
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/30 to-blue-500/30 rounded-lg flex items-center justify-center">
          <div className="bg-black/50 text-white px-3 py-2 rounded text-sm">
            🌊 Loading {layer.title} (EPSG:3857)...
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
    </div>
  );
}
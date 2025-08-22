import React, { useEffect, useState } from 'react';
import { supabase, supabaseUrl, supabaseKey } from '@/lib/supabase';

interface WMSOverlayProps {
  layerId: string;
  model: string;
  opacity?: number;
  bounds: [[number, number], [number, number]];
  time?: string;
}

const WMSOverlay: React.FC<WMSOverlayProps> = ({
  layerId,
  model,
  opacity = 0.7,
  bounds,
  time
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchWMSImage = async () => {
      setLoading(true);
      try {
        // Construct WMS URL based on layer and model
        let wmsUrl = '';
        const [[west, south], [east, north]] = bounds;
        const bbox = `${west},${south},${east},${north}`;
        
        if (layerId === 'sst') {
          if (model === 'mur') {
            wmsUrl = `https://coastwatch.noaa.gov/erddap/wms/jplMURSST41/request?service=WMS&version=1.3.0&request=GetMap&layers=jplMURSST41:analysed_sst&styles=&crs=CRS:84&bbox=${bbox}&width=800&height=600&format=image/png&colorscalerange=285,305`;
          } else if (model === 'avhrr') {
            wmsUrl = `https://coastwatch.noaa.gov/erddap/wms/nesdisSST1day/request?service=WMS&version=1.3.0&request=GetMap&layers=nesdisSST1day:sst&styles=&crs=CRS:84&bbox=${bbox}&width=800&height=600&format=image/png`;
          }
        } else if (layerId === 'chlorophyll') {
          if (model === 'viirs') {
            wmsUrl = `https://coastwatch.noaa.gov/erddap/wms/nesdisVHNSQchlaDaily/request?service=WMS&version=1.3.0&request=GetMap&layers=nesdisVHNSQchlaDaily:chlor_a&styles=&crs=CRS:84&bbox=${bbox}&width=800&height=600&format=image/png`;
          } else if (model === 'modis') {
            wmsUrl = `https://coastwatch.noaa.gov/erddap/wms/erdMH1chla1day/request?service=WMS&version=1.3.0&request=GetMap&layers=erdMH1chla1day:chlorophyll&styles=&crs=CRS:84&bbox=${bbox}&width=800&height=600&format=image/png`;
          }
        }

        if (!wmsUrl) {
          console.warn(`No WMS URL configured for ${layerId}:${model}`);
          return;
        }

        // Call the proxy with the constructed WMS URL
        const proxyUrl = `${supabaseUrl}/functions/v1/wms-proxy?url=${encodeURIComponent(wmsUrl)}`;
        const response = await fetch(proxyUrl, {
          headers: {
            'Authorization': `Bearer ${supabaseKey}`
          }
        });

        if (response.ok) {
          const blob = await response.blob();
          const imageObjectUrl = URL.createObjectURL(blob);
          setImageUrl(imageObjectUrl);
        } else {
          console.error('WMS proxy error:', response.status, response.statusText);
        }
      } catch (error) {
        console.error('Error fetching WMS image:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWMSImage();
  }, [layerId, model, bounds, time]);

  if (loading || !imageUrl) {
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

export default WMSOverlay;

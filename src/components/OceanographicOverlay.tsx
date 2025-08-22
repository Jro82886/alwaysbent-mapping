import React, { useEffect, useState } from 'react';
import { useOceanographicLayers } from '@/hooks/useOceanographicLayers';

interface OceanographicOverlayProps {
  layerId: string;
  model: string;
  opacity?: number;
  bounds: [[number, number], [number, number]];
}

const OceanographicOverlay: React.FC<OceanographicOverlayProps> = ({
  layerId,
  model,
  opacity = 0.7,
  bounds
}) => {
  const { fetchLayerData } = useOceanographicLayers();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await fetchLayerData(layerId, model);
        if (data && data.data && data.data.length > 0) {
          setImageUrl(data.data[0].img);
        }
      } catch (error) {
        console.error('Error loading oceanographic data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [layerId, model, fetchLayerData]);

  if (loading || !imageUrl) {
    return null;
  }

  return (
    <div 
      className="absolute inset-0 pointer-events-none"
      style={{
        backgroundImage: `url(${imageUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        opacity: opacity,
        mixBlendMode: 'multiply'
      }}
    />
  );
};

export default OceanographicOverlay;
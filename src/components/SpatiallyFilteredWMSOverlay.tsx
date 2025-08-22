import React, { useState, useEffect } from 'react';
import { LayerSpec } from '@/layers/layer-specs';

interface SpatiallyFilteredWMSOverlayProps {
  layer: LayerSpec;
  userLat?: number;
  userLng?: number;
  opacity?: number;
}

// Gulf Stream extent bounds (Rutgers coverage)
const GULF_STREAM_BOUNDS = {
  west: -82,
  east: -65,
  south: 30,
  north: 42
};

const MILES_100_IN_DEGREES = 1.45; // ~100 miles in degrees

export function SpatiallyFilteredWMSOverlay({ 
  layer, 
  userLat, 
  userLng, 
  opacity = 0.8 
}: SpatiallyFilteredWMSOverlayProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!layer.url || layer.kind !== 'wms') return;

    const loadFilteredWMS = async () => {
      setLoading(true);
      setError(null);

      try {
        // If no user location, use default Gulf Stream bounds
        let requestBounds = GULF_STREAM_BOUNDS;

        if (userLat && userLng) {
          // Create 100-mile AOI around user
          const userAOI = {
            west: userLng - MILES_100_IN_DEGREES,
            east: userLng + MILES_100_IN_DEGREES,
            south: userLat - MILES_100_IN_DEGREES,
            north: userLat + MILES_100_IN_DEGREES
          };

          // Intersect user AOI with Gulf Stream bounds
          const intersection = {
            west: Math.max(userAOI.west, GULF_STREAM_BOUNDS.west),
            east: Math.min(userAOI.east, GULF_STREAM_BOUNDS.east),
            south: Math.max(userAOI.south, GULF_STREAM_BOUNDS.south),
            north: Math.min(userAOI.north, GULF_STREAM_BOUNDS.north)
          };

          // Check if intersection is empty
          if (intersection.west >= intersection.east || intersection.south >= intersection.north) {
            setError('Outside Gulf Stream coverage area');
            setLoading(false);
            return;
          }

          requestBounds = intersection;
        }

        // Use correct Supabase function URL
        const backendUrl = 'https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1/b59965f2-ef7d-436f-9d81-e814f9afc476';
        
        // Map layer types to backend endpoints
        let endpoint = 'sst';
        if (layer.title.toLowerCase().includes('chlorophyll')) endpoint = 'chlorophyll';
        if (layer.title.toLowerCase().includes('current')) endpoint = 'currents';
        if (layer.title.toLowerCase().includes('wind')) endpoint = 'wind';
        if (layer.title.toLowerCase().includes('wave')) endpoint = 'waves';

        const params = new URLSearchParams({
          endpoint,
          lat: ((requestBounds.south + requestBounds.north) / 2).toString(),
          lon: ((requestBounds.west + requestBounds.east) / 2).toString(),
          bounds: `${requestBounds.west},${requestBounds.south},${requestBounds.east},${requestBounds.north}`
        });

        if (layer.wms?.time) {
          params.set('time', layer.wms.time);
        }

        const requestUrl = `${backendUrl}?${params.toString()}`;
        console.log('Spatial WMS URL:', requestUrl);
        
        const response = await fetch(requestUrl);
        if (!response.ok) {
          throw new Error(`Backend responded with ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
          throw new Error(data.error);
        }
        
        if (data.imageUrl) {
          setImageUrl(data.imageUrl);
        } else {
          throw new Error('No image URL returned');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Spatial WMS error:', err);
        setError(`${layer.title}: ${err instanceof Error ? err.message : 'Load failed'}`);
        setLoading(false);
      }
    };

    loadFilteredWMS();
  }, [layer, userLat, userLng]);

  if (!layer.url || layer.kind !== 'wms') return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      {imageUrl && !loading && !error && (
        <img
          src={imageUrl}
          alt={layer.title}
          className="absolute inset-0 w-full h-full object-cover"
          style={{ opacity }}
          onError={() => setError('Image failed to load')}
        />
      )}
      
      {loading && (
        <div className="absolute top-4 right-4 bg-black/70 text-white px-3 py-2 rounded text-sm">
          🌊 Loading {layer.title}...
        </div>
      )}

      {error && (
        <div className="absolute top-4 right-4 bg-red-900/70 text-white px-3 py-2 rounded text-sm">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
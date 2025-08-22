import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { callFn } from '@/lib/callFn';

interface Hotspot {
  id: string;
  lat: number;
  lng: number;
  score: number;
  type: 'current_edge' | 'predicted_edge';
  factors: {
    temperature_gradient: number;
    current_edge: number;
    chlorophyll_edge: number;
    bathymetry: number;
    temporal_prediction?: number;
    predictive_edge?: number;
  };
  forecast_hours: number;
  generated_date: string;
}
interface HotspotData {
  id: string;
  lat: number;
  lng: number;
  score: number;
  type: 'current_edge' | 'predicted_edge';
  factors: {
    temperature_gradient: number;
    current_edge: number;
    chlorophyll_edge: number;
    bathymetry: number;
    temporal_prediction?: number;
    predictive_edge?: number;
  };
  forecast_hours: number;
  generated_date: string;
}

interface DailyHotspotSystemProps {
  isVisible: boolean;
  forecastHours: 6 | 36;
}

const DailyHotspotSystem: React.FC<DailyHotspotSystemProps> = ({ 
  isVisible, 
  forecastHours 
}) => {
  const [dailyHotspot, setDailyHotspot] = useState<HotspotData | null>(null);
  const [mapView, setMapView] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Get today's hotspot data with proper bounds
  const fetchDailyHotspot = async () => {
    setLoading(true);
    try {
      const bounds = [-74.5, 40.2, -73.5, 41.2]; // NY area bounds
      
      const data = await callFn('hotspots-api', {
        body: { 
          bounds,
          forecastHours 
        }
      });

      if (error) throw error;
      
      if (data?.hotspots && data.hotspots.length > 0) {
        // Get the top scoring hotspot for the day
        setDailyHotspot(data.hotspots[0]);
      }
    } catch (error) {
      console.error('Error fetching daily hotspot:', error);
    } finally {
      setLoading(false);
    }
  };

  // Initialize map view
  useEffect(() => {
    const initializeMapView = async () => {
      if (typeof window !== 'undefined' && window.require) {
        const [Map, MapView, Graphic, SimpleMarkerSymbol] = await Promise.all([
          window.require('esri/Map'),
          window.require('esri/views/MapView'), 
          window.require('esri/Graphic'),
          window.require('esri/symbols/SimpleMarkerSymbol')
        ]);

        const map = new Map({
          basemap: 'satellite'
        });

        const view = new MapView({
          container: 'hotspot-map',
          map: map,
          center: [-74.0, 40.7],
          zoom: 8
        });

        setMapView(view);
      }
    };

    if (isVisible) {
      initializeMapView();
      fetchDailyHotspot();
    }
  }, [isVisible, forecastHours]);

  // Render hotspot on map
  useEffect(() => {
    if (mapView && dailyHotspot && isVisible) {
      mapView.graphics.removeAll();

      // Use simple coordinate conversion
      const x = dailyHotspot.lng * 111320; // Rough Web Mercator conversion
      const y = Math.log(Math.tan((90 + dailyHotspot.lat) * Math.PI / 360)) * 6378137;
      
      const hotspotSymbol = {
        type: 'simple-marker',
        color: forecastHours === 6 ? [255, 69, 0, 0.8] : [0, 191, 255, 0.8], // Orange for current, blue for future
        size: Math.max(16, Math.min(32, dailyHotspot.score / 2)),
        outline: {
          color: [255, 255, 255],
          width: 2
        }
      };

      const hotspotGraphic = {
        geometry: {
          type: 'point',
          longitude: dailyHotspot.lng,
          latitude: dailyHotspot.lat
        },
        symbol: hotspotSymbol,
        attributes: {
          score: dailyHotspot.score,
          type: dailyHotspot.type,
          forecast: `${forecastHours}h`,
          generated_date: dailyHotspot.generated_date
        }
      };
      mapView.graphics.add(hotspotGraphic);
      mapView.goTo({
        center: [dailyHotspot.lng, dailyHotspot.lat],
        zoom: 10
      });
    }
  }, [mapView, dailyHotspot, isVisible, forecastHours]);

  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      <div 
        id="hotspot-map" 
        className="w-full h-full pointer-events-auto"
        style={{ display: isVisible ? 'block' : 'none' }}
      />
      
      {loading && (
        <div className="absolute top-4 right-4 bg-black/70 text-white p-2 rounded">
          Loading daily hotspot...
        </div>
      )}
      
      {dailyHotspot && (
        <div className="absolute bottom-4 left-4 bg-black/70 text-white p-3 rounded">
          <div className="text-sm">
            <div>Daily Hotspot ({forecastHours}h forecast)</div>
            <div>Score: {dailyHotspot.score.toFixed(2)}</div>
            <div>Location: {dailyHotspot.lat.toFixed(3)}, {dailyHotspot.lng.toFixed(3)}</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyHotspotSystem;
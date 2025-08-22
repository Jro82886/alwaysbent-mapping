import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface ArcGISHotspotOverlayProps {
  isVisible: boolean;
}

const ArcGISHotspotOverlay: React.FC<ArcGISHotspotOverlayProps> = ({ isVisible }) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapView, setMapView] = useState<any>(null);
  const [imageryLayer, setImageryLayer] = useState<any>(null);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Geolocation error:', error);
          setUserLocation({ lat: 39.5, lng: -74.0 });
        }
      );
    } else {
      setUserLocation({ lat: 39.5, lng: -74.0 });
    }
  }, []);

  // Initialize ArcGIS imagery layer for hotspots
  useEffect(() => {
    if (!isVisible || !userLocation) return;

    const initImageryLayer = async () => {
      try {
        const mapElement = document.querySelector('arcgis-embedded-map') as any;
        if (!mapElement?.view) {
          setTimeout(initImageryLayer, 1000);
          return;
        }

        const view = mapElement.view;
        setMapView(view);

        // Import ArcGIS ImageryLayer
        const { default: ImageryLayer } = await import('@arcgis/core/layers/ImageryLayer');

        // Create custom imagery layer for hotspot visualization
        const layer = new ImageryLayer({
          url: import.meta.env.VITE_BATHY_AMENTUM_IMAGESERVER || `https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1/arcgis-raster-generator?lat=${userLocation.lat}&lng=${userLocation.lng}&format=arcgis`,
          opacity: 0.75,
          title: "ArcGIS Fishing Hotspots",
          popupTemplate: {
            title: "Hotspot Data",
            content: "Intensity: {Raster.ServicePixelValue}"
          }
        });

        view.map.add(layer);
        setImageryLayer(layer);

        console.log('ArcGIS imagery hotspot layer initialized');

      } catch (error) {
        console.error('Error initializing ArcGIS imagery layer:', error);
      }
    };

    initImageryLayer();
  }, [isVisible, userLocation]);

  // Cleanup layer when not visible
  useEffect(() => {
    if (!isVisible && imageryLayer && mapView) {
      mapView.map.remove(imageryLayer);
      setImageryLayer(null);
    }
  }, [isVisible, imageryLayer, mapView]);

  return null;
};

export default ArcGISHotspotOverlay;
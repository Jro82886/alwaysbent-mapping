import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { to3857 } from '@/utils/projectionUtils';

interface GlowingHotspotRasterProps {
  visible: boolean;
}

const GlowingHotspotRaster: React.FC<GlowingHotspotRasterProps> = ({ visible }) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapView, setMapView] = useState<any>(null);
  const [heatmapLayer, setHeatmapLayer] = useState<any>(null);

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
          // Fallback to Mid-Atlantic coordinates
          setUserLocation({ lat: 39.5, lng: -74.0 });
        }
      );
    } else {
      setUserLocation({ lat: 39.5, lng: -74.0 });
    }
  }, []);

  // Initialize ArcGIS heatmap layer
  useEffect(() => {
    if (!visible || !userLocation) return;

    const initHeatmapLayer = async () => {
      try {
        // Get ArcGIS map view
        const mapElement = document.querySelector('arcgis-embedded-map') as any;
        if (!mapElement?.view) {
          setTimeout(initHeatmapLayer, 1000);
          return;
        }
        const view = mapElement.view;
        
        // Ensure view is in EPSG:3857
        console.assert(view.spatialReference.wkid === 3857, "View must be EPSG:3857");
        
        setMapView(view);

        // Fetch raster data from new edge function
        const { data, error } = await supabase.functions.invoke('arcgis-raster-generator', {
          body: {
            lat: userLocation.lat,
            lng: userLocation.lng,
            format: 'json'
          }
        });

        if (error) {
          console.error('Error fetching raster data:', error);
          return;
        }

        // Create heatmap points from raster data with offshore projection
        const heatmapPoints = data.data.map((point: any) => {
          // Use basic projection for point placement
          const coords = to3857(point.lng, point.lat);
          return {
            geometry: {
              type: 'point',
              x: coords.x,
              y: coords.y,
              spatialReference: { wkid: 3857 }
            },
          attributes: {
            intensity: point.value,
            temperature: point.temperature,
            depth: point.depth
          }
        }));

        // Import ArcGIS modules
        const [FeatureLayer, HeatmapRenderer] = await Promise.all([
          import('@arcgis/core/layers/FeatureLayer').then(m => m.default),
          import('@arcgis/core/renderers/HeatmapRenderer').then(m => m.default)
        ]);

        // Create feature layer with heatmap renderer
        const layer = new FeatureLayer({
          source: heatmapPoints,
          fields: [
            { name: "OBJECTID", type: "oid" },
            { name: "intensity", type: "double" },
            { name: "temperature", type: "double" },
            { name: "depth", type: "double" }
          ],
          objectIdField: "OBJECTID",
          geometryType: "point",
          spatialReference: { wkid: 3857 }, // Use Web Mercator to match map
          renderer: new HeatmapRenderer({
            field: "intensity",
            colorStops: [
              { color: [255, 255, 0, 0], ratio: 0 },     // Transparent yellow
              { color: [255, 255, 0, 0.3], ratio: 0.2 }, // Light yellow glow
              { color: [255, 165, 0, 0.6], ratio: 0.5 }, // Orange glow
              { color: [255, 0, 0, 0.8], ratio: 0.8 },   // Red glow
              { color: [255, 0, 0, 1], ratio: 1 }        // Solid red
            ],
            radius: 20,
            maxPixelIntensity: 100,
            minPixelIntensity: 0
          }),
          title: "Fishing Hotspots",
          opacity: 0.8,
          popupTemplate: {
            title: "Fishing Hotspot",
            content: [
              {
                type: "fields",
                fieldInfos: [
                  { fieldName: "intensity", label: "Hotspot Score" },
                  { fieldName: "temperature", label: "Water Temp (°C)" },
                  { fieldName: "depth", label: "Depth (m)" }
                ]
              }
            ]
          }
        });

        view.map.add(layer);
        setHeatmapLayer(layer);

        console.log('Glowing hotspot raster layer initialized');

      } catch (error) {
        console.error('Error initializing heatmap layer:', error);
      }
    };

    initHeatmapLayer();
  }, [visible, userLocation]);

  // Cleanup layer when not visible
  useEffect(() => {
    if (!visible && heatmapLayer && mapView) {
      mapView.map.remove(heatmapLayer);
      setHeatmapLayer(null);
    }
  }, [visible, heatmapLayer, mapView]);

  return null;
};

export default GlowingHotspotRaster;

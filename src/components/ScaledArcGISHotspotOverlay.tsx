import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { to3857 } from '@/utils/projectionUtils';

interface ScaledArcGISHotspotOverlayProps {
  isVisible: boolean;
}

const ScaledArcGISHotspotOverlay: React.FC<ScaledArcGISHotspotOverlayProps> = ({ isVisible }) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapView, setMapView] = useState<any>(null);
  const [rasterLayer, setRasterLayer] = useState<any>(null);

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

  // Initialize ArcGIS raster layer
  useEffect(() => {
    if (!isVisible || !userLocation) return;

    const initRasterLayer = async () => {
      try {
        const mapElement = document.querySelector('arcgis-embedded-map') as any;
        if (!mapElement?.view) {
          setTimeout(initRasterLayer, 1000);
          return;
        }
        const view = mapElement.view;
        
        // Ensure view is in EPSG:3857
        console.assert(view.spatialReference.wkid === 3857, "View must be EPSG:3857");
        
        setMapView(view);

        // Fetch raster data from dedicated edge function
        const { data, error } = await supabase.functions.invoke('arcgis-raster-generator', {
          body: {
            lat: userLocation.lat,
            lng: userLocation.lng,
            format: 'arcgis'
          }
        });

        if (error) {
          console.error('Error fetching ArcGIS raster data:', error);
          return;
        }

        // Import ArcGIS modules
        const [FeatureLayer, SimpleRenderer, SimpleMarkerSymbol] = await Promise.all([
          import('@arcgis/core/layers/FeatureLayer').then(m => m.default),
          import('@arcgis/core/renderers/SimpleRenderer').then(m => m.default),
          import('@arcgis/core/symbols/SimpleMarkerSymbol').then(m => m.default)
        ]);

        // Create scaled hotspot layer with glowing effect
        // Create scaled hotspot layer with glowing effect
        const layer = new FeatureLayer({
          source: data.features.map((feature: any, index: number) => {
            // Use basic projection for point placement
            const coords = to3857(feature.geometry.longitude, feature.geometry.latitude);
            return {
              geometry: {
                type: 'point',
                x: coords.x,
                y: coords.y,
                spatialReference: { wkid: 3857 }
              },
            attributes: {
              OBJECTID: index + 1,
              intensity: feature.attributes.intensity,
              temperature: feature.attributes.temperature,
              depth: feature.attributes.depth
            }
          })),
          fields: [
            { name: "OBJECTID", type: "oid" },
            { name: "intensity", type: "double" },
            { name: "temperature", type: "double" },
            { name: "depth", type: "double" }
          ],
          objectIdField: "OBJECTID",
          geometryType: "point",
          spatialReference: { wkid: 3857 }, // Use Web Mercator to match map
          renderer: new SimpleRenderer({
            symbol: new SimpleMarkerSymbol({
              style: "circle",
              size: 15,
              color: [255, 165, 0, 0.8], // Orange glow
              outline: {
                color: [255, 255, 0, 1], // Yellow outline
                width: 2
              }
            }),
            visualVariables: [
              {
                type: "size",
                field: "intensity",
                minDataValue: 20,
                maxDataValue: 100,
                minSize: 8,
                maxSize: 25
              },
              {
                type: "color",
                field: "intensity",
                stops: [
                  { value: 20, color: [255, 255, 0, 0.4] }, // Light yellow
                  { value: 60, color: [255, 165, 0, 0.7] }, // Orange
                  { value: 100, color: [255, 0, 0, 1] }     // Red
                ]
              }
            ]
          }),
          title: "Scaled Fishing Hotspots",
          opacity: 0.85,
          popupTemplate: {
            title: "Fishing Hotspot",
            content: [
              {
                type: "fields",
                fieldInfos: [
                  { fieldName: "intensity", label: "Hotspot Score", format: { places: 0 } },
                  { fieldName: "temperature", label: "Water Temp (°C)", format: { places: 1 } },
                  { fieldName: "depth", label: "Depth (m)", format: { places: 0 } }
                ]
              }
            ]
          }
        });

        view.map.add(layer);
        setRasterLayer(layer);

        console.log('Scaled ArcGIS hotspot raster layer initialized');

      } catch (error) {
        console.error('Error initializing scaled raster layer:', error);
      }
    };

    initRasterLayer();
  }, [isVisible, userLocation]);

  // Cleanup layer when not visible
  useEffect(() => {
    if (!isVisible && rasterLayer && mapView) {
      mapView.map.remove(rasterLayer);
      setRasterLayer(null);
    }
  }, [isVisible, rasterLayer, mapView]);

  return null;
};

export default ScaledArcGISHotspotOverlay;
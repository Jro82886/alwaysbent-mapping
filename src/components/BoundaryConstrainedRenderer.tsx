import React, { useEffect, useState } from 'react';
import { to3857 } from '@/utils/projectionUtils';

interface BoundaryConstrainedRendererProps {
  visible: boolean;
  boundaryPolygons?: any[];
  children?: React.ReactNode;
}

const BoundaryConstrainedRenderer: React.FC<BoundaryConstrainedRendererProps> = ({
  visible,
  boundaryPolygons = [],
  children
}) => {
  const [mapView, setMapView] = useState<any>(null);
  const [constrainedLayers, setConstrainedLayers] = useState<any[]>([]);

  useEffect(() => {
    if (!visible) return;

    const initConstrainedRenderer = async () => {
      try {
        // Get ArcGIS map view
        const mapElement = document.querySelector('arcgis-embedded-map') as any;
        if (!mapElement?.view) {
          setTimeout(initConstrainedRenderer, 1000);
          return;
        }
        const view = mapElement.view;
        setMapView(view);

        // Import ArcGIS modules for boundary clipping
        const [GraphicsLayer, Graphic, geometryEngine] = await Promise.all([
          import("@arcgis/core/layers/GraphicsLayer.js").then(m => m.default),
          import("@arcgis/core/Graphic.js").then(m => m.default),
          import("@arcgis/core/geometry/geometryEngine.js").then(m => m.default)
        ]);

        // Create boundary-constrained rendering layer
        const constrainedLayer = new GraphicsLayer({
          id: 'boundary-constrained-renderer',
          title: 'Boundary Constrained Features'
        });

        // Add sample features within boundaries for demonstration
        const sampleFeatures = generateBoundaryConstrainedFeatures();
        
        sampleFeatures.forEach(feature => {
          // Use basic projection for point placement
          const coords = to3857(feature.lng, feature.lat);
          const projectedPoint = { x: coords.x, y: coords.y, spatialReference: { wkid: 3857 } };
          
          // Check if point is within any boundary polygon
          const isWithinBoundary = boundaryPolygons.some(boundary => {
            return geometryEngine.contains(boundary.geometry, projectedPoint);
          });

          if (isWithinBoundary || boundaryPolygons.length === 0) {
            const graphic = new Graphic({
              geometry: projectedPoint,
              symbol: feature.symbol,
              attributes: feature.attributes
            });
            constrainedLayer.add(graphic);
          }
        });

        view.map.add(constrainedLayer);
        setConstrainedLayers([constrainedLayer]);

        console.log('Boundary constrained renderer initialized');

      } catch (error) {
        console.error('Error initializing boundary constrained renderer:', error);
      }
    };

    initConstrainedRenderer();
  }, [visible, boundaryPolygons]);

  // Cleanup
  useEffect(() => {
    if (!visible && constrainedLayers.length > 0 && mapView) {
      constrainedLayers.forEach(layer => {
        mapView.map.remove(layer);
      });
      setConstrainedLayers([]);
    }
  }, [visible, constrainedLayers, mapView]);

  return <>{children}</>;
};

// Generate sample features for demonstration
function generateBoundaryConstrainedFeatures() {
  return [
    {
      lat: 39.5, lng: -74.0,
      symbol: {
        type: 'simple-marker',
        color: [255, 255, 0, 0.8],
        size: 8,
        outline: { color: [255, 0, 0], width: 2 }
      },
      attributes: { name: 'Hotspot A', type: 'fishing' }
    },
    {
      lat: 40.2, lng: -73.5,
      symbol: {
        type: 'simple-marker',
        color: [0, 255, 255, 0.8],
        size: 10,
        outline: { color: [0, 0, 255], width: 2 }
      },
      attributes: { name: 'Hotspot B', type: 'vessel' }
    }
  ];
}

export default BoundaryConstrainedRenderer;
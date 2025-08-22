import React, { useEffect, useState } from 'react';
import { useMap } from '@arcgis/core/views/MapView';

interface BoundaryOverlayProps {
  visible?: boolean;
  showEEZ?: boolean;
  showFishingZones?: boolean;
  showMaritimeBoundaries?: boolean;
}

const BoundaryOverlay: React.FC<BoundaryOverlayProps> = ({
  visible = true,
  showEEZ = true,
  showFishingZones = true,
  showMaritimeBoundaries = false
}) => {
  const [boundaryLayer, setBoundaryLayer] = useState<any>(null);
  const view = useMap();

  useEffect(() => {
    if (!view || !visible) return;

    const loadBoundaries = async () => {
      try {
        const [GraphicsLayer, Graphic, Polygon, SimpleLineSymbol, SimpleFillSymbol] = await Promise.all([
          import("@arcgis/core/layers/GraphicsLayer.js").then(m => m.default),
          import("@arcgis/core/Graphic.js").then(m => m.default),
          import("@arcgis/core/geometry/Polygon.js").then(m => m.default),
          import("@arcgis/core/symbols/SimpleLineSymbol.js").then(m => m.default),
          import("@arcgis/core/symbols/SimpleFillSymbol.js").then(m => m.default)
        ]);

        const layer = new GraphicsLayer({
          id: 'boundary-overlay',
          title: 'Maritime Boundaries'
        });

        // EEZ Boundaries (200 nautical miles)
        if (showEEZ) {
          const eezBoundaries = getEEZBoundaries();
          eezBoundaries.forEach(boundary => {
            const graphic = new Graphic({
              geometry: new Polygon({
                rings: boundary.coordinates,
                spatialReference: { wkid: 4326 }
              }),
              symbol: new SimpleFillSymbol({
                color: [0, 0, 255, 0.1],
                outline: new SimpleLineSymbol({
                  color: [0, 0, 255, 0.8],
                  width: 2,
                  style: 'dash'
                })
              }),
              attributes: {
                name: boundary.name,
                type: 'EEZ'
              }
            });
            layer.add(graphic);
          });
        }

        // Fishing Zone Boundaries
        if (showFishingZones) {
          const fishingZones = getFishingZones();
          fishingZones.forEach(zone => {
            const graphic = new Graphic({
              geometry: new Polygon({
                rings: zone.coordinates,
                spatialReference: { wkid: 4326 }
              }),
              symbol: new SimpleFillSymbol({
                color: [255, 165, 0, 0.1],
                outline: new SimpleLineSymbol({
                  color: [255, 165, 0, 0.8],
                  width: 1,
                  style: 'dot'
                })
              }),
              attributes: {
                name: zone.name,
                type: 'Fishing Zone',
                regulations: zone.regulations
              }
            });
            layer.add(graphic);
          });
        }

        view.map.add(layer);
        setBoundaryLayer(layer);

      } catch (error) {
        console.error('Error loading boundary overlay:', error);
      }
    };

    loadBoundaries();

    return () => {
      if (boundaryLayer) {
        view.map.remove(boundaryLayer);
      }
    };
  }, [view, visible, showEEZ, showFishingZones, showMaritimeBoundaries]);

  return null;
};

// US East Coast EEZ boundaries (simplified)
function getEEZBoundaries() {
  return [
    {
      name: 'US East Coast EEZ',
      coordinates: [[
        [-75.0, 35.0], [-65.0, 35.0], [-65.0, 45.0], [-75.0, 45.0], [-75.0, 35.0]
      ]]
    }
  ];
}

// Fishing management zones
function getFishingZones() {
  return [
    {
      name: 'Mid-Atlantic Fishing Zone',
      regulations: 'Seasonal closures apply',
      coordinates: [[
        [-74.0, 36.0], [-70.0, 36.0], [-70.0, 40.0], [-74.0, 40.0], [-74.0, 36.0]
      ]]
    },
    {
      name: 'New England Fishing Zone', 
      regulations: 'Quota restrictions',
      coordinates: [[
        [-71.0, 40.0], [-67.0, 40.0], [-67.0, 44.0], [-71.0, 44.0], [-71.0, 40.0]
      ]]
    }
  ];
}

export default BoundaryOverlay;
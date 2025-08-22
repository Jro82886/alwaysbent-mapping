import React, { useEffect, useRef, useState } from 'react';

interface SpecificBoundaryOverlayProps {
  map: __esri.MapView | null;
  visible: boolean;
  boundaryTypes: {
    eez: boolean;
    stateWaters: boolean;
    noaaZones: boolean;
    sanctuaries: boolean;
    closures: boolean;
  };
}

export const SpecificBoundaryOverlay: React.FC<SpecificBoundaryOverlayProps> = ({
  map,
  visible,
  boundaryTypes
}) => {
  const layersRef = useRef<__esri.GraphicsLayer[]>([]);
  const [esriModules, setEsriModules] = useState<any>(null);

  useEffect(() => {
    const loadModules = async () => {
      const [GraphicsLayer, Graphic, Polygon, SimpleFillSymbol, SimpleLineSymbol] = await Promise.all([
        import('@arcgis/core/layers/GraphicsLayer'),
        import('@arcgis/core/Graphic'),
        import('@arcgis/core/geometry/Polygon'),
        import('@arcgis/core/symbols/SimpleFillSymbol'),
        import('@arcgis/core/symbols/SimpleLineSymbol')
      ]);

      setEsriModules({
        GraphicsLayer: GraphicsLayer.default,
        Graphic: Graphic.default,
        Polygon: Polygon.default,
        SimpleFillSymbol: SimpleFillSymbol.default,
        SimpleLineSymbol: SimpleLineSymbol.default
      });
    };

    loadModules();
  }, []);

  useEffect(() => {
    if (!map || !esriModules || !visible) return;

    const { GraphicsLayer, Graphic, Polygon, SimpleFillSymbol, SimpleLineSymbol } = esriModules;

    // Clear existing layers
    layersRef.current.forEach(layer => map.map.remove(layer));
    layersRef.current = [];

    // Mock boundary data for visualization
    const boundaries = {
      eez: {
        name: 'EEZ Boundaries',
        color: [0, 100, 255, 0.3],
        outline: [0, 100, 255, 1],
        coordinates: [
          [[-74.5, 40.0], [-73.5, 40.0], [-73.5, 41.0], [-74.5, 41.0], [-74.5, 40.0]]
        ]
      },
      stateWaters: {
        name: 'State Waters (3nm)',
        color: [255, 165, 0, 0.3],
        outline: [255, 165, 0, 1],
        coordinates: [
          [[-74.3, 40.2], [-73.7, 40.2], [-73.7, 40.8], [-74.3, 40.8], [-74.3, 40.2]]
        ]
      },
      noaaZones: {
        name: 'NOAA Fishing Zones',
        color: [0, 255, 0, 0.3],
        outline: [0, 255, 0, 1],
        coordinates: [
          [[-74.0, 40.1], [-73.8, 40.1], [-73.8, 40.6], [-74.0, 40.6], [-74.0, 40.1]]
        ]
      },
      sanctuaries: {
        name: 'Marine Sanctuaries',
        color: [255, 0, 255, 0.4],
        outline: [255, 0, 255, 1],
        coordinates: [
          [[-74.2, 40.3], [-73.9, 40.3], [-73.9, 40.5], [-74.2, 40.5], [-74.2, 40.3]]
        ]
      },
      closures: {
        name: 'Seasonal Closures',
        color: [255, 0, 0, 0.4],
        outline: [255, 0, 0, 1],
        coordinates: [
          [[-74.1, 40.4], [-73.95, 40.4], [-73.95, 40.45], [-74.1, 40.45], [-74.1, 40.4]]
        ]
      }
    };

    Object.entries(boundaryTypes).forEach(([type, isVisible]) => {
      if (!isVisible || !boundaries[type as keyof typeof boundaries]) return;

      const boundary = boundaries[type as keyof typeof boundaries];
      const layer = new GraphicsLayer({ title: boundary.name });

      boundary.coordinates.forEach(coords => {
        const polygon = new Polygon({
          rings: coords,
          spatialReference: { wkid: 4326 }
        });

        const symbol = new SimpleFillSymbol({
          color: boundary.color,
          outline: new SimpleLineSymbol({
            color: boundary.outline,
            width: 2
          })
        });

        const graphic = new Graphic({
          geometry: polygon,
          symbol: symbol,
          attributes: { name: boundary.name, type: type }
        });

        layer.add(graphic);
      });

      map.map.add(layer);
      layersRef.current.push(layer);
    });

    return () => {
      layersRef.current.forEach(layer => map.map.remove(layer));
      layersRef.current = [];
    };
  }, [map, esriModules, visible, boundaryTypes]);

  return null;
};
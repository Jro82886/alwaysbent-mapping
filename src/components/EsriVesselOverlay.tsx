import React, { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';
import { getVesselTypeColor, getVesselTypeIcon } from './VesselTypeColors';
interface EsriVesselOverlayProps {
  isVisible: boolean;
  opacity?: number;
}

const EsriVesselOverlay: React.FC<EsriVesselOverlayProps> = ({ 
  isVisible, 
  opacity = 1 
}) => {
  const map = useMap();
  const [featureLayer, setFeatureLayer] = useState<any>(null);
  const [clusterGroup, setClusterGroup] = useState<any>(null);

  useEffect(() => {
    // Load esri-leaflet dynamically
    const loadEsriLeaflet = async () => {
      if (typeof window === 'undefined') return;

      try {
        // Import esri-leaflet
        const esri = await import('esri-leaflet');
        const esriCluster = await import('esri-leaflet-cluster');
        
        if (!isVisible) {
          if (featureLayer) {
            map.removeLayer(featureLayer);
          }
          if (clusterGroup) {
            map.removeLayer(clusterGroup);
          }
          return;
        }

        // Extract FeatureServer URL from WebMap d89bc30f88744df6a1fb44e48702faf9
        const featureServerUrl = 'https://services2.arcgis.com/FiaPA4ga0iQKduv3/arcgis/rest/services/Global_Fishing_Watch_Vessels/FeatureServer/0';
        
        console.log('🚢 Loading ArcGIS vessels from:', featureServerUrl);

        // Create clustered feature layer
        const cluster = esriCluster.clusterLayer({
          url: featureServerUrl,
          maxClusterRadius: 40,
          showCoverageOnHover: false,
          zoomToBoundsOnClick: true,
          spiderfyOnMaxZoom: true,
          removeOutsideVisibleBounds: true,
          animate: true,
          chunkedLoading: true,
          pointToLayer: (feature: any, latlng: any) => {
            const vesselType = feature.properties?.vessel_type || 'unknown';
            const vesselColor = getVesselTypeColor(vesselType);
            
            return L.circleMarker(latlng, {
              radius: 7,
              fillColor: vesselColor,
              color: '#ffffff',
              weight: 2,
              opacity: opacity,
              fillOpacity: opacity * 0.8
            });
          },
          onEachFeature: (feature: any, layer: any) => {
            const props = feature.properties;
            const vesselType = props.vessel_type || 'unknown';
            const vesselIcon = getVesselTypeIcon(vesselType);
            const vesselColor = getVesselTypeColor(vesselType);
            
            const popupContent = `
              <div class="p-3 min-w-48">
                <h3 class="font-bold text-sm" style="color: ${vesselColor}">
                  ${vesselIcon} ${props.vessel_name || 'Fishing Vessel'}
                </h3>
                <div class="mt-2 space-y-1">
                  ${props.flag ? `<p class="text-xs text-gray-600"><strong>Flag:</strong> ${props.flag}</p>` : ''}
                  ${props.vessel_type ? `<p class="text-xs text-gray-600"><strong>Type:</strong> ${props.vessel_type}</p>` : ''}
                  ${props.mmsi ? `<p class="text-xs text-gray-600"><strong>MMSI:</strong> ${props.mmsi}</p>` : ''}
                  ${props.speed ? `<p class="text-xs text-gray-600"><strong>Speed:</strong> ${props.speed} kts</p>` : ''}
                  ${props.length ? `<p class="text-xs text-gray-600"><strong>Length:</strong> ${props.length}m</p>` : ''}
                  <button onclick="window.showVesselTrack('${props.mmsi || props.vessel_name}')" 
                          class="mt-2 px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600">
                    Show Track
                  </button>
                </div>
              </div>
            `;
            layer.bindPopup(popupContent);
          }
        });

        // Add to map
        cluster.addTo(map);
        setClusterGroup(cluster);

        console.log('✅ ArcGIS vessel layer loaded with clustering');

      } catch (error) {
        console.error('❌ Failed to load ArcGIS vessels:', error);
        
        // Fallback to demo vessels
        const demoLayer = L.layerGroup();
        const bounds = map.getBounds();
        
        const demoVessels = [
          { lat: bounds.getCenter().lat + 0.1, lon: bounds.getCenter().lng - 0.2, name: 'Atlantic Fisher' },
          { lat: bounds.getCenter().lat - 0.1, lon: bounds.getCenter().lng + 0.1, name: 'Ocean Hunter' },
          { lat: bounds.getCenter().lat + 0.05, lon: bounds.getCenter().lng - 0.05, name: 'Deep Sea Explorer' }
        ];

        demoVessels.forEach(vessel => {
          const marker = L.circleMarker([vessel.lat, vessel.lon], {
            radius: 6,
            fillColor: '#1e40af',
            color: '#ffffff',
            weight: 2,
            opacity: opacity,
            fillOpacity: opacity * 0.8
          });
          
          marker.bindPopup(`
            <div class="p-3">
              <h3 class="font-bold text-sm text-blue-800">${vessel.name}</h3>
              <p class="text-xs text-gray-600">Demo vessel data</p>
            </div>
          `);
          
          demoLayer.addLayer(marker);
        });

        map.addLayer(demoLayer);
        setFeatureLayer(demoLayer);
      }
    };

    loadEsriLeaflet();

    return () => {
      if (featureLayer) {
        map.removeLayer(featureLayer);
      }
      if (clusterGroup) {
        map.removeLayer(clusterGroup);
      }
    };
  }, [isVisible, opacity, map]);

  return null;
};

export default EsriVesselOverlay;
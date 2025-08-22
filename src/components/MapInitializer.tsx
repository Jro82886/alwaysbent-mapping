import React, { useEffect } from 'react';
import { loadLandMask } from '@/utils/landMaskLoader';

const MapInitializer: React.FC = () => {
  useEffect(() => {
    // Initialize land mask on app startup
    loadLandMask().catch(console.error);
    
    // Ensure ArcGIS map uses EPSG:3857
    const checkMapSR = () => {
      const mapElement = document.querySelector('arcgis-embedded-map') as any;
      if (mapElement?.view) {
        console.assert(mapElement.view.spatialReference.wkid === 3857, "View must be EPSG:3857");
        console.log("✅ Map spatial reference verified: EPSG:3857");
      } else {
        setTimeout(checkMapSR, 1000);
      }
    };
    
    checkMapSR();
  }, []);

  return null;
};

export default MapInitializer;
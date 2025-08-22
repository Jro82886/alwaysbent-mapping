import React, { useEffect, useRef } from 'react';

const SimpleMap: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Create simple ArcGIS map
    const mapElement = document.createElement('div');
    mapElement.innerHTML = `
      <iframe 
        src="https://abfi.maps.arcgis.com/apps/Embed/index.html?webmap=e77cf508129c42b297ec0b78c210d236&extent=-75.5,35.0,-65.0,42.0&zoom=true&previewImage=false&scale=true&disable_scroll=true&theme=light"
        width="100%" 
        height="100%" 
        frameborder="0" 
        style="border:0"
      ></iframe>
    `;
    
    if (mapRef.current) {
      mapRef.current.appendChild(mapElement);
    }
  }, []);

  return (
    <div 
      ref={mapRef}
      className="w-full h-screen"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
    />
  );
};

export default SimpleMap;
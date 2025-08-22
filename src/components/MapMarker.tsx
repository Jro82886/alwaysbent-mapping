import React from 'react';

interface MapMarkerProps {
  lat: number;
  lng: number;
  onClose?: () => void;
}

const MapMarker: React.FC<MapMarkerProps> = ({ lat, lng, onClose }) => {
  return (
    <div 
      className="absolute transform -translate-x-1/2 -translate-y-full z-40 pointer-events-none"
      style={{
        left: '50%',
        top: '50%',
      }}
    >
      {/* Pin/Marker */}
      <div className="relative">
        <div className="w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full"></div>
        </div>
        {/* Pin point */}
        <div className="absolute top-5 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-t-4 border-transparent border-t-red-500"></div>
        
        {/* Coordinate tooltip */}
        <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
          {lat.toFixed(4)}, {lng.toFixed(4)}
        </div>
      </div>
    </div>
  );
};

export default MapMarker;
import React from 'react';

interface GFWVesselPopupProps {
  vessel: {
    mmsi?: string;
    name?: string;
    flag?: string;
    geartype?: string;
    fishing_hours?: number;
    timestamp?: string;
  };
}

export const GFWVesselPopup: React.FC<GFWVesselPopupProps> = ({ vessel }) => {
  return (
    <div className="p-3 bg-white rounded-lg shadow-lg max-w-xs">
      <div className="font-semibold text-orange-600 mb-2">
        Commercial Vessel
      </div>
      
      <div className="space-y-1 text-sm">
        <div>
          <span className="font-medium">Name:</span> {vessel.name || "Unknown"}
        </div>
        
        <div>
          <span className="font-medium">MMSI:</span> {vessel.mmsi || "—"}
        </div>
        
        {vessel.flag && (
          <div>
            <span className="font-medium">Flag:</span> {vessel.flag}
          </div>
        )}
        
        {vessel.geartype && (
          <div>
            <span className="font-medium">Gear:</span> {vessel.geartype}
          </div>
        )}
        
        {vessel.fishing_hours && (
          <div>
            <span className="font-medium">Fishing Hours:</span> {vessel.fishing_hours.toFixed(1)}h
          </div>
        )}
        
        {vessel.timestamp && (
          <div className="text-gray-500 text-xs pt-1 border-t">
            Last seen: {new Date(vessel.timestamp).toLocaleString()}
          </div>
        )}
      </div>
    </div>
  );
};
import React from 'react';
import VesselTrackingOverlay from './VesselTrackingOverlay';

interface VesselControlPanelProps {
  vesselTracking: {
    enabled: boolean;
  };
  onToggleVesselTracking: (enabled: boolean) => void;
  mapInstance?: any;
}

const VesselControlPanel: React.FC<VesselControlPanelProps> = ({
  vesselTracking,
  onToggleVesselTracking,
  mapInstance
}) => {
  return (
    <div className="space-y-4">
      <VesselTrackingOverlay
        enabled={vesselTracking.enabled}
        onToggle={onToggleVesselTracking}
        mapInstance={mapInstance}
      />
    </div>
  );
};

export default VesselControlPanel;
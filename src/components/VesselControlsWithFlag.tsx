import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';

interface VesselControlsProps {
  showVessels: boolean;
  onToggleVessels: (enabled: boolean) => void;
  showCommercial: boolean;
  onToggleCommercial: (enabled: boolean) => void;
  showRecreational: boolean;
  onToggleRecreational: (enabled: boolean) => void;
}

const VesselControlsWithFlag: React.FC<VesselControlsProps> = ({
  showVessels,
  onToggleVessels,
  showCommercial,
  onToggleCommercial,
  showRecreational,
  onToggleRecreational
}) => {
  const ENABLE_REC = process.env.NEXT_PUBLIC_ENABLE_REC_VESSELS === "true";
  const ENABLE_COM = process.env.NEXT_PUBLIC_ENABLE_COM_VESSELS === "true";

  return (
    <Card className="p-4">
      <h3 className="text-lg font-semibold mb-3">Vessel Tracking</h3>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="all-vessels">All Vessels</Label>
          <Switch
            id="all-vessels"
            checked={showVessels}
            onCheckedChange={onToggleVessels}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="commercial-vessels">Commercial Vessels</Label>
          <Switch
            id="commercial-vessels"
            checked={showCommercial}
            onCheckedChange={onToggleCommercial}
            disabled={!showVessels}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label 
            htmlFor="recreational-vessels"
            className={!ENABLE_REC ? 'opacity-50' : ''}
          >
            Recreational Vessels
            {!ENABLE_REC && <span className="text-xs text-gray-500 ml-2">(coming soon)</span>}
          </Label>
          <Switch
            id="recreational-vessels"
            checked={ENABLE_REC ? showRecreational : false}
            onCheckedChange={ENABLE_REC ? onToggleRecreational : undefined}
            disabled={!showVessels || !ENABLE_REC}
          />
        </div>
      </div>

      {!ENABLE_REC && (
        <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-700">
          <strong>Note:</strong> Recreational vessel tracking is currently disabled. 
          Enable with NEXT_PUBLIC_ENABLE_REC_VESSELS=true
        </div>
      )}
    </Card>
  );
};

export default VesselControlsWithFlag;
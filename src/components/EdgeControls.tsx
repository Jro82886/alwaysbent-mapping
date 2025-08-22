import React from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { UILayerSpecV2, EdgeOverviewData } from '@/types/layer-specs-v2';

interface EdgeControlsProps {
  spec: UILayerSpecV2;
  edgeEnabled: boolean;
  edgeData?: EdgeOverviewData;
  onEdgeToggle: (enabled: boolean) => void;
}

export const EdgeControls: React.FC<EdgeControlsProps> = ({
  spec,
  edgeEnabled,
  edgeData,
  onEdgeToggle
}) => {
  if (!spec.edge?.enabled) return null;

  return (
    <div className="ml-6 space-y-2 py-2 border-l border-gray-700 pl-3">
      <div className="flex items-center space-x-2">
        <Checkbox
          id={`edge-${spec.key}`}
          checked={edgeEnabled}
          onCheckedChange={onEdgeToggle}
        />
        <label 
          htmlFor={`edge-${spec.key}`}
          className="text-xs text-gray-300 cursor-pointer"
        >
          {spec.edge.label}
        </label>
      </div>

      {edgeEnabled && edgeData && (
        <Card className="bg-gray-800 border-gray-600">
          <CardContent className="p-2">
            <div className="text-xs space-y-1">
              <div className="font-medium text-white">Conditions Overview</div>
              <div className="text-gray-300">
                <div>Gradient: <span className="text-blue-400">{edgeData.gradientMax}</span></div>
                <div>Length: <span className="text-green-400">{edgeData.edgeLengthNm}</span></div>
                <div>Region: <span className="text-yellow-400">{edgeData.region}</span></div>
                {edgeData.notes && (
                  <div className="text-gray-400 mt-1 text-xs">{edgeData.notes}</div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
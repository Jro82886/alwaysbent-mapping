import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { oceanConditionsManager, OceanLayer } from '@/layers/ocean-conditions-registry';

interface OceanConditionsTabProps {
  activeLayers: string[];
  onLayerToggle: (layerId: string) => void;
  onOpacityChange: (layerId: string, opacity: number) => void;
}

export function OceanConditionsTab({ 
  activeLayers, 
  onLayerToggle, 
  onOpacityChange 
}: OceanConditionsTabProps) {
  const layers = oceanConditionsManager.getAllLayers();

  const renderLayerControl = (layer: OceanLayer) => {
    const isActive = activeLayers.includes(layer.id);
    const opacity = oceanConditionsManager.getOpacity(layer.id);

    return (
      <Card key={layer.id} className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">{layer.title}</CardTitle>
            <Switch
              checked={isActive}
              onCheckedChange={() => onLayerToggle(layer.id)}
            />
          </div>
        </CardHeader>
        {isActive && (
          <CardContent className="pt-0">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm">Opacity</Label>
                <span className="text-sm text-gray-600">
                  {Math.round(opacity * 100)}%
                </span>
              </div>
              <Slider
                value={[opacity]}
                onValueChange={([value]) => onOpacityChange(layer.id, value)}
                min={0}
                max={1}
                step={0.1}
                className="w-full"
              />
              <div className="text-xs text-gray-500 mt-2">
                Source: {layer.endpoint.includes('noaa.gov') ? 'NOAA' : 
                        layer.endpoint.includes('rutgers.edu') ? 'Rutgers' :
                        layer.endpoint.includes('arcgis') ? 'ArcGIS' : 'External'}
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    );
  };

  const groupedLayers = {
    'Temperature & Biology': layers.filter(l => ['sst', 'chlor_a'].includes(l.id)),
    'Physical Oceanography': layers.filter(l => ['currents', 'salinity', 'waves'].includes(l.id)),
    'Meteorology': layers.filter(l => l.id === 'wind'),
    'Bathymetry': layers.filter(l => l.id === 'bathymetry')
  };

  return (
    <div className="p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Ocean Conditions</CardTitle>
          <p className="text-sm text-gray-600">
            Raw data overlays for visualization. These layers are automatically queried 
            during spot/area analysis even when not visible.
          </p>
        </CardHeader>
      </Card>

      {Object.entries(groupedLayers).map(([groupName, groupLayers]) => (
        <div key={groupName}>
          <h3 className="text-lg font-semibold mb-3 text-gray-800">{groupName}</h3>
          <div className="space-y-3">
            {groupLayers.map(renderLayerControl)}
          </div>
        </div>
      ))}

      <Card className="bg-blue-50">
        <CardContent className="pt-6">
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-2">Data Integration</p>
            <p>
              When you perform Spot Analysis (click) or Area Analysis (draw), 
              the system queries all these data sources regardless of visibility 
              to provide comprehensive fishing intelligence.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
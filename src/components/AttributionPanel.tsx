import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function AttributionPanel() {
  return (
    <Card className="absolute bottom-4 right-4 max-w-sm z-[1000]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Data Sources</CardTitle>
      </CardHeader>
      <CardContent className="text-xs space-y-1">
        <div>
          <strong>NOAA:</strong> Sea surface temperature, wave height, ocean currents
          <br />
          <em>National Oceanic and Atmospheric Administration</em>
        </div>
        
        <div>
          <strong>Rutgers University:</strong> Real-time oceanographic data
          <br />
          <em>Rutgers Ocean Observing Laboratory</em>
        </div>
        
        <div>
          <strong>ArcGIS/Esri:</strong> Satellite imagery and marine data layers
          <br />
          <em>Environmental Systems Research Institute</em>
        </div>
        
        <div>
          <strong>Global Fishing Watch:</strong> Vessel tracking and fishing activity
          <br />
          <em>© Global Fishing Watch 2024</em>
        </div>
        
        <div>
          <strong>ERDDAP:</strong> Environmental Research Division's Data Access Program
          <br />
          <em>NOAA/NMFS/SWFSC</em>
        </div>
        
        <div className="pt-2 border-t text-[10px] text-muted-foreground">
          <p>Usage subject to respective data provider terms and conditions.</p>
          <p>For research and educational purposes.</p>
        </div>
      </CardContent>
    </Card>
  );
}
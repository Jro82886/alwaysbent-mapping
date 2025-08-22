import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Target, Layers, Fish, Thermometer } from 'lucide-react';
import { SSTThermalFronts } from './SSTThermalFronts';
import { EnhancedHotspotOverlay } from './EnhancedHotspotOverlay';
import { IntegratedFishingMap } from './IntegratedFishingMap';
import { VesselTrackingPanel } from './VesselTrackingPanel';

interface SpotData {
  lat: number;
  lng: number;
  score: number;
}

interface ThermalFront {
  type: string;
  frontType: string;
  confidence: number;
  temperature_diff: number;
  coordinates: number[][];
  style: {
    color: string;
    weight: number;
    opacity: number;
  };
}

export const AlwaysBentApp: React.FC = () => {
  const [selectedSpot, setSelectedSpot] = useState<SpotData | null>(null);
  const [showReporting, setShowReporting] = useState(false);
  const [thermalFronts, setThermalFronts] = useState<ThermalFront[]>([]);
  const [showThermalFronts, setShowThermalFronts] = useState(true);

  // Mock bbox for NYC area
  const bbox = [-74.2, 40.5, -73.8, 40.9];

  const mockHotspots = [
    { lat: 40.7, lng: -74.0, score: 0.85 },
    { lat: 40.5, lng: -73.8, score: 0.72 },
    { lat: 40.9, lng: -74.2, score: 0.68 }
  ];

  const handleFrontsDetected = (fronts: ThermalFront[]) => {
    setThermalFronts(fronts);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-blue-500/30">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">Always Bent Fishing Intelligence</h1>
          </div>
          <Badge variant="outline" className="text-blue-400 border-blue-400">
            Live Data
          </Badge>
        </div>
      </div>

      {/* Integrated Map with Vessel Tracking */}
      <div className="relative w-full h-screen pt-16">
        <IntegratedFishingMap
          hotspots={mockHotspots}
          thermalFronts={thermalFronts}
          onHotspotClick={setSelectedSpot}
          showVessels={true}
          showHotspots={showThermalFronts}
          center={[40.5, -74.0]}
          zoom={8}
        />
        
        {/* Enhanced Hotspot Overlay with Thermal Front Integration */}
        {showThermalFronts && (
          <EnhancedHotspotOverlay
            thermalFronts={thermalFronts}
            hotspots={mockHotspots}
            onHotspotClick={setSelectedSpot}
          />
        )}
      </div>

      {/* Control Panel */}
      <div className="fixed top-20 left-4 z-40 w-80">
        <Card className="bg-black/90 backdrop-blur-lg border-blue-500/30 text-white">
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <Layers className="w-5 h-5 mr-2" />
              Control Center
            </h2>
            
            <div className="space-y-3">
              <Button 
                className={`w-full justify-start ${showThermalFronts ? 'bg-cyan-600 hover:bg-cyan-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                onClick={() => setShowThermalFronts(!showThermalFronts)}
              >
                <Thermometer className="w-4 h-4 mr-2" />
                {showThermalFronts ? 'Hide' : 'Show'} Thermal Fronts
              </Button>
              
              <Button className="w-full justify-start bg-blue-600 hover:bg-blue-700">
                <Target className="w-4 h-4 mr-2" />
                Show Hotspots
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-start border-slate-600"
                onClick={() => setShowReporting(true)}
              >
                <Fish className="w-4 h-4 mr-2" />
                Report Catch
              </Button>
              {selectedSpot && (
                <div className="p-3 bg-slate-800/50 rounded">
                  <h3 className="font-medium mb-2">Selected Hotspot</h3>
                  <div className="text-sm space-y-1">
                    <div>Lat: {selectedSpot.lat.toFixed(4)}</div>
                    <div>Lng: {selectedSpot.lng.toFixed(4)}</div>
                    <div>Score: {(selectedSpot.score * 100).toFixed(0)}%</div>
                  </div>
                  <Button 
                    size="sm" 
                    className="w-full mt-2 bg-green-600 hover:bg-green-700"
                    onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedSpot.lat},${selectedSpot.lng}`, '_blank')}
                  >
                    <Navigation className="w-3 h-3 mr-1" />
                    Navigate
                  </Button>
                </div>
              )}
            </div>
          </div>
        </Card>
        
        {/* Thermal Fronts Panel */}
        {showThermalFronts && (
          <div className="mt-4">
            <SSTThermalFronts
              bbox={bbox}
              onFrontsDetected={handleFrontsDetected}
            />
          </div>
        )}
        
        {/* Vessel Tracking Panel */}
        <div className="mt-4">
          <VesselTrackingPanel
            bounds={{
              north: bbox[3],
              south: bbox[1], 
              east: bbox[2],
              west: bbox[0]
            }}
          />
        </div>
      </div>

      {/* Simple Reporting Modal */}
      {showReporting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4 bg-slate-900 text-white">
            <div className="p-4">
              <h2 className="text-lg font-semibold mb-4">Quick Report</h2>
              <div className="space-y-3">
                <input 
                  placeholder="Species caught" 
                  className="w-full p-2 bg-slate-800 border border-slate-600 rounded"
                />
                <input 
                  placeholder="Quantity" 
                  type="number"
                  className="w-full p-2 bg-slate-800 border border-slate-600 rounded"
                />
                <div className="flex space-x-2">
                  <Button className="flex-1" onClick={() => setShowReporting(false)}>
                    Submit Report
                  </Button>
                  <Button variant="outline" onClick={() => setShowReporting(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
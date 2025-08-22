import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Fish, Waves, Thermometer, Eye, MapPin } from 'lucide-react';

const SimpleFishingApp = () => {
  const [layers, setLayers] = useState({
    sst: false,
    chlorophyll: false,
    bathymetry: false,
    hotspots: true,
    vessels: false
  });

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  const mockHotspots = [
    { id: 1, lat: 40.7128, lng: -74.0060, score: 85, species: 'Tuna' },
    { id: 2, lat: 40.6892, lng: -74.0445, score: 72, species: 'Striped Bass' },
    { id: 3, lat: 40.7589, lng: -73.9851, score: 91, species: 'Bluefish' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">ABFI Fishing Intelligence</h1>
          <p className="text-blue-200">Advanced Fishing Analytics & Environmental Data</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Area */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Interactive Fishing Map
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-96 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20">
                    <div className="w-full h-full bg-gradient-to-r from-transparent via-white to-transparent animate-pulse"></div>
                  </div>
                  <div className="text-center text-white z-10">
                    <Fish className="h-16 w-16 mx-auto mb-4 animate-bounce" />
                    <h3 className="text-xl font-semibold mb-2">Ocean Intelligence Map</h3>
                    <p className="text-blue-200">Real-time fishing conditions and hotspots</p>
                  </div>
                  
                  {/* Mock hotspot indicators */}
                  {layers.hotspots && mockHotspots.map(spot => (
                    <div 
                      key={spot.id}
                      className="absolute w-4 h-4 bg-red-500 rounded-full animate-pulse"
                      style={{
                        left: `${20 + spot.id * 25}%`,
                        top: `${30 + spot.id * 15}%`
                      }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Control Panel */}
          <div className="space-y-6">
            {/* Layer Controls */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Environmental Layers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Thermometer className="h-4 w-4 text-red-400" />
                    <span className="text-white">Sea Surface Temperature</span>
                  </div>
                  <Switch 
                    checked={layers.sst}
                    onCheckedChange={() => toggleLayer('sst')}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="h-4 w-4 text-green-400" />
                    <span className="text-white">Chlorophyll</span>
                  </div>
                  <Switch 
                    checked={layers.chlorophyll}
                    onCheckedChange={() => toggleLayer('chlorophyll')}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Waves className="h-4 w-4 text-blue-400" />
                    <span className="text-white">Bathymetry</span>
                  </div>
                  <Switch 
                    checked={layers.bathymetry}
                    onCheckedChange={() => toggleLayer('bathymetry')}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Fish className="h-4 w-4 text-yellow-400" />
                    <span className="text-white">AI Hotspots</span>
                  </div>
                  <Switch 
                    checked={layers.hotspots}
                    onCheckedChange={() => toggleLayer('hotspots')}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Hotspots List */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Top Fishing Hotspots</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {mockHotspots.map(spot => (
                  <div key={spot.id} className="flex items-center justify-between p-2 bg-slate-700 rounded">
                    <div>
                      <p className="text-white font-medium">{spot.species}</p>
                      <p className="text-slate-400 text-sm">
                        {spot?.lat?.toFixed(4) || 'N/A'}, {spot?.lng?.toFixed(4) || 'N/A'}
                      </p>
                    </div>
                    <Badge 
                      variant={spot.score > 80 ? "default" : "secondary"}
                      className={spot.score > 80 ? "bg-green-600" : "bg-yellow-600"}
                    >
                      {spot.score}%
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleFishingApp;
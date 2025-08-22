import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Fish, Waves, Thermometer, Eye, MapPin, Cloud, Navigation, TrendingUp, Users } from 'lucide-react';
import ArcGISMap from './ArcGISMap';
import WeatherPanel from './WeatherPanel';
import TidalPanel from './TidalPanel';
import SpotScorePanel from './SpotScorePanel';
import FishingReports from './FishingReports';
import LiveDataDashboard from './LiveDataDashboard';

const ComprehensiveFishingApp = () => {
  const [layers, setLayers] = useState({
    sst: true,
    chlorophyll: true,
    bathymetry: false,
    hotspots: true,
    vessels: false,
    tidal: true,
    wind: true
  });

  const [activeTab, setActiveTab] = useState('map');

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  const mockHotspots = [
    { id: 1, lat: 40.7128, lng: -74.0060, score: 92, species: 'Bluefin Tuna', depth: '120ft', temp: '68°F' },
    { id: 2, lat: 40.6892, lng: -74.0445, score: 87, species: 'Striped Bass', depth: '45ft', temp: '65°F' },
    { id: 3, lat: 40.7589, lng: -73.9851, score: 94, species: 'Yellowfin Tuna', depth: '200ft', temp: '72°F' },
    { id: 4, lat: 40.7282, lng: -73.9942, score: 78, species: 'Fluke', depth: '35ft', temp: '63°F' }
  ];

  const mockVessels = [
    { id: 1, name: 'Always Bent Fishing Intelligence', lat: 40.7200, lng: -74.0100, status: 'fishing' },
    { id: 2, name: 'Deep Strike', lat: 40.6950, lng: -74.0300, status: 'transit' },
    { id: 3, name: 'Ocean Hunter', lat: 40.7400, lng: -73.9800, status: 'anchored' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      <div className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Fish className="h-8 w-8 text-blue-400" />
            <div>
              <h1 className="text-2xl font-bold text-white">Always Bent Fishing Intelligence</h1>
              <p className="text-slate-400 text-sm">Advanced Marine Analytics & Fishing Intelligence</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className="bg-green-600 text-white">Live Data</Badge>
            <Badge variant="outline" className="text-slate-300 border-slate-600">Mid Atlantic</Badge>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-slate-800 border-slate-700">
            <TabsTrigger value="map" className="data-[state=active]:bg-blue-600">
              <MapPin className="h-4 w-4 mr-2" />
              Intelligence Map
            </TabsTrigger>
            <TabsTrigger value="analytics" className="data-[state=active]:bg-blue-600">
              <TrendingUp className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="fleet" className="data-[state=active]:bg-blue-600">
              <Navigation className="h-4 w-4 mr-2" />
              Fleet Tracking
            </TabsTrigger>
            <TabsTrigger value="community" className="data-[state=active]:bg-blue-600">
              <Users className="h-4 w-4 mr-2" />
              Community
            </TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3">
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-blue-400" />
                      Live Fishing Intelligence Map
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                     <div className="h-[600px] relative overflow-hidden">
                       <ArcGISMap 
                         className="w-full h-full rounded-lg"
                         onMapClick={(lat, lng) => console.log('Map clicked:', lat, lng)}
                       />
                       
                       {layers.hotspots && mockHotspots.map(spot => (
                         <div 
                           key={spot.id}
                           className="absolute group cursor-pointer z-10"
                           style={{
                             left: `${15 + spot.id * 20}%`,
                             top: `${20 + spot.id * 15}%`
                           }}
                         >
                           <div className={`w-6 h-6 rounded-full animate-pulse ${
                             spot.score > 90 ? 'bg-red-500' : spot.score > 80 ? 'bg-orange-500' : 'bg-yellow-500'
                           }`} />
                           <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                             <div className="font-semibold">{spot.species}</div>
                             <div className="text-xs text-slate-300">Score: {spot.score}% | {spot.depth} | {spot.temp}</div>
                           </div>
                         </div>
                       ))}
                       
                       {layers.vessels && mockVessels.map(vessel => (
                         <div 
                           key={vessel.id}
                           className="absolute z-10"
                           style={{
                             left: `${25 + vessel.id * 15}%`,
                             top: `${40 + vessel.id * 10}%`
                           }}
                         >
                           <div className={`w-3 h-3 rounded-full ${
                             vessel.status === 'fishing' ? 'bg-green-400' : 
                             vessel.status === 'transit' ? 'bg-blue-400' : 'bg-gray-400'
                           }`} />
                         </div>
                       ))}
                     </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white text-sm">Data Layers</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { key: 'sst', label: 'Sea Surface Temp', icon: Thermometer, color: 'text-red-400' },
                      { key: 'chlorophyll', label: 'Chlorophyll', icon: Eye, color: 'text-green-400' },
                      { key: 'bathymetry', label: 'Bathymetry', icon: Waves, color: 'text-blue-400' },
                      { key: 'hotspots', label: 'AI Hotspots', icon: Fish, color: 'text-yellow-400' },
                      { key: 'vessels', label: 'Vessels', icon: Navigation, color: 'text-purple-400' }
                    ].map(({ key, label, icon: Icon, color }) => (
                      <div key={key} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${color}`} />
                          <span className="text-white text-sm">{label}</span>
                        </div>
                        <Switch 
                          checked={layers[key as keyof typeof layers]}
                          onCheckedChange={() => toggleLayer(key as keyof typeof layers)}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <WeatherPanel />
                <TidalPanel />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid grid-cols-1 gap-6">
              <LiveDataDashboard />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SpotScorePanel spotData={null} coordinates={null} />
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-300">Success Rate</span>
                        <span className="text-white">78%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-300">Avg Trip Duration</span>
                        <span className="text-white">6.2 hrs</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-300">Best Species</span>
                        <span className="text-white">Striped Bass</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="fleet" className="mt-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Fleet Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockVessels.map(vessel => (
                    <div key={vessel.id} className="flex items-center justify-between p-3 bg-slate-700 rounded">
                      <div>
                        <p className="text-white font-medium">{vessel.name}</p>
                        <p className="text-slate-400 text-sm">{vessel?.lat?.toFixed(4) || 'N/A'}, {vessel?.lng?.toFixed(4) || 'N/A'}</p>
                      </div>
                      <Badge className={
                        vessel.status === 'fishing' ? 'bg-green-600' :
                        vessel.status === 'transit' ? 'bg-blue-600' : 'bg-gray-600'
                      }>
                        {vessel.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="community" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FishingReports />
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Community Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300">Active Members</span>
                      <span className="text-white">1,247</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300">Reports This Week</span>
                      <span className="text-white">89</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300">Top Species</span>
                      <span className="text-white">Striped Bass</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-300">Best Spot</span>
                      <span className="text-white">Hudson Canyon</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ComprehensiveFishingApp;
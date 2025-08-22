import React, { useState, useEffect, useRef } from 'react';
import { StandardizedMapCore, createStandardizedMap, addWMSLayer, WMS_ENDPOINTS } from './StandardizedMapCore';
import { EsriHotspotOverlay } from './EsriHotspotOverlay';
import { WMSCapabilitiesPanel } from './WMSCapabilitiesPanel';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useGPS, GPSProvider } from './GPSLocationService';
import { Fish, MapPin, TrendingUp, Navigation, Users } from 'lucide-react';
import { callFn } from '../lib/callFn';
import * as L from 'leaflet';

// Fix Leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

// Safe function call wrapper
const callFnSafe = async (fnName: string, params: any) => {
  try {
    return await callFn(fnName, params);
  } catch (error) {
    console.error(`Function ${fnName} failed:`, error);
    return null;
  }
};

const IntegratedFishingAppInner: React.FC = () => {
  const { location, isTracking, startTracking, stopTracking } = useGPS();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [activeTab, setActiveTab] = useState('map');
  const [analysis, setAnalysis] = useState<any>(null);
  const [clickedPoint, setClickedPoint] = useState<{lat: number, lng: number} | null>(null);
  
  const [layers, setLayers] = useState({
    sst: true,
    hotspots: true,
    vessels: false,
    weather: false
  });

  // Initialize map with standardized projection
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Use standardized EPSG:3857 map setup
    const map = createStandardizedMap(mapRef.current, {
      center: [38.5, -74.5],
      zoom: 6
    });

    // Map click handler
    map.on('click', async (e) => {
      const { lat, lng } = e.latlng;
      setClickedPoint({ lat, lng });
      
      // Quick analysis on click
      try {
        const bbox = [lng - 0.1, lat - 0.1, lng + 0.1, lat + 0.1];
        const data = await callFnSafe('fishing-intelligence', {
          bbox,
          date: new Date().toISOString().split('T')[0],
          horizon: '36h'
        });
        setAnalysis(data);
      } catch (error) {
        console.error('Analysis failed:', error);
      }
    });

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // GPS location tracking
  useEffect(() => {
    if (location && mapInstanceRef.current) {
      mapInstanceRef.current.setView([location.lat, location.lng], 10);
      
      // Add user marker
      L.marker([location.lat, location.lng], {
        icon: L.divIcon({
          className: 'user-location',
          html: '<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white"></div>',
          iconSize: [16, 16]
        })
      }).addTo(mapInstanceRef.current);
    }
  }, [location]);

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  const exportData = () => {
    if (clickedPoint) {
      const data = {
        location: clickedPoint,
        analysis,
        timestamp: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fishing-data-${Date.now()}.json`;
      a.click();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-900">
      {/* Header */}
      <div className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Fish className="h-8 w-8 text-blue-400" />
            <div>
              <h1 className="text-2xl font-bold text-white">Always Bent Fishing Intelligence</h1>
              <p className="text-slate-400 text-sm">Integrated Marine Analytics Platform</p>
            </div>
          </div>
          
          {/* GPS Controls */}
          <div className="flex items-center gap-4">
            <Button
              onClick={isTracking ? stopTracking : startTracking}
              className={isTracking ? 'bg-red-500' : 'bg-blue-500'}
            >
              GPS {isTracking ? 'ON' : 'OFF'}
            </Button>
            {location && (
              <div className="text-white text-sm">
                {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 bg-slate-800">
            <TabsTrigger value="map"><MapPin className="h-4 w-4 mr-2" />Map</TabsTrigger>
            <TabsTrigger value="analytics"><TrendingUp className="h-4 w-4 mr-2" />Analytics</TabsTrigger>
            <TabsTrigger value="fleet"><Navigation className="h-4 w-4 mr-2" />Fleet</TabsTrigger>
            <TabsTrigger value="social"><Users className="h-4 w-4 mr-2" />Social</TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3">
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardContent className="p-0">
                    <div ref={mapRef} className="w-full h-[600px] rounded-lg" />
                    {/* Add ArcGIS hotspot overlay */}
                    <EsriHotspotOverlay 
                      map={mapInstanceRef.current} 
                      isVisible={layers.hotspots} 
                    />
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                {/* Layer Controls */}
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white text-sm">Layers</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(layers).map(([key, enabled]) => (
                      <div key={key} className="flex items-center justify-between">
                        <span className="text-white text-sm capitalize">{key}</span>
                        <Switch 
                          checked={enabled}
                          onCheckedChange={() => toggleLayer(key as keyof typeof layers)}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Quick Analysis */}
                {clickedPoint && (
                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-white text-sm">Point Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-white text-sm space-y-2">
                        <p>Lat: {clickedPoint.lat.toFixed(4)}°</p>
                        <p>Lng: {clickedPoint.lng.toFixed(4)}°</p>
                        {analysis && (
                          <div className="mt-2">
                            <p className="text-green-400">Analysis Complete</p>
                            <Button onClick={exportData} className="mt-2 w-full">
                              Export Data
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <WMSCapabilitiesPanel />
          </TabsContent>

          <TabsContent value="fleet" className="mt-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Fleet Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-white">Fleet tracking features coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social" className="mt-6">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Social Features</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-white">Social features coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export const IntegratedFishingApp: React.FC = () => {
  return (
    <GPSProvider autoStart={false}>
      <IntegratedFishingAppInner />
    </GPSProvider>
  );
};

export default IntegratedFishingApp;
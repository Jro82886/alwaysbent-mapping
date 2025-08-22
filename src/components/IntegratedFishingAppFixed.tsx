import React, { useState, useEffect, useRef } from 'react';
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

// GeoServer WMS endpoint
const GEOSERVER_WMS = 'http://localhost:8080/geoserver/wms';

// Layer definitions
const LAYER_CONFIGS = {
  sst: { name: 'alwaysbent:sst_analysis', label: 'Sea Surface Temperature' },
  hotspots: { name: 'alwaysbent:fishing_hotspots', label: 'Fishing Hotspots' },
  vessels: { name: 'alwaysbent:vessel_tracks', label: 'Vessel Tracking' },
  weather: { name: 'alwaysbent:weather_forecast', label: 'Weather Forecast' }
};

const IntegratedFishingAppInner: React.FC = () => {
  const { location, isTracking, startTracking, stopTracking } = useGPS();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layersRef = useRef<{ [key: string]: L.TileLayer.WMS }>({});
  const [activeTab, setActiveTab] = useState('map');
  const [analysis, setAnalysis] = useState<any>(null);
  const [clickedPoint, setClickedPoint] = useState<{lat: number, lng: number} | null>(null);
  const [loading, setLoading] = useState(false);
  
  const [layers, setLayers] = useState({
    sst: true,
    hotspots: true,
    vessels: false,
    weather: false
  });

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current, {
      crs: L.CRS.EPSG3857,
      center: [38.5, -74.5],
      zoom: 6,
      zoomControl: false,
      preferCanvas: true
    });

    // Esri Ocean basemap
    L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri',
        maxZoom: 13
      }
    ).addTo(map);

    // Map click handler for spot forecast
    map.on('click', async (e) => {
      const { lat, lng } = e.latlng;
      setClickedPoint({ lat, lng });
      setLoading(true);
      
      try {
        const data = await callFn('fishing-intelligence', {
          lat,
          lng,
          date: new Date().toISOString().split('T')[0]
        });
        setAnalysis(data);
      } catch (error) {
        console.error('Spot forecast failed:', error);
        setAnalysis({ error: 'Failed to get forecast' });
      } finally {
        setLoading(false);
      }
    });

    mapInstanceRef.current = map;
    
    // Initialize layers
    Object.entries(LAYER_CONFIGS).forEach(([key, config]) => {
      const wmsLayer = L.tileLayer.wms(GEOSERVER_WMS, {
        layers: config.name,
        format: 'image/png',
        transparent: true,
        version: '1.3.0',
        crs: L.CRS.EPSG3857,
        opacity: 0.7
      });
      layersRef.current[key] = wmsLayer;
      
      // Add layer if enabled by default
      if (layers[key as keyof typeof layers]) {
        wmsLayer.addTo(map);
      }
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Handle layer toggles
  const toggleLayer = (layerKey: keyof typeof layers) => {
    if (!mapInstanceRef.current) return;
    
    const wmsLayer = layersRef.current[layerKey];
    const newState = !layers[layerKey];
    
    if (newState) {
      wmsLayer.addTo(mapInstanceRef.current);
    } else {
      mapInstanceRef.current.removeLayer(wmsLayer);
    }
    
    setLayers(prev => ({ ...prev, [layerKey]: newState }));
  };

  // GPS location tracking
  useEffect(() => {
    if (location && mapInstanceRef.current) {
      mapInstanceRef.current.setView([location.lat, location.lng], 10);
      
      L.marker([location.lat, location.lng], {
        icon: L.divIcon({
          className: 'user-location',
          html: '<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white"></div>',
          iconSize: [16, 16]
        })
      }).addTo(mapInstanceRef.current);
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-blue-900">
      {/* Header */}
      <div className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Fish className="h-8 w-8 text-blue-400" />
            <div>
              <h1 className="text-2xl font-bold text-white">Always Bent Fishing Intelligence</h1>
              <p className="text-slate-400 text-sm">Click map for spot forecast</p>
            </div>
          </div>
          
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
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                {/* Layer Controls */}
                <Card className="bg-slate-800/50 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white text-sm">GeoServer Layers</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(LAYER_CONFIGS).map(([key, config]) => (
                      <div key={key} className="flex items-center justify-between">
                        <span className="text-white text-sm">{config.label}</span>
                        <Switch 
                          checked={layers[key as keyof typeof layers]}
                          onCheckedChange={() => toggleLayer(key as keyof typeof layers)}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Spot Forecast */}
                {clickedPoint && (
                  <Card className="bg-slate-800/50 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-white text-sm">Spot Forecast</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-white text-sm space-y-2">
                        <p>Lat: {clickedPoint.lat.toFixed(4)}°</p>
                        <p>Lng: {clickedPoint.lng.toFixed(4)}°</p>
                        {loading && <p className="text-yellow-400">Loading forecast...</p>}
                        {analysis && !loading && (
                          <div className="mt-2 p-2 bg-slate-700 rounded">
                            {analysis.error ? (
                              <p className="text-red-400">{analysis.error}</p>
                            ) : (
                              <div>
                                <p className="text-green-400">Forecast Ready</p>
                                <p className="text-xs mt-1">
                                  {JSON.stringify(analysis, null, 2).slice(0, 200)}...
                                </p>
                              </div>
                            )}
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
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Analytics Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-white">Analytics features coming soon...</p>
              </CardContent>
            </Card>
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

export const IntegratedFishingAppFixed: React.FC = () => {
  return (
    <GPSProvider autoStart={false}>
      <IntegratedFishingAppInner />
    </GPSProvider>
  );
};

export default IntegratedFishingAppFixed;
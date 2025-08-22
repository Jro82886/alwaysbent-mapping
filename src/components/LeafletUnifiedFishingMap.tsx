import React, { useEffect, useRef, useState } from 'react';
import { callFn, callFnSafe } from "@/lib/callFn";
import { bboxFromLeaflet } from "@/lib/bbox";
import L from 'leaflet';

import * as turf from '@turf/turf';
import { uiError } from '@/lib/uiError';
import { CatchLogPanel } from './CatchLogPanel';
import { WeatherIntegrationPanel } from './WeatherIntegrationPanel';
import { VesselTrackingPanel } from './VesselTrackingPanel';
import { MLPredictionPanel } from './MLPredictionPanel';
import AnalysisPanel from './AnalysisPanel';
import DebugAnalysisPanel from './DebugAnalysisPanel';
import { MapClickHandler } from './MapClickHandler';
import { ExportSystem } from './ExportSystem';
import { NavigationPanel } from './NavigationPanel';
import { UserTrackingSystem } from './UserTrackingSystem';
import { GPSProvider, useGPS } from './GPSLocationService';
import { ComprehensiveLayerControls } from './ComprehensiveLayerControls';
import { SpotAnalysisPanel } from './SpotAnalysisPanel';
import { TemporalWMSLayer, temporalWMS, formatWMSTime } from './TemporalWMSLayer';
import { attachStableHandlers, updateWmsLayer } from '@/utils/leafletStable';
import { AnalysisOverlayRenderer } from './AnalysisOverlayRenderer';
import '../styles/leaflet.css';

// Fix Leaflet default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

// Import GeoServer configuration
import { GEOSERVER_WMS_BASE, WMS_3857_DEFAULTS, GEOSERVER_LAYERS } from '@/layers/geoserver-layers';
import { GeoServerLayerControls } from './GeoServerLayerControls';
interface HotspotPoint {
  lat: number;
  lon: number;
  score: number;
}

interface AnalysisData {
  summary: string;
  spots: Array<{
    lat: number;
    lon: number;
    why: string;
    score: number;
  }>;
}

interface ExportData {
  lat: number;
  lng: number;
  analysis?: any;
  weather?: any;
  tides?: any;
  hotspots?: any;
}
// Main component with GPS integration
// Main component with GPS integration
const LeafletUnifiedFishingMapInner: React.FC = () => {
  const { location, isTracking, startTracking, stopTracking } = useGPS();
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [waterWatchMode, setWaterWatchMode] = useState<'off' | '36h' | '3d'>('off');
  const [showSstEdge, setShowSstEdge] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [currentView, setCurrentView] = useState('map');
  const [showNavigation, setShowNavigation] = useState(false);
  const [exportData, setExportData] = useState<ExportData | null>(null);
  
  // Panel states
  const [showCatchLog, setShowCatchLog] = useState(false);
  const [showWeather, setShowWeather] = useState(false);
  const [showVessels, setShowVessels] = useState(false);
  const [showAnalysisPanel, setShowAnalysisPanel] = useState(false);
  const [showUserTracking, setShowUserTracking] = useState(false);
  const [showLayerControls, setShowLayerControls] = useState(false);
  const [showSpotAnalysis, setShowSpotAnalysis] = useState(false);
  const [spotAnalysisLocation, setSpotAnalysisLocation] = useState<{lat: number; lng: number} | null>(null);
  const [analysisOverlays, setAnalysisOverlays] = useState<any>(null);
  
  // Temporal controls
  const [currentDate, setCurrentDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentTime, setCurrentTime] = useState('12:00');
  
  // Layer refs with temporal support
  const hotspotsLayerRef = useRef<L.LayerGroup | null>(null);
  const sstEdgeLayerRef = useRef<L.GeoJSON | null>(null);
  const water36LayerRef = useRef<TemporalWMSLayer | null>(null);
  const water3dLayerRef = useRef<TemporalWMSLayer | null>(null);
  const sstLayerRef = useRef<TemporalWMSLayer | null>(null);
  const chlorophyllLayerRef = useRef<TemporalWMSLayer | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  // Auto-load analysis when GPS location changes
  useEffect(() => {
    if (location && mapInstanceRef.current) {
      // Center map on user location
      mapInstanceRef.current.setView([location.lat, location.lng], Math.max(mapInstanceRef.current.getZoom(), 10));
      
      // Update user marker
      if (userMarkerRef.current) {
        mapInstanceRef.current.removeLayer(userMarkerRef.current);
      }

      userMarkerRef.current = L.marker([location.lat, location.lng], {
        icon: L.divIcon({
          className: 'user-location-marker',
          html: '<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
      }).addTo(mapInstanceRef.current);

      // Auto-load area analysis
      updateAnalysis();
    }
  }, [location]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Initialize map
    const map = L.map(mapRef.current, {
      center: [38.5, -74.5],
      zoom: 6,
      preferCanvas: true
    });

    // Use standard tile layer instead of esri-leaflet to avoid loading issues
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Sources: GEBCO, NOAA, CHS, OSU, UNH, CSUMB, National Geographic, DeLorme, NAVTEQ, and Esri',
      maxZoom: 13
    }).addTo(map);

    // Use GeoServer WMS options with proper EPSG:3857 configuration
    const wmsOpts = {
      ...WMS_3857_DEFAULTS,
      crs: L.CRS.EPSG3857,
      tileSize: 256,
      detectRetina: false
    };

    // Latest SST base layer (via GeoServer proxy)
    L.tileLayer.wms(GEOSERVER_WMS_BASE, {
      ...wmsOpts,
      layers: GEOSERVER_LAYERS.sst.name,
      opacity: GEOSERVER_LAYERS.sst.opacity
    }).addTo(map);

    // Water-to-Watch layers (not added initially) - using GeoServer proxy
    water36LayerRef.current = L.tileLayer.wms(GEOSERVER_WMS_BASE, {
      ...wmsOpts,
      layers: GEOSERVER_LAYERS.sst.name
    });

    water3dLayerRef.current = L.tileLayer.wms(GEOSERVER_WMS_BASE, {
      ...wmsOpts,
      layers: GEOSERVER_LAYERS.analysed_sst.name // Use CoastWatch for 3-day forecast
    });

    // Hotspot glow pane
    map.createPane('hotspot-glow');
    const glowPane = map.getPane('hotspot-glow');
    if (glowPane) {
      glowPane.style.mixBlendMode = 'screen';
      glowPane.style.filter = 'drop-shadow(0 0 6px rgba(255,120,0,.9)) drop-shadow(0 0 14px rgba(255,120,0,.7))';
    }

    // Hotspots layer
    hotspotsLayerRef.current = L.layerGroup([], { 
      pane: 'hotspot-glow' 
    }).addTo(map);

    // SST Edge layer
    sstEdgeLayerRef.current = L.geoJSON(undefined, {
      style: { color: '#00ffff', weight: 2 }
    });

    mapInstanceRef.current = map;

    // Load initial hotspots
    loadHotspots();
    updateAnalysis();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const isOnLand = (lat: number, lon: number): boolean => {
    // Simple water check - assume points in Atlantic are water
    // In production, use land polygon data
    return lon > -65 || lat < 25 || lat > 45;
  };

  const loadHotspots = async () => {
    const data = await callFnSafe('hotspots-api', {
      bbox: [-76, 38, -72, 41],
      date: new Date().toISOString().split('T')[0],
      species: 'tuna'
    });
    if (data && data.points) {
      const waterOnlyPoints = data.points.filter((p: HotspotPoint) => 
        !isOnLand(p.lat, p.lon)
      );
      addHotspots(waterOnlyPoints);
    }
  };

  const addHotspots = (points: HotspotPoint[]) => {
    if (!hotspotsLayerRef.current) return;

    hotspotsLayerRef.current.clearLayers();
    points.forEach(({ lat, lon, score }) => {
      const r = Math.max(4, Math.min(14, Math.round(score * 10)));
      L.circleMarker([lat, lon], {
        radius: r,
        color: 'rgba(255,120,0,0.9)',
        weight: 0,
        fillColor: 'rgba(255,120,0,0.9)',
        fillOpacity: 0.95
      }).addTo(hotspotsLayerRef.current!);
    });
  };

  const showWater = (kind: 'off' | '36h' | '3d') => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove existing water layers
    if (water36LayerRef.current && map.hasLayer(water36LayerRef.current)) {
      map.removeLayer(water36LayerRef.current);
    }
    if (water3dLayerRef.current && map.hasLayer(water3dLayerRef.current)) {
      map.removeLayer(water3dLayerRef.current);
    }

    // Add selected layer
    if (kind === '36h' && water36LayerRef.current) {
      water36LayerRef.current.addTo(map);
    } else if (kind === '3d' && water3dLayerRef.current) {
      water3dLayerRef.current.addTo(map);
    }

    setWaterWatchMode(kind);
  };

  const toggleSstEdge = async (on: boolean) => {
    const map = mapInstanceRef.current;
    if (!map || !sstEdgeLayerRef.current) return;

    map.removeLayer(sstEdgeLayerRef.current);
    
    if (!on) {
      setShowSstEdge(false);
      return;
    }

    try {
      const bounds = map.getBounds();
      const bbox = [
        bounds.getWest(),
        bounds.getSouth(), 
        bounds.getEast(),
        bounds.getNorth()
      ];

      // Enhanced SST edge detection with fallback
      let edgeData = null;
      try {
        edgeData = await callFn('enhanced-sst-edges', {
          bbox, 
          date: new Date().toISOString().split('T')[0] 
        });
      } catch {
        // Fallback to original function
        edgeData = await callFn('sst-edge-detection', { 
          bbox: [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
          date: new Date().toISOString(),
          model: 'rutgers',
          crs: 'EPSG:4326'
        });
      }

      sstEdgeLayerRef.current.clearLayers();
      if (edgeData) {
        // Handle both single feature and feature collection
        const features = edgeData.type === 'FeatureCollection' ? edgeData.features : [edgeData];
        
        features.forEach((feature: any) => {
          const style = {
            color: feature.properties?.type === 'primary_thermal_front' ? '#00ffff' : 
                   feature.properties?.type === 'upwelling_edge' ? '#00ff88' : '#88ccff',
            weight: feature.properties?.type === 'primary_thermal_front' ? 3 : 2,
            opacity: 0.9
          };
          
          L.geoJSON(feature, { style }).addTo(sstEdgeLayerRef.current!);
        });
        
        sstEdgeLayerRef.current.addTo(map);
      }
      setShowSstEdge(true);
    } catch (error) {
      console.error('Failed to load SST edges:', error);
      setShowSstEdge(false);
    }
  };

  const updateAnalysis = async () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Use robust bbox extraction
    const bbox = bboxFromLeaflet(map);
    const horizon = waterWatchMode === 'off' ? '36h' : waterWatchMode;
    const date = new Date().toISOString().split('T')[0];

    const payload = { bbox, date, horizon };

    console.log('UpdateAnalysis → bbox:', bbox);
    console.log('🔍 fishing-intelligence payload:', JSON.stringify(payload, null, 2));

    try {
      const data = await callFn('fishing-intelligence', payload);
      console.log('✅ SUCCESS:', data);
      
      if (data && data.ok) {
        setAnalysis({
          summary: `Analysis complete. Overall score: ${data.overall_score}/100`,
          spots: []
        });
      } else {
        console.warn('⚠️ Response ok=false:', data);
        uiError.set('Analysis returned error response');
      }
      
    } catch (error) {
      console.error('❌ callFn failed:', error);
      uiError.set(`Analysis failed: ${error.message}`);
    }
  };

  // Navigation handler
  const handleNavigate = (view: string) => {
    setCurrentView(view);
    setShowNavigation(false);
    
    // Show appropriate panels based on view
    switch (view) {
      case 'analysis':
        setShowAnalysisPanel(true);
        break;
      case 'fishing':
        setShowCatchLog(true);
        break;
      case 'weather':
        setShowWeather(true);
        break;
      case 'vessels':
        setShowVessels(true);
        break;
      case 'social':
        setShowUserTracking(true);
        break;
      default:
        // Close all panels for map view
        setShowAnalysisPanel(false);
        setShowCatchLog(false);
        setShowWeather(false);
        setShowVessels(false);
  };

  // Enhanced layer control handlers
  const handleLayerToggle = (layerId: string, enabled: boolean) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Handle different layer types
    switch (layerId) {
      case 'sst':
        if (sstLayerRef.current) {
          if (enabled) {
            sstLayerRef.current.addTo(map);
          } else {
            map.removeLayer(sstLayerRef.current);
          }
        }
        break;
      case 'chlorophyll':
        if (chlorophyllLayerRef.current) {
          if (enabled) {
            chlorophyllLayerRef.current.addTo(map);
          } else {
            map.removeLayer(chlorophyllLayerRef.current);
          }
        }
        break;
      case 'hotspots':
        if (hotspotsLayerRef.current) {
          if (enabled) {
            hotspotsLayerRef.current.addTo(map);
          } else {
            map.removeLayer(hotspotsLayerRef.current);
          }
        }
        break;
    }
  };

  const handleOpacityChange = (layerId: string, opacity: number) => {
    switch (layerId) {
      case 'sst':
        if (sstLayerRef.current) {
          sstLayerRef.current.setOpacity(opacity);
        }
        break;
      case 'chlorophyll':
        if (chlorophyllLayerRef.current) {
          chlorophyllLayerRef.current.setOpacity(opacity);
        }
        break;
    }
  };

  const handleDateChange = (date: string) => {
    setCurrentDate(date);
    updateTemporalLayers(date, currentTime);
  };

  const handleTimeChange = (time: string) => {
    setCurrentTime(time);
    updateTemporalLayers(currentDate, time);
  };

  const updateTemporalLayers = (date: string, time: string) => {
    const dateTime = new Date(`${date}T${time}:00Z`);
    const wmsTime = formatWMSTime(dateTime);

    // Update all temporal layers
    if (sstLayerRef.current) {
      sstLayerRef.current.setTime(wmsTime);
    }
    if (chlorophyllLayerRef.current) {
      chlorophyllLayerRef.current.setTime(wmsTime);
    }
    if (water36LayerRef.current) {
      water36LayerRef.current.setTime(wmsTime);
    }
    if (water3dLayerRef.current) {
      water3dLayerRef.current.setTime(wmsTime);
    }
  };

  // Handle catch logging from map click
  const handleCatchLog = (lat: number, lng: number) => {
    setShowCatchLog(true);
    // Could pass coordinates to catch log panel
  };

  // Handle spot analysis from map click
  const handleSpotAnalysis = (lat: number, lng: number) => {
    setSpotAnalysisLocation({ lat, lng });
    setShowSpotAnalysis(true);
  };

  // Handle reporting from map click
  const handleReport = (lat: number, lng: number) => {
    handleSpotAnalysis(lat, lng);
  };

  const handleSpotReport = (report: any) => {
    console.log('Spot report:', report);
    // Could save to database or show success message
  };

  // Handle export
  const handleExport = (data: ExportData) => {
    setExportData(data);
  };

  return (
    <div className="w-full h-screen relative">
      <div ref={mapRef} className="w-full h-full" />
      
      {/* Map Click Handler */}
      <MapClickHandler
        map={mapInstanceRef.current}
        onCatchLog={handleCatchLog}
        onReport={handleReport}
        onExport={handleExport}
      />

      {/* GPS Controls */}
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg shadow-lg z-[1000]">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">GPS</span>
            <button
              onClick={isTracking ? stopTracking : startTracking}
              className={`px-3 py-1 rounded text-xs ${isTracking ? 'bg-red-500 text-white' : 'bg-blue-500 text-white'}`}
            >
              {isTracking ? 'Stop' : 'Start'}
            </button>
          </div>
          
          {location && (
            <div className="text-xs text-gray-600">
              {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°
            </div>
          )}
        </div>

        <div className="space-y-2 mt-3">
          <label className="text-sm font-medium">Water to Watch</label>
          <div className="flex gap-1">
            <button
              onClick={() => showWater('off')}
              className={`px-2 py-1 rounded text-xs ${waterWatchMode === 'off' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
            >
              Off
            </button>
            <button
              onClick={() => showWater('36h')}
              className={`px-2 py-1 rounded text-xs ${waterWatchMode === '36h' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
            >
              36h
            </button>
            <button
              onClick={() => showWater('3d')}
              className={`px-2 py-1 rounded text-xs ${waterWatchMode === '3d' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
            >
              3d
            </button>
          </div>
        </div>

        <div className="mt-3">
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={showSstEdge}
              onChange={(e) => toggleSstEdge(e.target.checked)}
            />
            SST Edges
          </label>
        </div>
        </div>

        {/* Layer Controls Toggle */}
        <div className="mt-3">
          <button
            onClick={() => setShowLayerControls(!showLayerControls)}
            className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs w-full"
          >
            Layers
          </button>
        </div>
      </div>

      {/* Enhanced Layer Controls */}
      {/* GeoServer Layer Controls */}
      {showLayerControls && (
        <div className="absolute top-4 left-4 z-[1000]">
          <GeoServerLayerControls />
        </div>
      )}
      {/* Navigation Panel */}
      <NavigationPanel
        onNavigate={handleNavigate}
        currentView={currentView}
        isVisible={showNavigation}
        onToggle={() => setShowNavigation(!showNavigation)}
      />

      {/* Spot Analysis Panel */}
      {showSpotAnalysis && (
        <SpotAnalysisPanel
          location={spotAnalysisLocation}
          onClose={() => {
            setShowSpotAnalysis(false);
            setSpotAnalysisLocation(null);
          }}
          onReport={handleSpotReport}
        />
      )}

      {/* Analysis Panel */}
      {/* Analysis Panel */}
      {showAnalysisPanel && (
        <AnalysisPanel 
          map={mapInstanceRef.current} 
          onOverlaysUpdate={setAnalysisOverlays}
        />
      )}

      {/* Catch Log Panel */}
      {showCatchLog && (
        <CatchLogPanel 
          userLocation={location ? { lat: location.lat, lon: location.lng } : null}
          onClose={() => setShowCatchLog(false)} 
        />
      )}

      {/* Weather Panel */}
      {showWeather && (
        <WeatherIntegrationPanel
          location={location ? { lat: location.lat, lon: location.lng } : null}
          onClose={() => setShowWeather(false)}
        />
      )}

      {/* User Tracking System */}
      {showUserTracking && (
        <UserTrackingSystem
          map={mapInstanceRef.current}
          onClose={() => setShowUserTracking(false)}
        />
      )}

      {/* Export System */}
      {exportData && (
        <ExportSystem
          data={exportData}
          onClose={() => setExportData(null)}
        />
      
      {/* Analysis Overlay Renderer */}
      <AnalysisOverlayRenderer 
        map={mapInstanceRef.current} 
        overlays={analysisOverlays} 
      />
    </div>
  );
};

// Main export with GPS provider
export const LeafletUnifiedFishingMap: React.FC = () => {
  return (
    <GPSProvider autoStart={false}>
      <LeafletUnifiedFishingMapInner />
    </GPSProvider>
  );
};
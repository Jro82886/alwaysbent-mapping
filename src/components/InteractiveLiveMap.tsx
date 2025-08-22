import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import EnhancedSidebarControls from './EnhancedSidebarControls';
import WMSOverlayFixed from './WMSOverlayFixed';
import TileLoadingVerifier from './TileLoadingVerifier';
import EsriVesselOverlay from './EsriVesselOverlay';
import VesselTrackingOverlay from './VesselTrackingOverlay';
import IntelligenceHotspotOverlay from './IntelligenceHotspotOverlay';

interface InteractiveLiveMapProps {
  className?: string;
}

// Layer definitions with real endpoints
const layerDefinitions = [
  { id: 'sst', name: 'Sea Surface Temperature', enabled: true, opacity: 0.7 },
  { id: 'chl', name: 'Chlorophyll-a', enabled: true, opacity: 0.6 },
  { id: 'bathymetry', name: 'Bathymetry Relief', enabled: false, opacity: 0.5 },
  { id: 'contours', name: 'Depth Contours', enabled: false, opacity: 0.8 },
  { id: 'gfwVessels', name: 'ArcGIS Fishing Vessels', enabled: true, opacity: 1.0 },
  { id: 'vesselTracks', name: 'Vessel Tracks', enabled: false, opacity: 0.8 },
  { id: 'hotspots', name: 'Intelligence Fishing Hotspots', enabled: true, opacity: 0.7 }
];
export { InteractiveLiveMap };
export default function InteractiveLiveMap({ className }: InteractiveLiveMapProps) {
  const [center, setCenter] = useState({ lat: 39.5, lng: -73.5, zoom: 6 });
  const [layers, setLayers] = useState(layerDefinitions);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [vesselData, setVesselData] = useState<any[]>([]);
  const [selectedVesselId, setSelectedVesselId] = useState<string | undefined>();

  // Global function to show vessel track
  useEffect(() => {
    (window as any).showVesselTrack = (vesselId: string) => {
      console.log(`🛳️ Showing track for vessel: ${vesselId}`);
      setSelectedVesselId(vesselId);
      setLayers(prev => prev.map(layer => 
        layer.id === 'vesselTracks' ? { ...layer, enabled: true } : layer
      ));
    };
  }, []);
  // Fetch home port center from /api/profile.home_center
  useEffect(() => {
    console.log("🏠 Fetching home port center from /api/profile...");
    fetch('/api/profile')
      .then(res => res.json())
      .then(data => {
        if (data.home_center) {
          console.log("✅ Loaded home port center:", data.home_center);
          setCenter({
            lat: data.home_center.lat,
            lng: data.home_center.lng,
            zoom: data.home_center.zoom || 8
          });
        } else {
          console.log("⚠️ No home_center in profile, using Mid-Atlantic default");
        }
      })
      .catch(err => {
        console.error("❌ Failed to fetch profile:", err);
        console.log("Using default center (Mid-Atlantic)");
      });
  }, []);

  const handleLayerToggle = (id: string, enabled: boolean) => {
    console.log(`🔄 Toggling ${id}: ${enabled}`);
    setLayers(prev => prev.map(layer => 
      layer.id === id ? { ...layer, enabled } : layer
    ));
  };

  const handleOpacityChange = (id: string, opacity: number) => {
    console.log(`🎚️ Setting ${id} opacity to ${Math.round(opacity * 100)}%`);
    setLayers(prev => prev.map(layer => 
      layer.id === id ? { ...layer, opacity } : layer
    ));
  };

  const setWmsTime = (time: string) => {
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() - parseInt(time));
    const isoTime = targetDate.toISOString().split('T')[0] + 'T12:00:00Z';
    setCurrentTime(isoTime);
    console.log(`🕒 WMS Time set to: ${isoTime} (${time} days ago)`);
  };

  const handleSharpEdgeToggle = (id: string, enabled: boolean) => {
    console.log(`🔧 Sharp edge toggle for ${id}: ${enabled}`);
  };

  const getLayerProps = (id: string) => {
    const layer = layers.find(l => l.id === id);
    return layer ? { isVisible: layer.enabled, opacity: layer.opacity } : { isVisible: false, opacity: 0.5 };
  };

  return (
    <div className="flex h-screen">
      <EnhancedSidebarControls
        layers={layers}
        onLayerToggle={handleLayerToggle}
        onOpacityChange={handleOpacityChange}
        onTimeChange={setWmsTime}
        onSharpEdgeToggle={handleSharpEdgeToggle}
      />
      <div className="flex-1 relative">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={center.zoom}
          className="w-full h-full"
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          
          {/* Real SST WMS Layer - Rutgers */}
          <WMSOverlayFixed
            url="https://hfr.marine.rutgers.edu/erddap/wms/jplMURSST41/request"
            layers="jplMURSST41:analysed_sst"
            format="image/png"
            transparent={true}
            time={currentTime}
            {...getLayerProps('sst')}
          />
          
          {/* Real Chlorophyll WMS Layer - NOAA CoastWatch */}
          <WMSOverlayFixed
            url="https://coastwatch.pfeg.noaa.gov/erddap/wms/erdVH3chla1day/request"
            layers="erdVH3chla1day:chla"
            format="image/png"
            transparent={true}
            time={currentTime}
            {...getLayerProps('chl')}
          />

          {/* Real GFW Vessel Overlay */}
          <EsriVesselOverlay {...getLayerProps('gfwVessels')} />
          
          {/* Vessel Tracking Overlay */}
          <VesselTrackingOverlay 
            {...getLayerProps('vesselTracks')} 
            selectedVesselId={selectedVesselId}
          />
          
          {/* Intelligence Hotspot Overlay */}
          <IntelligenceHotspotOverlay 
            {...getLayerProps('hotspots')} 
            vesselData={vesselData}
          />

          <TileLoadingVerifier />
        </MapContainer>
        
        {/* Status indicator */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg">
          <div className="text-xs font-medium text-green-600">
            ✅ Live Ocean Data + Real GFW + Intelligence
          </div>
          <div className="text-xs text-gray-600">
            Rutgers SST • NOAA Chlorophyll • ArcGIS Vessels
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import EnhancedMapClient from "./EnhancedMapClient";
import { RealHotspotPanel } from "./RealHotspotPanel";
import FixedLayerControls from "./FixedLayerControls";
import FixedUserAuth from "./FixedUserAuth";
import AutoHotspotStatus from "./AutoHotspotStatus";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface UserProfile {
  homePort?: { lat: number; lng: number; zoom?: number };
  preferences?: {
    defaultLayers?: string[];
    units?: "metric" | "imperial";
  };
}

export default function ProfessionalFishingApp() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile>({});
  const [layers, setLayers] = useState<any>(null);
  const [map, setMap] = useState<L.Map | null>(null);

  // Default center (Mid-Atlantic fishing grounds)
  const defaultCenter = { lat: 39.5, lng: -73.5, zoom: 7 };
  const mapCenter = profile.homePort || defaultCenter;

  useEffect(() => {
    // Load user profile from localStorage or API
    const savedProfile = localStorage.getItem("fishingProfile");
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (error) {
        console.error("Error loading profile:", error);
      }
    }
  }, [user]);

  const handleLayersReady = (mapLayers: any) => {
    setLayers(mapLayers);
  };

  const handleMapReady = (mapInstance: L.Map) => {
    setMap(mapInstance);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
        <FixedUserAuth onLogin={setUser} />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <header className="bg-white shadow-sm border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">🎣</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">🎣 Always Bent Fishing Intelligence</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">Welcome, {user.name || "Captain"}</span>
          <button
            onClick={() => {
              setUser(null);
              localStorage.removeItem("fishingProfile");
            }}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex-1 flex relative">
        <div className="flex-1 relative">
          <EnhancedMapClient
            center={mapCenter}
            onLayersReady={handleLayersReady}
            onMapReady={handleMapReady}
          />
        </div>

        {layers && (
          <div className="absolute top-4 right-4 z-[1000]">
            <FixedLayerControls layers={layers} map={map} />
          </div>
        )}

        <div className="absolute bottom-4 left-4 z-[1000]">
          <Card className="bg-white/95 backdrop-blur-sm px-3 py-2">
            <div className="flex items-center gap-4 text-sm">
              <span className="text-green-600">● Live Data</span>
              <span className="text-gray-600">
                Center: {mapCenter.lat.toFixed(2)}, {mapCenter.lng.toFixed(2)}
              </span>
              <span className="text-gray-600">
                Zoom: {mapCenter.zoom || 7}
              </span>
            </div>
          </Card>
        </div>

        <div className="absolute top-4 left-4 z-[1000]">
          <RealHotspotPanel 
            bounds={map ? {
              north: map.getBounds().getNorth(),
              south: map.getBounds().getSouth(),
              east: map.getBounds().getEast(),
              west: map.getBounds().getWest()
            } : undefined}
          />
        </div>

        <div className="absolute top-4 left-80 z-[1000]">
          <AutoHotspotStatus />
        </div>

        <div className="absolute top-4 left-[500px] z-[1000]">
          <Card className="bg-white/95 backdrop-blur-sm px-3 py-2">
            <div className="text-xs text-gray-600">
              <div>🌡️ Red/Orange: Warmer SST</div>
              <div>🌿 Green: High Chlorophyll</div>
              <div>🗺️ Blue: Depth Contours</div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export { ProfessionalFishingApp };
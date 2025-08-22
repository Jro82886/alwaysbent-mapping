import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Ship, Anchor } from 'lucide-react';

interface Vessel {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  speed?: number;
  course?: number;
  type?: string;
  source?: string;
  timestamp?: string;
}

interface VesselOverlayProps {
  vessels?: Vessel[];
  isVisible: boolean;
  showTracks?: boolean;
  onVesselClick?: (vessel: Vessel) => void;
  bounds?: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

const VesselOverlay: React.FC<VesselOverlayProps> = ({ 
  vessels: propVessels = [],
  isVisible, 
  showTracks = false,
  onVesselClick,
  bounds = { north: 42, south: 32, east: -70, west: -80 }
}) => {
  const [vessels, setVessels] = useState<Vessel[]>(propVessels);
  const [loading, setLoading] = useState(false);

  // Check if recreational vessels are enabled
  const ENABLE_REC = process.env.NEXT_PUBLIC_ENABLE_REC_VESSELS === "true";

  // Use prop vessels if provided, otherwise fetch from API
  useEffect(() => {
    if (propVessels.length > 0) {
      setVessels(propVessels);
    } else if (isVisible) {
      fetchVessels();
      const interval = setInterval(fetchVessels, 60000); // Update every minute
      return () => clearInterval(interval);
    }
  }, [isVisible, propVessels]);

  const loadRecVessels = async () => {
    if (!ENABLE_REC) return []; // Short-circuit if disabled
    
    try {
      const response = await fetch("/api/rec-vessels-recent?hrs=4", { cache: "no-store" });
      if (!response.ok) return [];
      const geoJson = await response.json();
      return Array.isArray(geoJson.features) ? geoJson.features.map((f: any) => ({
        id: `rec_${f.properties.id || Math.random()}`,
        name: f.properties.name || 'Recreational Vessel',
        latitude: f.geometry.coordinates[1],
        longitude: f.geometry.coordinates[0],
        speed: f.properties.speed,
        course: f.properties.course,
        type: 'recreational',
        source: 'AIS Hub',
        timestamp: f.properties.timestamp
      })) : [];
    } catch {
      return [];
    }
  };
  const fetchVessels = async () => {
    setLoading(true);
    try {
      // Load recreational vessels if enabled
      const recVessels = await loadRecVessels();
      
      // Fetch from commercial vessel tracking sources
      const [gfwData, aishubData] = await Promise.allSettled([
        supabase.functions.invoke('global-fishing-watch', {
          body: { bounds }
        }),
        supabase.functions.invoke('aishub-vessels', {
          body: { bounds }
        })
      ]);

      const allVessels: Vessel[] = [...recVessels];
      // Process Global Fishing Watch data
      // Process Global Fishing Watch data
      if (gfwData.status === 'fulfilled' && gfwData.value?.data?.success && gfwData.value.data.data) {
        allVessels.push(...gfwData.value.data.data.map((v: any) => ({
          id: `gfw_${v.id}`,
          name: v.name || 'Fishing Vessel',
          latitude: v.latitude,
          longitude: v.longitude,
          speed: v.speed,
          course: v.course,
          type: 'fishing',
          source: 'Global Fishing Watch',
          timestamp: v.timestamp
        })));
      }

      // Process AISHub data
      if (aishubData.status === 'fulfilled' && aishubData.value?.data?.success && aishubData.value.data.data) {
        allVessels.push(...aishubData.value.data.data.map((v: any) => ({
          id: `ais_${v.id}`,
          name: v.name || 'Unknown Vessel',
          latitude: v.latitude,
          longitude: v.longitude,
          speed: v.speed,
          course: v.course,
          type: v.type || 'commercial',
          source: 'AIS Hub',
          timestamp: v.timestamp
        })));
      }

      // Filter vessels within bounds and remove duplicates
      const filteredVessels = allVessels.filter(v => 
        v.latitude >= bounds.south && v.latitude <= bounds.north &&
        v.longitude >= bounds.west && v.longitude <= bounds.east
      );

      setVessels(filteredVessels);
    } catch (error) {
      console.error('Error fetching vessels:', error);
      // Clear vessels instead of showing fallback data
      setVessels([]);
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible) return null;

  const getVesselIcon = (type?: string) => {
    if (type?.includes('bait') || type?.includes('sardine') || type?.includes('anchovy') || type?.includes('herring') || type?.includes('mackerel')) {
      return <Anchor className="h-3 w-3 text-yellow-300" />;
    }
    if (type?.includes('fishing')) return <Anchor className="h-3 w-3 text-white" />;
    return <Ship className="h-3 w-3 text-white" />;
  };

  const getVesselColor = (type?: string, source?: string, speed?: number) => {
    // Highlight baitfish vessels prominently
    if (type?.includes('bait') || type?.includes('sardine') || type?.includes('anchovy') || type?.includes('herring') || type?.includes('mackerel')) {
      return speed && speed < 3 ? 'bg-yellow-400 animate-pulse' : 'bg-yellow-500'; // Pulse if actively fishing
    }
    if (source === 'Global Fishing Watch') return 'bg-orange-500';
    if (type?.includes('fishing')) return 'bg-red-500';
    if (type?.includes('cargo') || type?.includes('commercial')) return 'bg-blue-500';
    if (type?.includes('research')) return 'bg-green-500';
    return 'bg-gray-500';
  };
  return (
    <div className="absolute inset-0 pointer-events-none">
      {vessels.map((vessel) => {
        // Convert lat/lng to screen coordinates
        const x = ((vessel.longitude - bounds.west) / (bounds.east - bounds.west)) * 100;
        const y = ((bounds.north - vessel.latitude) / (bounds.north - bounds.south)) * 100;
        
        return (
          <div
            key={vessel.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer hover:scale-110 transition-transform"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: `translate(-50%, -50%) rotate(${vessel.course || 0}deg)`
            }}
            onClick={() => onVesselClick?.(vessel)}
          >
            <div className="relative">
              <div 
                className={`w-4 h-4 rounded-full ${getVesselColor(vessel.type, vessel.source, vessel.speed)} border-2 border-white shadow-lg flex items-center justify-center`}
              >
                {getVesselIcon(vessel.type)}
              </div>
              <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs text-white bg-black bg-opacity-75 px-1 rounded whitespace-nowrap">
                {vessel.name}
              </div>
              {vessel.speed && vessel.speed > 0 && (
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-white bg-blue-600 bg-opacity-75 px-1 rounded">
                  {vessel.speed.toFixed(1)} kts
                </div>
              )}
            </div>
          </div>
        );
      })}
      
      {loading && (
        <div className="absolute top-4 left-4 bg-blue-600/80 text-white px-2 py-1 rounded text-xs">
          Loading vessels from {vessels.length > 0 ? 'real' : 'multiple'} sources...
        </div>
      )}
      
      {vessels.length > 0 && (
        <div className="absolute bottom-4 left-4 bg-black/60 text-white p-2 rounded text-xs">
          <div className="font-bold mb-1">Vessels ({vessels.length})</div>
          <div className="text-yellow-400">● Baitfish Vessels (pulsing = fishing)</div>
          <div className="text-orange-400">● Global Fishing Watch</div>
          <div className="text-blue-400">● AIS Hub Commercial</div>
          <div className="text-green-400">● Research Vessels</div>
        </div>
      )}
    </div>
  );
};

export default VesselOverlay;
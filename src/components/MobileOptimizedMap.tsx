import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useIsMobile } from '@/hooks/use-mobile';

interface MobileMapProps {
  center: [number, number];
  zoom: number;
  onMapReady?: (map: L.Map) => void;
  onLocationFound?: (lat: number, lng: number) => void;
  children?: React.ReactNode;
}

export const MobileOptimizedMap: React.FC<MobileMapProps> = ({
  center,
  zoom,
  onMapReady,
  onLocationFound,
  children
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const isMobile = useIsMobile();
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Mobile-optimized map configuration
    const map = L.map(mapRef.current, {
      center,
      zoom,
      zoomControl: false, // Custom zoom controls for mobile
      attributionControl: false,
      tap: isMobile,
      touchZoom: isMobile,
      bounceAtZoomLimits: false,
      maxBoundsViscosity: 1.0
    });

    // Add custom zoom control for mobile
    if (isMobile) {
      const zoomControl = L.control.zoom({
        position: 'bottomright'
      });
      zoomControl.addTo(map);
      
      // Style zoom buttons for touch
      setTimeout(() => {
        const zoomButtons = document.querySelectorAll('.leaflet-control-zoom a');
        zoomButtons.forEach(button => {
          (button as HTMLElement).style.width = '44px';
          (button as HTMLElement).style.height = '44px';
          (button as HTMLElement).style.lineHeight = '44px';
          (button as HTMLElement).style.fontSize = '18px';
        });
      }, 100);
    }

    // Ocean basemap
    L.tileLayer('https://services.arcgisonline.com/arcgis/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Esri, GEBCO, NOAA, National Geographic, Garmin, HERE',
      maxZoom: 16
    }).addTo(map);

    // Mobile-specific map behaviors
    if (isMobile) {
      // Disable scroll wheel zoom on mobile
      map.scrollWheelZoom.disable();
      
      // Add double-tap to zoom
      map.on('dblclick', (e) => {
        map.setZoomAround(e.latlng, map.getZoom() + 1);
      });
      
      // Prevent context menu on long press
      map.getContainer().addEventListener('contextmenu', (e) => {
        e.preventDefault();
      });
    }

    // GPS location tracking
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const newLocation: [number, number] = [lat, lng];
          
          setUserLocation(newLocation);
          onLocationFound?.(lat, lng);
          
          // Update user marker
          if (userLocationMarker) {
            userLocationMarker.setLatLng(newLocation);
          } else {
            userLocationMarker = L.circleMarker(newLocation, {
              radius: 8,
              fillColor: '#3b82f6',
              color: '#ffffff',
              weight: 2,
              opacity: 1,
              fillOpacity: 0.8
            }).addTo(map);
          }
        },
        (error) => console.warn('GPS error:', error),
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }

    let userLocationMarker: L.CircleMarker | null = null;
    mapInstanceRef.current = map;
    onMapReady?.(map);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [center, zoom, isMobile, onMapReady, onLocationFound]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mapRef}
        className="w-full h-full"
        style={{
          touchAction: isMobile ? 'pan-x pan-y' : 'auto'
        }}
      />
      
      {/* Mobile-specific overlays */}
      {isMobile && (
        <div className="absolute top-4 left-4 z-10">
          <div className="bg-black/70 text-white px-3 py-2 rounded-lg text-sm">
            {userLocation ? (
              <span className="text-green-400">📍 GPS Active</span>
            ) : (
              <span className="text-yellow-400">📍 Locating...</span>
            )}
          </div>
        </div>
      )}
      
      {children}
    </div>
  );
};
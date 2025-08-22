import React, { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { normalizeLocation, hasValidCoordinates, formatCoordinates } from '@/utils/locationUtils';

interface UserLocationOverlayProps {
  isVisible: boolean;
}

const UserLocationOverlay: React.FC<UserLocationOverlayProps> = ({
  isVisible
}) => {
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isVisible && !userLocation) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const location = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            };
            
            // Validate coordinates before setting
            if (hasValidCoordinates(location)) {
              setUserLocation(location);
              setError(null);
            } else {
              setError('Invalid location coordinates received');
            }
          },
          (err) => {
            setError('Location access denied or unavailable');
            console.warn('Geolocation error:', err);
          },
          {
            timeout: 10000,
            enableHighAccuracy: true,
            maximumAge: 300000
          }
        );
      } else {
        setError('Geolocation not supported by this browser');
      }
    }
  }, [isVisible, userLocation]);

  if (!isVisible || !hasValidCoordinates(userLocation)) return null;

  return (
    <div 
      className="absolute z-50 pointer-events-none"
      style={{
        left: '50%',
        top: '50%',
        transform: 'translate(-50%, -50%)'
      }}
    >
      <div className="relative">
        <MapPin className="h-8 w-8 text-blue-500 drop-shadow-lg animate-pulse" />
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
          Your Location: {formatCoordinates(userLocation)}
        </div>
      </div>
    </div>
  );
};

export default UserLocationOverlay;
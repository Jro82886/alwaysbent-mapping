import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Navigation, MapPin, ExternalLink, X, Compass, Clock, Waves } from 'lucide-react';

interface NavigationHandoffProps {
  destination: { lat: number; lng: number; score?: number };
  onClose: () => void;
}

export const NavigationHandoff: React.FC<NavigationHandoffProps> = ({ destination, onClose }) => {
  const [selectedApp, setSelectedApp] = useState<string>('');

  const navigationApps = [
    { id: 'google', name: 'Google Maps', icon: '🗺️' },
    { id: 'apple', name: 'Apple Maps', icon: '🍎' },
    { id: 'waze', name: 'Waze', icon: '🚗' },
    { id: 'navionics', name: 'Navionics', icon: '⚓' },
    { id: 'garmin', name: 'Garmin ActiveCaptain', icon: '🧭' }
  ];

  const generateNavigationUrl = (app: string) => {
    const { lat, lng } = destination;
    
    switch (app) {
      case 'google':
        return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      case 'apple':
        return `http://maps.apple.com/?daddr=${lat},${lng}`;
      case 'waze':
        return `https://waze.com/ul?ll=${lat}%2C${lng}&navigate=yes`;
      case 'navionics':
        return `navionics://coordinate/${lat}/${lng}`;
      case 'garmin':
        return `activecaptain://waypoint?lat=${lat}&lon=${lng}`;
      default:
        return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    }
  };

  const handleNavigate = (app: string) => {
    const url = generateNavigationUrl(app);
    window.open(url, '_blank');
    onClose();
  };

  // Mock data for demonstration
  const estimatedTime = '25 min';
  const distance = '12.3 nm';
  const conditions = 'Moderate seas, 2-3ft';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="w-full max-w-md mx-4 bg-slate-900 border-blue-500/30 text-white">
        <div className="p-4 border-b border-blue-500/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Navigation className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-semibold">Navigate to Hotspot</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Destination Info */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-blue-400" />
                <span className="text-sm font-medium">Destination</span>
              </div>
              {destination.score && (
                <Badge variant="outline" className="text-yellow-400 border-yellow-400">
                  Score: {destination.score.toFixed(1)}
                </Badge>
              )}
            </div>
            <div className="text-sm text-slate-300">
              {destination.lat.toFixed(6)}, {destination.lng.toFixed(6)}
            </div>
          </div>

          {/* Trip Info */}
          <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-700">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Clock className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-sm font-medium">{estimatedTime}</div>
              <div className="text-xs text-slate-400">ETA</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Compass className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-sm font-medium">{distance}</div>
              <div className="text-xs text-slate-400">Distance</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Waves className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-sm font-medium">2-3ft</div>
              <div className="text-xs text-slate-400">Seas</div>
            </div>
          </div>

          {/* Navigation Apps */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium">Choose Navigation App</h3>
            <div className="space-y-2">
              {navigationApps.map((app) => (
                <Button
                  key={app.id}
                  variant="outline"
                  className="w-full justify-start border-slate-600 hover:bg-slate-800"
                  onClick={() => handleNavigate(app.id)}
                >
                  <span className="mr-3 text-lg">{app.icon}</span>
                  <span>{app.name}</span>
                  <ExternalLink className="w-4 h-4 ml-auto" />
                </Button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="pt-3 border-t border-slate-700">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                className="border-slate-600"
                onClick={() => {
                  navigator.clipboard.writeText(`${destination.lat}, ${destination.lng}`);
                }}
              >
                Copy Coordinates
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-slate-600"
                onClick={() => handleNavigate('google')}
              >
                Quick Navigate
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
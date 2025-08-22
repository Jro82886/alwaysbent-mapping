import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { User, Ship } from 'lucide-react';

interface UserAuthProps {
  onAuthChange: (user: any) => void;
  userLocationEnabled: boolean;
  onToggleUserLocation: () => void;
}

const UserAuth: React.FC<UserAuthProps> = ({ onAuthChange, userLocationEnabled, onToggleUserLocation }) => {
  const [name, setName] = useState('');
  const [boatName, setBoatName] = useState('');
  const [email, setEmail] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [locationError, setLocationError] = useState<string>('');

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserLocation(location);
        setLocationError('');
      },
      (error) => {
        setLocationError('Location access denied');
        console.error('Geolocation error:', error);
      }
    );
  };

  const handleSignIn = () => {
    if (name && boatName && email) {
      const user = { 
        id: Date.now().toString(),
        name,
        boatName,
        email, 
        authenticated: true,
        location: userLocation
      };
      setIsAuthenticated(true);
      setShowAuthForm(false);
      onAuthChange(user);
      
      // Automatically enable location tracking after sign in
      if (!userLocationEnabled) {
        onToggleUserLocation();
      }
      
      // Automatically get current location after sign in
      getCurrentLocation();
    }
  };

  const handleSignOut = () => {
    setIsAuthenticated(false);
    setName('');
    setBoatName('');
    setEmail('');
    setUserLocation(null);
    setLocationError('');
    onAuthChange(null);
  };

  return (
    <Card className="w-80 bg-slate-800/90 border-slate-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-white text-lg flex items-center gap-2">
          <User className="h-5 w-5" />
          User Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isAuthenticated && !showAuthForm && (
          <Button 
            onClick={() => setShowAuthForm(true)}
            className="w-full"
            variant="outline"
          >
            Sign In / Register
          </Button>
        )}

        {showAuthForm && !isAuthenticated && (
          <form onSubmit={(e) => { e.preventDefault(); handleSignIn(); }} className="space-y-3">
            <div>
              <Label className="text-slate-300 flex items-center gap-2">
                <User className="h-4 w-4" />
                Your Name
              </Label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
                placeholder="Enter your name"
                required
              />
            </div>
            <div>
              <Label className="text-slate-300 flex items-center gap-2">
                <Ship className="h-4 w-4" />
                Boat Name
              </Label>
              <Input
                type="text"
                value={boatName}
                onChange={(e) => setBoatName(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
                placeholder="Enter your boat name"
                required
              />
            </div>
            <div>
              <Label className="text-slate-300">Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
                placeholder="Enter email"
                required
              />
            </div>
            <div className="flex gap-2">
              <Button 
                type="submit"
                className="flex-1"
                disabled={!name || !boatName || !email}
              >
                Sign In
              </Button>
              <Button 
                type="button"
                onClick={() => setShowAuthForm(false)} 
                variant="outline" 
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {isAuthenticated && (
          <div className="space-y-3 p-3 bg-slate-700/50 rounded-lg">
            <div className="flex items-center gap-2 text-green-400">
              <User className="h-4 w-4" />
              <span className="font-medium">{name}</span>
            </div>
            <div className="flex items-center gap-2 text-blue-400">
              <Ship className="h-4 w-4" />
              <span className="font-medium">{boatName}</span>
            </div>
            <div className="text-xs text-slate-300">{email}</div>
            <Button onClick={handleSignOut} variant="outline" size="sm" className="w-full">
              Sign Out
            </Button>
          </div>
        )}

        <div className="pt-3 border-t border-slate-600">
          <div className="flex items-center justify-between mb-3">
            <Label className="text-slate-300">📍 User Location</Label>
            <Switch 
              checked={userLocationEnabled} 
              onCheckedChange={onToggleUserLocation}
            />
          </div>

          {userLocationEnabled && (
            <div className="space-y-2 ml-4">
              <Button 
                onClick={getCurrentLocation}
                size="sm"
                variant="outline"
                className="w-full"
              >
                Get Current Location
              </Button>
              {userLocation && (
                <div className="text-xs text-green-400 p-2 bg-slate-700 rounded">
                  Location: {userLocation?.lat?.toFixed(4) || 'N/A'}, {userLocation?.lng?.toFixed(4) || 'N/A'}
                </div>
              )}
              {locationError && (
                <div className="text-xs text-red-400 p-2 bg-slate-700 rounded">
                  {locationError}
                </div>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserAuth;
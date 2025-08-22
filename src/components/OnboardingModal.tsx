import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (homePort: string, coords: [number, number]) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onComplete
}) => {
  const [homePort, setHomePort] = useState('');
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!homePort.trim()) return;

    setIsGeocoding(true);
    setError(null);

    try {
      // Use ArcGIS World Geocoding Service
      const geocodeUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates`;
      const params = new URLSearchParams({
        f: 'json',
        singleLine: homePort,
        category: 'Address,POI',
        outFields: 'Addr_type,Type,Score,Match_addr',
        maxLocations: '1'
      });

      const response = await fetch(`${geocodeUrl}?${params}`);
      const data = await response.json();

      if (data.candidates && data.candidates.length > 0) {
        const candidate = data.candidates[0];
        const coords: [number, number] = [candidate.location.x, candidate.location.y];
        
        // Save to user profile
        const { error: saveError } = await supabase.functions.invoke('user-profile', {
          body: {
            action: 'update',
            home_port: homePort,
            home_port_coords: coords
          }
        });

        if (saveError) {
          console.error('Error saving profile:', saveError);
          setError('Failed to save profile. Please try again.');
        } else {
          onComplete(homePort, coords);
        }
      } else {
        setError('Location not found. Please try a different port name.');
      }
    } catch (err) {
      console.error('Geocoding error:', err);
      setError('Failed to find location. Please check your connection.');
    } finally {
      setIsGeocoding(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md bg-gray-900 border-gray-700 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-blue-400" />
            Welcome to Always Bent Fishing Intelligence
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="homePort" className="text-gray-300">
              What's your boat's home fishing port?
            </Label>
            <Input
              id="homePort"
              value={homePort}
              onChange={(e) => setHomePort(e.target.value)}
              placeholder="e.g., Montauk Harbor, NY"
              className="bg-gray-800 border-gray-600 text-white"
              disabled={isGeocoding}
            />
            <p className="text-xs text-gray-400">
              We'll center the map on your area and enable relevant data layers.
            </p>
          </div>

          {error && (
            <div className="text-red-400 text-sm">{error}</div>
          )}

          <Button 
            type="submit" 
            className="w-full" 
            disabled={!homePort.trim() || isGeocoding}
          >
            {isGeocoding ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Finding Location...
              </>
            ) : (
              'Get Started'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
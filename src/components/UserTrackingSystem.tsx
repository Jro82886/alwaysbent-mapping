import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useGPS } from './GPSLocationService';
import { callFnSafe } from '@/lib/callFn';
import { Users, MessageSquare, Navigation, Eye, EyeOff } from 'lucide-react';

interface UserTrack {
  id: string;
  lat: number;
  lng: number;
  timestamp: number;
  type: 'recreational' | 'commercial';
  vessel_name?: string;
  activity?: string;
}

interface UserTrackingSystemProps {
  map: L.Map | null;
  onClose: () => void;
}

export const UserTrackingSystem: React.FC<UserTrackingSystemProps> = ({
  map,
  onClose
}) => {
  const { location, isTracking, startTracking, stopTracking } = useGPS();
  const [userTracks, setUserTracks] = useState<UserTrack[]>([]);
  const [showOtherUsers, setShowOtherUsers] = useState(true);
  const [userType, setUserType] = useState<'recreational' | 'commercial'>('recreational');
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');

  // Load nearby user tracks when GPS is enabled
  useEffect(() => {
    if (location && showOtherUsers) {
      loadNearbyUsers();
    }
  }, [location, showOtherUsers]);

  const loadNearbyUsers = async () => {
    if (!location) return;

    try {
      const tracks = await callFnSafe('vessel-tracking-enhanced', {
        bbox: [
          location.lng - 0.1,
          location.lat - 0.1,
          location.lng + 0.1,
          location.lat + 0.1
        ],
        vessel_type: 'all',
        include_user_tracks: true
      });

      if (tracks?.vessels) {
        setUserTracks(tracks.vessels.map((v: any) => ({
          id: v.id || Math.random().toString(),
          lat: v.lat,
          lng: v.lng,
          timestamp: Date.now(),
          type: v.vessel_type || 'recreational',
          vessel_name: v.name,
          activity: v.activity
        })));
      }
    } catch (error) {
      console.error('Failed to load user tracks:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !location) return;

    try {
      await callFnSafe('user-chat', {
        message: newMessage,
        lat: location.lat,
        lng: location.lng,
        user_type: userType
      });

      setMessages(prev => [...prev, {
        id: Date.now(),
        message: newMessage,
        timestamp: Date.now(),
        user_type: userType,
        lat: location.lat,
        lng: location.lng
      }]);

      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const toggleUserVisibility = () => {
    setShowOtherUsers(!showOtherUsers);
    if (!showOtherUsers) {
      setUserTracks([]);
    }
  };

  return (
    <Card className="absolute top-4 left-4 w-80 max-h-96 overflow-y-auto z-[1001] bg-white/95 backdrop-blur">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="w-5 h-5" />
            User Tracking
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* GPS Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4" />
            <span className="text-sm">GPS Tracking</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isTracking ? 'default' : 'secondary'}>
              {isTracking ? 'Active' : 'Inactive'}
            </Badge>
            <Button
              size="sm"
              variant="outline"
              onClick={isTracking ? stopTracking : startTracking}
            >
              {isTracking ? 'Stop' : 'Start'}
            </Button>
          </div>
        </div>

        {/* User Type Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">User Type</label>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={userType === 'recreational' ? 'default' : 'outline'}
              onClick={() => setUserType('recreational')}
            >
              Recreational
            </Button>
            <Button
              size="sm"
              variant={userType === 'commercial' ? 'default' : 'outline'}
              onClick={() => setUserType('commercial')}
            >
              Commercial
            </Button>
          </div>
        </div>

        {/* Show/Hide Other Users */}
        <div className="flex items-center justify-between">
          <span className="text-sm">Show Other Users</span>
          <Button
            size="sm"
            variant="outline"
            onClick={toggleUserVisibility}
          >
            {showOtherUsers ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </Button>
        </div>

        {/* Nearby Users */}
        {showOtherUsers && location && (
          <div>
            <h4 className="text-sm font-medium mb-2">Nearby Users ({userTracks.length})</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {userTracks.map((track) => (
                <div key={track.id} className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium">{track.vessel_name || 'Anonymous'}</div>
                    <div className="text-gray-600">{track.type} • {track.activity}</div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {Math.round(
                      Math.sqrt(
                        Math.pow(track.lat - location.lat, 2) + 
                        Math.pow(track.lng - location.lng, 2)
                      ) * 111000
                    )}m
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Messages */}
        {location && (
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Quick Message
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Share location update..."
                className="flex-1 text-xs p-2 border rounded"
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
              />
              <Button size="sm" onClick={sendMessage}>
                Send
              </Button>
            </div>
          </div>
        )}

        {/* Location Info */}
        {location && (
          <div className="text-xs text-gray-600 pt-2 border-t">
            <div>Current: {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°</div>
            <div>Accuracy: ±{location.accuracy?.toFixed(0)}m</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
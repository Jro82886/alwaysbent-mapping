import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, Clock, Users } from 'lucide-react';

interface UserTrackingProps {
  currentUser: any;
  onToggleUserLocations: () => void;
  userLocationsEnabled: boolean;
}

const UserTracking: React.FC<UserTrackingProps> = ({ 
  currentUser, 
  onToggleUserLocations,
  userLocationsEnabled 
}) => {
  const [timeRange, setTimeRange] = useState('1h');
  const [searchUser, setSearchUser] = useState('');
  const [userTracks, setUserTracks] = useState<any[]>([]);

  useEffect(() => {
    if (currentUser?.location) {
      // Store user location with timestamp
      const trackPoint = {
        userId: currentUser.id,
        userName: currentUser.name,
        location: currentUser.location,
        timestamp: new Date().toISOString()
      };
      
      const stored = localStorage.getItem('userTracks') || '[]';
      const tracks = JSON.parse(stored);
      tracks.push(trackPoint);
      
      // Keep only last 100 points per user
      const filtered = tracks.slice(-100);
      localStorage.setItem('userTracks', JSON.stringify(filtered));
      setUserTracks(filtered);
    }
  }, [currentUser]);

  const getFilteredTracks = () => {
    const now = new Date();
    const timeMs = {
      '1h': 60 * 60 * 1000,
      '6h': 6 * 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000
    }[timeRange] || 60 * 60 * 1000;
    
    return userTracks.filter(track => {
      const trackTime = new Date(track.timestamp);
      const isInTimeRange = (now.getTime() - trackTime.getTime()) <= timeMs;
      const matchesSearch = !searchUser || 
        track.userName.toLowerCase().includes(searchUser.toLowerCase());
      return isInTimeRange && matchesSearch;
    });
  };

  return (
    <Card className="bg-slate-800 text-white border-slate-700 w-64">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          User Tracking
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          onClick={onToggleUserLocations}
          size="sm"
          variant={userLocationsEnabled ? "default" : "outline"}
          className="w-full text-xs"
        >
          <Users className="w-3 h-3 mr-1" />
          {userLocationsEnabled ? 'Hide' : 'Show'} User Locations
        </Button>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="h-7 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1h">Last Hour</SelectItem>
                <SelectItem value="6h">Last 6 Hours</SelectItem>
                <SelectItem value="24h">Last 24 Hours</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Input
            placeholder="Search users..."
            value={searchUser}
            onChange={(e) => setSearchUser(e.target.value)}
            className="h-7 text-xs"
          />
        </div>
        
        <div className="text-xs text-slate-400">
          Found {getFilteredTracks().length} track points
        </div>
        
        <div className="max-h-32 overflow-y-auto space-y-1">
          {getFilteredTracks().slice(0, 5).map((track, i) => (
            <div key={i} className="text-xs p-2 bg-slate-700 rounded">
              <div className="font-medium">{track.userName}</div>
              <div className="text-slate-400">
                {new Date(track.timestamp).toLocaleTimeString()}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default UserTracking;
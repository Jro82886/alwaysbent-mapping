import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Fish, MapPin, Thermometer, Wind, Waves } from 'lucide-react';

interface FishingSpot {
  id: number;
  name: string;
  lat: number;
  lng: number;
  score: number;
  temp: number;
  windSpeed: number;
  waveHeight: number;
}

const SimpleFishingDashboard: React.FC = () => {
  const [spots] = useState<FishingSpot[]>([
    {
      id: 1,
      name: "Point Judith",
      lat: 41.3694,
      lng: -71.4826,
      score: 85,
      temp: 68,
      windSpeed: 12,
      waveHeight: 2.5
    },
    {
      id: 2,
      name: "Block Island",
      lat: 41.1677,
      lng: -71.5811,
      score: 92,
      temp: 70,
      windSpeed: 8,
      waveHeight: 1.8
    },
    {
      id: 3,
      name: "Montauk Point",
      lat: 41.0717,
      lng: -71.8571,
      score: 78,
      temp: 66,
      windSpeed: 15,
      waveHeight: 3.2
    }
  ]);

  const [newCatch, setNewCatch] = useState({
    species: '',
    weight: '',
    location: ''
  });

  const [catches, setCatches] = useState([
    { id: 1, species: 'Striped Bass', weight: '12 lbs', location: 'Point Judith', time: '2 hours ago' },
    { id: 2, species: 'Fluke', weight: '3.5 lbs', location: 'Block Island', time: '4 hours ago' }
  ]);

  const addCatch = () => {
    if (newCatch.species && newCatch.weight && newCatch.location) {
      setCatches([
        { 
          id: catches.length + 1, 
          ...newCatch, 
          time: 'Just now' 
        },
        ...catches
      ]);
      setNewCatch({ species: '', weight: '', location: '' });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'bg-green-500';
    if (score >= 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-blue-50 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-blue-900 mb-6 flex items-center gap-2">
          <Fish className="h-8 w-8" />
          Always Bent Fishing Intelligence
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Fishing Spots */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Top Fishing Spots
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {spots.map((spot) => (
                  <div key={spot.id} className="border rounded-lg p-4 bg-white">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-lg">{spot.name}</h3>
                      <Badge className={`text-white ${getScoreColor(spot.score)}`}>
                        Score: {spot.score}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Thermometer className="h-4 w-4 text-orange-500" />
                        {spot.temp}°F
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind className="h-4 w-4 text-blue-500" />
                        {spot.windSpeed} mph
                      </div>
                      <div className="flex items-center gap-1">
                        <Waves className="h-4 w-4 text-cyan-500" />
                        {spot.waveHeight} ft
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Catches */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Catches</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 mb-4">
                {catches.map((catch_) => (
                  <div key={catch_.id} className="border rounded-lg p-3 bg-white">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">{catch_.species}</p>
                        <p className="text-sm text-gray-600">{catch_.weight} • {catch_.location}</p>
                      </div>
                      <span className="text-xs text-gray-500">{catch_.time}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add New Catch */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-3">Log New Catch</h4>
                <div className="space-y-2">
                  <Input
                    placeholder="Species (e.g., Striped Bass)"
                    value={newCatch.species}
                    onChange={(e) => setNewCatch({...newCatch, species: e.target.value})}
                  />
                  <Input
                    placeholder="Weight (e.g., 5 lbs)"
                    value={newCatch.weight}
                    onChange={(e) => setNewCatch({...newCatch, weight: e.target.value})}
                  />
                  <Input
                    placeholder="Location"
                    value={newCatch.location}
                    onChange={(e) => setNewCatch({...newCatch, location: e.target.value})}
                  />
                  <Button onClick={addCatch} className="w-full">
                    Log Catch
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SimpleFishingDashboard;
export { SimpleFishingDashboard };
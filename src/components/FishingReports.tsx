import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Fish, MapPin, Clock, User, Star } from 'lucide-react';

interface FishingReport {
  id: string;
  user: string;
  species: string;
  location: { lat: number; lng: number };
  locationName: string;
  timestamp: Date;
  rating: number;
  conditions: string;
  bait: string;
  depth: string;
  size?: string;
  notes?: string;
}

const FishingReports = () => {
  const [reports] = useState<FishingReport[]>([
    {
      id: '1',
      user: 'CaptainMike',
      species: 'Bluefin Tuna',
      location: { lat: 40.7128, lng: -74.0060 },
      locationName: 'Canyon Edge',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      rating: 5,
      conditions: 'Excellent',
      bait: 'Live Bunker',
      depth: '180ft',
      size: '65lbs',
      notes: 'Great action on the troll. Water temp perfect at 68°F.'
    },
    {
      id: '2',
      user: 'FishingFan22',
      species: 'Striped Bass',
      location: { lat: 40.6892, lng: -74.0445 },
      locationName: 'Raritan Bay',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      rating: 4,
      conditions: 'Good',
      bait: 'Clams',
      depth: '25ft',
      size: '28in',
      notes: 'Steady bite on incoming tide.'
    },
    {
      id: '3',
      user: 'DeepSeaAngler',
      species: 'Yellowfin Tuna',
      location: { lat: 40.7589, lng: -73.9851 },
      locationName: 'Hudson Canyon',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
      rating: 5,
      conditions: 'Excellent',
      bait: 'Cedar Plug',
      depth: '220ft',
      size: '45lbs',
      notes: 'Birds working, great marks on sonar.'
    },
    {
      id: '4',
      user: 'BayFisher',
      species: 'Fluke',
      location: { lat: 40.7282, lng: -73.9942 },
      locationName: 'Sandy Hook',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000),
      rating: 3,
      conditions: 'Fair',
      bait: 'Squid Strip',
      depth: '15ft',
      size: '18in',
      notes: 'Slow pick but consistent.'
    }
  ]);

  const formatTimeAgo = (timestamp: Date) => {
    const hours = Math.floor((Date.now() - timestamp.getTime()) / (1000 * 60 * 60));
    return `${hours}h ago`;
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 5) return 'text-green-400';
    if (rating >= 4) return 'text-yellow-400';
    return 'text-orange-400';
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Fish className="h-5 w-5 text-blue-400" />
          Recent Fishing Reports
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 max-h-96 overflow-y-auto">
        {reports.map(report => (
          <div key={report.id} className="bg-slate-700/50 rounded-lg p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-white font-semibold">{report.species}</span>
                  <Badge variant="outline" className="text-xs">
                    {report.size}
                  </Badge>
                </div>
                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <User className="h-3 w-3" />
                  <span>{report.user}</span>
                  <Clock className="h-3 w-3 ml-2" />
                  <span>{formatTimeAgo(report.timestamp)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-3 w-3 ${
                      i < report.rating ? getRatingColor(report.rating) : 'text-slate-600'
                    }`}
                    fill={i < report.rating ? 'currentColor' : 'none'}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-300 text-sm">
              <MapPin className="h-3 w-3" />
              <span>{report.locationName}</span>
              <span className="text-slate-500">•</span>
              <span>{report.depth}</span>
              <span className="text-slate-500">•</span>
              <span>{report.bait}</span>
            </div>

            {report.notes && (
              <p className="text-slate-300 text-sm italic">"{report.notes}"</p>
            )}

            <div className="flex items-center justify-between">
              <Badge className={`text-xs ${
                report.conditions === 'Excellent' ? 'bg-green-600' :
                report.conditions === 'Good' ? 'bg-blue-600' : 'bg-yellow-600'
              }`}>
                {report.conditions}
              </Badge>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-blue-400 hover:text-blue-300 text-xs"
              >
                View Location
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default FishingReports;
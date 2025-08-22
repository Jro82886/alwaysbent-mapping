import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp, Fish, MapPin, Calendar, Clock } from 'lucide-react';
import HotspotsAnalyticsPanel from '@/components/HotspotsAnalyticsPanel';

const EnhancedAnalytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState('30d');

  const stats = {
    totalTrips: 24,
    totalCatches: 156,
    successRate: 78,
    avgTripDuration: 6.5,
    bestSpot: 'Block Island',
    bestSpecies: 'Striped Bass'
  };

  const recentActivity = [
    { date: '2024-01-15', trips: 3, catches: 12, duration: 8 },
    { date: '2024-01-14', trips: 2, catches: 8, duration: 6 },
    { date: '2024-01-13', trips: 1, catches: 5, duration: 4 },
    { date: '2024-01-12', trips: 2, catches: 15, duration: 9 },
    { date: '2024-01-11', trips: 1, catches: 3, duration: 5 }
  ];

  const topSpots = [
    { name: 'Block Island', catches: 45, successRate: 85, avgSize: '4.2 lbs' },
    { name: 'Point Judith', catches: 38, successRate: 72, avgSize: '3.8 lbs' },
    { name: 'Montauk Point', catches: 32, successRate: 68, avgSize: '5.1 lbs' },
    { name: 'Cape Cod Bay', catches: 28, successRate: 75, avgSize: '3.5 lbs' }
  ];

  const speciesData = [
    { species: 'Striped Bass', count: 68, percentage: 44 },
    { species: 'Fluke', count: 42, percentage: 27 },
    { species: 'Black Sea Bass', count: 28, percentage: 18 },
    { species: 'Scup', count: 18, percentage: 11 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6" />
          Fishing Analytics
        </h2>
        <div className="flex gap-2">
          {['7d', '30d', '90d', '1y'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 rounded text-sm ${
                timeRange === range 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Key Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalTrips}</div>
            <div className="text-sm text-gray-600">Total Trips</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.totalCatches}</div>
            <div className="text-sm text-gray-600">Total Catches</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.successRate}%</div>
            <div className="text-sm text-gray-600">Success Rate</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.avgTripDuration}h</div>
            <div className="text-sm text-gray-600">Avg Duration</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-lg font-bold text-cyan-600">{stats.bestSpot}</div>
            <div className="text-sm text-gray-600">Best Spot</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-lg font-bold text-red-600">{stats.bestSpecies}</div>
            <div className="text-sm text-gray-600">Top Species</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="hotspots" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="hotspots">Hotspots</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          <TabsTrigger value="spots">Top Spots</TabsTrigger>
          <TabsTrigger value="species">Species Data</TabsTrigger>
        </TabsList>

        <TabsContent value="hotspots" className="space-y-4">
          <HotspotsAnalyticsPanel />
        </TabsContent>

        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentActivity.map((day, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="text-sm font-medium">{day.date}</div>
                      <Badge variant="outline">{day.trips} trips</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Fish className="w-4 h-4" />
                        {day.catches} catches
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {day.duration}h
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="spots" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Top Fishing Spots
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topSpots.map((spot, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <div className="font-medium">{spot.name}</div>
                      <div className="text-sm text-gray-600">{spot.catches} catches</div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <Badge className={`${spot.successRate >= 80 ? 'bg-green-500' : spot.successRate >= 70 ? 'bg-yellow-500' : 'bg-red-500'} text-white`}>
                        {spot.successRate}% success
                      </Badge>
                      <span className="text-gray-600">Avg: {spot.avgSize}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="species" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Fish className="w-5 h-5" />
                Species Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {speciesData.map((species, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{species.species}</span>
                      <span className="text-sm text-gray-600">{species.count} catches ({species.percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${species.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedAnalytics;
export { EnhancedAnalytics };
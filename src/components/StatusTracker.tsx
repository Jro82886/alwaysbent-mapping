import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Play, Square, CheckCircle } from 'lucide-react';

type Status = 'planned' | 'active' | 'completed';

interface Trip {
  id: string;
  name: string;
  status: Status;
  startTime?: Date;
  endTime?: Date;
}

export const StatusTracker: React.FC = () => {
  const [trips, setTrips] = useState<Trip[]>([
    { id: '1', name: 'Morning Bass Run', status: 'planned' },
    { id: '2', name: 'Block Island Trip', status: 'active', startTime: new Date(Date.now() - 3600000) }
  ]);

  const updateStatus = (id: string, newStatus: Status) => {
    setTrips(trips.map(trip => {
      if (trip.id === id) {
        const updates: Partial<Trip> = { status: newStatus };
        if (newStatus === 'active') updates.startTime = new Date();
        if (newStatus === 'completed') updates.endTime = new Date();
        return { ...trip, ...updates };
      }
      return trip;
    }));
  };

  const getStatusIcon = (status: Status) => {
    switch (status) {
      case 'planned': return <Square className="h-4 w-4" />;
      case 'active': return <Play className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'planned': return 'secondary';
      case 'active': return 'default';
      case 'completed': return 'outline';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trip Status Tracker</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {trips.map((trip) => (
            <div key={trip.id} className="flex items-center justify-between p-3 border rounded">
              <div className="flex items-center space-x-3">
                {getStatusIcon(trip.status)}
                <div>
                  <p className="font-medium">{trip.name}</p>
                  {trip.startTime && (
                    <p className="text-xs text-gray-500">
                      Started: {trip.startTime.toLocaleTimeString()}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Badge variant={getStatusColor(trip.status)}>
                  {trip.status}
                </Badge>
                
                {trip.status === 'planned' && (
                  <Button size="sm" onClick={() => updateStatus(trip.id, 'active')}>
                    Start
                  </Button>
                )}
                
                {trip.status === 'active' && (
                  <Button size="sm" variant="outline" onClick={() => updateStatus(trip.id, 'completed')}>
                    Complete
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
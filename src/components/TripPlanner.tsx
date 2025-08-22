import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Clock, Users } from 'lucide-react';

interface TripPlan {
  id: string;
  name: string;
  date: string;
  location: string;
  duration: string;
  participants: number;
  notes: string;
  status: 'planned' | 'active' | 'completed';
}

export const TripPlanner: React.FC = () => {
  const [trips, setTrips] = useState<TripPlan[]>([]);
  const [newTrip, setNewTrip] = useState({
    name: '',
    date: '',
    location: '',
    duration: '',
    participants: '1',
    notes: ''
  });

  const addTrip = () => {
    if (!newTrip.name || !newTrip.date) return;
    
    const trip: TripPlan = {
      id: Date.now().toString(),
      ...newTrip,
      participants: parseInt(newTrip.participants),
      status: 'planned'
    };

    setTrips([trip, ...trips]);
    setNewTrip({ name: '', date: '', location: '', duration: '', participants: '1', notes: '' });
  };

  const updateTripStatus = (id: string, status: TripPlan['status']) => {
    setTrips(trips.map(trip => trip.id === id ? { ...trip, status } : trip));
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="w-5 h-5" />
          Trip Planner
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            placeholder="Trip name"
            value={newTrip.name}
            onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
          />
          <Input
            type="date"
            value={newTrip.date}
            onChange={(e) => setNewTrip({ ...newTrip, date: e.target.value })}
          />
          <Input
            placeholder="Location"
            value={newTrip.location}
            onChange={(e) => setNewTrip({ ...newTrip, location: e.target.value })}
          />
          <Input
            placeholder="Duration (hours)"
            value={newTrip.duration}
            onChange={(e) => setNewTrip({ ...newTrip, duration: e.target.value })}
          />
          <Input
            placeholder="Participants"
            type="number"
            value={newTrip.participants}
            onChange={(e) => setNewTrip({ ...newTrip, participants: e.target.value })}
          />
        </div>
        
        <Textarea
          placeholder="Trip notes and objectives"
          value={newTrip.notes}
          onChange={(e) => setNewTrip({ ...newTrip, notes: e.target.value })}
        />
        
        <Button onClick={addTrip} className="w-full">
          Plan Trip
        </Button>

        <div className="space-y-3 max-h-60 overflow-y-auto">
          {trips.map(trip => (
            <div key={trip.id} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold">{trip.name}</h3>
                <Badge variant={trip.status === 'completed' ? 'default' : 'secondary'}>
                  {trip.status}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mb-2">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {trip.date}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {trip.duration}h
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {trip.location}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {trip.participants}
                </div>
              </div>
              
              {trip.notes && (
                <p className="text-sm mb-2">{trip.notes}</p>
              )}
              
              <div className="flex gap-2">
                {trip.status === 'planned' && (
                  <Button size="sm" onClick={() => updateTripStatus(trip.id, 'active')}>
                    Start Trip
                  </Button>
                )}
                {trip.status === 'active' && (
                  <Button size="sm" onClick={() => updateTripStatus(trip.id, 'completed')}>
                    Complete Trip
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

export default TripPlanner;
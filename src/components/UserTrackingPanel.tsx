import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';

interface UserTrackingPanelProps {
  userTrackingEnabled: boolean;
  onToggleUserTracking: () => void;
}

const UserTrackingPanel: React.FC<UserTrackingPanelProps> = ({ 
  userTrackingEnabled, 
  onToggleUserTracking 
}) => {
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [tracks, setTracks] = useState<any[]>([]);

  const handleDateRangeSelect = () => {
    if (startDate && endDate) {
      // Mock track data for the selected date range
      const mockTracks = [
        { id: 1, date: startDate, locations: 15, distance: '12.3 miles' },
        { id: 2, date: endDate, locations: 22, distance: '18.7 miles' }
      ];
      setTracks(mockTracks);
    }
  };

  if (!userTrackingEnabled) return null;

  return (
    <Card className="w-80 bg-slate-800/90 border-slate-700 mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-white text-lg">User Tracks</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-slate-300 text-sm">Select Date Range</label>
          <div className="flex gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="flex-1 justify-start text-left">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {startDate ? format(startDate, 'MMM dd') : 'Start Date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={startDate}
                  onSelect={setStartDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="flex-1 justify-start text-left">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {endDate ? format(endDate, 'MMM dd') : 'End Date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={endDate}
                  onSelect={setEndDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          
          <Button 
            onClick={handleDateRangeSelect} 
            className="w-full"
            disabled={!startDate || !endDate}
          >
            Load Tracks
          </Button>
        </div>

        {tracks.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-slate-300 text-sm font-medium">Track History</h4>
            {tracks.map(track => (
              <div key={track.id} className="bg-slate-700 p-2 rounded text-sm">
                <div className="text-white">{format(track.date, 'MMM dd, yyyy')}</div>
                <div className="text-slate-400">{track.locations} locations • {track.distance}</div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default UserTrackingPanel;
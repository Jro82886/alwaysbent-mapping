import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Vessel {
  id: string;
  name: string;
  type: string;
  position: { lat: number; lon: number };
  speed: number;
  heading: number;
  fishingData?: {
    gearType: string;
    fishingStatus: string;
    hoursAtSea: number;
  };
}

interface VesselTrackingPanelProps {
  mapBounds: [number, number, number, number] | null;
  onClose: () => void;
}

export const VesselTrackingPanel: React.FC<VesselTrackingPanelProps> = ({
  mapBounds,
  onClose
}) => {
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'fishing'>('fishing');

  useEffect(() => {
    if (mapBounds) {
      fetchVessels();
    }
  }, [mapBounds, filter]);

  const fetchVessels = async () => {
    if (!mapBounds) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('vessel-tracking-enhanced', {
        body: { 
          bbox: mapBounds,
          vesselTypes: filter === 'all' ? [] : ['fishing'],
          includeDetails: true
        }
      });

      if (error) throw error;
      setVessels(data.vessels || []);
    } catch (error) {
      console.error('Failed to fetch vessels:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'fishing': return 'bg-green-100 text-green-800';
      case 'steaming': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSpeedColor = (speed: number) => {
    if (speed < 3) return 'text-red-600';
    if (speed < 8) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <div className="absolute bottom-4 right-4 w-80 max-h-96 z-[1000]">
      <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg">Vessel Tracking</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>×</Button>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={filter === 'fishing' ? 'default' : 'outline'}
              onClick={() => setFilter('fishing')}
            >
              Fishing
            </Button>
            <Button
              size="sm"
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
            >
              All Vessels
            </Button>
          </div>
        </CardHeader>
        <CardContent className="max-h-80 overflow-y-auto space-y-3">
          {loading ? (
            <div className="text-center py-4">Loading vessels...</div>
          ) : vessels.length > 0 ? (
            vessels.slice(0, 10).map((vessel) => (
              <div key={vessel.id} className="border-b pb-2 last:border-b-0">
                <div className="flex justify-between items-start mb-1">
                  <div className="font-medium text-sm truncate">{vessel.name}</div>
                  <Badge variant="outline" className="text-xs">{vessel.type}</Badge>
                </div>
                
                <div className="text-xs text-gray-600 space-y-1">
                  <div>
                    {vessel.position.lat.toFixed(3)}, {vessel.position.lon.toFixed(3)}
                  </div>
                  
                  <div className="flex justify-between">
                    <span className={getSpeedColor(vessel.speed)}>
                      {vessel.speed} kts
                    </span>
                    <span>{vessel.heading}°</span>
                  </div>

                  {vessel.fishingData && (
                    <div className="flex justify-between items-center">
                      <Badge className={getStatusColor(vessel.fishingData.fishingStatus)}>
                        {vessel.fishingData.fishingStatus}
                      </Badge>
                      <span>{vessel.fishingData.gearType}</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-gray-500">
              No vessels found in current area
            </div>
          )}
          
          {vessels.length > 10 && (
            <div className="text-center text-xs text-gray-500 pt-2">
              Showing 10 of {vessels.length} vessels
            </div>
          )}
          
          <Button 
            onClick={fetchVessels} 
            className="w-full mt-3" 
            size="sm"
            disabled={loading || !mapBounds}
          >
            Refresh Vessels
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
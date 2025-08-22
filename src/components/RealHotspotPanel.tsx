import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';
import { Loader2, Target, Fish, Thermometer, Waves, Ship } from 'lucide-react';

interface HotspotData {
  lat: number;
  lon: number;
  score: number;
  baseScore: number;
  species: string;
  persistenceDays: number;
  sstValue?: number;
  sstGradient?: number;
  chlorophyllValue?: number;
  vesselDensity?: number;
  confidence: 'low' | 'medium' | 'high';
  lastUpdated: string;
}

interface RealHotspotPanelProps {
  bounds?: { north: number; south: number; east: number; west: number };
  onHotspotsUpdate?: (hotspots: HotspotData[]) => void;
}

export function RealHotspotPanel({ bounds, onHotspotsUpdate }: RealHotspotPanelProps) {
  const [hotspots, setHotspots] = useState<HotspotData[]>([]);
  const [loading, setLoading] = useState(false);
  const [species, setSpecies] = useState('tuna');
  const [minPersistence, setMinPersistence] = useState(1);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [calculating, setCalculating] = useState(false);

  const fetchHotspots = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        species,
        minPersistence: minPersistence.toString()
      });
      
      if (bounds) {
        params.append('bounds', `${bounds.west},${bounds.south},${bounds.east},${bounds.north}`);
      }

      const { data, error } = await supabase.functions.invoke('hotspots-api', {
        body: { bounds, species, minPersistence }
      });

      if (error) throw error;

      const hotspotData = data.features?.map((f: any) => ({
        lat: f.geometry.coordinates[1],
        lon: f.geometry.coordinates[0],
        ...f.properties
      })) || [];

      setHotspots(hotspotData);
      setLastUpdate(data.metadata?.timestamp || new Date().toISOString());
      onHotspotsUpdate?.(hotspotData);
    } catch (error) {
      console.error('Failed to fetch hotspots:', error);
    } finally {
      setLoading(false);
    }
  };

  const triggerCalculation = async () => {
    setCalculating(true);
    try {
      const { data, error } = await supabase.functions.invoke('hotspot-scheduler', {
        body: { action: 'manual-trigger' }
      });

      if (error) throw error;

      // Wait a moment then refresh hotspots
      setTimeout(() => {
        fetchHotspots();
      }, 3000);
    } catch (error) {
      console.error('Failed to trigger calculation:', error);
    } finally {
      setCalculating(false);
    }
  };

  useEffect(() => {
    fetchHotspots();
  }, [species, minPersistence, bounds]);

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          Real-Time Hotspots
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Select value={species} onValueChange={setSpecies}>
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tuna">Tuna</SelectItem>
              <SelectItem value="marlin">Marlin</SelectItem>
              <SelectItem value="mahi">Mahi</SelectItem>
              <SelectItem value="wahoo">Wahoo</SelectItem>
              <SelectItem value="sailfish">Sailfish</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={minPersistence.toString()} onValueChange={(v) => setMinPersistence(Number(v))}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1d</SelectItem>
              <SelectItem value="2">2d</SelectItem>
              <SelectItem value="3">3d</SelectItem>
              <SelectItem value="7">7d</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button 
            onClick={fetchHotspots} 
            disabled={loading}
            className="flex-1"
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Refresh
          </Button>
          <Button 
            onClick={triggerCalculation}
            disabled={calculating}
            variant="outline"
          >
            {calculating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Calculate
          </Button>
        </div>

        {lastUpdate && (
          <p className="text-sm text-gray-500">
            Last updated: {new Date(lastUpdate).toLocaleTimeString()}
          </p>
        )}

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {hotspots.map((hotspot, index) => (
            <div key={index} className="p-3 border rounded-lg space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium">Score: {hotspot.score}</p>
                  <p className="text-sm text-gray-600">
                    {hotspot.lat.toFixed(3)}, {hotspot.lon.toFixed(3)}
                  </p>
                </div>
                <Badge className={`${getConfidenceColor(hotspot.confidence)} text-white`}>
                  {hotspot.confidence}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                {hotspot.sstValue && (
                  <div className="flex items-center gap-1">
                    <Thermometer className="w-3 h-3" />
                    {hotspot.sstValue.toFixed(1)}°C
                  </div>
                )}
                {hotspot.chlorophyllValue && (
                  <div className="flex items-center gap-1">
                    <Waves className="w-3 h-3" />
                    {hotspot.chlorophyllValue.toFixed(2)} mg/m³
                  </div>
                )}
                {hotspot.vesselDensity !== undefined && (
                  <div className="flex items-center gap-1">
                    <Ship className="w-3 h-3" />
                    {hotspot.vesselDensity} vessels
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Fish className="w-3 h-3" />
                  {hotspot.persistenceDays}d persistent
                </div>
              </div>
            </div>
          ))}
          
          {hotspots.length === 0 && !loading && (
            <p className="text-center text-gray-500 py-4">
              No hotspots found for current criteria
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
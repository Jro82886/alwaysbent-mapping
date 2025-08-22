import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Waves, TrendingUp, TrendingDown } from 'lucide-react';

interface TidalData {
  station: string;
  lat: number;
  lon: number;
  currentHeight: number;
  nextHigh: string;
  nextLow: string;
  range: number;
}

interface TidalPanelProps {
  coordinates?: { lat: number; lng: number } | null;
}

const TidalPanel: React.FC<TidalPanelProps> = ({ coordinates }) => {
  const [tidalData, setTidalData] = useState<TidalData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (coordinates) {
      setLoading(true);
      // Simulate fetching tidal data for nearby stations
      setTimeout(() => {
        const mockTidalData: TidalData[] = [
          {
            station: "Ocean City Inlet",
            lat: 38.328,
            lon: -75.092,
            currentHeight: 2.3,
            nextHigh: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
            nextLow: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
            range: 4.2
          },
          {
            station: "Cape Henlopen",
            lat: 38.799,
            lon: -75.120,
            currentHeight: 1.8,
            nextHigh: new Date(Date.now() + 1.5 * 60 * 60 * 1000).toISOString(),
            nextLow: new Date(Date.now() + 7.5 * 60 * 60 * 1000).toISOString(),
            range: 3.8
          },
          {
            station: "Atlantic City",
            lat: 39.354,
            lon: -74.418,
            currentHeight: 2.1,
            nextHigh: new Date(Date.now() + 2.5 * 60 * 60 * 1000).toISOString(),
            nextLow: new Date(Date.now() + 8.5 * 60 * 60 * 1000).toISOString(),
            range: 4.0
          }
        ];
        setTidalData(mockTidalData);
        setLoading(false);
      }, 1000);
    }
  }, [coordinates]);

  if (!coordinates) {
    return null;
  }

  if (loading) {
    return (
      <Card className="w-80 bg-slate-800/90 backdrop-blur-sm border-slate-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-white flex items-center gap-2">
            <Waves className="w-4 h-4" />
            Tidal Predictions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-slate-400">Loading tidal data...</div>
        </CardContent>
      </Card>
    );
  }

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="w-80 bg-slate-800/90 backdrop-blur-sm border-slate-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-white flex items-center gap-2">
          <Waves className="w-4 h-4" />
          Tidal Predictions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {tidalData.map((station, index) => (
          <div key={index} className="border-b border-slate-600 pb-2 last:border-b-0">
            <div className="text-sm font-medium text-white mb-1">
              {station.station}
            </div>
            <div className="flex justify-between items-center text-xs">
              <div className="text-slate-300">
                Current: {station.currentHeight}ft
              </div>
              <Badge variant="outline" className="text-xs">
                Range: {station.range}ft
              </Badge>
            </div>
            <div className="flex justify-between mt-1 text-xs text-slate-400">
              <div className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                High: {formatTime(station.nextHigh)}
              </div>
              <div className="flex items-center gap-1">
                <TrendingDown className="w-3 h-3" />
                Low: {formatTime(station.nextLow)}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default TidalPanel;
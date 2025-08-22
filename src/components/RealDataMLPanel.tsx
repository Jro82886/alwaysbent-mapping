import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Fish, TrendingUp, Waves, Thermometer } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface MLPrediction {
  species: string;
  probability: number;
  confidence: string;
  factors: {
    sst: number;
    salinity: number;
    depth: number;
    chlorophyll: number;
    currentSpeed: number;
  };
}

interface RealDataMLPanelProps {
  coordinates: { lat: number; lng: number };
}

export const RealDataMLPanel: React.FC<RealDataMLPanelProps> = ({ coordinates }) => {
  const [predictions, setPredictions] = useState<MLPrediction[]>([]);
  const [loading, setLoading] = useState(false);
  const [environmentalData, setEnvironmentalData] = useState<any>(null);

  const fetchRealEnvironmentalData = async () => {
    setLoading(true);
    try {
      // Fetch real environmental data from multiple sources
      const [sstData, salinityData, weatherData, oceanData] = await Promise.allSettled([
        supabase.functions.invoke('rutgers-sst', {
          body: { lat: coordinates.lat, lon: coordinates.lng }
        }),
        supabase.functions.invoke('noaa-rtofs-salinity', {
          body: { lat: coordinates.lat, lon: coordinates.lng }
        }),
        supabase.functions.invoke('weather-data', {
          body: { lat: coordinates.lat, lon: coordinates.lng }
        }),
        supabase.functions.invoke('coastwatch-oceanographic', {
          body: { lat: coordinates.lat, lon: coordinates.lng }
        })
      ]);

      // Extract real values from API responses
      let realData = {
        sst: 24,
        salinity: 34,
        depth: 100,
        chlorophyll: 0.5,
        currentSpeed: 1.0,
        windSpeed: 10,
        waveHeight: 1.5
      };

      if (sstData.status === 'fulfilled' && sstData.value?.data?.success) {
        realData.sst = sstData.value.data.temperature || realData.sst;
      }

      if (salinityData.status === 'fulfilled' && salinityData.value?.data?.success) {
        realData.salinity = salinityData.value.data.salinity || realData.salinity;
      }

      if (weatherData.status === 'fulfilled' && weatherData.value?.data?.success) {
        realData.windSpeed = weatherData.value.data.windSpeed || realData.windSpeed;
        realData.waveHeight = weatherData.value.data.waveHeight || realData.waveHeight;
      }

      if (oceanData.status === 'fulfilled' && oceanData.value?.data?.success) {
        realData.chlorophyll = oceanData.value.data.chlorophyll || realData.chlorophyll;
        realData.currentSpeed = oceanData.value.data.currentSpeed || realData.currentSpeed;
        realData.depth = oceanData.value.data.depth || realData.depth;
      }

      setEnvironmentalData(realData);

      // Use real data for ML predictions
      const { data, error } = await supabase.functions.invoke('ml-fish-predictions', {
        body: {
          lat: coordinates.lat,
          lng: coordinates.lng,
          ...realData
        }
      });

      if (data?.success && data?.data?.predictions) {
        setPredictions(data.data.predictions);
      }
    } catch (error) {
      console.error('Error fetching real environmental data:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRealEnvironmentalData();
  }, [coordinates]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Fish className="h-5 w-5" />
          Real-Time ML Fish Predictions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={fetchRealEnvironmentalData} 
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Analyzing Real Data...' : 'Refresh Predictions'}
        </Button>

        {environmentalData && (
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-1">
              <Thermometer className="h-4 w-4" />
              SST: {environmentalData.sst.toFixed(1)}°C
            </div>
            <div className="flex items-center gap-1">
              <Waves className="h-4 w-4" />
              Salinity: {environmentalData.salinity.toFixed(1)} PSU
            </div>
            <div>Chlorophyll: {environmentalData.chlorophyll.toFixed(2)} mg/m³</div>
            <div>Current: {environmentalData.currentSpeed.toFixed(1)} m/s</div>
          </div>
        )}

        <div className="space-y-3">
          {predictions.map((pred, index) => (
            <div key={index} className="p-3 border rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold">{pred.species}</h4>
                <Badge variant={pred.confidence === 'High' ? 'default' : 'secondary'}>
                  {(pred.probability * 100).toFixed(0)}%
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                Confidence: {pred.confidence}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
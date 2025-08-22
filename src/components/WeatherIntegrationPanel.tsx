import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Thermometer, Wind, Waves, Eye, Gauge, Droplets } from 'lucide-react';
import { callEdgeFunction } from '@/utils/edgeFunction';
interface WeatherData {
  current: {
    temperature: number;
    windSpeed: number;
    windDirection: number;
    waveHeight: number;
    visibility: number;
    barometricPressure: number;
    humidity: number;
  };
  marine: {
    seaTemperature: number;
    currentSpeed: number;
    currentDirection: number;
    tidalState: string;
    nextTide: string;
  };
  forecast: {
    conditions: string;
    fishingRating: number;
    bestTimes: string[];
    alerts: string[];
  };
}

interface WeatherIntegrationPanelProps {
  location: { lat: number; lon: number } | null;
  onClose: () => void;
}

export const WeatherIntegrationPanel: React.FC<WeatherIntegrationPanelProps> = ({
  location,
  onClose
}) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location) {
      fetchWeatherData();
    }
  }, [location]);

  const fetchWeatherData = async () => {
    if (!location) return;
    
    setLoading(true);
    try {
      const data = await callEdgeFunction('weather-integration', {
        lat: location.lat,
        lon: location.lon
      });
      
      if (data.ok) {
        setWeather(data.weather);
      } else {
        throw new Error(data.error || 'Failed to fetch weather data');
      }
    } catch (error) {
      console.error('Failed to fetch weather:', error);
    } finally {
      setLoading(false);
    }
  };

  const getConditionColor = (conditions: string) => {
    const lower = conditions.toLowerCase();
    if (lower.includes('clear') || lower.includes('sunny')) return 'bg-green-100 text-green-800';
    if (lower.includes('cloud')) return 'bg-gray-100 text-gray-800';
    if (lower.includes('rain') || lower.includes('storm')) return 'bg-red-100 text-red-800';
    return 'bg-blue-100 text-blue-800';
  };

  const getFishingConditions = () => {
    if (!weather) return { rating: 'Unknown', color: 'bg-gray-100 text-gray-800' };
    
    let score = 0;
    if (weather.windSpeed < 15) score += 2;
    else if (weather.windSpeed < 25) score += 1;
    
    if (weather.waveHeight < 3) score += 2;
    else if (weather.waveHeight < 5) score += 1;
    
    if (weather.visibility > 5) score += 1;
    
    if (score >= 4) return { rating: 'Excellent', color: 'bg-green-100 text-green-800' };
    if (score >= 3) return { rating: 'Good', color: 'bg-yellow-100 text-yellow-800' };
    if (score >= 2) return { rating: 'Fair', color: 'bg-orange-100 text-orange-800' };
    return { rating: 'Poor', color: 'bg-red-100 text-red-800' };
  };

  return (
    <div className="absolute top-4 left-4 w-80 z-[1000]">
      <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg">Marine Weather</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>×</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="text-center py-4">Loading weather data...</div>
          ) : weather ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                 <div className="text-center">
                    <div className="text-2xl font-bold">{weather.current.temperature}°F</div>
                    <div className="text-sm text-gray-600">Temperature</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{weather.current.windSpeed}</div>
                    <div className="text-sm text-gray-600">Wind (mph)</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center">
                    <div className="text-xl font-semibold">{weather.current.waveHeight}ft</div>
                    <div className="text-sm text-gray-600">Wave Height</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xl font-semibold">{weather.current.visibility}mi</div>
                    <div className="text-sm text-gray-600">Visibility</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Badge className={getConditionColor(weather.forecast.conditions)}>
                    {weather.forecast.conditions}
                  </Badge>
                  <Badge className="bg-blue-100 text-blue-800">
                    Fishing Rating: {weather.forecast.fishingRating}/10
                  </Badge>
                </div>

                <Button 
                  onClick={fetchWeatherData} 
                  className="w-full" 
                  size="sm"
                  disabled={loading}
                >
                  Refresh Weather
                </Button>
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-600 mb-2">Enable GPS to view marine weather</p>
              <Button onClick={fetchWeatherData} disabled={!location}>
                Load Weather
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
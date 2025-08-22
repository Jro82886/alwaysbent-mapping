import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Cloud, Waves, Wind, Thermometer } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const WeatherPanel: React.FC = () => {
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch weather for Mid Atlantic Bight center using Amentum API
    const fetchWeather = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('weather-integration', {
          body: { lat: 37.4, lon: -75.1 }
        });
        
        if (error) throw error;
        if (data?.ok && data?.weather) {
          setWeatherData(data.weather);
        }
      } catch (err) {
        console.error('Failed to fetch weather:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchWeather();
    const interval = setInterval(fetchWeather, 300000); // Update every 5 minutes
    
    return () => clearInterval(interval);
  }, []);

  if (!weatherData) {
    return (
      <Card className="w-64 bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Cloud className="h-5 w-5 text-blue-400" />
            Weather
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-slate-400 text-sm">Loading weather data...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-64 bg-slate-900 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Cloud className="h-5 w-5 text-blue-400" />
          Marine Weather
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Thermometer className="h-4 w-4 text-red-400" />
            <span className="text-slate-300 text-sm">SST</span>
          </div>
          <span className="text-white text-sm">{weatherData.marine?.seaTemperature || '--'}°F</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wind className="h-4 w-4 text-green-400" />
            <span className="text-slate-300 text-sm">Wind</span>
          </div>
          <span className="text-white text-sm">{weatherData.current?.windSpeed || '--'} mph</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Waves className="h-4 w-4 text-blue-400" />
            <span className="text-slate-300 text-sm">Wave Height</span>
          </div>
          <span className="text-white text-sm">{weatherData.current?.waveHeight || '--'} ft</span>
        </div>

        <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-700">
          Amentum API • Updated: {new Date().toLocaleTimeString()}
        </div>
      </CardContent>
    </Card>
  );
};

export default WeatherPanel;
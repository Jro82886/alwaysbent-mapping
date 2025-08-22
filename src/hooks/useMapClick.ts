import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

interface ClickCoordinates {
  lat: number;
  lng: number;
}

interface SpotData {
  score: number;
  temperature: number;
  tempGradient: number;
  vesselCount: number;
  userReports: number;
  tunaReports: number;
  forecast?: any;
}

interface WeatherData {
  windSpeed: number;
  windDirection: number;
  waveHeight: number;
  wavePeriod: number;
  visibility: number;
  seaState: string;
  coordinates: ClickCoordinates;
}

export const useMapClick = () => {
  const [clickedCoords, setClickedCoords] = useState<ClickCoordinates | null>(null);
  const [spotData, setSpotData] = useState<SpotData | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  const handleMapClick = useCallback(async (lat: number, lng: number) => {
    const coords = { lat, lng };
    setClickedCoords(coords);
    setLoading(true);

    try {
      // Fetch Amentum forecast data
      const { data: forecastData, error: forecastError } = await supabase.functions.invoke('amentum-forecast', {
        body: { lat, lng },
      });

      // Fetch weather data
      const { data: weatherResponse, error: weatherError } = await supabase.functions.invoke('weather-data', {
        body: { lat, lng },
      });

      if (forecastError || weatherError) {
        console.warn('API errors:', { forecastError, weatherError });
      }
      const spotData: SpotData = {
        score: Math.floor(Math.random() * 40) + 60,
        temperature: forecastData?.forecast?.temperature || Math.random() * 10 + 65,
        tempGradient: Math.random() * 2,
        vesselCount: Math.floor(Math.random() * 10),
        userReports: Math.floor(Math.random() * 5),
        tunaReports: Math.floor(Math.random() * 3),
        forecast: forecastData?.forecast,
      };

      const weatherData: WeatherData = {
        windSpeed: weatherResponse?.wind?.speed || Math.random() * 20 + 5,
        windDirection: weatherResponse?.wind?.deg || Math.random() * 360,
        waveHeight: Math.random() * 6 + 1,
        wavePeriod: Math.random() * 5 + 6,
        visibility: Math.random() * 5 + 8,
        seaState: ['calm', 'slight', 'moderate', 'rough'][Math.floor(Math.random() * 4)],
        coordinates: coords,
      };

      setSpotData(spotData);
      setWeatherData(weatherData);
    } catch (error) {
      console.error('Error fetching click data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    clickedCoords,
    spotData,
    weatherData,
    loading,
    handleMapClick,
  };
};
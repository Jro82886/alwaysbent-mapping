import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export interface Vessel {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  speed: number;
  course: number;
  type: string;
  source: string;
  timestamp: string;
}
export interface SSTImage {
  img: string;
  thumb: string;
  img_mtime: string;
  pass_time: string;
  title?: string;
  source?: string;
  range?: string;
}

export interface CurrentVector {
  latitude: number;
  longitude: number;
  direction: number;
  speed: number;
}

export interface WaveData {
  latitude: number;
  longitude: number;
  height: number;
  period: number;
  direction: number;
}

export interface SalinityData {
  latitude: number;
  longitude: number;
  salinity: number;
  depth: number;
}

export interface FishAggregation {
  id: string;
  latitude: number;
  longitude: number;
  probability: number;
  species: string;
  confidence: number;
}
export const useDataFetching = () => {
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [sstImages, setSstImages] = useState<SSTImage[]>([]);
  const [currentVectors, setCurrentVectors] = useState<CurrentVector[]>([]);
  const [waveData, setWaveData] = useState<WaveData[]>([]);
  const [salinityData, setSalinityData] = useState<SalinityData[]>([]);
  const [fishAggregations, setFishAggregations] = useState<FishAggregation[]>([]);
  const [loading, setLoading] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchVessels = useCallback(async (bounds: any) => {
    try {
      setLoading(true);
      
      // Fetch from Supabase functions instead of local backend
      const [gfwData, aishubData] = await Promise.allSettled([
        supabase.functions.invoke('global-fishing-watch', {
          body: { bounds: { north: bounds.north, south: bounds.south, east: bounds.east, west: bounds.west } }
        }),
        supabase.functions.invoke('aishub-vessels', {
          body: { bounds: { north: bounds.north, south: bounds.south, east: bounds.east, west: bounds.west } }
        })
      ]);

      const allVessels: any[] = [];

      // Process Global Fishing Watch data
      if (gfwData.status === 'fulfilled' && gfwData.value.data) {
        const gfwVessels = gfwData.value.data;
        if (gfwVessels.features) {
          allVessels.push(...gfwVessels.features.map((f: any) => ({
            id: f.properties.id || Math.random().toString(),
            name: f.properties.name || f.properties.vessel_name || 'Unknown',
            latitude: f.geometry.coordinates[1],
            longitude: f.geometry.coordinates[0],
            speed: f.properties.speed || f.properties.speed_knots || 0,
            course: f.properties.course || f.properties.heading || 0,
            type: 'commercial',
            source: 'Global Fishing Watch',
            timestamp: new Date().toISOString()
          })));
        }
      }

      // Process AIS Hub data  
      if (aishubData.status === 'fulfilled' && aishubData.value.data) {
        const aishubVessels = aishubData.value.data;
        if (aishubVessels.features) {
          allVessels.push(...aishubVessels.features.map((f: any) => ({
            id: f.properties.id || Math.random().toString(),
            name: f.properties.name || f.properties.vessel_name || 'Unknown',
            latitude: f.geometry.coordinates[1],
            longitude: f.geometry.coordinates[0],
            speed: f.properties.speed || f.properties.speed_knots || 0,
            course: f.properties.course || f.properties.heading || 0,
            type: 'recreational',
            source: 'AIS Hub',
            timestamp: new Date().toISOString()
          })));
        }
      }

      setVessels(allVessels);
      console.log(`✅ Loaded ${allVessels.length} vessels from Supabase functions`);
    } catch (error) {
      console.error('Vessel data error:', error);
      setVessels([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSST = useCallback(async (bounds: any, time?: string) => {
    try {
      console.log('🌊 Fetching real SST data from Rutgers...');
      const { data, error } = await supabase.functions.invoke('rutgers-sst', {
        body: { 
          bounds: {
            north: bounds.north,
            south: bounds.south,
            east: bounds.east,
            west: bounds.west
          },
          time: time || '[(last)]' // Support historical queries
        }
      });

      if (error) throw error;
      
      if (data && data.imageUrl) {
        // Convert single image response to array format
        const sstImage: SSTImage = {
          img: data.imageUrl,
          thumb: data.imageUrl,
          img_mtime: data.timestamp,
          pass_time: data.timestamp,
          title: `SST Data - ${data.requestedTime || 'Latest'}`,
          source: data.source,
          range: data.bounds ? `${data.bounds.south},${data.bounds.west} to ${data.bounds.north},${data.bounds.east}` : undefined
        };
        setSstImages([sstImage]);
        console.log('✅ Real SST data loaded with time:', data.requestedTime);
      } else {
        console.log('No SST images returned, using fallback');
        setSstImages([]);
      }
    } catch (error) {
      console.error('SST data fetch error:', error);
      setSstImages([]);
    }
  }, []);

  const fetchCurrentVectors = useCallback(async (bounds: any) => {
    try {
      console.log('🌊 Fetching real current data from NOAA RTOFS...');
      const { data, error } = await supabase.functions.invoke('noaa-rtofs-currents', {
        body: { 
          bounds: {
            north: bounds.north,
            south: bounds.south,
            east: bounds.east,
            west: bounds.west
          }
        }
      });

      if (error) throw error;
      
      if (data && data.currents) {
        setCurrentVectors(data.currents);
        console.log('✅ Real current data loaded:', data.currents.length);
      } else {
        console.log('No current data returned');
        setCurrentVectors([]);
      }
    } catch (error) {
      console.error('Current data fetch error:', error);
      setCurrentVectors([]);
    }
  }, []);

  const fetchWaveData = useCallback(async (bounds: any) => {
    try {
      console.log('🌊 Fetching real wave data from NOAA WaveWatch...');
      const { data, error } = await supabase.functions.invoke('noaa-wavewatch', {
        body: { 
          bounds: {
            north: bounds.north,
            south: bounds.south,
            east: bounds.east,
            west: bounds.west
          }
        }
      });

      if (error) throw error;
      
      if (data && data.waves) {
        setWaveData(data.waves);
        console.log('✅ Real wave data loaded:', data.waves.length);
      } else {
        console.log('No wave data returned');
        setWaveData([]);
      }
    } catch (error) {
      console.error('Wave data fetch error:', error);
      setWaveData([]);
    }
  }, []);

  const fetchSalinityData = useCallback(async (bounds: any) => {
    try {
      console.log('🌊 Fetching real salinity data from NOAA RTOFS...');
      const { data, error } = await supabase.functions.invoke('noaa-rtofs-salinity', {
        body: { 
          bounds: {
            north: bounds.north,
            south: bounds.south,
            east: bounds.east,
            west: bounds.west
          }
        }
      });

      if (error) throw error;
      
      if (data && data.salinity) {
        setSalinityData(data.salinity);
        console.log('✅ Real salinity data loaded:', data.salinity.length);
      } else {
        setSalinityData([]);
      }
    } catch (error) {
      console.error('Salinity data fetch error:', error);
      setSalinityData([]);
    }
  }, []);

  const fetchFishAggregations = useCallback(async (bounds: any) => {
    try {
      console.log('🐟 Fetching real fish predictions from ML models...');
      const { data, error } = await supabase.functions.invoke('ml-fish-predictions', {
        body: { 
          bounds: {
            north: bounds.north,
            south: bounds.south,
            east: bounds.east,
            west: bounds.west
          }
        }
      });

      if (error) throw error;
      
      if (data && data.predictions) {
        setFishAggregations(data.predictions);
        console.log('✅ Real fish predictions loaded:', data.predictions.length);
      } else {
        console.log('No fish predictions returned');
        setFishAggregations([]);
      }
    } catch (error) {
      console.error('Error fetching fish aggregations:', error);
      setFishAggregations([]);
    }
  }, []);

  const fetchWeatherData = useCallback(async (lat: number, lon: number) => {
    try {
      console.log('🌤️ Fetching weather data from Amentum API...');
      const { data, error } = await supabase.functions.invoke('weather-integration', {
        body: { 
          lat: lat,
          lon: lon
        }
      });

      if (error) throw error;
      
      if (data?.ok && data?.weather) {
        console.log('✅ Amentum weather data loaded');
        return {
          temperature: data.weather.current?.temperature || 20,
          windSpeed: data.weather.current?.windSpeed || 10,
          windDirection: data.weather.current?.windDirection || 180,
          waveHeight: data.weather.current?.waveHeight || 1.5,
          visibility: data.weather.current?.visibility || 10,
          pressure: data.weather.current?.barometricPressure || 1013,
          sst: data.weather.marine?.seaTemperature || data.weather.current?.temperature
        };
      }
      return null;
    } catch (error) {
      console.error('Weather data fetch error:', error);
      return null;
    }
  }, []);



  const startAutoUpdates = useCallback((bounds: any, interval = 300000) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    const updateAll = () => {
      fetchVessels(bounds);
      fetchSST(bounds);
      fetchCurrentVectors(bounds);
      fetchWaveData(bounds);
      fetchSalinityData(bounds);
      fetchFishAggregations(bounds);
    };
    
    intervalRef.current = setInterval(updateAll, interval);
  }, [fetchVessels, fetchSST, fetchCurrentVectors, fetchWaveData, fetchSalinityData, fetchFishAggregations]);

  const stopAutoUpdates = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  return {
    vessels,
    sstImages,
    currentVectors,
    waveData,
    salinityData,
    fishAggregations,
    loading,
    fetchVessels,
    fetchSST,
    fetchCurrentVectors,
    fetchWaveData,
    fetchSalinityData,
    fetchFishAggregations,
    fetchWeatherData,
    startAutoUpdates,
    stopAutoUpdates
  };
};

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Fish, Waves, Thermometer, Wind } from 'lucide-react';
import { hasValidCoordinates } from '@/utils/locationUtils';
interface FishingAlert {
  id: string;
  type: 'fish_aggregation' | 'optimal_conditions' | 'weather_warning' | 'tidal_peak';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  lat: number;
  lon: number;
  timestamp: string;
  expiresAt: string;
}

interface FishingAlertsProps {
  userLocation?: { lat: number; lon: number };
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

const FishingAlerts: React.FC<FishingAlertsProps> = ({ userLocation, bounds }) => {
  const [alerts, setAlerts] = useState<FishingAlert[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 300000); // 5 minutes
    return () => clearInterval(interval);
  }, [userLocation, bounds]);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      // Fetch fish aggregation alerts
      const { data: fishData } = await supabase.functions.invoke('ml-fish-predictions', {
        body: { bounds, alertMode: true }
      });

      // Fetch weather alerts - use safe coordinates
      const alertLat = hasValidCoordinates(userLocation) ? userLocation!.lat : bounds.north;
      const alertLon = hasValidCoordinates(userLocation) ? userLocation!.lon : bounds.west;
      
      const { data: weatherData } = await supabase.functions.invoke('weather-data', {
        body: { 
          lat: alertLat,
          lon: alertLon,
          alertMode: true
        }
      });

      const newAlerts: FishingAlert[] = [];

      // Process fish alerts
      if (fishData?.alerts) {
        newAlerts.push(...fishData.alerts);
      }

      // Process weather alerts
      if (weatherData?.alerts) {
        newAlerts.push(...weatherData.alerts);
      }

      setAlerts(newAlerts.filter(alert => new Date(alert.expiresAt) > new Date()));
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'fish_aggregation': return <Fish className="w-4 h-4" />;
      case 'optimal_conditions': return <Thermometer className="w-4 h-4" />;
      case 'weather_warning': return <Wind className="w-4 h-4" />;
      case 'tidal_peak': return <Waves className="w-4 h-4" />;
      default: return <Fish className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  if (alerts.length === 0) return null;

  return (
    <div className="absolute top-4 left-4 max-w-sm space-y-2 z-50">
      {alerts.slice(0, 3).map((alert) => (
        <Alert key={alert.id} className="bg-black bg-opacity-80 text-white border-gray-600">
          <div className="flex items-start space-x-2">
            {getAlertIcon(alert.type)}
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-sm font-semibold">{alert.title}</h4>
                <Badge variant={getSeverityColor(alert.severity)} className="text-xs">
                  {alert.severity.toUpperCase()}
                </Badge>
              </div>
              <AlertDescription className="text-xs text-gray-300">
                {alert.message}
              </AlertDescription>
              <div className="text-xs text-gray-400 mt-1">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        </Alert>
      ))}
      {loading && (
        <div className="text-xs text-gray-400 bg-black bg-opacity-60 p-2 rounded">
          Checking for new alerts...
        </div>
      )}
    </div>
  );
};

export default FishingAlerts;
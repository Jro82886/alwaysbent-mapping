import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Thermometer, Waves, Fish, Ship, MapPin, Clock } from 'lucide-react';

interface DataPoint {
  timestamp: string;
  value: number;
  unit: string;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
}

interface EnhancedDataPanelProps {
  selectedLocation?: { lat: number; lng: number };
  currentDate: Date;
  daysToShow: number;
}

const EnhancedDataPanel: React.FC<EnhancedDataPanelProps> = ({
  selectedLocation,
  currentDate,
  daysToShow
}) => {
  const [sstData, setSstData] = useState<DataPoint[]>([]);
  const [waveData, setWaveData] = useState<DataPoint[]>([]);
  const [fishingActivity, setFishingActivity] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState(false);

  // Generate sample multi-day data
  useEffect(() => {
    if (!selectedLocation) return;

    setLoading(true);
    
    // Generate data for multiple days
    const generateData = (baseValue: number, variance: number): DataPoint[] => {
      const data: DataPoint[] = [];
      for (let day = 0; day < daysToShow; day++) {
        for (let hour = 0; hour < 24; hour += 3) {
          const date = new Date(currentDate);
          date.setDate(date.getDate() - (daysToShow - 1 - day));
          date.setHours(hour, 0, 0, 0);
          
          data.push({
            timestamp: date.toISOString(),
            value: baseValue + (Math.random() - 0.5) * variance,
            unit: hour === 0 ? '°C' : 'm',
            quality: Math.random() > 0.8 ? 'excellent' : 
                    Math.random() > 0.6 ? 'good' : 
                    Math.random() > 0.3 ? 'fair' : 'poor'
          });
        }
      }
      return data;
    };

    // Simulate API calls with realistic data
    setTimeout(() => {
      setSstData(generateData(18.5, 4));
      setWaveData(generateData(2.1, 1.5));
      setFishingActivity(generateData(65, 30));
      setLoading(false);
    }, 500);
  }, [selectedLocation, currentDate, daysToShow]);

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: 'numeric'
    });
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'bg-green-500';
      case 'good': return 'bg-blue-500';
      case 'fair': return 'bg-yellow-500';
      case 'poor': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (!selectedLocation) {
    return (
      <Card className="w-96 bg-slate-800/90 border-slate-700">
        <CardContent className="p-6 text-center">
          <MapPin className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <p className="text-slate-300">Click on the map to view detailed data</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-96 bg-slate-800/95 border-slate-700 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-white text-lg flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Location Data
        </CardTitle>
        <div className="text-slate-400 text-sm">
          {selectedLocation?.lat?.toFixed(4) || 'N/A'}°, {selectedLocation?.lng?.toFixed(4) || 'N/A'}°
        </div>
        <div className="text-slate-400 text-xs flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {daysToShow} day{daysToShow > 1 ? 's' : ''} of data
        </div>
      </CardHeader>
      
      <CardContent className="p-4">
        <Tabs defaultValue="temperature" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-slate-700">
            <TabsTrigger value="temperature" className="text-xs">
              <Thermometer className="h-3 w-3 mr-1" />
              SST
            </TabsTrigger>
            <TabsTrigger value="waves" className="text-xs">
              <Waves className="h-3 w-3 mr-1" />
              Waves
            </TabsTrigger>
            <TabsTrigger value="fishing" className="text-xs">
              <Fish className="h-3 w-3 mr-1" />
              Activity
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="temperature" className="space-y-3 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 text-sm">Sea Surface Temperature</span>
              <Badge variant="outline" className="text-xs">
                {sstData.length} readings
              </Badge>
            </div>
            
            {loading ? (
              <div className="space-y-2">
                <div className="h-4 bg-slate-700 rounded animate-pulse" />
                <div className="h-4 bg-slate-700 rounded animate-pulse w-3/4" />
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {sstData.slice(-12).map((point, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-700/50 rounded">
                    <div className="flex flex-col">
                      <span className="text-white text-sm font-medium">
                        {point.value.toFixed(1)}°C
                      </span>
                      <span className="text-slate-400 text-xs">
                        {formatDate(point.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getQualityColor(point.quality)}`} />
                      <span className="text-slate-400 text-xs capitalize">
                        {point.quality}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="waves" className="space-y-3 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 text-sm">Wave Height</span>
              <Badge variant="outline" className="text-xs">
                {waveData.length} readings
              </Badge>
            </div>
            
            {loading ? (
              <div className="space-y-2">
                <div className="h-4 bg-slate-700 rounded animate-pulse" />
                <div className="h-4 bg-slate-700 rounded animate-pulse w-2/3" />
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {waveData.slice(-12).map((point, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-700/50 rounded">
                    <div className="flex flex-col">
                      <span className="text-white text-sm font-medium">
                        {point.value.toFixed(1)}m
                      </span>
                      <span className="text-slate-400 text-xs">
                        {formatDate(point.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={Math.min(point.value * 20, 100)} 
                        className="w-12 h-2"
                      />
                      <span className="text-slate-400 text-xs">
                        {point.value > 3 ? 'High' : point.value > 1.5 ? 'Med' : 'Low'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="fishing" className="space-y-3 mt-4">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 text-sm">Fishing Activity</span>
              <Badge variant="outline" className="text-xs">
                Probability %
              </Badge>
            </div>
            
            {loading ? (
              <div className="space-y-2">
                <div className="h-4 bg-slate-700 rounded animate-pulse" />
                <div className="h-4 bg-slate-700 rounded animate-pulse w-4/5" />
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {fishingActivity.slice(-12).map((point, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-slate-700/50 rounded">
                    <div className="flex flex-col">
                      <span className="text-white text-sm font-medium">
                        {Math.round(point.value)}%
                      </span>
                      <span className="text-slate-400 text-xs">
                        {formatDate(point.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress 
                        value={point.value} 
                        className="w-16 h-2"
                      />
                      <Ship className="h-3 w-3 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default EnhancedDataPanel;
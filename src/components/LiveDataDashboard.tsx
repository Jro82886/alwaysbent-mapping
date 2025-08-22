import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Thermometer, Wind, Waves, Eye, Activity, TrendingUp } from 'lucide-react';

interface LiveDataPoint {
  label: string;
  value: string;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  icon: React.ElementType;
  color: string;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
}

const LiveDataDashboard = () => {
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [dataPoints, setDataPoints] = useState<LiveDataPoint[]>([
    {
      label: 'Sea Surface Temp',
      value: '68.2',
      unit: '°F',
      trend: 'up',
      icon: Thermometer,
      color: 'text-red-400',
      quality: 'excellent'
    },
    {
      label: 'Wind Speed',
      value: '12',
      unit: 'kts',
      trend: 'stable',
      icon: Wind,
      color: 'text-green-400',
      quality: 'good'
    },
    {
      label: 'Wave Height',
      value: '2.5',
      unit: 'ft',
      trend: 'down',
      icon: Waves,
      color: 'text-blue-400',
      quality: 'good'
    },
    {
      label: 'Chlorophyll',
      value: '0.8',
      unit: 'mg/m³',
      trend: 'up',
      icon: Eye,
      color: 'text-emerald-400',
      quality: 'excellent'
    },
    {
      label: 'Fishing Activity',
      value: '87',
      unit: '%',
      trend: 'up',
      icon: Activity,
      color: 'text-yellow-400',
      quality: 'excellent'
    }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
      // Simulate data updates
      setDataPoints(prev => prev.map(point => ({
        ...point,
        value: (parseFloat(point.value) + (Math.random() - 0.5) * 0.2).toFixed(1)
      })));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'bg-green-600';
      case 'good': return 'bg-blue-600';
      case 'fair': return 'bg-yellow-600';
      case 'poor': return 'bg-red-600';
      default: return 'bg-gray-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↗';
      case 'down': return '↘';
      default: return '→';
    }
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-400" />
            Live Ocean Data
          </CardTitle>
          <Badge className="bg-green-600 text-white text-xs">
            Live
          </Badge>
        </div>
        <p className="text-slate-400 text-sm">
          Last updated: {lastUpdate.toLocaleTimeString()}
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dataPoints.map((point, index) => {
            const Icon = point.icon;
            return (
              <div key={index} className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${point.color}`} />
                    <span className="text-slate-300 text-sm">{point.label}</span>
                  </div>
                  <span className="text-slate-400 text-xs">
                    {getTrendIcon(point.trend)}
                  </span>
                </div>
                
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-white text-2xl font-bold">
                      {point.value}
                    </span>
                    <span className="text-slate-400 text-sm ml-1">
                      {point.unit}
                    </span>
                  </div>
                  <Badge 
                    className={`text-xs ${getQualityColor(point.quality)}`}
                  >
                    {point.quality}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 p-4 bg-slate-700/30 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="h-4 w-4 text-green-400" />
            <span className="text-white font-medium">Fishing Conditions Summary</span>
          </div>
          <p className="text-slate-300 text-sm">
            Excellent conditions for offshore fishing. Water temperature optimal for tuna and marlin. 
            Light winds and manageable seas. High chlorophyll levels indicate active baitfish.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LiveDataDashboard;
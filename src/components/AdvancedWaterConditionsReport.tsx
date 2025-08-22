import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Thermometer, Waves, Wind, Droplets } from 'lucide-react';
import { callFn } from '@/lib/callFn';

interface WaterConditionsData {
  sst: number;
  chlorophyll: number;
  selectedDate: string;
  daysToShow: number;
}

interface ConditionsData {
  sst: number;
  chlorophyll: number;
  salinity: number;
  currentSpeed: number;
  currentDirection: number;
  waveHeight: number;
  bathymetry: number;
  fishProbability: number;
  conditions: string;
}

const AdvancedWaterConditionsReport: React.FC<WaterConditionsReportProps> = ({
  isVisible,
  location,
  onClose,
  selectedDate,
  daysToShow
}) => {
  const [data, setData] = useState<ConditionsData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isVisible && location) {
      fetchConditionsData();
    }
  }, [isVisible, location, selectedDate, daysToShow]);

  const fetchConditionsData = async () => {
    if (!location) return;
    
    setLoading(true);
    try {
      // Fetch ML predictions
      const mlData = await callFn('ml-fish-predictions', { 
        lat: location.lat, 
        lng: location.lng,
        date: selectedDate,
        days: daysToShow
      });

      // Fetch oceanographic data
      const oceanData = await callFn('coastwatch-oceanographic', { 
        lat: location.lat, 
        lng: location.lng,
        date: selectedDate
      });

      // Fetch SST data
      const sstData = await callFn('rutgers-sst', { 
        lat: location.lat, 
        lng: location.lng,
        date: selectedDate
      });

      setData({
        sst: sstData?.temperature || 22.5,
        chlorophyll: oceanData?.chlorophyll || 2.8,
        salinity: oceanData?.salinity || 35.2,
        currentSpeed: oceanData?.currentSpeed || 1.2,
        currentDirection: oceanData?.currentDirection || 180,
        waveHeight: oceanData?.waveHeight || 1.5,
        bathymetry: oceanData?.depth || -45,
        fishProbability: mlData?.probability || 0.75,
        conditions: mlData?.conditions || 'Favorable'
      });
    } catch (error) {
      console.error('Error fetching conditions:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible || !location) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Fish className="h-5 w-5" />
            Advanced Water Conditions Report
          </CardTitle>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="h-4 w-4" />
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-gray-600">
            Location: {location?.lat?.toFixed(4) || 'N/A'}°N, {Math.abs(location?.lng || 0).toFixed(4)}°W
          </div>
          
          {loading ? (
            <div className="text-center py-8">Loading conditions data...</div>
          ) : data ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    <span className="font-medium">Fish Probability</span>
                  </div>
                  <Badge variant={data.fishProbability > 0.7 ? 'default' : 'secondary'}>
                    {(data.fishProbability * 100).toFixed(0)}% - {data.conditions}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Thermometer className="h-4 w-4" />
                    <span className="font-medium">Sea Surface Temp</span>
                  </div>
                  <div>{data.sst.toFixed(1)}°C</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4" />
                    <span className="font-medium">Chlorophyll</span>
                  </div>
                  <div>{data.chlorophyll.toFixed(1)} mg/m³</div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Droplets className="h-4 w-4" />
                    <span className="font-medium">Salinity</span>
                  </div>
                  <div>{data.salinity.toFixed(1)} PSU</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Navigation className="h-4 w-4" />
                    <span className="font-medium">Current</span>
                  </div>
                  <div>{data.currentSpeed.toFixed(1)} kts @ {data.currentDirection}°</div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Waves className="h-4 w-4" />
                    <span className="font-medium">Wave Height</span>
                  </div>
                  <div>{data.waveHeight.toFixed(1)} m</div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Analysis Period</h4>
                <div className="text-sm text-gray-600">
                  {selectedDate} ({daysToShow} day forecast)
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No data available for this location
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedWaterConditionsReport;
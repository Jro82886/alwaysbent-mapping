import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';

interface SSTModel {
  id: string;
  name: string;
  source: string;
  resolution: string;
  updateFreq: string;
  endpoint: string;
}

interface SSTData {
  model: string;
  date: string;
  time: string;
  imageType: string;
  url: string;
  bounds: [number, number, number, number];
}

const SST_MODELS: SSTModel[] = [
  {
    id: 'rutgers-sst',
    name: 'Rutgers SST',
    source: 'Rutgers University',
    resolution: '1km',
    updateFreq: 'Daily',
    endpoint: 'rutgers-sst'
  },
  {
    id: 'noaa-rtofs',
    name: 'NOAA RTOFS',
    source: 'NOAA',
    resolution: '3km',
    updateFreq: '6-hourly',
    endpoint: 'noaa-rtofs-currents'
  },
  {
    id: 'coastwatch',
    name: 'CoastWatch',
    source: 'NOAA CoastWatch',
    resolution: '4km',
    updateFreq: 'Daily',
    endpoint: 'coastwatch-oceanographic'
  }
];

interface SSTControlsProps {
  onDataChange?: (data: SSTData[]) => void;
  onToggle?: (enabled: boolean) => void;
  map?: L.Map | null;
}

export default function SSTControls({ onDataChange, onToggle, map }: SSTControlsProps) {
  const [enabled, setEnabled] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>(SST_MODELS[0].id);
  const [opacity, setOpacity] = useState([0.7]);
  const [dateRange, setDateRange] = useState(7); // days
  const [imageType, setImageType] = useState('temperature');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SSTData[]>([]);
  const [error, setError] = useState<string | null>(null);

  const imageTypes = [
    { value: 'temperature', label: 'Sea Surface Temperature' },
    { value: 'anomaly', label: 'Temperature Anomaly' },
    { value: 'gradient', label: 'Temperature Gradient' },
    { value: 'fronts', label: 'Thermal Fronts' }
  ];

  useEffect(() => {
    if (enabled) {
      loadSSTData();
    }
  }, [enabled, selectedModel, dateRange, imageType]);

  const loadSSTData = async () => {
    if (!enabled) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const model = SST_MODELS.find(m => m.id === selectedModel);
      if (!model) throw new Error('Model not found');

      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(endDate.getDate() - dateRange);

      const { data: response, error } = await supabase.functions.invoke(model.endpoint, {
        body: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          imageType,
          bounds: map ? [
            map.getBounds().getWest(),
            map.getBounds().getSouth(),
            map.getBounds().getEast(),
            map.getBounds().getNorth()
          ] : [-80, 35, -65, 45] // Default Mid-Atlantic
        }
      });

      if (error) throw error;

      const sstData: SSTData[] = response?.images?.map((img: any) => ({
        model: model.name,
        date: img.date,
        time: img.time || '00:00',
        imageType,
        url: img.url,
        bounds: img.bounds || [-80, 35, -65, 45]
      })) || [];

      // Sort by date and time (newest first)
      sstData.sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time}`);
        const dateB = new Date(`${b.date} ${b.time}`);
        return dateB.getTime() - dateA.getTime();
      });

      setData(sstData);
      onDataChange?.(sstData);
    } catch (err) {
      console.error('SST data error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load SST data');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (checked: boolean) => {
    setEnabled(checked);
    onToggle?.(checked);
    if (!checked) {
      setData([]);
      onDataChange?.([]);
    }
  };

  const selectedModelInfo = SST_MODELS.find(m => m.id === selectedModel);

  return (
    <Card className="w-80 bg-white/95 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-lg">
          🌡️ Sea Surface Temperature
          <Switch
            checked={enabled}
            onCheckedChange={handleToggle}
          />
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {enabled && (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium">Model</label>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SST_MODELS.map(model => (
                    <SelectItem key={model.id} value={model.id}>
                      <div className="flex flex-col">
                        <span>{model.name}</span>
                        <span className="text-xs text-gray-500">
                          {model.resolution} • {model.updateFreq}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedModelInfo && (
                <div className="text-xs text-gray-600">
                  Source: {selectedModelInfo.source}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Image Type</label>
              <Select value={imageType} onValueChange={setImageType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {imageTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Date Range: {dateRange} days
              </label>
              <Slider
                value={[dateRange]}
                onValueChange={(value) => setDateRange(value[0])}
                min={1}
                max={30}
                step={1}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Opacity: {Math.round(opacity[0] * 100)}%
              </label>
              <Slider
                value={opacity}
                onValueChange={setOpacity}
                min={0.1}
                max={1}
                step={0.1}
                className="w-full"
              />
            </div>

            <Button 
              onClick={loadSSTData} 
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Loading...' : 'Refresh Data'}
            </Button>

            {error && (
              <div className="text-xs text-red-600 p-2 bg-red-50 rounded">
                {error}
              </div>
            )}

            {data.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-medium flex items-center justify-between">
                  Available Images
                  <Badge variant="secondary">{data.length}</Badge>
                </div>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {data.slice(0, 5).map((item, idx) => (
                    <div key={idx} className="text-xs p-2 bg-gray-50 rounded flex justify-between">
                      <span>{item.date}</span>
                      <span className="text-gray-600">{item.time}</span>
                    </div>
                  ))}
                  {data.length > 5 && (
                    <div className="text-xs text-gray-500 text-center">
                      +{data.length - 5} more images
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
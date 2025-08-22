import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/lib/supabase';

export default function HotspotsAnalyticsPanel() {
  const [realtimeHotspots, setRealtimeHotspots] = useState(false);
  const [futureHotspots, setFutureHotspots] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  const loadRealtimeHotspots = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('hotspots-api', {
        body: { type: 'realtime' }
      });
      if (error) throw error;
      setData(data);
    } catch (error) {
      console.error('Error loading realtime hotspots:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFutureHotspots = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('hotspots-api', {
        body: { type: 'forecast' }
      });
      if (error) throw error;
      setData(data);
    } catch (error) {
      console.error('Error loading future hotspots:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (realtimeHotspots) {
      loadRealtimeHotspots();
    }
  }, [realtimeHotspots]);

  useEffect(() => {
    if (futureHotspots) {
      loadFutureHotspots();
    }
  }, [futureHotspots]);

  return (
    <Card className="bg-white/95 backdrop-blur-sm w-80">
      <CardHeader>
        <CardTitle>Hotspots Analytics</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="realtime" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="realtime">Real-time</TabsTrigger>
            <TabsTrigger value="forecast">Forecast</TabsTrigger>
          </TabsList>
          
          <TabsContent value="realtime" className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <label className="font-medium text-red-600 text-sm">Real-time Hotspots</label>
              <Switch
                checked={realtimeHotspots}
                onCheckedChange={setRealtimeHotspots}
              />
            </div>
            {loading && <Badge variant="secondary">Loading...</Badge>}
            {data && realtimeHotspots && (
              <div className="text-sm text-gray-600">
                Found {data.hotspots?.length || 0} active hotspots
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="forecast" className="space-y-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <label className="font-medium text-blue-600 text-sm">Future Hotspots</label>
              <Switch
                checked={futureHotspots}
                onCheckedChange={setFutureHotspots}
              />
            </div>
            {loading && <Badge variant="secondary">Loading...</Badge>}
            {data && futureHotspots && (
              <div className="text-sm text-gray-600">
                Forecast shows {data.predictions?.length || 0} predicted hotspots
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
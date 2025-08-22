import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';

interface SystemStatus {
  hotspotJob: {
    lastRun: string;
    status: 'success' | 'failed' | 'running';
    runtime: number;
    rowCount: number;
  };
  frontend: {
    jsErrors: number;
    tileFailures: number;
    lastError: string;
  };
  services: {
    erddap: boolean;
    arcgis: boolean;
    wms: boolean;
  };
}

export function MonitoringDashboard() {
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSystemStatus();
    const interval = setInterval(loadSystemStatus, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  const loadSystemStatus = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('production-monitoring', {
        body: { action: 'status' }
      });

      if (error) throw error;
      setStatus(data);
    } catch (error) {
      console.error('Failed to load system status:', error);
    } finally {
      setLoading(false);
    }
  };

  const enableHotspotJob = async () => {
    try {
      await supabase.functions.invoke('hotspot-scheduler', {
        body: { action: 'enable' }
      });
      loadSystemStatus();
    } catch (error) {
      console.error('Failed to enable hotspot job:', error);
    }
  };

  if (loading) {
    return <div className="p-4">Loading system status...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold">System Monitoring</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Hotspot Job Status */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Hotspot Job</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Badge variant={status?.hotspotJob.status === 'success' ? 'default' : 'destructive'}>
                {status?.hotspotJob.status || 'Unknown'}
              </Badge>
              <p className="text-sm text-muted-foreground">
                Last run: {status?.hotspotJob.lastRun || 'Never'}
              </p>
              <p className="text-sm">
                Runtime: {status?.hotspotJob.runtime || 0}ms
              </p>
              <p className="text-sm">
                Rows processed: {status?.hotspotJob.rowCount || 0}
              </p>
              <Button onClick={enableHotspotJob} size="sm">
                Enable Daily Job
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Frontend Errors */}
        <Card>
          <CardHeader>
            <CardTitle>Frontend Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm">
                JS Errors: {status?.frontend.jsErrors || 0}
              </p>
              <p className="text-sm">
                Tile Failures: {status?.frontend.tileFailures || 0}
              </p>
              {status?.frontend.lastError && (
                <Alert>
                  <AlertDescription className="text-xs">
                    {status.frontend.lastError}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Service Status */}
        <Card>
          <CardHeader>
            <CardTitle>External Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>ERDDAP</span>
                <Badge variant={status?.services.erddap ? 'default' : 'destructive'}>
                  {status?.services.erddap ? 'Online' : 'Offline'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>ArcGIS</span>
                <Badge variant={status?.services.arcgis ? 'default' : 'destructive'}>
                  {status?.services.arcgis ? 'Online' : 'Offline'}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>WMS</span>
                <Badge variant={status?.services.wms ? 'default' : 'destructive'}>
                  {status?.services.wms ? 'Online' : 'Offline'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/supabase';

interface AutomationLog {
  id: string;
  job_type: string;
  status: string;
  details: any;
  run_at: string;
  error_message?: string;
}

interface HotspotStatus {
  activeHotspots: number;
  lastRun?: AutomationLog;
  recentRuns: AutomationLog[];
  isEnabled: boolean;
}

export default function AutoHotspotStatus() {
  const [status, setStatus] = useState<HotspotStatus>({
    activeHotspots: 0,
    recentRuns: [],
    isEnabled: true
  });
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const loadStatus = async () => {
    try {
      // Get recent automation logs
      const { data: logs } = await supabase
        .from('automation_logs')
        .select('*')
        .in('job_type', ['daily_hotspots', 'auto_hotspots'])
        .order('run_at', { ascending: false })
        .limit(5);

      // Get active hotspots count
      const { count } = await supabase
        .from('hotspot_persistence')
        .select('*', { count: 'exact' })
        .eq('is_active', true);

      // Get automation status
      const { data: autoStatus } = await supabase
        .from('hotspot_automation_status')
        .select('*')
        .single();

      setStatus({
        activeHotspots: count || 0,
        lastRun: logs?.[0],
        recentRuns: logs || [],
        isEnabled: autoStatus?.is_enabled || true
      });
    } catch (error) {
      console.error('Failed to load hotspot status:', error);
    } finally {
      setLoading(false);
    }
  };

  const triggerManual = async () => {
    setTriggering(true);
    try {
      const { data, error } = await supabase.functions.invoke('hotspot-scheduler', {
        body: { action: 'force' }
      });

      if (error) throw error;
      
      // Refresh status after trigger
      setTimeout(loadStatus, 2000);
    } catch (error) {
      console.error('Failed to trigger hotspots:', error);
    } finally {
      setTriggering(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="animate-pulse">Loading automation status...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          🔥 Automatic Hotspot System
          <Badge variant={status.isEnabled ? "default" : "secondary"}>
            {status.isEnabled ? "ACTIVE" : "DISABLED"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {status.activeHotspots}
            </div>
            <div className="text-sm text-gray-600">Active Hotspots</div>
          </div>
          <div>
            <div className="text-sm font-medium">
              {status.lastRun ? new Date(status.lastRun.run_at).toLocaleString() : 'Never'}
            </div>
            <div className="text-sm text-gray-600">Last Run</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium">Recent Runs:</div>
          {status.recentRuns.slice(0, 3).map((run) => (
            <div key={run.id} className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded">
              <span>{new Date(run.run_at).toLocaleString()}</span>
              <Badge variant={run.status === 'completed' ? "default" : "destructive"}>
                {run.status}
              </Badge>
              {run.details?.hotspots && (
                <span className="text-gray-600">{run.details.hotspots} hotspots</span>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <Button 
            onClick={triggerManual} 
            disabled={triggering}
            className="w-full"
          >
            {triggering ? 'Triggering...' : 'Force Calculate Now'}
          </Button>
          <div className="text-xs text-gray-500 text-center">
            Automatic runs daily at 6 AM UTC (2 AM EST)
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
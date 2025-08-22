import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';

interface TestResult {
  endpoint: string;
  status: 'success' | 'error' | 'loading';
  data?: any;
  error?: string;
  responseTime?: number;
}

export default function EndpointTester() {
  const [results, setResults] = useState<Record<string, TestResult>>({});

  const updateResult = (key: string, result: TestResult) => {
    setResults(prev => ({ ...prev, [key]: result }));
  };

  const testSupabaseFunction = async (functionName: string, payload?: any) => {
    const key = `supabase-${functionName}`;
    updateResult(key, { endpoint: functionName, status: 'loading' });
    
    const startTime = Date.now();
    try {
      const response = await fetch(`https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1/${functionName}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqbnhieXJsa3hyYW1uYmpscGhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5NzE3MjUsImV4cCI6MjA2OTU0NzcyNX0.8Mhb7HFvUFgONpkXgQGfHUqpJTGUvE_7A8jcGhQTCGI'
        },
        body: JSON.stringify(payload || {})
      });
      
      const data = await response.json();
      const responseTime = Date.now() - startTime;
      
      updateResult(key, {
        endpoint: functionName,
        status: response.ok ? 'success' : 'error',
        data: response.ok ? data : undefined,
        error: response.ok ? undefined : data.message || 'Request failed',
        responseTime
      });
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateResult(key, {
        endpoint: functionName,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime
      });
    }
  };

  const testWMSEndpoint = async (name: string, url: string) => {
    const key = `wms-${name}`;
    updateResult(key, { endpoint: name, status: 'loading' });
    
    const startTime = Date.now();
    try {
      const response = await fetch(url);
      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        const text = await response.text();
        updateResult(key, {
          endpoint: name,
          status: 'success',
          data: { size: text.length, contentType: response.headers.get('content-type') },
          responseTime
        });
      } else {
        updateResult(key, {
          endpoint: name,
          status: 'error',
          error: `HTTP ${response.status}: ${response.statusText}`,
          responseTime
        });
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      updateResult(key, {
        endpoint: name,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        responseTime
      });
    }
  };

  const renderResult = (result: TestResult) => {
    const getStatusIcon = () => {
      switch (result.status) {
        case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />;
        case 'error': return <XCircle className="h-4 w-4 text-red-500" />;
        case 'loading': return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      }
    };

    const getStatusBadge = () => {
      switch (result.status) {
        case 'success': return <Badge className="bg-green-100 text-green-800">Success</Badge>;
        case 'error': return <Badge className="bg-red-100 text-red-800">Error</Badge>;
        case 'loading': return <Badge className="bg-blue-100 text-blue-800">Loading</Badge>;
      }
    };

    return (
      <div className="flex items-center justify-between p-3 border rounded-lg">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <div className="font-medium">{result.endpoint}</div>
            {result.responseTime && (
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {result.responseTime}ms
              </div>
            )}
          </div>
        </div>
        <div className="text-right">
          {getStatusBadge()}
          {result.error && (
            <div className="text-sm text-red-600 mt-1 max-w-xs truncate">
              {result.error}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RefreshCw className="h-5 w-5" />
          Endpoint Health Checker
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="supabase" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="supabase">Supabase Functions</TabsTrigger>
            <TabsTrigger value="wms">WMS Layers</TabsTrigger>
            <TabsTrigger value="vessel">Vessel Data</TabsTrigger>
          </TabsList>

          <TabsContent value="supabase" className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={() => testSupabaseFunction('hotspots-api')}
                variant="outline"
                size="sm"
              >
                Test Hotspots API
              </Button>
              <Button 
                onClick={() => testSupabaseFunction('rutgers-sst')}
                variant="outline"
                size="sm"
              >
                Test SST Data
              </Button>
              <Button 
                onClick={() => testSupabaseFunction('weather-data')}
                variant="outline"
                size="sm"
              >
                Test Weather
              </Button>
              <Button 
                onClick={() => testSupabaseFunction('aishub-vessels')}
                variant="outline"
                size="sm"
              >
                Test AIS Vessels
              </Button>
            </div>
            
            <div className="space-y-2">
              {Object.entries(results)
                .filter(([key]) => key.startsWith('supabase-'))
                .map(([key, result]) => (
                  <div key={key}>{renderResult(result)}</div>
                ))
              }
            </div>
          </TabsContent>

          <TabsContent value="wms" className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={() => testWMSEndpoint('Rutgers SST', 'https://marine.rutgers.edu/thredds/wms/regions/gulfstream/sst.nc?service=WMS&request=GetCapabilities')}
                variant="outline"
                size="sm"
              >
                Test Rutgers SST
              </Button>
              <Button 
                onClick={() => testWMSEndpoint('Rutgers Chlorophyll', 'https://marine.rutgers.edu/thredds/wms/regions/gulfstream/chl.nc?service=WMS&request=GetCapabilities')}
                variant="outline"
                size="sm"
              >
                Test Chlorophyll
              </Button>
              <Button 
                onClick={() => testWMSEndpoint('CoastWatch SST', 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/erdMBsstd8day.html')}
                variant="outline"
                size="sm"
              >
                Test CoastWatch
              </Button>
              <Button 
                onClick={() => testWMSEndpoint('RTOFS Currents', 'https://nomads.ncep.noaa.gov/dods/rtofs/rtofs_global')}
                variant="outline"
                size="sm"
              >
                Test RTOFS
              </Button>
            </div>
            
            <div className="space-y-2">
              {Object.entries(results)
                .filter(([key]) => key.startsWith('wms-'))
                .map(([key, result]) => (
                  <div key={key}>{renderResult(result)}</div>
                ))
              }
            </div>
          </TabsContent>

          <TabsContent value="vessel" className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <Button 
                onClick={() => testSupabaseFunction('global-fishing-watch')}
                variant="outline"
                size="sm"
              >
                Test GFW Vessels
              </Button>
              <Button 
                onClick={() => testSupabaseFunction('aishub-vessels')}
                variant="outline"
                size="sm"
              >
                Test AIS Hub
              </Button>
            </div>
            
            <div className="space-y-2">
              {Object.entries(results)
                .filter(([key]) => key.startsWith('vessel-') || (key.startsWith('supabase-') && (key.includes('vessel') || key.includes('gfw') || key.includes('aishub'))))
                .map(([key, result]) => (
                  <div key={key}>{renderResult(result)}</div>
                ))
              }
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium mb-2">Quick Status Summary</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span>{Object.values(results).filter(r => r.status === 'success').length} Successful</span>
            </div>
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <span>{Object.values(results).filter(r => r.status === 'error').length} Failed</span>
            </div>
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-blue-500" />
              <span>{Object.values(results).filter(r => r.status === 'loading').length} Loading</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
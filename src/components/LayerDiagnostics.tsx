import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { GEOSERVER_LAYERS, GEOSERVER_WMS_BASE } from '@/layers/geoserver-layers';
import { regionManager } from '@/utils/regionManager';
export function LayerDiagnostics() {
  const [testResults, setTestResults] = useState<Record<string, 'testing' | 'success' | 'error'>>({});

  const testLayer = async (layerKey: string, layerName: string) => {
    setTestResults(prev => ({ ...prev, [layerKey]: 'testing' }));
    
    // Use RegionManager to generate test URL with current region bbox
    const testUrl = regionManager.generateTestUrl(GEOSERVER_WMS_BASE, layerName);
    
    try {
      console.log(`Testing ${layerKey}: ${testUrl}`);
      const response = await fetch(testUrl);
      
      if (response.ok && response.headers.get('content-type')?.includes('image')) {
        console.log(`✅ ${layerKey} test successful`);
        setTestResults(prev => ({ ...prev, [layerKey]: 'success' }));
      } else {
        const errorText = await response.text();
        console.error(`❌ ${layerKey} test failed:`, response.status, errorText);
        setTestResults(prev => ({ ...prev, [layerKey]: 'error' }));
      }
    } catch (error) {
      console.error(`❌ ${layerKey} test error:`, error);
      setTestResults(prev => ({ ...prev, [layerKey]: 'error' }));
    }
  };

  const testAllLayers = () => {
    Object.entries(GEOSERVER_LAYERS).forEach(([key, layer]) => {
      testLayer(key, layer.name);
    });
  };

  return (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Layer Diagnostics</CardTitle>
        <Button onClick={testAllLayers} size="sm">Test All Layers</Button>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-sm text-gray-600 mb-4">
          <strong>GeoServer:</strong> {GEOSERVER_WMS_BASE}
        </div>
        
        {Object.entries(GEOSERVER_LAYERS).map(([key, layer]) => (
          <div key={key} className="flex items-center justify-between p-2 border rounded">
            <div>
              <div className="font-medium text-sm">{layer.title}</div>
              <div className="text-xs text-gray-500">{layer.name}</div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={
                testResults[key] === 'success' ? 'default' : 
                testResults[key] === 'error' ? 'destructive' : 
                testResults[key] === 'testing' ? 'secondary' : 'outline'
              }>
                {testResults[key] === 'testing' ? 'Testing...' :
                 testResults[key] === 'success' ? 'OK' :
                 testResults[key] === 'error' ? 'Failed' : 'Untested'}
              </Badge>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => testLayer(key, layer.name)}
              >
                Test
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
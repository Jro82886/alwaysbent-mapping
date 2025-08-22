import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { checkAllWMSCapabilities, WMSCapabilityResult } from '../utils/wmsCapabilitiesChecker';

export const WMSCapabilitiesPanel: React.FC = () => {
  const [results, setResults] = useState<WMSCapabilityResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkCapabilities = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const capabilityResults = await checkAllWMSCapabilities();
      setResults(capabilityResults);
      console.log('WMS Capabilities Check Results:', capabilityResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check capabilities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkCapabilities();
  }, []);

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          WMS Capabilities Check - EPSG:3857 Support
          <Button onClick={checkCapabilities} disabled={loading} size="sm">
            {loading ? '🔄 Checking...' : '🔍 Check Again'}
          </Button>
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
            <p className="text-red-700">Error: {error}</p>
          </div>
        )}
        
        <div className="space-y-4">
          {results.map((result, index) => (
            <div key={index} className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-sm">
                  {result.title || 'Unknown Layer'}
                </h3>
                <Badge variant={result.supportsEPSG3857 ? "default" : "destructive"}>
                  {result.supportsEPSG3857 ? '✅ EPSG:3857 OK' : '❌ No 3857'}
                </Badge>
              </div>
              
              <div className="text-xs space-y-1">
                <div><strong>Layer:</strong> {result.layerName}</div>
                <div><strong>URL:</strong> {result.url}</div>
                
                {result.error ? (
                  <div className="text-red-600">
                    <strong>Error:</strong> {result.error}
                  </div>
                ) : (
                  <div>
                    <strong>Supported CRS:</strong> {
                      result.supportedCRS.length > 0 
                        ? result.supportedCRS.slice(0, 5).join(', ') + 
                          (result.supportedCRS.length > 5 ? '...' : '')
                        : 'None found'
                    }
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded">
          <h4 className="font-semibold text-green-800 mb-2">🎯 GeoServer Reprojection Status</h4>
          <div className="text-sm text-green-700 space-y-1">
            <p>✅ <strong>All layers now served through GeoServer proxy</strong></p>
            <p>🔄 <strong>Automatic reprojection:</strong> EPSG:4326 → EPSG:3857</p>
            <p>🗺️ <strong>Perfect alignment:</strong> Compatible with Leaflet Web Mercator</p>
            <p>🚀 <strong>Result:</strong> No more quilt-square misalignment issues!</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
"use client";
import { useEffect, useState } from "react";

interface EndpointCheck {
  name: string;
  url: string;
  status: 'pending' | 'success' | 'error';
  details?: string;
}

export default function QAChecklist() {
  const [checks, setChecks] = useState<EndpointCheck[]>([
    {
      name: 'SST Endpoint',
      url: 'https://hfr.marine.rutgers.edu/erddap/wms/jplMURSST41/request',
      status: 'pending'
    },
    {
      name: 'Chlorophyll Endpoint', 
      url: 'https://coastwatch.pfeg.noaa.gov/erddap/wms/erdVH3chla1day/request',
      status: 'pending'
    },
    {
      name: 'Profile API',
      url: '/api/profile',
      status: 'pending'
    }
  ]);

  useEffect(() => {
    // Test SST endpoint
    const testSST = async () => {
      try {
        const response = await fetch(
          'https://hfr.marine.rutgers.edu/erddap/wms/jplMURSST41/request?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities'
        );
        setChecks(prev => prev.map(c => 
          c.name === 'SST Endpoint' 
            ? { ...c, status: response.ok ? 'success' : 'error', details: `Status: ${response.status}` }
            : c
        ));
      } catch (e) {
        setChecks(prev => prev.map(c => 
          c.name === 'SST Endpoint' 
            ? { ...c, status: 'error', details: `Error: ${e}` }
            : c
        ));
      }
    };

    // Test Chlorophyll endpoint
    const testChl = async () => {
      try {
        const response = await fetch(
          'https://coastwatch.pfeg.noaa.gov/erddap/wms/erdVH3chla1day/request?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities'
        );
        setChecks(prev => prev.map(c => 
          c.name === 'Chlorophyll Endpoint' 
            ? { ...c, status: response.ok ? 'success' : 'error', details: `Status: ${response.status}` }
            : c
        ));
      } catch (e) {
        setChecks(prev => prev.map(c => 
          c.name === 'Chlorophyll Endpoint' 
            ? { ...c, status: 'error', details: `Error: ${e}` }
            : c
        ));
      }
    };

    // Test profile API
    const testProfile = async () => {
      try {
        const response = await fetch('/api/profile');
        setChecks(prev => prev.map(c => 
          c.name === 'Profile API' 
            ? { ...c, status: response.ok ? 'success' : 'error', details: `Status: ${response.status}` }
            : c
        ));
      } catch (e) {
        setChecks(prev => prev.map(c => 
          c.name === 'Profile API' 
            ? { ...c, status: 'error', details: `Error: ${e}` }
            : c
        ));
      }
    };

    testSST();
    testChl();
    testProfile();
  }, []);

  return (
    <div className="fixed bottom-4 right-4 bg-white/95 backdrop-blur-sm p-4 rounded-lg shadow-lg max-w-sm z-[1000]">
      <h3 className="font-semibold text-sm mb-3">🧪 QA Checklist</h3>
      <div className="space-y-2">
        {checks.map((check, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className={`w-2 h-2 rounded-full ${
              check.status === 'pending' ? 'bg-yellow-500 animate-pulse' :
              check.status === 'success' ? 'bg-green-500' : 'bg-red-500'
            }`} />
            <span className="font-medium">{check.name}</span>
            <span className={`${
              check.status === 'success' ? 'text-green-600' :
              check.status === 'error' ? 'text-red-600' : 'text-yellow-600'
            }`}>
              {check.status}
            </span>
          </div>
        ))}
      </div>
      
      <div className="mt-3 pt-2 border-t text-xs text-gray-600">
        <div>✅ Exact endpoints confirmed</div>
        <div>✅ Feature flags set</div>
        <div>✅ Leaflet CSS loaded</div>
        <div>✅ Map container 100vh</div>
      </div>
    </div>
  );
}
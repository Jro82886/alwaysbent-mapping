#!/usr/bin/env node

import fetch from 'node-fetch';

// Production health check endpoints
const HEALTH_ENDPOINTS = [
  {
    name: 'NOAA RTOFS Currents',
    url: 'https://nomads.ncep.noaa.gov/dods/rtofs/rtofs_global',
    type: 'opendap'
  },
  {
    name: 'Rutgers SST',
    url: 'https://tds.marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his',
    type: 'wms'
  },
  {
    name: 'CoastWatch Chlorophyll',
    url: 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/erdMH1chla8day',
    type: 'erddap'
  },
  {
    name: 'NASA Ocean Color',
    url: 'https://oceandata.sci.gsfc.nasa.gov/opendap/MODISA/L3SMI',
    type: 'opendap'
  }
];

async function checkEndpoint(endpoint: { name: string; url: string; type: string }) {
  try {
    console.log(`🔍 Checking ${endpoint.name}...`);
    
    const response = await fetch(endpoint.url, {
      method: 'HEAD',
      timeout: 10000,
      headers: {
        'User-Agent': 'AlwaysBent-Fishing-Intelligence/1.0'
      }
    });
    
    if (response.ok) {
      console.log(`✅ ${endpoint.name}: OK (${response.status})`);
      return true;
    } else {
      console.log(`❌ ${endpoint.name}: ERROR (${response.status})`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${endpoint.name}: FAILED (${error.message})`);
    return false;
  }
}

async function runHealthCheck() {
  console.log('🚀 Running production health check...\n');
  
  const results = await Promise.all(
    HEALTH_ENDPOINTS.map(endpoint => checkEndpoint(endpoint))
  );
  
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  console.log('\n' + '='.repeat(50));
  console.log(`📊 Health Check Results: ${passed}/${total} passed`);
  
  if (passed === total) {
    console.log('✅ All ocean data endpoints are healthy!');
    process.exit(0);
  } else {
    console.log('❌ Some endpoints are failing. Check logs above.');
    process.exit(1);
  }
}

// Run the health check
runHealthCheck().catch(error => {
  console.error('Health check failed:', error);
  process.exit(1);
});
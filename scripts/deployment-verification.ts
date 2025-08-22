#!/usr/bin/env tsx
/**
 * Comprehensive Deployment Verification Script
 * Automatically checks all critical systems for August 18, 2025 production launch
 */

interface VerificationResult {
  name: string;
  status: 'pass' | 'fail' | 'warn';
  message: string;
  responseTime?: number;
  data?: any;
}

const SUPABASE_BASE = 'https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1';

// Layer endpoints to verify
const LAYER_ENDPOINTS = [
  {
    name: 'Rutgers SST',
    url: 'https://tds.marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his?service=WMS&version=1.3.0&request=GetCapabilities',
    type: 'wms'
  },
  {
    name: 'CoastWatch Chlorophyll',
    url: 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/erdMH1chla8day.html',
    type: 'erddap'
  },
  {
    name: 'GEBCO Bathymetry',
    url: 'https://wms.gebco.net/mapserv?service=WMS&version=1.3.0&request=GetCapabilities',
    type: 'wms'
  },
  {
    name: 'NOAA RTOFS Currents',
    url: 'https://nomads.ncep.noaa.gov/dods/rtofs/rtofs_global',
    type: 'opendap'
  }
];

// Vessel data endpoints
const VESSEL_ENDPOINTS = [
  {
    name: 'AIS Hub Vessels',
    url: `${SUPABASE_BASE}/aishub-vessels`,
    type: 'supabase'
  },
  {
    name: 'Global Fishing Watch',
    url: `${SUPABASE_BASE}/global-fishing-watch`,
    type: 'supabase'
  }
];

// Hotspot API endpoints
const HOTSPOT_ENDPOINTS = [
  {
    name: 'Hotspots API',
    url: `${SUPABASE_BASE}/hotspots-api`,
    type: 'supabase'
  },
  {
    name: 'Real Hotspot Scorer',
    url: `${SUPABASE_BASE}/real-hotspot-scorer`,
    type: 'supabase'
  }
];

async function checkEndpoint(endpoint: any): Promise<VerificationResult> {
  const startTime = Date.now();
  
  try {
    console.log(`🔍 Checking ${endpoint.name}...`);
    
    const response = await fetch(endpoint.url, {
      method: endpoint.type === 'supabase' ? 'POST' : 'HEAD',
      headers: {
        'User-Agent': 'ABFI-Deployment-Verification/1.0',
        'Content-Type': 'application/json'
      },
      body: endpoint.type === 'supabase' ? JSON.stringify({
        test: true,
        date: '2025-08-18'
      }) : undefined,
      signal: AbortSignal.timeout(15000)
    });
    
    const responseTime = Date.now() - startTime;
    
    if (response.ok) {
      let data = null;
      if (endpoint.type === 'supabase') {
        try {
          data = await response.json();
        } catch (e) {
          // Non-JSON response is ok for some endpoints
        }
      }
      
      return {
        name: endpoint.name,
        status: 'pass',
        message: `OK (${response.status}) - ${responseTime}ms`,
        responseTime,
        data
      };
    } else {
      return {
        name: endpoint.name,
        status: 'fail',
        message: `HTTP ${response.status} - ${responseTime}ms`,
        responseTime
      };
    }
  } catch (error: any) {
    const responseTime = Date.now() - startTime;
    return {
      name: endpoint.name,
      status: 'fail',
      message: `Error: ${error.message} - ${responseTime}ms`,
      responseTime
    };
  }
}

async function runVerification() {
  console.log('🚀 ABFI Deployment Verification - August 18, 2025\n');
  
  const allResults: VerificationResult[] = [];
  
  // Check layer endpoints
  console.log('📊 Verifying Oceanographic Layer Endpoints...');
  const layerResults = await Promise.all(
    LAYER_ENDPOINTS.map(endpoint => checkEndpoint(endpoint))
  );
  allResults.push(...layerResults);
  
  // Check vessel endpoints  
  console.log('\n🚢 Verifying Vessel Data Endpoints...');
  const vesselResults = await Promise.all(
    VESSEL_ENDPOINTS.map(endpoint => checkEndpoint(endpoint))
  );
  allResults.push(...vesselResults);
  
  // Check hotspot endpoints
  console.log('\n🎯 Verifying Hotspot API Endpoints...');
  const hotspotResults = await Promise.all(
    HOTSPOT_ENDPOINTS.map(endpoint => checkEndpoint(endpoint))
  );
  allResults.push(...hotspotResults);
  
  // Generate report
  console.log('\n' + '='.repeat(60));
  console.log('📋 DEPLOYMENT VERIFICATION REPORT');
  console.log('='.repeat(60));
  
  const passed = allResults.filter(r => r.status === 'pass').length;
  const failed = allResults.filter(r => r.status === 'fail').length;
  const warned = allResults.filter(r => r.status === 'warn').length;
  
  allResults.forEach(result => {
    const icon = result.status === 'pass' ? '✅' : 
                 result.status === 'warn' ? '⚠️' : '❌';
    console.log(`${icon} ${result.name}: ${result.message}`);
  });
  
  console.log('\n' + '='.repeat(60));
  console.log(`📊 Results: ${passed} passed, ${failed} failed, ${warned} warnings`);
  console.log(`⏱️  Average response time: ${Math.round(
    allResults.reduce((sum, r) => sum + (r.responseTime || 0), 0) / allResults.length
  )}ms`);
  
  if (failed === 0) {
    console.log('✅ DEPLOYMENT VERIFICATION PASSED - READY FOR PRODUCTION');
    process.exit(0);
  } else {
    console.log('❌ DEPLOYMENT VERIFICATION FAILED - FIX ISSUES BEFORE LAUNCH');
    process.exit(1);
  }
}

// Run verification
runVerification().catch(error => {
  console.error('❌ Verification failed:', error);
  process.exit(1);
});
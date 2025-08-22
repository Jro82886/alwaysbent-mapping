#!/usr/bin/env node

const SUPABASE_URL = 'https://kjnxbyrlkxramnbjlphr.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqbnhieXJsa3hyYW1uYmpscGhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwOTQwMjQsImV4cCI6MjA2OTY3MDAyNH0.bZOp_bLXrBPNBNGH9C6k3Ej4fVZGWjkXtBZGYEGKqCE';

const tests = [
  {
    name: 'SST Edge Detection',
    url: `${SUPABASE_URL}/functions/v1/sst-edge-detection`,
    payload: {
      bbox: [-76, 38, -72, 41],
      date: "2025-08-18",
      model: "rutgers_gulfstream",
      crs: "EPSG:3857"
    },
    validate: (data) => data.ok && data.edge && data.edge.type === 'FeatureCollection'
  },
  {
    name: 'Hotspots API',
    url: `${SUPABASE_URL}/functions/v1/hotspots-api`,
    payload: {
      bbox: [-76, 38, -72, 41],
      date: "2025-08-18",
      species: "tuna"
    },
    validate: (data) => data.ok && Array.isArray(data.points)
  },
  {
    name: 'Fishing Intelligence',
    url: `${SUPABASE_URL}/functions/v1/fishing-intelligence`,
    payload: {
      bbox: [-76, 38, -72, 41],
      date: "2025-08-18",
      horizon: "36h"
    },
    validate: (data) => data.ok && data.thermocline && data.gulfStream
  }
];

async function runTest(test) {
  console.log(`\n🧪 Testing: ${test.name}`);
  console.log(`📍 URL: ${test.url}`);
  
  const curlCommand = `curl -i -X POST "${test.url}" \\
 -H "Authorization: Bearer ${ANON_KEY}" \\
 -H "Content-Type: application/json" \\
 -d '${JSON.stringify(test.payload)}'`;
  
  console.log(`📋 cURL Command:\n${curlCommand}\n`);

  try {
    const response = await fetch(test.url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(test.payload)
    });

    const data = await response.json();
    const isValid = test.validate(data);
    const status = response.status;

    console.log(`📊 Status: ${status} ${response.statusText}`);
    console.log(`✅ Valid Response: ${isValid ? 'YES' : 'NO'}`);
    
    if (status >= 200 && status < 300 && isValid) {
      console.log(`🎉 ${test.name}: PASSED`);
    } else {
      console.log(`❌ ${test.name}: FAILED`);
      console.log(`📄 Response:`, JSON.stringify(data, null, 2));
    }
    
    return { name: test.name, passed: status >= 200 && status < 300 && isValid, status, data };
  } catch (error) {
    console.log(`💥 ${test.name}: ERROR - ${error.message}`);
    return { name: test.name, passed: false, error: error.message };
  }
}

async function runAllTests() {
  console.log('🚀 Running Edge Function Smoke Tests...');
  console.log('=' .repeat(60));
  
  const results = [];
  
  for (const test of tests) {
    const result = await runTest(test);
    results.push(result);
    await new Promise(resolve => setTimeout(resolve, 1000)); // 1s delay between tests
  }
  
  console.log('\n' + '=' .repeat(60));
  console.log('📋 SUMMARY:');
  
  let passedCount = 0;
  results.forEach(result => {
    const status = result.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`  ${status} - ${result.name}`);
    if (result.passed) passedCount++;
  });
  
  console.log(`\n🎯 Results: ${passedCount}/${results.length} tests passed`);
  
  if (passedCount === results.length) {
    console.log('🎉 All edge functions are working! Ready for vessel/AIS integration.');
  } else {
    console.log('⚠️  Some edge functions failed. Fix these before proceeding with vessel/AIS.');
  }
}

// Run if called directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { runAllTests, tests };
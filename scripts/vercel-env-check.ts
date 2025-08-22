#!/usr/bin/env node

// Environment variables required for WMS and ocean data services
const REQUIRED_ENV_VARS = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'OPENWEATHERMAP_API_KEY',
  'NOAA_API_KEY',
  'GLOBAL_FISHING_WATCH_API_KEY',
  'AMENTUM_API_KEY',
  'RUTGERS_API_KEY',
  'AISHUB_API_KEY',
  'NASA_EARTHDATA_API_KEY',
  'ARCGIS_API_KEY'
];

const OPTIONAL_ENV_VARS = [
  'VERCEL_URL',
  'NODE_ENV'
];

function checkEnvironmentVariables() {
  console.log('🔍 Checking environment variables...\n');
  
  let hasErrors = false;
  
  // Check required variables
  console.log('📋 Required Variables:');
  for (const varName of REQUIRED_ENV_VARS) {
    const value = process.env[varName];
    if (!value) {
      console.log(`❌ ${varName}: MISSING`);
      hasErrors = true;
    } else {
      const masked = value.length > 8 ? 
        value.substring(0, 4) + '...' + value.substring(value.length - 4) : 
        '***';
      console.log(`✅ ${varName}: ${masked}`);
    }
  }
  
  // Check optional variables
  console.log('\n📋 Optional Variables:');
  for (const varName of OPTIONAL_ENV_VARS) {
    const value = process.env[varName];
    if (value) {
      console.log(`✅ ${varName}: ${value}`);
    } else {
      console.log(`⚠️  ${varName}: not set`);
    }
  }
  
  console.log('\n' + '='.repeat(50));
  
  if (hasErrors) {
    console.log('❌ Environment check FAILED');
    console.log('Missing required environment variables.');
    console.log('Please set them in Vercel dashboard or .env file.');
    process.exit(1);
  } else {
    console.log('✅ Environment check PASSED');
    console.log('All required environment variables are set.');
  }
}

// Run the check
checkEnvironmentVariables();
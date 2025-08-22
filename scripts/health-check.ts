#!/usr/bin/env tsx
// Health check script to verify all ocean layers before deployment
import { runHealthCheck } from '../src/utils/verifyOceanLayers';

async function main() {
  console.log('🌊 Starting Ocean Layers Health Check...\n');
  
  try {
    const allOk = await runHealthCheck();
    
    if (allOk) {
      console.log('\n✅ HEALTH CHECK PASSED - READY TO DEPLOY');
      process.exit(0);
    } else {
      console.log('\n❌ HEALTH CHECK FAILED - FIX ISSUES BEFORE DEPLOY');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Health check failed with error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
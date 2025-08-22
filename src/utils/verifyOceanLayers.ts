// Health check utility to verify all WMS endpoints
import { OCEAN_DATA_ENDPOINTS, LAYER_SPECS } from '@/layers/comprehensive-layers';

interface LayerHealthStatus {
  url: string;
  layer: string;
  status: 'OK' | 'ERROR' | 'TIMEOUT';
  responseTime?: number;
  error?: string;
}

export class OceanLayerHealthChecker {
  private timeout = 10000; // 10 second timeout
  
  async checkWMSCapabilities(baseUrl: string): Promise<{ status: string; error?: string; responseTime?: number }> {
    const start = Date.now();
    const capabilitiesUrl = `${baseUrl}?service=WMS&request=GetCapabilities&version=1.3.0`;
    
    try {
      const response = await fetch(capabilitiesUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/xml' },
        signal: AbortSignal.timeout(this.timeout)
      });
      
      const responseTime = Date.now() - start;
      
      if (!response.ok) {
        return { status: 'ERROR', error: `HTTP ${response.status}`, responseTime };
      }
      
      const text = await response.text();
      if (!text.includes('WMS_Capabilities') && !text.includes('Capabilities')) {
        return { status: 'ERROR', error: 'Invalid capabilities response', responseTime };
      }
      
      return { status: 'OK', responseTime };
    } catch (error) {
      const responseTime = Date.now() - start;
      if (error instanceof Error && error.name === 'TimeoutError') {
        return { status: 'TIMEOUT', error: 'Request timeout', responseTime };
      }
      return { status: 'ERROR', error: error instanceof Error ? error.message : 'Unknown error', responseTime };
    }
  }
  
  async checkAllEndpoints(): Promise<LayerHealthStatus[]> {
    const results: LayerHealthStatus[] = [];
    
    // Check all unique base URLs
    const uniqueUrls = new Set(Object.values(LAYER_SPECS).map(spec => spec.url));
    
    for (const url of uniqueUrls) {
      const layers = Object.entries(LAYER_SPECS)
        .filter(([_, spec]) => spec.url === url)
        .map(([key, spec]) => ({ key, layer: spec.layers }));
      
      const healthCheck = await this.checkWMSCapabilities(url);
      
      for (const { layer } of layers) {
        results.push({
          url,
          layer,
          status: healthCheck.status as 'OK' | 'ERROR' | 'TIMEOUT',
          responseTime: healthCheck.responseTime,
          error: healthCheck.error
        });
      }
    }
    
    return results;
  }
  
  printHealthReport(results: LayerHealthStatus[]) {
    console.log('\n🌊 OCEAN LAYERS HEALTH CHECK REPORT\n');
    console.log('=' .repeat(60));
    
    let okCount = 0;
    let errorCount = 0;
    let timeoutCount = 0;
    
    results.forEach(result => {
      const statusIcon = result.status === 'OK' ? '✅' : result.status === 'TIMEOUT' ? '⏰' : '❌';
      const timeStr = result.responseTime ? `(${result.responseTime}ms)` : '';
      
      console.log(`${statusIcon} ${result.layer}`);
      console.log(`   URL: ${result.url}`);
      console.log(`   Status: ${result.status} ${timeStr}`);
      if (result.error) console.log(`   Error: ${result.error}`);
      console.log('');
      
      if (result.status === 'OK') okCount++;
      else if (result.status === 'TIMEOUT') timeoutCount++;
      else errorCount++;
    });
    
    console.log('=' .repeat(60));
    console.log(`📊 SUMMARY: ${okCount} OK, ${errorCount} ERROR, ${timeoutCount} TIMEOUT`);
    
    if (errorCount === 0 && timeoutCount === 0) {
      console.log('🎉 ALL SYSTEMS GO - READY TO SHIP!');
      return true;
    } else {
      console.log('⚠️  ISSUES DETECTED - FIX BEFORE SHIPPING');
      return false;
    }
  }
}

// Run health check if called directly
export async function runHealthCheck() {
  const checker = new OceanLayerHealthChecker();
  const results = await checker.checkAllEndpoints();
  return checker.printHealthReport(results);
}
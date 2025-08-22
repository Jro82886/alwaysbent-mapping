#!/usr/bin/env tsx
/**
 * Layer Endpoint Monitoring Script
 * Continuously monitors oceanographic data layer health
 */

interface LayerHealth {
  name: string;
  url: string;
  status: 'healthy' | 'degraded' | 'down';
  lastCheck: Date;
  responseTime: number;
  errorCount: number;
  uptime: number;
}

const LAYER_ENDPOINTS = [
  {
    name: 'Rutgers SST',
    url: 'https://tds.marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his',
    checkUrl: 'https://tds.marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his?service=WMS&version=1.3.0&request=GetCapabilities'
  },
  {
    name: 'CoastWatch Chlorophyll', 
    url: 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/erdMH1chla8day',
    checkUrl: 'https://coastwatch.pfeg.noaa.gov/erddap/griddap/erdMH1chla8day.html'
  },
  {
    name: 'GEBCO Bathymetry',
    url: 'https://wms.gebco.net/mapserv',
    checkUrl: 'https://wms.gebco.net/mapserv?service=WMS&version=1.3.0&request=GetCapabilities'
  },
  {
    name: 'NOAA RTOFS Currents',
    url: 'https://nomads.ncep.noaa.gov/dods/rtofs/rtofs_global',
    checkUrl: 'https://nomads.ncep.noaa.gov/dods/rtofs/rtofs_global.html'
  },
  {
    name: 'NOAA Wave Watch',
    url: 'https://nomads.ncep.noaa.gov/dods/wave/nww3',
    checkUrl: 'https://nomads.ncep.noaa.gov/dods/wave/nww3.html'
  }
];

class LayerMonitor {
  private healthMap = new Map<string, LayerHealth>();
  private checkInterval = 300000; // 5 minutes
  private running = false;

  constructor() {
    // Initialize health tracking
    LAYER_ENDPOINTS.forEach(endpoint => {
      this.healthMap.set(endpoint.name, {
        name: endpoint.name,
        url: endpoint.url,
        status: 'healthy',
        lastCheck: new Date(),
        responseTime: 0,
        errorCount: 0,
        uptime: 100
      });
    });
  }

  async checkLayer(endpoint: any): Promise<void> {
    const health = this.healthMap.get(endpoint.name)!;
    const startTime = Date.now();

    try {
      const response = await fetch(endpoint.checkUrl, {
        method: 'HEAD',
        headers: {
          'User-Agent': 'ABFI-Layer-Monitor/1.0'
        },
        signal: AbortSignal.timeout(10000)
      });

      const responseTime = Date.now() - startTime;
      
      if (response.ok) {
        health.status = responseTime > 5000 ? 'degraded' : 'healthy';
        health.responseTime = responseTime;
        health.errorCount = Math.max(0, health.errorCount - 1);
        health.uptime = Math.min(100, health.uptime + 0.1);
      } else {
        health.status = 'degraded';
        health.errorCount++;
        health.uptime = Math.max(0, health.uptime - 1);
      }
    } catch (error) {
      health.status = 'down';
      health.errorCount++;
      health.uptime = Math.max(0, health.uptime - 2);
      health.responseTime = Date.now() - startTime;
    }

    health.lastCheck = new Date();
    
    // Log status changes
    const icon = health.status === 'healthy' ? '✅' : 
                 health.status === 'degraded' ? '⚠️' : '❌';
    console.log(`${icon} ${health.name}: ${health.status} (${health.responseTime}ms, ${health.uptime.toFixed(1)}% uptime)`);
  }

  async runCheck(): Promise<void> {
    console.log(`🔍 Layer health check - ${new Date().toISOString()}`);
    
    await Promise.all(
      LAYER_ENDPOINTS.map(endpoint => this.checkLayer(endpoint))
    );

    // Summary
    const healthy = Array.from(this.healthMap.values()).filter(h => h.status === 'healthy').length;
    const degraded = Array.from(this.healthMap.values()).filter(h => h.status === 'degraded').length;
    const down = Array.from(this.healthMap.values()).filter(h => h.status === 'down').length;
    
    console.log(`📊 Summary: ${healthy} healthy, ${degraded} degraded, ${down} down\n`);
  }

  start(): void {
    if (this.running) return;
    
    console.log('🚀 Starting Layer Endpoint Monitor...\n');
    this.running = true;
    
    // Initial check
    this.runCheck();
    
    // Schedule periodic checks
    setInterval(() => {
      if (this.running) {
        this.runCheck();
      }
    }, this.checkInterval);
  }

  stop(): void {
    this.running = false;
    console.log('🛑 Layer monitor stopped');
  }

  getHealthReport(): any {
    return {
      timestamp: new Date().toISOString(),
      layers: Array.from(this.healthMap.values()),
      summary: {
        healthy: Array.from(this.healthMap.values()).filter(h => h.status === 'healthy').length,
        degraded: Array.from(this.healthMap.values()).filter(h => h.status === 'degraded').length,
        down: Array.from(this.healthMap.values()).filter(h => h.status === 'down').length,
        averageResponseTime: Array.from(this.healthMap.values()).reduce((sum, h) => sum + h.responseTime, 0) / this.healthMap.size,
        averageUptime: Array.from(this.healthMap.values()).reduce((sum, h) => sum + h.uptime, 0) / this.healthMap.size
      }
    };
  }
}

// CLI usage
if (require.main === module) {
  const monitor = new LayerMonitor();
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down monitor...');
    monitor.stop();
    process.exit(0);
  });
  
  monitor.start();
}

export { LayerMonitor };
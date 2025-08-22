#!/usr/bin/env tsx
/**
 * Vessel Data Monitoring Script
 * Verifies AIS and vessel tracking data freshness and quality
 */

interface VesselDataHealth {
  endpoint: string;
  status: 'fresh' | 'stale' | 'error';
  lastUpdate: Date;
  vesselCount: number;
  dataAge: number; // minutes
  errorMessage?: string;
}

const SUPABASE_BASE = 'https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1';

const VESSEL_ENDPOINTS = [
  {
    name: 'AIS Hub Vessels',
    url: `${SUPABASE_BASE}/aishub-vessels`,
    expectedMinVessels: 10
  },
  {
    name: 'Global Fishing Watch',
    url: `${SUPABASE_BASE}/global-fishing-watch`, 
    expectedMinVessels: 5
  },
  {
    name: 'Vessel Tracking Enhanced',
    url: `${SUPABASE_BASE}/vessel-tracking-enhanced`,
    expectedMinVessels: 1
  }
];

class VesselDataMonitor {
  async checkVesselEndpoint(endpoint: any): Promise<VesselDataHealth> {
    try {
      console.log(`🚢 Checking ${endpoint.name}...`);
      
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'ABFI-Vessel-Monitor/1.0'
        },
        body: JSON.stringify({
          bounds: {
            north: 41.0,
            south: 40.0,
            east: -73.0,
            west: -74.0
          },
          test: true
        }),
        signal: AbortSignal.timeout(15000)
      });

      if (!response.ok) {
        return {
          endpoint: endpoint.name,
          status: 'error',
          lastUpdate: new Date(),
          vesselCount: 0,
          dataAge: 0,
          errorMessage: `HTTP ${response.status}`
        };
      }

      const data = await response.json();
      
      // Extract vessel data based on response format
      let vessels = [];
      let dataTimestamp = new Date();
      
      if (data.vessels) {
        vessels = data.vessels;
      } else if (data.features) {
        vessels = data.features;
      } else if (Array.isArray(data)) {
        vessels = data;
      }

      // Calculate data age from most recent vessel timestamp
      if (vessels.length > 0) {
        const timestamps = vessels
          .map((v: any) => {
            const ts = v.timestamp || v.properties?.timestamp || v.last_position_utc;
            return ts ? new Date(ts) : null;
          })
          .filter(Boolean)
          .sort((a: Date, b: Date) => b.getTime() - a.getTime());
        
        if (timestamps.length > 0) {
          dataTimestamp = timestamps[0];
        }
      }

      const dataAge = (Date.now() - dataTimestamp.getTime()) / (1000 * 60); // minutes
      
      let status: 'fresh' | 'stale' | 'error' = 'fresh';
      if (dataAge > 60) status = 'stale'; // Data older than 1 hour
      if (vessels.length < endpoint.expectedMinVessels) status = 'stale';

      return {
        endpoint: endpoint.name,
        status,
        lastUpdate: new Date(),
        vesselCount: vessels.length,
        dataAge: Math.round(dataAge)
      };

    } catch (error: any) {
      return {
        endpoint: endpoint.name,
        status: 'error',
        lastUpdate: new Date(),
        vesselCount: 0,
        dataAge: 0,
        errorMessage: error.message
      };
    }
  }

  async runVesselCheck(): Promise<VesselDataHealth[]> {
    console.log('🚀 Vessel Data Health Check - August 18, 2025\n');
    
    const results = await Promise.all(
      VESSEL_ENDPOINTS.map(endpoint => this.checkVesselEndpoint(endpoint))
    );

    // Display results
    console.log('📊 Vessel Data Health Report:');
    console.log('='.repeat(50));
    
    results.forEach(result => {
      const icon = result.status === 'fresh' ? '✅' : 
                   result.status === 'stale' ? '⚠️' : '❌';
      
      console.log(`${icon} ${result.endpoint}:`);
      console.log(`   Vessels: ${result.vesselCount}`);
      console.log(`   Data Age: ${result.dataAge} minutes`);
      console.log(`   Status: ${result.status.toUpperCase()}`);
      if (result.errorMessage) {
        console.log(`   Error: ${result.errorMessage}`);
      }
      console.log('');
    });

    const fresh = results.filter(r => r.status === 'fresh').length;
    const stale = results.filter(r => r.status === 'stale').length;
    const errors = results.filter(r => r.status === 'error').length;
    
    console.log(`📈 Summary: ${fresh} fresh, ${stale} stale, ${errors} errors`);
    console.log(`🚢 Total vessels tracked: ${results.reduce((sum, r) => sum + r.vesselCount, 0)}`);
    
    return results;
  }

  async startContinuousMonitoring(intervalMinutes: number = 15): Promise<void> {
    console.log(`🔄 Starting continuous vessel monitoring (${intervalMinutes}min intervals)...\n`);
    
    // Initial check
    await this.runVesselCheck();
    
    // Schedule periodic checks
    setInterval(async () => {
      console.log(`\n⏰ Scheduled vessel check - ${new Date().toISOString()}`);
      await this.runVesselCheck();
    }, intervalMinutes * 60 * 1000);
  }
}

// CLI usage
if (require.main === module) {
  const monitor = new VesselDataMonitor();
  
  const args = process.argv.slice(2);
  const continuous = args.includes('--continuous');
  const interval = parseInt(args.find(arg => arg.startsWith('--interval='))?.split('=')[1] || '15');
  
  if (continuous) {
    monitor.startContinuousMonitoring(interval);
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down vessel monitor...');
      process.exit(0);
    });
  } else {
    monitor.runVesselCheck().then(() => {
      process.exit(0);
    }).catch(error => {
      console.error('❌ Vessel monitoring failed:', error);
      process.exit(1);
    });
  }
}

export { VesselDataMonitor };
#!/usr/bin/env tsx
/**
 * Hotspot API Monitoring Script
 * Verifies hotspot calculations are fresh and accurate
 */

interface HotspotHealth {
  endpoint: string;
  status: 'fresh' | 'stale' | 'error';
  lastCalculation: Date;
  hotspotCount: number;
  averageScore: number;
  calculationAge: number; // minutes
  hasSpeciesData: boolean;
  errorMessage?: string;
}

const SUPABASE_BASE = 'https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1';

const HOTSPOT_ENDPOINTS = [
  {
    name: 'Hotspots API',
    url: `${SUPABASE_BASE}/hotspots-api`,
    expectedMinHotspots: 5
  },
  {
    name: 'Real Hotspot Scorer',
    url: `${SUPABASE_BASE}/real-hotspot-scorer`,
    expectedMinHotspots: 3
  },
  {
    name: 'Fishing Intelligence',
    url: `${SUPABASE_BASE}/fishing-intelligence`,
    expectedMinHotspots: 1
  }
];

class HotspotAPIMonitor {
  async checkHotspotEndpoint(endpoint: any): Promise<HotspotHealth> {
    try {
      console.log(`🎯 Checking ${endpoint.name}...`);
      
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'ABFI-Hotspot-Monitor/1.0'
        },
        body: JSON.stringify({
          bounds: {
            north: 41.0,
            south: 40.0,
            east: -73.0,
            west: -74.0
          },
          species: ['striped_bass', 'bluefish'],
          date: '2025-08-18',
          test: true
        }),
        signal: AbortSignal.timeout(20000)
      });

      if (!response.ok) {
        return {
          endpoint: endpoint.name,
          status: 'error',
          lastCalculation: new Date(),
          hotspotCount: 0,
          averageScore: 0,
          calculationAge: 0,
          hasSpeciesData: false,
          errorMessage: `HTTP ${response.status}`
        };
      }

      const data = await response.json();
      
      // Extract hotspot data based on response format
      let hotspots = [];
      let calculationTimestamp = new Date();
      
      if (data.hotspots) {
        hotspots = data.hotspots;
      } else if (data.points) {
        hotspots = data.points;
      } else if (data.features) {
        hotspots = data.features;
      } else if (Array.isArray(data)) {
        hotspots = data;
      }

      // Calculate metrics
      const validHotspots = hotspots.filter((h: any) => 
        h.score !== undefined || h.properties?.score !== undefined
      );
      
      const scores = validHotspots.map((h: any) => 
        h.score || h.properties?.score || 0
      );
      
      const averageScore = scores.length > 0 
        ? scores.reduce((sum: number, score: number) => sum + score, 0) / scores.length 
        : 0;

      // Check for species-specific data
      const hasSpeciesData = validHotspots.some((h: any) => 
        h.species || h.properties?.species || h.target_species
      );

      // Calculate data age from calculation timestamp
      if (data.calculated_at || data.timestamp) {
        calculationTimestamp = new Date(data.calculated_at || data.timestamp);
      }
      
      const calculationAge = (Date.now() - calculationTimestamp.getTime()) / (1000 * 60);
      
      let status: 'fresh' | 'stale' | 'error' = 'fresh';
      if (calculationAge > 360) status = 'stale'; // Data older than 6 hours
      if (validHotspots.length < endpoint.expectedMinHotspots) status = 'stale';
      if (averageScore === 0) status = 'stale';

      return {
        endpoint: endpoint.name,
        status,
        lastCalculation: calculationTimestamp,
        hotspotCount: validHotspots.length,
        averageScore: Math.round(averageScore * 100) / 100,
        calculationAge: Math.round(calculationAge),
        hasSpeciesData
      };

    } catch (error: any) {
      return {
        endpoint: endpoint.name,
        status: 'error',
        lastCalculation: new Date(),
        hotspotCount: 0,
        averageScore: 0,
        calculationAge: 0,
        hasSpeciesData: false,
        errorMessage: error.message
      };
    }
  }

  async runHotspotCheck(): Promise<HotspotHealth[]> {
    console.log('🚀 Hotspot API Health Check - August 18, 2025\n');
    
    const results = await Promise.all(
      HOTSPOT_ENDPOINTS.map(endpoint => this.checkHotspotEndpoint(endpoint))
    );

    // Display results
    console.log('🎯 Hotspot API Health Report:');
    console.log('='.repeat(50));
    
    results.forEach(result => {
      const icon = result.status === 'fresh' ? '✅' : 
                   result.status === 'stale' ? '⚠️' : '❌';
      
      console.log(`${icon} ${result.endpoint}:`);
      console.log(`   Hotspots: ${result.hotspotCount}`);
      console.log(`   Avg Score: ${result.averageScore}`);
      console.log(`   Data Age: ${result.calculationAge} minutes`);
      console.log(`   Species Data: ${result.hasSpeciesData ? 'Yes' : 'No'}`);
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
    console.log(`🎯 Total hotspots available: ${results.reduce((sum, r) => sum + r.hotspotCount, 0)}`);
    console.log(`📊 Average hotspot score: ${Math.round(
      results.reduce((sum, r) => sum + r.averageScore, 0) / results.length * 100
    ) / 100}`);
    
    return results;
  }

  async startContinuousMonitoring(intervalMinutes: number = 30): Promise<void> {
    console.log(`🔄 Starting continuous hotspot monitoring (${intervalMinutes}min intervals)...\n`);
    
    // Initial check
    await this.runHotspotCheck();
    
    // Schedule periodic checks
    setInterval(async () => {
      console.log(`\n⏰ Scheduled hotspot check - ${new Date().toISOString()}`);
      await this.runHotspotCheck();
    }, intervalMinutes * 60 * 1000);
  }
}

// CLI usage
if (require.main === module) {
  const monitor = new HotspotAPIMonitor();
  
  const args = process.argv.slice(2);
  const continuous = args.includes('--continuous');
  const interval = parseInt(args.find(arg => arg.startsWith('--interval='))?.split('=')[1] || '30');
  
  if (continuous) {
    monitor.startContinuousMonitoring(interval);
    
    // Handle graceful shutdown
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down hotspot monitor...');
      process.exit(0);
    });
  } else {
    monitor.runHotspotCheck().then(() => {
      process.exit(0);
    }).catch(error => {
      console.error('❌ Hotspot monitoring failed:', error);
      process.exit(1);
    });
  }
}

export { HotspotAPIMonitor };
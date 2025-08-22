#!/usr/bin/env tsx
/**
 * Production Monitoring Dashboard
 * Unified monitoring dashboard for all ABFI systems
 */

import { LayerMonitor } from './layer-endpoint-monitor';
import { VesselDataMonitor } from './vessel-data-monitor';
import { HotspotAPIMonitor } from './hotspot-api-monitor';

interface SystemHealth {
  timestamp: string;
  overall: 'healthy' | 'degraded' | 'critical';
  layers: any;
  vessels: any;
  hotspots: any;
  alerts: string[];
}

class ProductionMonitoringDashboard {
  private layerMonitor: LayerMonitor;
  private vesselMonitor: VesselDataMonitor;
  private hotspotMonitor: HotspotAPIMonitor;
  private running: boolean = false;
  private healthHistory: SystemHealth[] = [];

  constructor() {
    this.layerMonitor = new LayerMonitor();
    this.vesselMonitor = new VesselDataMonitor();
    this.hotspotMonitor = new HotspotAPIMonitor();
  }

  async generateHealthReport(): Promise<SystemHealth> {
    console.log('🔍 Generating comprehensive health report...\n');
    
    const timestamp = new Date().toISOString();
    const alerts: string[] = [];

    // Check all systems
    const [vesselResults, hotspotResults] = await Promise.all([
      this.vesselMonitor.runVesselCheck(),
      this.hotspotMonitor.runHotspotCheck()
    ]);

    const layerReport = this.layerMonitor.getHealthReport();

    // Analyze vessel health
    const vesselErrors = vesselResults.filter(r => r.status === 'error').length;
    const vesselStale = vesselResults.filter(r => r.status === 'stale').length;
    const totalVessels = vesselResults.reduce((sum, r) => sum + r.vesselCount, 0);

    if (vesselErrors > 0) {
      alerts.push(`${vesselErrors} vessel endpoints down`);
    }
    if (vesselStale > 0) {
      alerts.push(`${vesselStale} vessel endpoints have stale data`);
    }
    if (totalVessels < 10) {
      alerts.push(`Low vessel count: ${totalVessels} vessels tracked`);
    }

    // Analyze hotspot health
    const hotspotErrors = hotspotResults.filter(r => r.status === 'error').length;
    const hotspotStale = hotspotResults.filter(r => r.status === 'stale').length;
    const totalHotspots = hotspotResults.reduce((sum, r) => sum + r.hotspotCount, 0);
    const avgScore = hotspotResults.reduce((sum, r) => sum + r.averageScore, 0) / hotspotResults.length;

    if (hotspotErrors > 0) {
      alerts.push(`${hotspotErrors} hotspot endpoints down`);
    }
    if (hotspotStale > 0) {
      alerts.push(`${hotspotStale} hotspot endpoints have stale calculations`);
    }
    if (totalHotspots < 5) {
      alerts.push(`Low hotspot count: ${totalHotspots} hotspots available`);
    }
    if (avgScore < 0.3) {
      alerts.push(`Low average hotspot score: ${avgScore.toFixed(2)}`);
    }

    // Analyze layer health
    const layerDown = layerReport.summary.down;
    const layerDegraded = layerReport.summary.degraded;
    const avgResponseTime = layerReport.summary.averageResponseTime;

    if (layerDown > 0) {
      alerts.push(`${layerDown} oceanographic layers down`);
    }
    if (layerDegraded > 0) {
      alerts.push(`${layerDegraded} oceanographic layers degraded`);
    }
    if (avgResponseTime > 8000) {
      alerts.push(`High layer response time: ${Math.round(avgResponseTime)}ms`);
    }

    // Determine overall health
    let overall: 'healthy' | 'degraded' | 'critical' = 'healthy';
    
    if (vesselErrors > 1 || hotspotErrors > 1 || layerDown > 2) {
      overall = 'critical';
    } else if (alerts.length > 0) {
      overall = 'degraded';
    }

    const healthReport: SystemHealth = {
      timestamp,
      overall,
      layers: layerReport,
      vessels: {
        endpoints: vesselResults,
        summary: {
          healthy: vesselResults.filter(r => r.status === 'fresh').length,
          stale: vesselStale,
          errors: vesselErrors,
          totalVessels
        }
      },
      hotspots: {
        endpoints: hotspotResults,
        summary: {
          healthy: hotspotResults.filter(r => r.status === 'fresh').length,
          stale: hotspotStale,
          errors: hotspotErrors,
          totalHotspots,
          averageScore: Math.round(avgScore * 100) / 100
        }
      },
      alerts
    };

    // Store in history
    this.healthHistory.push(healthReport);
    if (this.healthHistory.length > 100) {
      this.healthHistory.shift();
    }

    return healthReport;
  }

  displayHealthReport(report: SystemHealth): void {
    console.clear();
    console.log('🚀 ABFI Production Monitoring Dashboard');
    console.log('='.repeat(60));
    console.log(`📅 ${new Date(report.timestamp).toLocaleString()}`);
    console.log(`🎯 Overall Status: ${report.overall.toUpperCase()}`);
    
    const statusIcon = report.overall === 'healthy' ? '✅' : 
                      report.overall === 'degraded' ? '⚠️' : '❌';
    console.log(`${statusIcon} System Health: ${report.overall}`);
    console.log('');

    // Layer summary
    console.log('🌊 Oceanographic Layers:');
    console.log(`   Healthy: ${report.layers.summary.healthy}`);
    console.log(`   Degraded: ${report.layers.summary.degraded}`);
    console.log(`   Down: ${report.layers.summary.down}`);
    console.log(`   Avg Response: ${Math.round(report.layers.summary.averageResponseTime)}ms`);
    console.log('');

    // Vessel summary
    console.log('🚢 Vessel Tracking:');
    console.log(`   Fresh: ${report.vessels.summary.healthy}`);
    console.log(`   Stale: ${report.vessels.summary.stale}`);
    console.log(`   Errors: ${report.vessels.summary.errors}`);
    console.log(`   Total Vessels: ${report.vessels.summary.totalVessels}`);
    console.log('');

    // Hotspot summary
    console.log('🎯 Hotspot Intelligence:');
    console.log(`   Fresh: ${report.hotspots.summary.healthy}`);
    console.log(`   Stale: ${report.hotspots.summary.stale}`);
    console.log(`   Errors: ${report.hotspots.summary.errors}`);
    console.log(`   Total Hotspots: ${report.hotspots.summary.totalHotspots}`);
    console.log(`   Avg Score: ${report.hotspots.summary.averageScore}`);
    console.log('');

    // Alerts
    if (report.alerts.length > 0) {
      console.log('🚨 Active Alerts:');
      report.alerts.forEach(alert => {
        console.log(`   ⚠️  ${alert}`);
      });
      console.log('');
    }

    console.log('='.repeat(60));
    console.log('Press Ctrl+C to stop monitoring');
  }

  async startMonitoring(intervalMinutes: number = 10): Promise<void> {
    console.log('🚀 Starting ABFI Production Monitoring Dashboard...\n');
    this.running = true;

    // Start layer monitoring
    this.layerMonitor.start();

    // Initial comprehensive check
    const initialReport = await this.generateHealthReport();
    this.displayHealthReport(initialReport);

    // Schedule periodic comprehensive checks
    setInterval(async () => {
      if (this.running) {
        const report = await this.generateHealthReport();
        this.displayHealthReport(report);
      }
    }, intervalMinutes * 60 * 1000);
  }

  stop(): void {
    this.running = false;
    this.layerMonitor.stop();
    console.log('🛑 Production monitoring stopped');
  }

  getHealthHistory(): SystemHealth[] {
    return this.healthHistory;
  }
}

// CLI usage
if (require.main === module) {
  const dashboard = new ProductionMonitoringDashboard();
  
  const args = process.argv.slice(2);
  const interval = parseInt(args.find(arg => arg.startsWith('--interval='))?.split('=')[1] || '10');
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down monitoring dashboard...');
    dashboard.stop();
    process.exit(0);
  });
  
  dashboard.startMonitoring(interval);
}

export { ProductionMonitoringDashboard };
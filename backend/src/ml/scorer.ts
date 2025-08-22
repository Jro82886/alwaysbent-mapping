/**
 * Placeholder scorer that will learn from user reports.
 * Replace with production ML pipeline later.
 */

export interface EnvironmentalData {
  sstGradient: number;
  chloro: number;
  vesselDensity: number;
  depth: number;
  currentSpeed: number;
  windSpeed: number;
}

export function scoreHotspot(env: EnvironmentalData): number {
  let score = 0;
  
  // SST gradient scoring
  if (env.sstGradient > 2) score += 2;
  if (env.sstGradient > 1) score += 1;
  
  // Chlorophyll scoring
  if (env.chloro > 0.2) score += 2;
  if (env.chloro > 0.1) score += 1;
  
  // Vessel activity scoring
  if (env.vesselDensity > 5) score += 1;
  
  // Depth scoring (fishing zones)
  if (env.depth > 50 && env.depth < 200) score += 1;
  
  // Current and wind factors
  if (env.currentSpeed > 0.5) score += 0.5;
  if (env.windSpeed < 15) score += 0.5;
  
  return Math.min(score, 10); // Cap at 10
}

export function trainModel(reports: any[]): void {
  // TODO: Implement ML training pipeline
  console.log(`Training with ${reports.length} user reports`);
}
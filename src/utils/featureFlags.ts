// Feature flags for production release
export const FEATURE_FLAGS = {
  // Core features - enabled for v1.0.0
  HOTSPOT_CALCULATIONS: true,
  VESSEL_TRACKING: true,
  OCEAN_DATA_LAYERS: true,
  USER_REPORTS: true,
  
  // Monitoring and reliability
  ERROR_MONITORING: true,
  PERFORMANCE_MONITORING: true,
  DATA_RESILIENCE: true,
  
  // Advanced features - stable for production
  ML_PREDICTIONS: true,
  REAL_TIME_DATA: true,
  SOCIAL_SHARING: false, // Disabled for v1.0.0
  
  // Experimental features - disabled for production
  EXPERIMENTAL_LAYERS: false,
  BETA_FEATURES: false,
  DEBUG_MODE: false,
  
  // Mobile optimizations
  MOBILE_OPTIMIZATIONS: true,
  LAZY_LOADING: true,
  
  // Data sources
  NOAA_DATA: true,
  ARCGIS_LAYERS: true,
  GLOBAL_FISHING_WATCH: true,
  RUTGERS_DATA: true,
  
  // Security features
  RLS_ENFORCEMENT: true,
  SECURE_AUTH: true
} as const;

export type FeatureFlag = keyof typeof FEATURE_FLAGS;

export function isFeatureEnabled(flag: FeatureFlag): boolean {
  return FEATURE_FLAGS[flag];
}

export function getEnabledFeatures(): FeatureFlag[] {
  return Object.entries(FEATURE_FLAGS)
    .filter(([_, enabled]) => enabled)
    .map(([flag, _]) => flag as FeatureFlag);
}
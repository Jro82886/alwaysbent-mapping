import { useFeatureGate, useExperiment, useConfig } from '@statsig/react-bindings';

export function useStatsigAnalytics() {
  // Feature gates for different app features
  const showAdvancedAnalytics = useFeatureGate('advanced_analytics');
  const enableRealtimeUpdates = useFeatureGate('realtime_updates');
  const showBetaFeatures = useFeatureGate('beta_features');
  
  // Experiments for A/B testing
  const mapLayoutExperiment = useExperiment('map_layout_test');
  const dashboardExperiment = useExperiment('dashboard_layout_test');
  
  // Dynamic configs
  const appConfig = useConfig('app_configuration');
  
  return {
    // Feature flags
    showAdvancedAnalytics: showAdvancedAnalytics.value,
    enableRealtimeUpdates: enableRealtimeUpdates.value,
    showBetaFeatures: showBetaFeatures.value,
    
    // Experiments
    mapLayoutVariant: mapLayoutExperiment.value.get('variant', 'control'),
    dashboardVariant: dashboardExperiment.value.get('variant', 'control'),
    
    // Config values
    refreshInterval: appConfig.value.get('refresh_interval_ms', 30000),
    maxDataPoints: appConfig.value.get('max_data_points', 1000),
    enableDebugMode: appConfig.value.get('debug_mode', false),
  };
}
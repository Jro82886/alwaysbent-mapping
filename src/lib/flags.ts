import { dedupe, flag } from "flags/next";
import type { Identify } from "flags";
import { statsigAdapter, type StatsigUser } from "@flags-sdk/statsig";

// Simple user identification function
const getUser = async (headers: any, cookies: any) => {
  // For now, return a default user - in production this would read from auth
  return {
    userID: "anonymous",
    email: null,
  };
};

const identify = dedupe((async ({ headers, cookies }) => {
  // Your own logic to identify the user
  // Identifying the user should rely on reading cookies and headers only, and
  // not make any network requests, as it's important to keep latency low here.
  const user = await getUser(headers, cookies);
 
  return {
    userID: user.userID,
    email: user.email,
  };
}) satisfies Identify<StatsigUser>);

// Summer sale banner flag (similar to SvelteKit example)
export const showSummerSale = flag<boolean, StatsigUser>({
  key: 'summer-sale',
  identify,
  adapter: statsigAdapter.featureGate((gate) => gate.value),
  description: 'Show Summer Holiday Sale Banner, 20% off',
  options: [
    { value: false, label: 'Hide' },
    { value: true, label: 'Show' },
  ],
});

// Feature gate example
export const myFeatureGate = flag<boolean, StatsigUser>({
  key: "my_feature_gate",
  identify,
  adapter: statsigAdapter.featureGate((gate) => gate.value),
});

// Advanced analytics feature flag
export const advancedAnalyticsFlag = flag<boolean, StatsigUser>({
  key: "advanced_analytics",
  identify,
  adapter: statsigAdapter.featureGate((gate) => gate.value),
  description: 'Enable advanced analytics and reporting features',
  options: [
    { value: false, label: 'Basic Analytics' },
    { value: true, label: 'Advanced Analytics' },
  ],
});

// Vessel tracking feature flag
export const vesselTrackingFlag = flag<boolean, StatsigUser>({
  key: "vessel_tracking",
  identify,
  adapter: statsigAdapter.featureGate((gate) => gate.value),
  description: 'Enable real-time vessel tracking capabilities',
});

// Hotspot calculations feature flag
export const hotspotCalculationsFlag = flag<boolean, StatsigUser>({
  key: "hotspot_calculations",
  identify,
  adapter: statsigAdapter.featureGate((gate) => gate.value),
  description: 'Enable ML-powered fishing hotspot calculations',
});
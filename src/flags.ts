import { useFeatureGate, useConfig, useExperiment } from '@statsig/react-bindings';

export const useFeatureFlag = (flagName: string): boolean => {
  const { value } = useFeatureGate(flagName);
  return value;
};

export const useFeatureConfig = (configName: string) => {
  const { value } = useConfig(configName);
  return value;
};

export const useFeatureExperiment = (experimentName: string) => {
  const { value } = useExperiment(experimentName);
  return value;
};

// Helper to create feature flag hooks
export const createFeatureFlag = (key: string) => () => useFeatureFlag(key);
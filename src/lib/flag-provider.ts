import { getProviderData } from 'flags/next';
import * as flags from './flags';

// Vercel Toolbar integration - turns flags into Vercel Toolbar compatible definitions
export const providerData = getProviderData(flags);

// Export all flags for easy access
export * from './flags';

// Helper function to get all flag keys
export const getAllFlagKeys = () => {
  return Object.keys(flags);
};

// Helper function for precomputation (Next.js equivalent of SvelteKit's generatePermutations)
export const generateFlagPermutations = async (flagList: any[], filter?: (values: any) => boolean) => {
  const permutations: any[] = [];
  
  // Simple implementation - in production you'd want more sophisticated logic
  const booleanCombinations = [
    { showSummerSale: false, advancedAnalyticsFlag: false },
    { showSummerSale: true, advancedAnalyticsFlag: false },
    { showSummerSale: false, advancedAnalyticsFlag: true },
    { showSummerSale: true, advancedAnalyticsFlag: true },
  ];
  
  for (const combo of booleanCombinations) {
    if (!filter || filter(combo)) {
      permutations.push(combo);
    }
  }
  
  return permutations;
};
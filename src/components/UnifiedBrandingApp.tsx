import React from 'react';
import CompleteFishingApp from './CompleteFishingApp';

/**
 * Unified branding wrapper component
 * Ensures consistent "🎣 Always Bent Fishing Intelligence" branding across the entire application
 */
const UnifiedBrandingApp: React.FC = () => {
  return (
    <div className="unified-branding-app">
      <CompleteFishingApp />
    </div>
  );
};

export default UnifiedBrandingApp;
export { UnifiedBrandingApp };
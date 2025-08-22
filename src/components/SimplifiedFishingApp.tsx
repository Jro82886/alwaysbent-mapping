import React from 'react';
import { SimpleMessaging } from './SimpleMessaging';
import { EnvironmentalData } from './EnvironmentalData';
import { CatchLogger } from './CatchLogger';
import { StatusTracker } from './StatusTracker';

export const SimplifiedFishingApp: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Fishing App</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <EnvironmentalData />
            <StatusTracker />
          </div>
          
          <div className="space-y-6">
            <CatchLogger />
            <SimpleMessaging />
          </div>
        </div>
      </div>
    </div>
  );
};
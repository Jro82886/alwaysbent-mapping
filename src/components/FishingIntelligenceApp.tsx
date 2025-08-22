import React, { useState, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AnalysisTab } from './AnalysisTab';
import { OceanConditionsTab } from './OceanConditionsTab';
import { SimpleRegistryMap } from './SimpleRegistryMap';
import { useAnalysisData } from '@/hooks/useAnalysisData';
import { oceanConditionsManager } from '@/layers/ocean-conditions-registry';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export function FishingIntelligenceApp({ 
  initialCenter = [-73.8, 39.5], 
  initialZoom = 8, 
  userProfile = null 
}: { 
  initialCenter?: [number, number]; 
  initialZoom?: number; 
  userProfile?: any 
} = {}) {
  const [activeTab, setActiveTab] = useState('analysis');
  const [activeLayers, setActiveLayers] = useState<string[]>([]);
  const { loading, error, report, spotAnalysis, areaAnalysis, clearError } = useAnalysisData();

  const handleLayerToggle = useCallback((layerId: string) => {
    const isActive = oceanConditionsManager.toggleLayer(layerId);
    setActiveLayers(prev => 
      isActive 
        ? [...prev, layerId]
        : prev.filter(id => id !== layerId)
    );
  }, []);

  const handleOpacityChange = useCallback((layerId: string, opacity: number) => {
    oceanConditionsManager.setOpacity(layerId, opacity);
  }, []);

  const handleAnalysisRequest = useCallback((includeHotspots: boolean, horizons: number[]) => {
    // For demo, use a default point in Hudson Canyon
    const defaultPoint: [number, number] = [-73.8, 39.5];
    spotAnalysis(defaultPoint, includeHotspots, horizons);
  }, [spotAnalysis]);

  const handleMapClick = useCallback((latlng: { lat: number; lng: number }) => {
    if (activeTab === 'analysis') {
      // Trigger spot analysis on map click when in analysis tab
      spotAnalysis([latlng.lng, latlng.lat], true, [0, 2, 3]);
    }
  }, [activeTab, spotAnalysis]);

  return (
    <div className="h-screen flex flex-col">
      {error && (
        <Alert variant="destructive" className="m-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <button 
              onClick={clearError}
              className="ml-2 underline hover:no-underline"
            >
              Dismiss
            </button>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex-1 flex">
        {/* Map */}
        <div className="flex-1">
          <SimpleRegistryMap 
            activeLayers={activeLayers}
            onMapClick={handleMapClick}
            analysisOverlays={report?.today?.overlays}
            initialCenter={initialCenter}
            initialZoom={initialZoom}
          />
        </div>

        {/* Side Panel */}
        <div className="w-96 border-l bg-white overflow-y-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="analysis">Analysis</TabsTrigger>
              <TabsTrigger value="conditions">Ocean Conditions</TabsTrigger>
            </TabsList>

            <TabsContent value="analysis" className="mt-0">
              <AnalysisTab
                report={report}
                onRequestAnalysis={handleAnalysisRequest}
                loading={loading}
              />
            </TabsContent>

            <TabsContent value="conditions" className="mt-0">
              <OceanConditionsTab
                activeLayers={activeLayers}
                onLayerToggle={handleLayerToggle}
                onOpacityChange={handleOpacityChange}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Settings, Map, Activity, Navigation } from 'lucide-react';
import { LayerControlsEnhanced } from './LayerControlsEnhanced';
import { AuthStub } from './AuthStub';

interface OrganizedControlPanelProps {
  children?: React.ReactNode;
  layers: any[];
  layerStates: Record<string, { visible: boolean; opacity: number }>;
  onToggleLayer: (layerTitle: string) => void;
  onOpacityChange: (layerTitle: string, opacity: number) => void;
  onReset: () => void;
  onAuthChange: (user: any) => void;
}

export const OrganizedControlPanel: React.FC<OrganizedControlPanelProps> = ({
  children,
  layers,
  layerStates,
  onToggleLayer,
  onOpacityChange,
  onReset,
  onAuthChange
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('layers');

  return (
    <div 
      id="control-panel" 
      className={`fixed top-4 left-4 z-20 transition-all duration-300 ${
        isCollapsed ? 'w-12 h-12' : 'w-56 h-[60vh]'
      }`}
    >
      <Card className="w-full h-full bg-gray-900/95 text-white border border-gray-700 rounded-lg shadow-2xl overflow-hidden backdrop-blur-md">
        <CardHeader className="p-3 border-b border-gray-700">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <CardTitle className="text-sm font-semibold text-white">Control Center</CardTitle>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="h-6 w-6 p-0 text-gray-400 hover:text-white hover:bg-gray-700"
            >
              {isCollapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>

        {!isCollapsed && (
          <CardContent className="p-0 h-[calc(100%-4rem)] flex flex-col">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
              <div className="p-3 border-b border-gray-700">
                <TabsList className="grid w-full grid-cols-4 bg-gray-800 rounded-md p-1">
                  <TabsTrigger value="layers" className="text-xs py-1.5 px-2 rounded-md data-[state=active]:bg-gray-700 data-[state=active]:text-white">
                    <Map className="h-3 w-3 mr-1" />
                    Layers
                  </TabsTrigger>
                  <TabsTrigger value="analysis" className="text-xs py-1.5 px-2 rounded-md data-[state=active]:bg-gray-700 data-[state=active]:text-white">
                    <Activity className="h-3 w-3 mr-1" />
                    Analysis
                  </TabsTrigger>
                  <TabsTrigger value="nav" className="text-xs py-1.5 px-2 rounded-md data-[state=active]:bg-gray-700 data-[state=active]:text-white">
                    <Navigation className="h-3 w-3 mr-1" />
                    Navigation
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="text-xs py-1.5 px-2 rounded-md data-[state=active]:bg-gray-700 data-[state=active]:text-white">
                    <Settings className="h-3 w-3 mr-1" />
                    Settings
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 overflow-hidden">
                <TabsContent value="layers" className="mt-0 h-full flex flex-col">
                  <div className="flex-1 p-3 overflow-hidden">
                    <div 
                      data-layers-scroll 
                      className="h-full overflow-y-auto pr-2"
                      style={{
                        scrollBehavior: 'smooth',
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#4B5563 #1F2937'
                      }}
                    >
                      <LayerControlsEnhanced
                        layers={layers}
                        layerStates={layerStates}
                        onToggleLayer={onToggleLayer}
                        onOpacityChange={onOpacityChange}
                        onReset={onReset}
                      />
                    </div>
                  </div>
                  <div className="p-3 border-t border-gray-700 flex justify-between space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const scrollContainer = document.querySelector('[data-layers-scroll]');
                        if (scrollContainer) {
                          scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      className="text-xs text-gray-400 hover:text-white h-7 px-3 flex-1 bg-gray-800 hover:bg-gray-700"
                    >
                      ↑ Top
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const scrollContainer = document.querySelector('[data-layers-scroll]');
                        if (scrollContainer) {
                          scrollContainer.scrollTo({ top: scrollContainer.scrollHeight, behavior: 'smooth' });
                        }
                      }}
                      className="text-xs text-gray-400 hover:text-white h-7 px-3 flex-1 bg-gray-800 hover:bg-gray-700"
                    >
                      ↓ Bottom
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="analysis" className="mt-0 h-full p-3">
                  <div className="h-full overflow-y-auto space-y-2">
                    {children}
                  </div>
                </TabsContent>

                <TabsContent value="nav" className="mt-0 h-full p-3">
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center text-gray-400">
                      <Navigation className="h-6 w-6 mx-auto mb-2 opacity-50" />
                      <p className="text-xs">Navigation tools available when spot selected</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="settings" className="mt-0 h-full p-3">
                  <div className="h-full overflow-y-auto">
                    <AuthStub onAuthChange={onAuthChange} />
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </CardContent>
        )}
      </Card>
      <style jsx>{`
        [data-layers-scroll]::-webkit-scrollbar {
          width: 6px;
        }
        [data-layers-scroll]::-webkit-scrollbar-track {
          background: #1F2937;
          border-radius: 3px;
        }
        [data-layers-scroll]::-webkit-scrollbar-thumb {
          background: #4B5563;
          border-radius: 3px;
        }
        [data-layers-scroll]::-webkit-scrollbar-thumb:hover {
          background: #6B7280;
        }
      `}</style>
    </div>
  );
};
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import EnhancedAnalytics from '@/components/EnhancedAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import FixedUserAuth from '@/components/FixedUserAuth';
import ProfessionalFishingApp from '@/components/ProfessionalFishingApp';
import SimpleFishingDashboard from '@/components/SimpleFishingDashboard';
import TripPlanner from '@/components/TripPlanner';
import { Map, Fish, Calendar, BarChart3, Settings } from 'lucide-react';

const CompleteFishingApp: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('map');

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-2xl font-bold text-blue-900">
              🎣 Always Bent Fishing Intelligence
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FixedUserAuth onLogin={setUser} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-900 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">🎣 Always Bent Fishing Intelligence</h1>
          <div className="flex items-center gap-4">
            <span>Welcome, {user.name}</span>
            <button 
              onClick={() => setUser(null)}
              className="px-3 py-1 bg-blue-700 rounded hover:bg-blue-600"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="map" className="flex items-center gap-2">
              <Map className="w-4 h-4" />
              Live Map
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Fish className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="planner" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Trip Planner
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-4">
            <ProfessionalFishingApp />
          </TabsContent>

          <TabsContent value="dashboard" className="space-y-4">
            <SimpleFishingDashboard />
          </TabsContent>

          <TabsContent value="planner" className="space-y-4">
            <div className="flex justify-center">
              <TripPlanner />
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <EnhancedAnalytics />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default CompleteFishingApp;
export { CompleteFishingApp };
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Map, Calendar, Users, Fish } from 'lucide-react';
import SimpleFishingDashboard from './SimpleFishingDashboard';
import TripPlanner from './TripPlanner';
import SocialSharing from './SocialSharing';

export const TabbedFishingApp: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="w-full max-w-6xl mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Fish className="w-6 h-6" />
            Fishing Intelligence Platform
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <Map className="w-4 h-4" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="planner" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Trip Planner
              </TabsTrigger>
              <TabsTrigger value="social" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Community
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="dashboard" className="mt-6">
              <SimpleFishingDashboard />
            </TabsContent>
            
            <TabsContent value="planner" className="mt-6">
              <TripPlanner />
            </TabsContent>
            
            <TabsContent value="social" className="mt-6">
              <div className="flex justify-center">
                <SocialSharing />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default TabbedFishingApp;
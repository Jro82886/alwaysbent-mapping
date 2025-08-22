import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import StatisgAnalyticsDashboard from '@/components/StatisgAnalyticsDashboard';
import StatisgSessionReplay from '@/components/StatisgSessionReplay';
import StatsigExperimentManager from '@/components/StatsigExperimentManager';
import { Shield, BarChart3, Monitor, Beaker } from 'lucide-react';

const AdminPanel: React.FC = () => {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <Shield className="h-8 w-8" />
        <h1 className="text-3xl font-bold">Admin Panel</h1>
      </div>

      <Tabs defaultValue="analytics" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="sessions" className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            Session Replay
          </TabsTrigger>
          <TabsTrigger value="experiments" className="flex items-center gap-2">
            <Beaker className="h-4 w-4" />
            Experiments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Analytics Dashboard</CardTitle>
              <CardDescription>
                Monitor user behavior, feature usage, and application performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StatisgAnalyticsDashboard />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Session Replay Management</CardTitle>
              <CardDescription>
                View and analyze user session recordings to understand user behavior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StatisgSessionReplay />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experiments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>A/B Testing & Experiments</CardTitle>
              <CardDescription>
                Manage feature flags, experiments, and gradual rollouts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StatsigExperimentManager />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPanel;
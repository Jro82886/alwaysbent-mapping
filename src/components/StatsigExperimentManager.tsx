import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useExperiment, useStatsigClient } from '@statsig/react-bindings';
import { Beaker, TrendingUp, Users, Target, BarChart3 } from 'lucide-react';

interface ExperimentData {
  name: string;
  status: string;
  allocation: number;
  variants: string[];
  metrics: {
    conversion: number;
    engagement: number;
    retention: number;
  };
}

const StatsigExperimentManager: React.FC = () => {
  const [experiments, setExperiments] = useState<ExperimentData[]>([]);
  const statsigClient = useStatsigClient();
  
  const fishingExperiment = useExperiment('fishing_hotspot_algorithm');
  const uiExperiment = useExperiment('new_ui_layout');

  useEffect(() => {
    // Mock experiment data - replace with actual Statsig API calls
    setExperiments([
      {
        name: 'Hotspot Algorithm V2',
        status: 'active',
        allocation: 50,
        variants: ['control', 'ml_enhanced'],
        metrics: { conversion: 0.23, engagement: 0.67, retention: 0.45 }
      },
      {
        name: 'Mobile UI Redesign',
        status: 'active', 
        allocation: 30,
        variants: ['current', 'simplified'],
        metrics: { conversion: 0.19, engagement: 0.72, retention: 0.52 }
      }
    ]);
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Beaker className="h-6 w-6" />
        <h1 className="text-2xl font-bold">Experiment Manager</h1>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger value="active">Active Experiments</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="config">Configuration</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {experiments.map((exp, idx) => (
            <Card key={idx}>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    {exp.name}
                  </CardTitle>
                  <Badge variant={exp.status === 'active' ? 'default' : 'secondary'}>
                    {exp.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{exp.allocation}%</div>
                    <div className="text-sm text-muted-foreground">Allocation</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{exp.metrics.conversion}</div>
                    <div className="text-sm text-muted-foreground">Conversion</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{exp.metrics.engagement}</div>
                    <div className="text-sm text-muted-foreground">Engagement</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{exp.metrics.retention}</div>
                    <div className="text-sm text-muted-foreground">Retention</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="results">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Experiment Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>Detailed analytics and statistical significance results would appear here.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="config">
          <Card>
            <CardHeader>
              <CardTitle>Experiment Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Experiment setup and configuration options.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default StatsigExperimentManager;
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Settings, Build } from 'lucide-react';
import { setupEnvironment, buildApp, executeSetupProcess, SetupResult } from '@/utils/appSetup';

export default function SetupDashboard() {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<SetupResult[]>([]);
  const [currentStep, setCurrentStep] = useState('');

  const runSetupProcess = async () => {
    setIsRunning(true);
    setProgress(0);
    setResults([]);
    
    try {
      setCurrentStep('Setting up environment...');
      setProgress(25);
      
      const setupResult = await setupEnvironment();
      setResults(prev => [...prev, setupResult]);
      setProgress(50);
      
      setCurrentStep('Building application...');
      setProgress(75);
      
      const buildResult = await buildApp();
      setResults(prev => [...prev, buildResult]);
      setProgress(100);
      
      setCurrentStep('Process completed!');
    } catch (error) {
      console.error('Setup failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            App Setup Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={runSetupProcess} 
            disabled={isRunning}
            className="w-full"
          >
            {isRunning ? 'Running Setup...' : 'Start Setup Process'}
          </Button>
          
          {isRunning && (
            <div className="space-y-2">
              <div className="text-sm text-gray-600">{currentStep}</div>
              <Progress value={progress} className="w-full" />
            </div>
          )}
          
          {results.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-semibold">Results:</h3>
              {results.map((result, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-green-50 rounded">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm">{result.message}</span>
                  <span className="text-xs text-gray-500 ml-auto">
                    {result.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
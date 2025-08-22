import React, { useState } from 'react';
import { SimpleUserAuth } from './SimpleUserAuth';
import { ProfessionalFishingApp } from './ProfessionalFishingApp';
import { SimpleFishingDashboard } from './SimpleFishingDashboard';
import { EnhancedMapClient } from './EnhancedMapClient';
import { LayerControlPanel } from './LayerControlPanel';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function ComprehensiveTestApp() {
  const [user, setUser] = useState<any>(null);
  const [activeTest, setActiveTest] = useState<string>('auth');

  const handleLogin = (userData: any) => {
    setUser(userData);
    setActiveTest('professional');
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTest('auth');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 flex items-center justify-center p-4">
        <SimpleUserAuth onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b p-4">
        <div className="flex justify-between items-center max-w-7xl mx-auto">
          <h1 className="text-xl font-bold">Fishing App Test Suite</h1>
          <div className="flex gap-2">
            <Button
              variant={activeTest === 'professional' ? 'default' : 'outline'}
              onClick={() => setActiveTest('professional')}
              size="sm"
            >
              Professional App
            </Button>
            <Button
              variant={activeTest === 'dashboard' ? 'default' : 'outline'}
              onClick={() => setActiveTest('dashboard')}
              size="sm"
            >
              Simple Dashboard
            </Button>
            <Button
              variant={activeTest === 'map' ? 'default' : 'outline'}
              onClick={() => setActiveTest('map')}
              size="sm"
            >
              Enhanced Map
            </Button>
            <Button onClick={handleLogout} variant="ghost" size="sm">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="p-4">
        {activeTest === 'professional' && <ProfessionalFishingApp user={user} />}
        {activeTest === 'dashboard' && <SimpleFishingDashboard />}
        {activeTest === 'map' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-[calc(100vh-120px)]">
            <div className="lg:col-span-3">
              <EnhancedMapClient />
            </div>
            <div className="lg:col-span-1">
              <LayerControlPanel />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
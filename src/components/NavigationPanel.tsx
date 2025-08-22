import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Map, 
  Fish, 
  Waves, 
  Cloud, 
  Users, 
  MessageSquare, 
  Settings,
  Navigation,
  Target,
  BarChart3
} from 'lucide-react';

interface NavigationPanelProps {
  onNavigate: (view: string) => void;
  currentView: string;
  isVisible: boolean;
  onToggle: () => void;
}

export const NavigationPanel: React.FC<NavigationPanelProps> = ({
  onNavigate,
  currentView,
  isVisible,
  onToggle
}) => {
  const navItems = [
    { id: 'map', label: 'Map View', icon: Map },
    { id: 'analysis', label: 'Analysis', icon: BarChart3 },
    { id: 'hotspots', label: 'Hotspots', icon: Target },
    { id: 'fishing', label: 'Catch Log', icon: Fish },
    { id: 'weather', label: 'Weather', icon: Cloud },
    { id: 'tides', label: 'Tides', icon: Waves },
    { id: 'vessels', label: 'Vessels', icon: Navigation },
    { id: 'social', label: 'Social', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  if (!isVisible) {
    return (
      <Button
        onClick={onToggle}
        className="fixed bottom-4 right-4 z-[1000] rounded-full w-12 h-12"
        size="sm"
      >
        <Map className="w-5 h-5" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-64 z-[1000] bg-white/95 backdrop-blur">
      <CardContent className="p-3">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-sm">Navigation</h3>
          <Button variant="ghost" size="sm" onClick={onToggle}>
            ×
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <Button
                key={item.id}
                variant={isActive ? 'default' : 'ghost'}
                size="sm"
                onClick={() => onNavigate(item.id)}
                className="flex flex-col gap-1 h-auto py-2"
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs">{item.label}</span>
              </Button>
            );
          })}
        </div>

        <div className="mt-3 pt-3 border-t">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('map')}
            className="w-full"
          >
            <Map className="w-4 h-4 mr-2" />
            Back to Map
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
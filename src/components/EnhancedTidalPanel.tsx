import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Waves, Moon, TrendingUp, TrendingDown, Target } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface TidalAnalysis {
  stations: Array<{
    station: string;
    lat: number;
    lon: number;
    currentHeight: number;
    nextHigh: string;
    nextLow: string;
    range: number;
    fishingScore: number;
  }>;
  moonPhase: {
    phase: string;
    illumination: number;
    fishingImpact: string;
  };
  offshoreConditions: {
    tidalFlow: string;
    currentStrength: string;
    feedingWindows: Array<{
      time: string;
      type: string;
      quality: string;
    }>;
  };
}

interface EnhancedTidalPanelProps {
  coordinates?: { lat: number; lng: number } | null;
}

const EnhancedTidalPanel: React.FC<EnhancedTidalPanelProps> = ({ coordinates }) => {
  const [tidalData, setTidalData] = useState<TidalAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (coordinates) {
      fetchTidalAnalysis();
    }
  }, [coordinates]);

  const fetchTidalAnalysis = async () => {
    if (!coordinates) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('tidal-predictions', {
        body: { lat: coordinates.lat, lon: coordinates.lng }
      });

      if (error) throw error;
      setTidalData(data);
    } catch (error) {
      console.error('Error fetching tidal analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!coordinates) return null;

  if (loading) {
    return (
      <Card className="w-80 bg-slate-800/90 backdrop-blur-sm border-slate-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-white flex items-center gap-2">
            <Waves className="w-4 h-4" />
            Tidal Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-slate-400">Analyzing tidal conditions...</div>
        </CardContent>
      </Card>
    );
  }

  if (!tidalData) return null;

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMoonIcon = (phase: string) => {
    return <Moon className="w-4 h-4" />;
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'excellent': return 'text-green-400';
      case 'good': return 'text-yellow-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <Card className="w-80 bg-slate-800/90 backdrop-blur-sm border-slate-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-white flex items-center gap-2">
          <Waves className="w-4 h-4" />
          Tidal Intelligence
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Moon Phase Analysis */}
        <div className="border-b border-slate-600 pb-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getMoonIcon(tidalData.moonPhase.phase)}
              <span className="text-sm font-medium text-white">
                {tidalData.moonPhase.phase}
              </span>
            </div>
            <Badge 
              variant="outline" 
              className={getImpactColor(tidalData.moonPhase.fishingImpact)}
            >
              {tidalData.moonPhase.fishingImpact}
            </Badge>
          </div>
          <div className="text-xs text-slate-300">
            Illumination: {tidalData.moonPhase.illumination}%
          </div>
        </div>

        {/* Tidal Stations */}
        {tidalData.stations.map((station, index) => (
          <div key={index} className="border-b border-slate-600 pb-3 last:border-b-0">
            <div className="flex justify-between items-center mb-2">
              <div className="text-sm font-medium text-white">
                {station.station}
              </div>
              <div className="flex items-center gap-1">
                <Target className="w-3 h-3 text-green-400" />
                <span className="text-xs text-green-400">{station.fishingScore}</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center text-xs mb-2">
              <div className="text-slate-300">
                Current: {station.currentHeight}ft
              </div>
              <Badge variant="outline" className="text-xs">
                Range: {station.range}ft
              </Badge>
            </div>
            
            <Progress value={station.fishingScore} className="h-1 mb-2" />
            
            <div className="flex justify-between text-xs text-slate-400">
              <div className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                High: {formatTime(station.nextHigh)}
              </div>
              <div className="flex items-center gap-1">
                <TrendingDown className="w-3 h-3" />
                Low: {formatTime(station.nextLow)}
              </div>
            </div>
          </div>
        ))}

        {/* Offshore Conditions */}
        <div className="border-t border-slate-600 pt-3">
          <div className="text-sm font-medium text-white mb-2">Offshore Conditions</div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="text-slate-300">
              Flow: <span className="text-white capitalize">{tidalData.offshoreConditions.tidalFlow}</span>
            </div>
            <div className="text-slate-300">
              Strength: <span className="text-white capitalize">{tidalData.offshoreConditions.currentStrength}</span>
            </div>
          </div>
        </div>

        {/* Prime Feeding Windows */}
        {tidalData.offshoreConditions.feedingWindows.length > 0 && (
          <div className="border-t border-slate-600 pt-3">
            <div className="text-sm font-medium text-white mb-2">Prime Windows</div>
            <div className="space-y-1">
              {tidalData.offshoreConditions.feedingWindows.slice(0, 2).map((window, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <span className="text-slate-300">{formatTime(window.time)}</span>
                  <Badge 
                    variant={window.quality === 'prime' ? 'default' : 'secondary'}
                    className="text-xs"
                  >
                    {window.type}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default EnhancedTidalPanel;
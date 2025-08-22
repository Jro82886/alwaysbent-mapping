import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Thermometer, Fish, Users, Waves } from 'lucide-react';

interface SpotData {
  score: number;
  temperature: number;
  tempGradient: number;
  vesselCount: number;
  userReports: number;
  forecast?: any;
}

interface SpotScorePanelProps {
  spotData: SpotData | null;
  coordinates: { lat: number; lng: number } | null;
  loading?: boolean;
}

const SpotScorePanel: React.FC<SpotScorePanelProps> = ({ spotData, coordinates, loading }) => {
  if (!coordinates) return null;

  return (
    <Card className="w-80 bg-slate-900/95 backdrop-blur-sm border-slate-700 text-white">
      <CardHeader className="pb-3">
        <CardTitle className="text-cyan-400 flex items-center gap-2">
          <Fish className="w-5 h-5" />
          Spot Analysis
        </CardTitle>
        <div className="text-xs text-slate-400">
          {coordinates?.lat?.toFixed(4) || 'N/A'}°N, {Math.abs(coordinates?.lng || 0).toFixed(4)}°W
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400 mx-auto"></div>
            <p className="text-sm text-slate-400 mt-2">Loading forecast...</p>
          </div>
        ) : spotData ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm">Fishing Score</span>
              <Badge variant={spotData.score > 80 ? "default" : "secondary"} 
                     className="bg-cyan-600 text-white">
                {spotData.score}/100
              </Badge>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-orange-400" />
                  <span>SST</span>
                </div>
                <span>{spotData.temperature.toFixed(1)}°F</span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Waves className="w-4 h-4 text-blue-400" />
                  <span>Gradient</span>
                </div>
                <span>{spotData.tempGradient.toFixed(1)}°F</span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-green-400" />
                  <span>User Reports</span>
                </div>
                <span>{spotData.userReports}</span>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-400">Click on map to analyze spot</p>
        )}
      </CardContent>
    </Card>
  );
};

export default SpotScorePanel;

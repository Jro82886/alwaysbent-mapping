import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Target, Fish, Thermometer, Users } from 'lucide-react';

interface SpotScoreData {
  lat: number;
  lng: number;
  vesselDensity: number;
  tempGradient: number;
  userReports: number;
  sst: number;
  chlorophyll: number;
  waveHeight: number;
  totalScore: number;
}

interface SpotScoreCalculatorProps {
  spotData: SpotScoreData | null;
  onClose: () => void;
}

const SpotScoreCalculator: React.FC<SpotScoreCalculatorProps> = ({ spotData, onClose }) => {
  if (!spotData) return null;

  const calculateSpotScore = (data: SpotScoreData): number => {
    let score = 0;
    
    // Vessel density score (0-30 points)
    score += Math.min(30, data.vesselDensity * 3);
    
    // Temperature gradient score (0-25 points)
    if (data.tempGradient >= 0.5) {
      score += Math.min(25, data.tempGradient * 10);
    }
    
    // User reports score (0-25 points)
    if (data.userReports > 1) {
      score += Math.min(25, data.userReports * 5);
    }
    
    // Environmental factors (0-20 points)
    if (data.sst >= 65 && data.sst <= 75) score += 10;
    if (data.chlorophyll > 0.3) score += 10;
    
    return Math.min(100, score);
  };

  const score = calculateSpotScore(spotData);
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  return (
    <Card className="w-80 bg-slate-900 border-slate-700">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-white flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-400" />
            ABFI Spot Score
          </CardTitle>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            ×
          </button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Main Score */}
        <div className="text-center">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${getScoreColor(score)} text-white text-xl font-bold`}>
            {score}
          </div>
          <div className="mt-2">
            <Badge variant="secondary" className="text-xs">
              {getScoreLabel(score)}
            </Badge>
          </div>
        </div>

        {/* Score Breakdown */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Fish className="h-4 w-4 text-blue-400" />
              <span className="text-slate-300">Vessel Density</span>
            </div>
            <span className="text-white">{spotData.vesselDensity} vessels</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-red-400" />
              <span className="text-slate-300">Temp Gradient</span>
            </div>
            <span className="text-white">{spotData.tempGradient.toFixed(1)}°F</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-green-400" />
              <span className="text-slate-300">User Reports</span>
            </div>
            <span className="text-white">{spotData.userReports} reports</span>
          </div>
        </div>

        {/* Environmental Data */}
        <div className="border-t border-slate-700 pt-3 space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>SST:</span>
            <span>{spotData.sst}°F</span>
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>Chlorophyll:</span>
            <span>{spotData.chlorophyll.toFixed(2)} mg/m³</span>
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>Wave Height:</span>
            <span>{spotData.waveHeight.toFixed(1)} ft</span>
          </div>
        </div>

        <div className="text-xs text-slate-500 text-center">
          Coordinates: {spotData?.lat?.toFixed(4) || 'N/A'}, {spotData?.lng?.toFixed(4) || 'N/A'}
        </div>
      </CardContent>
    </Card>
  );
};

export default SpotScoreCalculator;
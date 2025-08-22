import React, { useState, useEffect } from 'react';
import { callFn } from "@/lib/callFn";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, Fish, TrendingUp, MapPin, Star, Clock } from 'lucide-react';

interface SpotScore {
interface Location {
  latitude: number;
  longitude: number;
    chlorophyll: number;
    bathymetry: number;
    currents: number;
    waves: number;
    tides: number;
    fishActivity: number;
    vesselActivity: number;
  };
  fishSpecies: string[];
  bestTimeWindow: string;
  confidence: number;
}

interface AdvancedSpotScoringProps {
  selectedLocation?: { lat: number; lon: number };
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

const AdvancedSpotScoring: React.FC<AdvancedSpotScoringProps> = ({ 
  selectedLocation, 
  bounds 
}) => {
  const [spotScore, setSpotScore] = useState<SpotScore | null>(null);
  const [topSpots, setTopSpots] = useState<SpotScore[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedLocation) {
      calculateSpotScore(selectedLocation);
    }
    findTopSpots();
  }, [selectedLocation, bounds]);

  const calculateSpotScore = async (location: { lat: number; lon: number }) => {
    if (!hasValidCoordinates(location)) {
      console.warn('Invalid location for spot scoring:', location);
      return;
    }
    
    setLoading(true);
    try {
      const normalized = normalizeLocation(location);
      const data = await callFn('ml-fish-predictions', { 
        lat: normalized.latitude, 
        lon: normalized.longitude,
        mode: 'detailed_scoring'
      });

      if (data?.success && data?.spotScore) {
        setSpotScore(data.spotScore);
      }
    } catch (error) {
      console.error('Error calculating spot score:', error);
    } finally {
      setLoading(false);
    }
  };

  const findTopSpots = async () => {
    try {
      const data = await callFn('ml-fish-predictions', { 
        bounds,
        mode: 'top_spots',
        limit: 5
      });

      if (data?.success && data?.topSpots) {
        setTopSpots(data.topSpots);
      }

    } catch (error) {
      console.error('Error finding top spots:', error);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    if (score >= 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return { variant: 'default' as const, text: 'Excellent' };
    if (score >= 60) return { variant: 'secondary' as const, text: 'Good' };
    if (score >= 40) return { variant: 'outline' as const, text: 'Fair' };
    return { variant: 'destructive' as const, text: 'Poor' };
  };

  return (
    <div className="space-y-4">
      {/* Selected Spot Analysis */}
      {spotScore && (
        <Card className="bg-black bg-opacity-80 text-white border-gray-600">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between text-lg">
              <span className="flex items-center">
                <Star className="w-5 h-5 mr-2" />
                Spot Analysis
              </span>
              <Badge {...getScoreBadge(spotScore.overallScore)}>
                {spotScore.overallScore}/100
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="flex justify-between mb-1">
                  <span>SST</span>
                  <span className={getScoreColor(spotScore.factors.sst)}>
                    {spotScore.factors.sst}%
                  </span>
                </div>
                <Progress value={spotScore.factors.sst} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Chlorophyll</span>
                  <span className={getScoreColor(spotScore.factors.chlorophyll)}>
                    {spotScore.factors.chlorophyll}%
                  </span>
                </div>
                <Progress value={spotScore.factors.chlorophyll} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Bathymetry</span>
                  <span className={getScoreColor(spotScore.factors.bathymetry)}>
                    {spotScore.factors.bathymetry}%
                  </span>
                </div>
                <Progress value={spotScore.factors.bathymetry} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Fish Activity</span>
                  <span className={getScoreColor(spotScore.factors.fishActivity)}>
                    {spotScore.factors.fishActivity}%
                  </span>
                </div>
                <Progress value={spotScore.factors.fishActivity} className="h-2" />
              </div>
            </div>
            
            <div className="pt-2 border-t border-gray-600">
              <div className="flex items-center text-sm mb-2">
                <Fish className="w-4 h-4 mr-2" />
                <span>Target Species: {spotScore.fishSpecies.join(', ')}</span>
              </div>
              <div className="flex items-center text-sm">
                <Clock className="w-4 h-4 mr-2" />
                <span>Best Time: {spotScore.bestTimeWindow}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Spots */}
      <Card className="bg-black bg-opacity-80 text-white border-gray-600">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center text-lg">
            <TrendingUp className="w-5 h-5 mr-2" />
            Top Fishing Spots
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {topSpots.map((spot, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-800 rounded">
                <div className="flex items-center space-x-3">
                  <Badge variant="outline" className="text-xs">
                    #{index + 1}
                  </Badge>
                   <div>
                     <div className="text-sm font-medium">
                       {formatCoordinates(spot)}
                     </div>
                    <div className="text-xs text-gray-400">
                      {spot.fishSpecies.slice(0, 2).join(', ')}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-sm font-bold ${getScoreColor(spot.overallScore)}`}>
                    {spot.overallScore}/100
                  </div>
                  <div className="text-xs text-gray-400">
                    {spot.confidence}% confidence
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedSpotScoring;
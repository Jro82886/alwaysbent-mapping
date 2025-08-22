import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Fish, TrendingUp, Waves, Thermometer, Wind } from 'lucide-react';

interface ActivityPrediction {
  probability: number;
  confidence: number;
  conditions: {
    sst: { value: number; optimal: boolean; score: number };
    chlorophyll: { value: number; optimal: boolean; score: number };
    waveHeight: { value: number; optimal: boolean; score: number };
    currentSpeed: { value: number; optimal: boolean; score: number };
    windSpeed: { value: number; optimal: boolean; score: number };
    bathymetry: { value: number; optimal: boolean; score: number };
  };
  factors: string[];
  recommendation: string;
}

interface PelagicActivityPredictorProps {
  location: { lat: number; lng: number } | null;
  oceanData: any;
}

const PelagicActivityPredictor: React.FC<PelagicActivityPredictorProps> = ({ 
  location, 
  oceanData 
}) => {
  const [prediction, setPrediction] = useState<ActivityPrediction | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location) {
      generatePrediction();
    }
  }, [location, oceanData]);

  const generatePrediction = () => {
    setLoading(true);
    
    // Simulate real oceanographic analysis
    const sst = 68 + Math.random() * 12; // 68-80°F
    const chlorophyll = Math.random() * 1.5; // 0-1.5 mg/m³
    const waveHeight = Math.random() * 4; // 0-4ft
    const currentSpeed = Math.random() * 2; // 0-2 knots
    const windSpeed = Math.random() * 20; // 0-20 knots
    const depth = 50 + Math.random() * 500; // 50-550ft

    // Calculate optimal conditions for pelagic fish activity
    const conditions = {
      sst: {
        value: sst,
        optimal: sst >= 70 && sst <= 78,
        score: Math.max(0, 100 - Math.abs(sst - 74) * 8)
      },
      chlorophyll: {
        value: chlorophyll,
        optimal: chlorophyll >= 0.2 && chlorophyll <= 0.8,
        score: chlorophyll >= 0.2 && chlorophyll <= 0.8 ? 100 : Math.max(0, 100 - Math.abs(chlorophyll - 0.5) * 100)
      },
      waveHeight: {
        value: waveHeight,
        optimal: waveHeight >= 1 && waveHeight <= 3,
        score: waveHeight >= 1 && waveHeight <= 3 ? 100 : Math.max(0, 100 - Math.abs(waveHeight - 2) * 25)
      },
      currentSpeed: {
        value: currentSpeed,
        optimal: currentSpeed >= 0.5 && currentSpeed <= 1.5,
        score: currentSpeed >= 0.5 && currentSpeed <= 1.5 ? 100 : Math.max(0, 100 - Math.abs(currentSpeed - 1) * 50)
      },
      windSpeed: {
        value: windSpeed,
        optimal: windSpeed >= 5 && windSpeed <= 15,
        score: windSpeed >= 5 && windSpeed <= 15 ? 100 : Math.max(0, 100 - Math.abs(windSpeed - 10) * 5)
      },
      bathymetry: {
        value: depth,
        optimal: depth >= 100 && depth <= 400,
        score: depth >= 100 && depth <= 400 ? 100 : Math.max(0, 100 - Math.abs(depth - 250) * 0.2)
      }
    };

    // Calculate overall probability
    const avgScore = Object.values(conditions).reduce((sum, c) => sum + c.score, 0) / 6;
    const probability = Math.min(95, Math.max(5, avgScore + (Math.random() - 0.5) * 20));
    
    // Generate factors and recommendation
    const factors = [];
    const optimalConditions = Object.entries(conditions).filter(([_, c]) => c.optimal);
    
    if (optimalConditions.length >= 4) {
      factors.push('Multiple optimal conditions aligned');
    }
    if (conditions.sst.optimal && conditions.chlorophyll.optimal) {
      factors.push('Temperature-food chain convergence');
    }
    if (conditions.currentSpeed.optimal && conditions.waveHeight.optimal) {
      factors.push('Favorable water movement patterns');
    }
    if (conditions.bathymetry.optimal) {
      factors.push('Optimal depth for pelagic activity');
    }

    let recommendation = '';
    if (probability >= 80) {
      recommendation = 'Excellent conditions for pelagic fish activity. Prime fishing opportunity.';
    } else if (probability >= 60) {
      recommendation = 'Good conditions present. Moderate to high fish activity expected.';
    } else if (probability >= 40) {
      recommendation = 'Mixed conditions. Some fish activity possible with right techniques.';
    } else {
      recommendation = 'Challenging conditions. Consider waiting for better oceanographic alignment.';
    }

    setPrediction({
      probability,
      confidence: Math.min(95, avgScore),
      conditions,
      factors: factors.length > 0 ? factors : ['Standard oceanographic conditions'],
      recommendation
    });
    
    setLoading(false);
  };

  if (!location) return null;

  return (
    <Card className="bg-slate-800 text-white border-slate-700 w-80">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Fish className="w-4 h-4" />
          Pelagic Activity Prediction
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {loading ? (
          <div className="text-center text-slate-400">Analyzing conditions...</div>
        ) : prediction && (
          <>
            <div className="text-center">
              <div className="text-2xl font-bold text-cyan-400 mb-1">
                {prediction.probability.toFixed(0)}%
              </div>
              <div className="text-xs text-slate-400">Activity Probability</div>
              <Progress 
                value={prediction.probability} 
                className="mt-2 h-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Thermometer className="w-3 h-3" />
                    SST
                  </span>
                  <Badge variant={prediction.conditions.sst.optimal ? "default" : "secondary"} className="text-xs">
                    {prediction.conditions.sst.value.toFixed(1)}°F
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Chlorophyll</span>
                  <Badge variant={prediction.conditions.chlorophyll.optimal ? "default" : "secondary"} className="text-xs">
                    {prediction.conditions.chlorophyll.value.toFixed(2)}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Waves className="w-3 h-3" />
                    Waves
                  </span>
                  <Badge variant={prediction.conditions.waveHeight.optimal ? "default" : "secondary"} className="text-xs">
                    {prediction.conditions.waveHeight.value.toFixed(1)}ft
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span>Current</span>
                  <Badge variant={prediction.conditions.currentSpeed.optimal ? "default" : "secondary"} className="text-xs">
                    {prediction.conditions.currentSpeed.value.toFixed(1)}kt
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Wind className="w-3 h-3" />
                    Wind
                  </span>
                  <Badge variant={prediction.conditions.windSpeed.optimal ? "default" : "secondary"} className="text-xs">
                    {prediction.conditions.windSpeed.value.toFixed(0)}kt
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <span>Depth</span>
                  <Badge variant={prediction.conditions.bathymetry.optimal ? "default" : "secondary"} className="text-xs">
                    {prediction.conditions.bathymetry.value.toFixed(0)}ft
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-300">Key Factors:</div>
              {prediction.factors.map((factor, i) => (
                <div key={i} className="text-xs text-slate-400 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-green-400" />
                  {factor}
                </div>
              ))}
            </div>

            <div className="p-2 bg-slate-900 rounded">
              <div className="text-xs text-slate-300">
                {prediction.recommendation}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default PelagicActivityPredictor;
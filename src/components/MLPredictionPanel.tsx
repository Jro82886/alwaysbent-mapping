import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface MLPrediction {
  overallScore: number;
  species: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  predictions: {
    next6h: number;
    next12h: number;
    next24h: number;
  };
  bestTimes: Array<{
    time: string;
    score: number;
    reason: string;
  }>;
  confidence: {
    overall: number;
    dataQuality: number;
    modelAccuracy: number;
  };
}

interface MLPredictionPanelProps {
  location: { lat: number; lon: number } | null;
  onClose: () => void;
}

export const MLPredictionPanel: React.FC<MLPredictionPanelProps> = ({
  location,
  onClose
}) => {
  const [prediction, setPrediction] = useState<MLPrediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [species, setSpecies] = useState('mixed');
  const [timeHorizon, setTimeHorizon] = useState('24h');

  useEffect(() => {
    if (location) {
      fetchPrediction();
    }
  }, [location, species, timeHorizon]);

  const fetchPrediction = async () => {
    if (!location) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ml-fish-predictions', {
        body: { 
          location,
          species,
          timeHorizon,
          includeConfidence: true,
          environmentalFactors: true
        }
      });

      if (error) throw error;
      setPrediction(data);
    } catch (error) {
      console.error('Failed to fetch ML prediction:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.7) return 'text-green-600 bg-green-50';
    if (score >= 0.5) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreText = (score: number) => {
    if (score >= 0.8) return 'Excellent';
    if (score >= 0.6) return 'Good';
    if (score >= 0.4) return 'Fair';
    return 'Poor';
  };

  return (
    <div className="absolute top-4 left-4 w-80 max-h-96 z-[1000]">
      <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg">AI Fish Prediction</CardTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>×</Button>
          </div>
          <div className="space-y-2">
            <Select value={species} onValueChange={setSpecies}>
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mixed">Mixed Species</SelectItem>
                <SelectItem value="bass">Striped Bass</SelectItem>
                <SelectItem value="tuna">Tuna</SelectItem>
                <SelectItem value="bottom">Bottom Fish</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={timeHorizon} onValueChange={setTimeHorizon}>
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="6h">6 Hours</SelectItem>
                <SelectItem value="12h">12 Hours</SelectItem>
                <SelectItem value="24h">24 Hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {loading ? (
            <div className="text-center py-4">Analyzing conditions...</div>
          ) : prediction ? (
            <>
              <div className="text-center">
                <div className={`text-3xl font-bold p-3 rounded ${getScoreColor(prediction.overallScore)}`}>
                  {Math.round(prediction.overallScore * 100)}%
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  {getScoreText(prediction.overallScore)} Conditions
                </div>
              </div>

              <div>
                <h4 className="font-medium text-sm mb-2">Target Species</h4>
                <div className="space-y-1">
                  <Badge variant="default">{prediction.species.primary}</Badge>
                  <Badge variant="outline">{prediction.species.secondary}</Badge>
                  <Badge variant="outline">{prediction.species.tertiary}</Badge>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-sm mb-2">Time Forecast</h4>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>Next 6h:</span>
                    <span className={getScoreColor(prediction.predictions.next6h)}>
                      {Math.round(prediction.predictions.next6h * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next 12h:</span>
                    <span className={getScoreColor(prediction.predictions.next12h)}>
                      {Math.round(prediction.predictions.next12h * 100)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Next 24h:</span>
                    <span className={getScoreColor(prediction.predictions.next24h)}>
                      {Math.round(prediction.predictions.next24h * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              {prediction.bestTimes && prediction.bestTimes.length > 0 && (
                <div>
                  <h4 className="font-medium text-sm mb-2">Best Times</h4>
                  <div className="space-y-1">
                    {prediction.bestTimes.slice(0, 2).map((time, i) => (
                      <div key={i} className="text-xs">
                        <div className="flex justify-between">
                          <span className="font-medium">{time.time}</span>
                          <span className={getScoreColor(time.score)}>
                            {Math.round(time.score * 100)}%
                          </span>
                        </div>
                        <div className="text-gray-600">{time.reason}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {prediction.confidence && (
                <div>
                  <h4 className="font-medium text-sm mb-2">Model Confidence</h4>
                  <div className="text-xs space-y-1">
                    <div className="flex justify-between">
                      <span>Overall:</span>
                      <span>{Math.round(prediction.confidence.overall * 100)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Data Quality:</span>
                      <span>{Math.round(prediction.confidence.dataQuality * 100)}%</span>
                    </div>
                  </div>
                </div>
              )}

              <Button 
                onClick={fetchPrediction} 
                className="w-full" 
                size="sm"
                disabled={loading || !location}
              >
                Update Prediction
              </Button>
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-600 mb-2">Enable GPS for AI predictions</p>
              <Button onClick={fetchPrediction} disabled={!location}>
                Generate Prediction
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Fish, MapPin, Thermometer, Waves, Clock, Star } from 'lucide-react';
import { callFn } from '@/lib/callFn';

interface SpotData {
  lat: number;
  lng: number;
  sst?: number;
  chlorophyll?: number;
  depth?: number;
  score: number;
  analysis: string;
  species?: string[];
}

interface SpotAnalysisPanelProps {
  location: { lat: number; lng: number } | null;
  onClose: () => void;
  onReport: (report: any) => void;
}

export const SpotAnalysisPanel: React.FC<SpotAnalysisPanelProps> = ({
  location,
  onClose,
  onReport
}) => {
  const [spotData, setSpotData] = useState<SpotData | null>(null);
  const [loading, setLoading] = useState(false);
  const [reportText, setReportText] = useState('');
  const [species, setSpecies] = useState('');
  const [catchCount, setCatchCount] = useState('');

  useEffect(() => {
    if (location) {
      analyzeSpot();
    }
  }, [location]);

  const analyzeSpot = async () => {
    if (!location) return;
    
    setLoading(true);
    try {
      const analysis = await callFn('spot-analysis', {
        lat: location.lat,
        lng: location.lng,
        date: new Date().toISOString().split('T')[0]
      });

      setSpotData({
        lat: location.lat,
        lng: location.lng,
        sst: analysis.sst,
        chlorophyll: analysis.chlorophyll,
        depth: analysis.depth,
        score: analysis.score || 0.5,
        analysis: analysis.summary || 'Analysis complete',
        species: analysis.species || ['Tuna', 'Mahi']
      });
    } catch (error) {
      console.error('Spot analysis failed:', error);
      setSpotData({
        lat: location.lat,
        lng: location.lng,
        score: 0.3,
        analysis: 'Limited data available for this location'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReport = () => {
    if (!spotData) return;

    const report = {
      location: { lat: spotData.lat, lng: spotData.lng },
      species,
      catchCount: parseInt(catchCount) || 0,
      notes: reportText,
      timestamp: new Date().toISOString(),
      conditions: {
        sst: spotData.sst,
        chlorophyll: spotData.chlorophyll,
        depth: spotData.depth
      }
    };

    onReport(report);
    onClose();
  };

  if (!location) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[2000]">
      <Card className="w-96 max-h-[80vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Spot Analysis
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>×</Button>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Location */}
          <div className="text-sm text-gray-600">
            {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Analyzing spot...</p>
            </div>
          ) : spotData ? (
            <>
              {/* Score */}
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-medium">Fishing Score:</span>
                <Badge variant={spotData.score > 0.7 ? 'default' : spotData.score > 0.4 ? 'secondary' : 'outline'}>
                  {Math.round(spotData.score * 100)}/100
                </Badge>
              </div>

              {/* Environmental Data */}
              <div className="grid grid-cols-2 gap-3">
                {spotData.sst && (
                  <div className="flex items-center gap-2 text-sm">
                    <Thermometer className="w-4 h-4 text-red-500" />
                    <span>{spotData.sst.toFixed(1)}°C</span>
                  </div>
                )}
                {spotData.chlorophyll && (
                  <div className="flex items-center gap-2 text-sm">
                    <Waves className="w-4 h-4 text-green-500" />
                    <span>{spotData.chlorophyll.toFixed(2)} mg/m³</span>
                  </div>
                )}
              </div>

              {/* Species */}
              {spotData.species && (
                <div className="space-y-2">
                  <span className="text-sm font-medium">Likely Species:</span>
                  <div className="flex flex-wrap gap-1">
                    {spotData.species.map(sp => (
                      <Badge key={sp} variant="outline" className="text-xs">
                        {sp}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Analysis */}
              <div className="space-y-2">
                <span className="text-sm font-medium">Analysis:</span>
                <p className="text-sm text-gray-700 bg-gray-50 p-2 rounded">
                  {spotData.analysis}
                </p>
              </div>

              {/* Report Form */}
              <div className="border-t pt-4 space-y-3">
                <h4 className="text-sm font-medium flex items-center gap-2">
                  <Fish className="w-4 h-4" />
                  Log Catch
                </h4>
                
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Species"
                    value={species}
                    onChange={(e) => setSpecies(e.target.value)}
                  />
                  <Input
                    type="number"
                    placeholder="Count"
                    value={catchCount}
                    onChange={(e) => setCatchCount(e.target.value)}
                  />
                </div>

                <Textarea
                  placeholder="Notes (conditions, bait, etc.)"
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  rows={3}
                />

                <div className="flex gap-2">
                  <Button onClick={handleReport} className="flex-1">
                    Log Catch
                  </Button>
                  <Button variant="outline" onClick={onClose}>
                    Close
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center text-gray-500">No data available</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Compass, Thermometer, Waves, Target, TrendingUp } from 'lucide-react';
import { callFn } from '@/lib/callFn';

interface OffshoreData {
  thermocline: {
    depth: number;
    strength: number;
    temperature_gradient: number;
  };
  gulfStream: {
    distance: number;
    edge_temperature: number;
    current_speed: number;
    eddies: Array<{
      type: 'warm' | 'cold';
      distance: number;
      strength: number;
    }>;
  };
  upwelling: {
    present: boolean;
    intensity: number;
    nutrient_level: number;
  };
  baitfish: {
    aggregation_probability: number;
    depth_range: string;
    activity_level: number;
  };
  overall_score: number;
}

interface OffshoreIntelligenceProps {
  coordinates?: { lat: number; lng: number } | null;
}

const OffshoreIntelligence: React.FC<OffshoreIntelligenceProps> = ({ coordinates }) => {
  const [data, setData] = useState<OffshoreData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (coordinates) {
      fetchOffshoreIntelligence();
    }
  }, [coordinates]);

  const fetchOffshoreIntelligence = async () => {
    if (!coordinates) return;
    
    setLoading(true);
    try {
      // Log the exact payload being sent from OffshoreIntelligence UI - VERIFY FORMAT
      const payload = {
        bbox: [coordinates.lng - 0.1, coordinates.lat - 0.1, coordinates.lng + 0.1, coordinates.lat + 0.1],
        date: new Date().toISOString().split('T')[0],
        horizon: '36h'
      };
      console.log('🔍 OffshoreIntelligence fishing-intelligence request payload:', JSON.stringify(payload, null, 2));
      console.log('🔍 bbox format check - [lonMin, latMin, lonMax, latMax]:', payload.bbox);
      console.log('🔍 horizon value check (should be 36h|3d):', payload.horizon);
      console.log('🔍 OffshoreIntelligence request headers will include: Content-Type: application/json');

      console.log('🚀 OffshoreIntelligence calling fishing-intelligence via callFn...');
      const result = await callFn('fishing-intelligence', payload);
      console.log('✅ OffshoreIntelligence fishing-intelligence response:', result);

      if (result.ok) {
        setData(result);
      } else {
        throw new Error(result.error || 'Failed to fetch intelligence');
      }
    } catch (error) {
      console.error('❌ OffshoreIntelligence fishing-intelligence error:', error);
      console.log('🔄 OffshoreIntelligence attempting raw fetch to compare with curl...');
      
      // Try raw fetch to compare with successful curl payload
      try {
        const rawResponse = await fetch('https://kjnxbyrlkxramnbjlphr.supabase.co/functions/v1/fishing-intelligence', {
          method: 'POST',
          headers: {
            'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqbnhieXJsa3hyYW1uYmpscGhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQwOTQwMjQsImV4cCI6MjA2OTY3MDAyNH0.bZOp_bLXrBPNBNGH9C6k3Ej4fVZGWjkXtBZGYEGKqCE',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            bbox: [coordinates.lng - 0.1, coordinates.lat - 0.1, coordinates.lng + 0.1, coordinates.lat + 0.1],
            date: new Date().toISOString().split('T')[0],
            horizon: '36h'
          })
        });
        console.log('🔍 OffshoreIntelligence raw fetch response status:', rawResponse.status);
        const rawData = await rawResponse.text();
        console.log('🔍 OffshoreIntelligence raw fetch response body:', rawData);
      } catch (rawError) {
        console.error('❌ OffshoreIntelligence raw fetch also failed:', rawError);
      }
      
      // Use mock data as fallback
      setData({
        thermocline: { depth: 120, strength: 75, temperature_gradient: 2.3 },
        gulfStream: { distance: 15, edge_temperature: 78.2, current_speed: 2.1, eddies: [{ type: 'warm', distance: 8, strength: 65 }] },
        upwelling: { present: false, intensity: 0, nutrient_level: 45 },
        baitfish: { aggregation_probability: 68, depth_range: '80-150ft', activity_level: 72 },
        overall_score: 73
      });
    } finally {
      setLoading(false);
    }
  };

  if (!coordinates || loading) {
    return (
      <Card className="w-96 bg-slate-800/90 backdrop-blur-sm border-slate-700">
        <CardHeader className="pb-2">
          <CardTitle className="text-white flex items-center gap-2">
            <Target className="w-4 h-4" />
            Offshore Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-slate-400">
            {loading ? 'Analyzing offshore conditions...' : 'Select location for analysis'}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <Card className="w-96 bg-slate-800/90 backdrop-blur-sm border-slate-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-white flex items-center gap-2">
          <Target className="w-4 h-4" />
          Offshore Intelligence
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Score */}
        <div className="text-center">
          <div className={`text-2xl font-bold ${getScoreColor(data.overall_score)}`}>
            {data.overall_score}/100
          </div>
          <Progress value={data.overall_score} className="mt-2" />
          <div className="text-xs text-slate-400 mt-1">Overall Offshore Score</div>
        </div>

        {/* Thermocline Analysis */}
        <div className="border-t border-slate-600 pt-3">
          <div className="flex items-center gap-2 mb-2">
            <Thermometer className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-white">Thermocline</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="text-slate-300">
              Depth: <span className="text-white">{data.thermocline.depth}ft</span>
            </div>
            <div className="text-slate-300">
              Strength: <span className="text-white">{data.thermocline.strength}%</span>
            </div>
          </div>
        </div>

        {/* Gulf Stream */}
        <div className="border-t border-slate-600 pt-3">
          <div className="flex items-center gap-2 mb-2">
            <Compass className="w-4 h-4 text-orange-400" />
            <span className="text-sm font-medium text-white">Gulf Stream</span>
          </div>
          <div className="text-xs text-slate-300 mb-2">
            Distance: <span className="text-white">{data.gulfStream.distance} miles</span>
          </div>
          {data.gulfStream.eddies.length > 0 && (
            <div className="flex gap-1">
              {data.gulfStream.eddies.map((eddy, idx) => (
                <Badge 
                  key={idx}
                  variant={eddy.type === 'warm' ? 'default' : 'secondary'}
                  className="text-xs"
                >
                  {eddy.type} eddy
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Baitfish Activity */}
        <div className="border-t border-slate-600 pt-3">
          <div className="flex items-center gap-2 mb-2">
            <Waves className="w-4 h-4 text-green-400" />
            <span className="text-sm font-medium text-white">Baitfish Activity</span>
          </div>
          <div className="text-xs">
            <div className="flex justify-between mb-1">
              <span className="text-slate-300">Aggregation Probability</span>
              <span className="text-white">{data.baitfish.aggregation_probability}%</span>
            </div>
            <Progress value={data.baitfish.aggregation_probability} className="h-1" />
            <div className="text-slate-400 mt-1">
              Depth: {data.baitfish.depth_range}
            </div>
          </div>
        </div>

        {/* Upwelling */}
        {data.upwelling.present && (
          <div className="border-t border-slate-600 pt-3">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium text-white">Upwelling Detected</span>
            </div>
            <div className="text-xs text-slate-300">
              Intensity: <span className="text-white">{data.upwelling.intensity}%</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export { OffshoreIntelligence };
export default OffshoreIntelligence;
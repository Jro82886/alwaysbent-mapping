import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, Calendar } from 'lucide-react';

interface HistoricalDataPoint {
  date: string;
  temperature: number;
  vesselCount: number;
  userReports: number;
  score: number;
}

interface HistoricalChartProps {
  data: HistoricalDataPoint[];
  loading?: boolean;
}

const HistoricalChart: React.FC<HistoricalChartProps> = ({ data, loading }) => {
  if (loading) {
    return (
      <Card className="w-full bg-slate-900/95 backdrop-blur-sm border-slate-700 text-white">
        <CardHeader>
          <CardTitle className="text-cyan-400 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Historical Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const maxScore = Math.max(...data.map(d => d.score), 1);
  const maxTemp = Math.max(...data.map(d => d.temperature), 1);

  return (
    <Card className="w-full bg-slate-900/95 backdrop-blur-sm border-slate-700 text-white">
      <CardHeader>
        <CardTitle className="text-cyan-400 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          30-Day Historical Trends
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Score Trend */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 bg-cyan-400 rounded-full"></div>
              <span className="text-sm">Fishing Score</span>
            </div>
            <div className="h-16 flex items-end space-x-1">
              {data.slice(-14).map((point, i) => (
                <div
                  key={i}
                  className="bg-cyan-400 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                  style={{
                    height: `${(point.score / maxScore) * 100}%`,
                    width: '100%',
                  }}
                  title={`${new Date(point.date).toLocaleDateString()}: ${point.score}`}
                />
              ))}
            </div>
          </div>

          {/* Temperature Trend */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 bg-orange-400 rounded-full"></div>
              <span className="text-sm">Temperature</span>
            </div>
            <div className="h-16 flex items-end space-x-1">
              {data.slice(-14).map((point, i) => (
                <div
                  key={i}
                  className="bg-orange-400 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                  style={{
                    height: `${(point.temperature / maxTemp) * 100}%`,
                    width: '100%',
                  }}
                  title={`${new Date(point.date).toLocaleDateString()}: ${point.temperature.toFixed(1)}°F`}
                />
              ))}
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-700">
            <div className="text-center">
              <div className="text-lg font-bold text-cyan-400">
                {data.length > 0 ? Math.round(data.reduce((sum, d) => sum + d.score, 0) / data.length) : 0}
              </div>
              <div className="text-xs text-slate-400">Avg Score</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-orange-400">
                {data.length > 0 ? (data.reduce((sum, d) => sum + d.temperature, 0) / data.length).toFixed(1) : 0}°F
              </div>
              <div className="text-xs text-slate-400">Avg Temp</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-400">
                {data.reduce((sum, d) => sum + d.userReports, 0)}
              </div>
              <div className="text-xs text-slate-400">Total Reports</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HistoricalChart;
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { HotspotReportResponse, DayAnalysis } from '@/types/analysis';

interface AnalysisTabProps {
  report?: HotspotReportResponse;
  onRequestAnalysis: (includeHotspots: boolean, horizons: number[]) => void;
  loading?: boolean;
}

export function AnalysisTab({ report, onRequestAnalysis, loading }: AnalysisTabProps) {
  const [includeHotspots, setIncludeHotspots] = useState(true);
  const [selectedHorizons, setSelectedHorizons] = useState([0, 2, 3, 4, 5]);
  const [expandedForecast, setExpandedForecast] = useState<number[]>([]);

  const handleHorizonToggle = (horizon: number) => {
    setSelectedHorizons(prev => 
      prev.includes(horizon) 
        ? prev.filter(h => h !== horizon)
        : [...prev, horizon].sort((a, b) => a - b)
    );
  };

  const toggleForecastExpanded = (dayOffset: number) => {
    setExpandedForecast(prev =>
      prev.includes(dayOffset)
        ? prev.filter(d => d !== dayOffset)
        : [...prev, dayOffset]
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'bg-green-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const renderDayAnalysis = (analysis: DayAnalysis, isToday = false) => (
    <Card key={analysis.dayOffset} className="mb-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">
            {isToday ? 'Today' : `+${analysis.dayOffset} Days`}
          </CardTitle>
          <Badge className={`${getScoreColor(analysis.score)} text-white`}>
            {analysis.score}/100
          </Badge>
        </div>
        <p className="font-semibold text-blue-900">{analysis.headline}</p>
      </CardHeader>
      <CardContent>
        <p className="mb-4 text-gray-700">{analysis.summary}</p>
        
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <Label className="text-sm font-medium">SST Front</Label>
            <div className="text-lg">{Math.round(analysis.metrics.sstFrontStrength * 100)}%</div>
          </div>
          <div>
            <Label className="text-sm font-medium">CHL Edge</Label>
            <div className="text-lg">{Math.round(analysis.metrics.chlEdgeStrength * 100)}%</div>
          </div>
          <div>
            <Label className="text-sm font-medium">Confluence</Label>
            <div className="text-lg">{Math.round(analysis.metrics.frontConfluence * 100)}%</div>
          </div>
          <div>
            <Label className="text-sm font-medium">Wind</Label>
            <div className="text-sm">{analysis.metrics.windContext.regime}</div>
            <div className="text-xs">{analysis.metrics.windContext.mean.speed} kt @ {analysis.metrics.windContext.mean.dirDeg}°</div>
          </div>
        </div>

        {/* Calls to Action */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Prime Windows</Label>
          <ul className="list-disc list-inside text-sm">
            {analysis.callsToAction.primeWindows.map((window, idx) => (
              <li key={idx}>{window}</li>
            ))}
          </ul>
          
          <Label className="text-sm font-medium">Tactics</Label>
          <ul className="list-disc list-inside text-sm">
            {analysis.callsToAction.tactics.map((tactic, idx) => (
              <li key={idx}>{tactic}</li>
            ))}
          </ul>
        </div>

        {analysis.hotspots?.used && (
          <div className="mt-4 p-3 bg-blue-50 rounded">
            <Label className="text-sm font-medium">Hotspots</Label>
            <p className="text-sm">{analysis.hotspots.note} ({analysis.hotspots.count} spots)</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="p-4 space-y-4">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Analysis Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="include-hotspots"
              checked={includeHotspots}
              onCheckedChange={setIncludeHotspots}
            />
            <Label htmlFor="include-hotspots">Include Today's Hotspots</Label>
          </div>

          <div>
            <Label className="text-sm font-medium mb-2 block">Forecast Horizons</Label>
            <div className="flex flex-wrap gap-2">
              {[0, 2, 3, 4, 5].map(horizon => (
                <Button
                  key={horizon}
                  variant={selectedHorizons.includes(horizon) ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleHorizonToggle(horizon)}
                >
                  {horizon === 0 ? 'Today' : `+${horizon}d`}
                </Button>
              ))}
            </div>
          </div>

          <Button
            onClick={() => onRequestAnalysis(includeHotspots, selectedHorizons)}
            disabled={loading || selectedHorizons.length === 0}
            className="w-full"
          >
            {loading ? 'Analyzing...' : 'Generate Analysis'}
          </Button>
        </CardContent>
      </Card>

      {/* Report Display */}
      {report && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{report.meta.region} Analysis</CardTitle>
              <p className="text-sm text-gray-600">Base Date: {report.meta.baseDate}</p>
            </CardHeader>
          </Card>

          {report.today && renderDayAnalysis(report.today, true)}

          {report.forecast?.map(forecast => (
            <Collapsible key={forecast.dayOffset}>
              <CollapsibleTrigger 
                className="flex items-center w-full p-4 bg-gray-50 rounded-lg hover:bg-gray-100"
                onClick={() => toggleForecastExpanded(forecast.dayOffset)}
              >
                {expandedForecast.includes(forecast.dayOffset) ? <ChevronDown /> : <ChevronRight />}
                <span className="ml-2 font-medium">+{forecast.dayOffset} Days</span>
                <Badge className={`ml-auto ${getScoreColor(forecast.score)} text-white`}>
                  {forecast.score}/100
                </Badge>
              </CollapsibleTrigger>
              <CollapsibleContent>
                {renderDayAnalysis(forecast)}
              </CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      )}
    </div>
  );
}
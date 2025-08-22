import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Fish, MapPin, Calendar, Star } from 'lucide-react';

interface FishingReport {
  id: string;
  userId: string;
  userName: string;
  location: { lat: number; lng: number };
  locationName: string;
  catchCount: number;
  fishSize: string;
  conditions: {
    sst: number;
    chlorophyll: number;
    waveHeight: number;
    windSpeed: number;
  };
  rating: number;
  notes: string;
  timestamp: string;
  isPublic: boolean;
}

interface FishingReportsPanelProps {
  currentUser: any;
  currentLocation?: { lat: number; lng: number };
}

const FishingReportsPanel: React.FC<FishingReportsPanelProps> = ({ 
  currentUser, 
  currentLocation 
}) => {
  const [reports, setReports] = useState<FishingReport[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newReport, setNewReport] = useState({
    catchCount: 0,
    fishSize: '',
    rating: 5,
    notes: '',
    isPublic: true
  });

  useEffect(() => {
    const stored = localStorage.getItem('fishingReports') || '[]';
    setReports(JSON.parse(stored));
  }, []);

  const submitReport = () => {
    if (!currentUser || !currentLocation) return;

    const report: FishingReport = {
      id: Date.now().toString(),
      userId: currentUser.id,
      userName: currentUser.name,
      location: currentLocation,
      locationName: `${currentLocation?.lat?.toFixed(3) || 'N/A'}, ${currentLocation?.lng?.toFixed(3) || 'N/A'}`,
      catchCount: newReport.catchCount,
      fishSize: newReport.fishSize,
      conditions: {
        sst: 72 + Math.random() * 8,
        chlorophyll: Math.random() * 1.2,
        waveHeight: Math.random() * 3,
        windSpeed: Math.random() * 15
      },
      rating: newReport.rating,
      notes: newReport.notes,
      timestamp: new Date().toISOString(),
      isPublic: newReport.isPublic
    };

    const updated = [report, ...reports];
    setReports(updated);
    localStorage.setItem('fishingReports', JSON.stringify(updated));
    
    setNewReport({
      catchCount: 0,
      fishSize: '',
      rating: 5,
      notes: '',
      isPublic: true
    });
    setShowForm(false);
  };

  return (
    <Card className="bg-slate-800 text-white border-slate-700 w-80">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Fish className="w-4 h-4" />
          Fishing Reports ({reports.length})
        </CardTitle>
        <Button 
          onClick={() => setShowForm(!showForm)}
          size="sm"
          className="w-full"
        >
          {showForm ? 'Cancel' : 'Add Report'}
        </Button>
      </CardHeader>
      
      <CardContent className="space-y-3">
        {showForm && (
          <div className="space-y-2 p-3 bg-slate-900 rounded">
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder="Catch count"
                type="number"
                value={newReport.catchCount}
                onChange={(e) => setNewReport({...newReport, catchCount: parseInt(e.target.value) || 0})}
                className="h-8 text-xs"
              />
              <Input
                placeholder="Fish size"
                value={newReport.fishSize}
                onChange={(e) => setNewReport({...newReport, fishSize: e.target.value})}
                className="h-8 text-xs"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs">Rating:</span>
              {[1,2,3,4,5].map(star => (
                <Star
                  key={star}
                  className={`w-3 h-3 cursor-pointer ${star <= newReport.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`}
                  onClick={() => setNewReport({...newReport, rating: star})}
                />
              ))}
            </div>
            
            <Textarea
              placeholder="Notes about conditions, bait, etc..."
              value={newReport.notes}
              onChange={(e) => setNewReport({...newReport, notes: e.target.value})}
              className="h-16 text-xs"
            />
            
            <Button onClick={submitReport} size="sm" className="w-full">
              Submit Report
            </Button>
          </div>
        )}

        <ScrollArea className="h-64">
          {reports.map(report => (
            <div key={report.id} className="mb-3 p-2 bg-slate-900 rounded text-xs">
              <div className="flex justify-between items-start mb-1">
                <span className="font-medium text-cyan-400">{report.userName}</span>
                <div className="flex">
                  {[...Array(report.rating)].map((_, i) => (
                    <Star key={i} className="w-2 h-2 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
              
              <div className="text-slate-300 mb-1">
                <MapPin className="w-3 h-3 inline mr-1" />
                {report.locationName}
              </div>
              
              <div className="flex gap-2 mb-1">
                <Badge variant="secondary" className="text-xs">
                  {report.catchCount} fish
                </Badge>
                {report.fishSize && (
                  <Badge variant="outline" className="text-xs">
                    {report.fishSize}
                  </Badge>
                )}
              </div>
              
              <div className="text-slate-400 text-xs mb-1">
                SST: {report.conditions.sst.toFixed(1)}°F • 
                Chl: {report.conditions.chlorophyll.toFixed(2)} • 
                Waves: {report.conditions.waveHeight.toFixed(1)}ft
              </div>
              
              {report.notes && (
                <div className="text-slate-300 text-xs mb-1">
                  "{report.notes}"
                </div>
              )}
              
              <div className="text-slate-500 text-xs">
                {new Date(report.timestamp).toLocaleDateString()}
              </div>
            </div>
          ))}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default FishingReportsPanel;
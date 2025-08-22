import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, FileText, Map, Share } from 'lucide-react';

interface ExportData {
  lat: number;
  lng: number;
  analysis?: any;
  weather?: any;
  tides?: any;
  hotspots?: any;
  timestamp?: number;
}

interface ExportSystemProps {
  data: ExportData;
  onClose: () => void;
}

export const ExportSystem: React.FC<ExportSystemProps> = ({ data, onClose }) => {
  
  const exportAsJSON = () => {
    const exportData = {
      ...data,
      timestamp: Date.now(),
      exported_at: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fishing-analysis-${data.lat.toFixed(4)}-${data.lng.toFixed(4)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportAsCSV = () => {
    const rows = [
      ['Property', 'Value'],
      ['Latitude', data.lat.toString()],
      ['Longitude', data.lng.toString()],
      ['Export Date', new Date().toISOString()],
    ];

    if (data.analysis) {
      rows.push(['Fishing Score', data.analysis.score?.toString() || 'N/A']);
      rows.push(['Analysis Summary', data.analysis.summary || 'N/A']);
    }

    if (data.weather) {
      rows.push(['Wind Speed', data.weather.wind?.speed?.toString() || 'N/A']);
      rows.push(['Wind Direction', data.weather.wind?.direction?.toString() || 'N/A']);
      rows.push(['Wave Height', data.weather.waves?.height?.toString() || 'N/A']);
      rows.push(['Water Temperature', data.weather.temperature?.toString() || 'N/A']);
    }

    if (data.hotspots?.points) {
      rows.push(['Nearby Hotspots', data.hotspots.points.length.toString()]);
    }

    const csvContent = rows.map(row => 
      row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fishing-analysis-${data.lat.toFixed(4)}-${data.lng.toFixed(4)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportAsGPX = () => {
    const gpxContent = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="FishingApp">
  <wpt lat="${data.lat}" lon="${data.lng}">
    <name>Fishing Analysis Point</name>
    <desc>Analysis exported on ${new Date().toISOString()}</desc>
    <type>fishing_spot</type>
    ${data.analysis ? `<extensions><fishing_score>${data.analysis.score}</fishing_score></extensions>` : ''}
  </wpt>
</gpx>`;

    const blob = new Blob([gpxContent], { type: 'application/gpx+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fishing-point-${data.lat.toFixed(4)}-${data.lng.toFixed(4)}.gpx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const shareLocation = () => {
    const shareText = `Fishing Analysis: ${data.lat.toFixed(4)}°, ${data.lng.toFixed(4)}°`;
    const shareUrl = `https://maps.google.com/?q=${data.lat},${data.lng}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Fishing Location',
        text: shareText,
        url: shareUrl
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      alert('Location copied to clipboard!');
    }
  };

  return (
    <Card className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 z-[1002] bg-white shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Analysis
        </CardTitle>
        <p className="text-sm text-gray-600">
          {data.lat.toFixed(4)}°, {data.lng.toFixed(4)}°
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        <Button 
          onClick={exportAsJSON} 
          className="w-full justify-start"
          variant="outline"
        >
          <FileText className="w-4 h-4 mr-2" />
          Export as JSON
        </Button>

        <Button 
          onClick={exportAsCSV} 
          className="w-full justify-start"
          variant="outline"
        >
          <FileText className="w-4 h-4 mr-2" />
          Export as CSV
        </Button>

        <Button 
          onClick={exportAsGPX} 
          className="w-full justify-start"
          variant="outline"
        >
          <Map className="w-4 h-4 mr-2" />
          Export as GPX
        </Button>

        <Button 
          onClick={shareLocation} 
          className="w-full justify-start"
          variant="outline"
        >
          <Share className="w-4 h-4 mr-2" />
          Share Location
        </Button>

        <div className="flex gap-2 pt-2">
          <Button onClick={onClose} variant="outline" className="flex-1">
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
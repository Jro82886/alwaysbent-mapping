import React, { useState, useEffect } from 'react';
import L from 'leaflet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { callFnSafe } from '@/lib/callFn';
import { X, MapPin, Fish, Waves, Cloud, Download, MessageSquare } from 'lucide-react';

interface MapClickData {
  lat: number;
  lng: number;
  analysis?: any;
  weather?: any;
  tides?: any;
  hotspots?: any;
}

interface MapClickHandlerProps {
  map: L.Map | null;
  onCatchLog?: (lat: number, lng: number) => void;
  onReport?: (lat: number, lng: number) => void;
  onExport?: (data: MapClickData) => void;
}

export const MapClickHandler: React.FC<MapClickHandlerProps> = ({
  map,
  onCatchLog,
  onReport,
  onExport
}) => {
  const [clickData, setClickData] = useState<MapClickData | null>(null);
  const [loading, setLoading] = useState(false);
  const [popupMarker, setPopupMarker] = useState<L.Marker | null>(null);

  useEffect(() => {
    if (!map) return;

    const handleMapClick = async (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      
      // Remove existing popup marker
      if (popupMarker) {
        map.removeLayer(popupMarker);
      }

      // Add new popup marker
      const marker = L.marker([lat, lng], {
        icon: L.divIcon({
          className: 'map-click-marker',
          html: '<div class="w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-bounce"></div>',
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      }).addTo(map);

      setPopupMarker(marker);
      setLoading(true);
      
      // Load comprehensive data for clicked location
      const data: MapClickData = { lat, lng };
      
      try {
        // Get point analysis
        const analysis = await callFnSafe('point-analysis', {
          lat,
          lng,
          date: new Date().toISOString().split('T')[0]
        });
        if (analysis) data.analysis = analysis;

        // Get weather data
        const weather = await callFnSafe('weather-integration', {
          lat,
          lng
        });
        if (weather) data.weather = weather;

        // Get tidal data
        const tides = await callFnSafe('tidal-predictions', {
          lat,
          lng,
          days: 1
        });
        if (tides) data.tides = tides;

        // Get nearby hotspots
        const hotspots = await callFnSafe('hotspots-api', {
          bbox: [lng - 0.1, lat - 0.1, lng + 0.1, lat + 0.1],
          date: new Date().toISOString().split('T')[0],
          species: 'all'
        });
        if (hotspots) data.hotspots = hotspots;

      } catch (error) {
        console.error('Error loading click data:', error);
      }

      setClickData(data);
      setLoading(false);
    };

    map.on('click', handleMapClick);

    return () => {
      map.off('click', handleMapClick);
      if (popupMarker) {
        map.removeLayer(popupMarker);
      }
    };
  }, [map, popupMarker]);

  const handleClose = () => {
    setClickData(null);
    if (popupMarker && map) {
      map.removeLayer(popupMarker);
      setPopupMarker(null);
    }
  };

  const handleExport = () => {
    if (clickData && onExport) {
      onExport(clickData);
    }
  };

  if (!clickData) return null;

  return (
    <Card className="absolute bottom-4 left-4 w-80 max-h-96 overflow-y-auto z-[1001] bg-white/95 backdrop-blur">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Location Analysis
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={handleClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
        <div className="text-sm text-gray-600">
          {clickData.lat.toFixed(4)}°, {clickData.lng.toFixed(4)}°
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {loading ? (
          <div className="text-center py-4">
            <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading analysis...</p>
          </div>
        ) : (
          <>
            {/* Quick Analysis */}
            {clickData.analysis && (
              <div>
                <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                  <Fish className="w-4 h-4" />
                  Fishing Potential
                </h4>
                <Badge variant={clickData.analysis.score > 70 ? 'default' : 'secondary'}>
                  Score: {clickData.analysis.score || 'N/A'}/100
                </Badge>
                {clickData.analysis.summary && (
                  <p className="text-xs text-gray-600 mt-1">{clickData.analysis.summary}</p>
                )}
              </div>
            )}

            {/* Weather */}
            {clickData.weather && (
              <div>
                <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                  <Cloud className="w-4 h-4" />
                  Weather
                </h4>
                <div className="text-xs space-y-1">
                  {clickData.weather.wind && (
                    <div>Wind: {clickData.weather.wind.speed}kt {clickData.weather.wind.direction}°</div>
                  )}
                  {clickData.weather.waves && (
                    <div>Waves: {clickData.weather.waves.height}ft</div>
                  )}
                  {clickData.weather.temperature && (
                    <div>Water: {clickData.weather.temperature}°F</div>
                  )}
                </div>
              </div>
            )}

            {/* Tides */}
            {clickData.tides && (
              <div>
                <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                  <Waves className="w-4 h-4" />
                  Tides
                </h4>
                <div className="text-xs">
                  {clickData.tides.next_high && (
                    <div>Next High: {new Date(clickData.tides.next_high).toLocaleTimeString()}</div>
                  )}
                  {clickData.tides.next_low && (
                    <div>Next Low: {new Date(clickData.tides.next_low).toLocaleTimeString()}</div>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onCatchLog?.(clickData.lat, clickData.lng)}
              >
                Log Catch
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => onReport?.(clickData.lat, clickData.lng)}
              >
                <MessageSquare className="w-3 h-3 mr-1" />
                Report
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={handleExport}
              >
                <Download className="w-3 h-3 mr-1" />
                Export
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
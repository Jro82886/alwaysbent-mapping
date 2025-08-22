import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ChlorophyllImageOverlayProps {
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
  selectedDate: string;
}

const ChlorophyllImageOverlay: React.FC<ChlorophyllImageOverlayProps> = ({ 
  visible, 
  onVisibilityChange,
  selectedDate 
}) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [opacity, setOpacity] = useState(0.7);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    if (visible) {
      fetchChlorophyllImage();
    }
  }, [visible, selectedDate]);

  const fetchChlorophyllImage = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('coastwatch-oceanographic', {
        body: { 
          lat: 37.0,
          lon: -75.0,
          date: selectedDate,
          dataType: 'chlorophyll'
        }
      });

      if (error) throw error;

      if (data?.chlorophyll && Array.isArray(data.chlorophyll) && data.chlorophyll.length > 0) {
        const chlorophyllPoints = data.chlorophyll;
        const maxChlorophyll = Math.max(...chlorophyllPoints.map((p: any) => p.chlorophyll));
        const avgChlorophyll = chlorophyllPoints.reduce((sum: number, point: any) => sum + point.chlorophyll, 0) / chlorophyllPoints.length;
        
        const svgContent = `
          <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="chlorophyll" cx="50%" cy="50%" r="80%">
                <stop offset="0%" style="stop-color:#00ff00;stop-opacity:0.8"/>
                <stop offset="25%" style="stop-color:#40ff40;stop-opacity:0.7"/>
                <stop offset="50%" style="stop-color:#80c080;stop-opacity:0.6"/>
                <stop offset="75%" style="stop-color:#4080c0;stop-opacity:0.5"/>
                <stop offset="100%" style="stop-color:#1e40af;stop-opacity:0.4"/>
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#chlorophyll)"/>
            <text x="20" y="30" fill="white" font-size="14" opacity="0.9">
              Chlorophyll-a: ${avgChlorophyll.toFixed(2)} mg/m³
            </text>
          </svg>
        `;
        
        setImageUrl(`data:image/svg+xml;base64,${btoa(svgContent)}`);
        setImageLoaded(true);
      }
    } catch (error) {
      console.error('Error fetching chlorophyll data:', error);
      setImageUrl(null);
      setImageLoaded(false);
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <>
      {imageUrl && (
        <div 
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            opacity: opacity,
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            mixBlendMode: 'overlay'
          }}
        >
          {/* Chlorophyll concentration overlay */}
        </div>
      )}

      <Card className="absolute top-4 right-4 bg-slate-800/95 border-slate-700 p-3 z-20">
        <div className="flex items-center gap-2 mb-2">
          <Button
            size="sm"
            variant={visible ? "default" : "outline"}
            onClick={() => onVisibilityChange(!visible)}
          >
            {visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </Button>
          <Badge variant="secondary" className="text-xs">
            Chlorophyll
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="space-y-1">
            <label className="text-xs text-gray-400">Opacity</label>
            <Slider
              value={[opacity * 100]}
              onValueChange={([value]) => setOpacity(value / 100)}
              max={100}
              step={5}
              className="w-32"
            />
          </div>
        </div>

        <div className="mt-2 text-xs text-gray-400">
          <div>Marine Productivity</div>
          <div>NOAA CoastWatch</div>
          <div className={imageLoaded ? "text-green-400" : "text-yellow-400"}>
            {loading ? '⏳ Loading...' : imageLoaded ? '✓ Loaded' : '❌ No Data'}
          </div>
        </div>
      </Card>
    </>
  );
};

export default ChlorophyllImageOverlay;
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { MID_ATLANTIC_BIGHT_BOUNDS } from './GeographicAlignment';

interface SalinityImageOverlayProps {
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
  selectedDate: string;
}

const SalinityImageOverlay: React.FC<SalinityImageOverlayProps> = ({ 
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
      fetchSalinityImage();
    }
  }, [visible, selectedDate]);

  const fetchSalinityImage = async () => {
    setLoading(true);
    try {
      let data, error;
      
      try {
        const amentumResponse = await supabase.functions.invoke('amentum-forecast', {
          body: { bounds: MID_ATLANTIC_BIGHT_BOUNDS, dataType: 'salinity' }
        });
        data = amentumResponse.data;
        error = amentumResponse.error;
      } catch {
        const noaaResponse = await supabase.functions.invoke('noaa-rtofs-salinity', {
          body: { bounds: MID_ATLANTIC_BIGHT_BOUNDS }
        });
        data = noaaResponse.data;
        error = noaaResponse.error;
      }

      if (error) throw error;

      if (data?.success && data?.data?.salinity) {
        const salinityData = data.data.salinity;
        const maxSalinity = Math.max(...salinityData.map((s: any) => s.value));
        const minSalinity = Math.min(...salinityData.map((s: any) => s.value));
        const avgSalinity = salinityData.reduce((sum: number, sal: any) => sum + sal.value, 0) / salinityData.length;
        
        const svgContent = `
          <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="salinityGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#ff0000;stop-opacity:0.4"/>
                <stop offset="20%" style="stop-color:#ffa500;stop-opacity:0.4"/>
                <stop offset="40%" style="stop-color:#ffff00;stop-opacity:0.4"/>
                <stop offset="60%" style="stop-color:#00ffff;stop-opacity:0.5"/>
                <stop offset="80%" style="stop-color:#0000ff;stop-opacity:0.4"/>
                <stop offset="100%" style="stop-color:#4b0082;stop-opacity:0.4"/>
              </linearGradient>
              <radialGradient id="salinity1" cx="25%" cy="25%" r="30%">
                <stop offset="0%" style="stop-color:#00ffff;stop-opacity:0.6"/>
                <stop offset="100%" style="stop-color:transparent;stop-opacity:0"/>
              </radialGradient>
              <radialGradient id="salinity2" cx="75%" cy="75%" r="35%">
                <stop offset="0%" style="stop-color:#0000ff;stop-opacity:0.5"/>
                <stop offset="100%" style="stop-color:transparent;stop-opacity:0"/>
              </radialGradient>
            </defs>
            
            <rect width="100%" height="100%" fill="url(#salinityGradient)"/>
            <rect width="100%" height="100%" fill="url(#salinity1)"/>
            <rect width="100%" height="100%" fill="url(#salinity2)"/>
            
            <text x="20" y="30" fill="white" font-size="14" opacity="0.9">
              Salinity: ${avgSalinity.toFixed(1)} PSU avg
            </text>
            <text x="20" y="50" fill="white" font-size="12" opacity="0.8">
              Range: ${minSalinity.toFixed(1)} - ${maxSalinity.toFixed(1)} PSU
            </text>
          </svg>
        `;
        
        setImageUrl(`data:image/svg+xml;base64,${btoa(svgContent)}`);
        setImageLoaded(true);
      }
    } catch (error) {
      console.error('Error fetching salinity data:', error);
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
            left: '0',
            top: '0',
            width: '100vw',
            height: '100vh'
          }}
        >
          <img
            src={imageUrl}
            alt="Salinity Overlay"
            className="w-full h-full"
            style={{ 
              opacity: opacity,
              mixBlendMode: 'multiply',
              objectFit: 'cover'
            }}
          />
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
            Salinity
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
          <div>Ocean Salinity</div>
          <div>NOAA RTOFS</div>
          <div className={imageLoaded ? "text-green-400" : "text-yellow-400"}>
            {loading ? '⏳ Loading...' : imageLoaded ? '✓ Loaded' : '❌ No Data'}
          </div>
        </div>
      </Card>
    </>
  );
};

export default SalinityImageOverlay;
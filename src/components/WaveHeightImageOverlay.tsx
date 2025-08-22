import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { MID_ATLANTIC_BIGHT_BOUNDS } from './GeographicAlignment';

interface WaveHeightImageOverlayProps {
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
  selectedDate: string;
}

const WaveHeightImageOverlay: React.FC<WaveHeightImageOverlayProps> = ({ 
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
      fetchWaveImage();
    }
  }, [visible, selectedDate]);

  const fetchWaveImage = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('noaa-wavewatch', {
        body: { bounds: MID_ATLANTIC_BIGHT_BOUNDS }
      });

      if (error) throw error;

      if (data?.success && data?.data?.waves) {
        const waveData = data.data.waves;
        const maxWave = Math.max(...waveData.map((w: any) => w.height));
        const avgWave = waveData.reduce((sum: number, wave: any) => sum + wave.height, 0) / waveData.length;
        
        const svgContent = `
          <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <radialGradient id="waves1" cx="20%" cy="30%" r="40%">
                <stop offset="0%" style="stop-color:#00ff00;stop-opacity:0.6"/>
                <stop offset="100%" style="stop-color:transparent;stop-opacity:0"/>
              </radialGradient>
              <radialGradient id="waves2" cx="40%" cy="60%" r="40%">
                <stop offset="0%" style="stop-color:#ffff00;stop-opacity:0.6"/>
                <stop offset="100%" style="stop-color:transparent;stop-opacity:0"/>
              </radialGradient>
              <radialGradient id="waves3" cx="70%" cy="40%" r="40%">
                <stop offset="0%" style="stop-color:#ffa500;stop-opacity:0.6"/>
                <stop offset="100%" style="stop-color:transparent;stop-opacity:0"/>
              </radialGradient>
              <radialGradient id="waves4" cx="80%" cy="70%" r="40%">
                <stop offset="0%" style="stop-color:#ff0000;stop-opacity:0.6"/>
                <stop offset="100%" style="stop-color:transparent;stop-opacity:0"/>
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#waves1)"/>
            <rect width="100%" height="100%" fill="url(#waves2)"/>
            <rect width="100%" height="100%" fill="url(#waves3)"/>
            <rect width="100%" height="100%" fill="url(#waves4)"/>
            <text x="20" y="30" fill="white" font-size="14" opacity="0.9">
              Wave Height: ${avgWave.toFixed(1)}m avg, ${maxWave.toFixed(1)}m max
            </text>
          </svg>
        `;
        
        setImageUrl(`data:image/svg+xml;base64,${btoa(svgContent)}`);
        setImageLoaded(true);
      }
    } catch (error) {
      console.error('Error fetching wave data:', error);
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
            alt="Wave Height Overlay"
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
            Wave Height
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
          <div>Wave Conditions</div>
          <div>NOAA WaveWatch</div>
          <div className={imageLoaded ? "text-green-400" : "text-yellow-400"}>
            {loading ? '⏳ Loading...' : imageLoaded ? '✓ Loaded' : '❌ No Data'}
          </div>
        </div>
      </Card>
    </>
  );
};

export default WaveHeightImageOverlay;
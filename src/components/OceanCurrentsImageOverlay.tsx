import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Eye, EyeOff } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface OceanCurrentsImageOverlayProps {
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
  selectedDate: string;
}

const OceanCurrentsImageOverlay: React.FC<OceanCurrentsImageOverlayProps> = ({ 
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
      fetchCurrentsImage();
    }
  }, [visible, selectedDate]);

  const fetchCurrentsImage = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.functions.invoke('noaa-rtofs-currents', {
        body: { 
          bounds: {
            north: 42.0,
            south: 32.0,
            east: -70.0,
            west: -80.0
          }
        }
      });

      if (data?.success && data?.data?.currents) {
        const currents = data.data.currents;
        const maxSpeed = Math.max(...currents.map((c: any) => c.speed));
        const avgSpeed = currents.reduce((sum: number, current: any) => sum + current.speed, 0) / currents.length;
        
        // Create SVG with water boundary mask and current arrows
        const svgContent = `
          <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <mask id="waterMask">
                <rect width="100%" height="100%" fill="black"/>
                <path d="M100,100 Q200,50 300,100 T500,120 L500,400 Q400,450 300,400 T100,380 Z" fill="white"/>
                <path d="M150,200 Q250,150 350,200 T550,220 L550,500 Q450,550 350,500 T150,480 Z" fill="white"/>
              </mask>
              <linearGradient id="currentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#0040ff;stop-opacity:0.3"/>
                <stop offset="50%" style="stop-color:#0080ff;stop-opacity:0.4"/>
                <stop offset="100%" style="stop-color:#00ffff;stop-opacity:0.3"/>
              </linearGradient>
            </defs>
            
            <!-- Background current field -->
            <rect width="100%" height="100%" fill="url(#currentGradient)" mask="url(#waterMask)"/>
            
            <!-- Current arrows following water boundaries -->
            ${currents.slice(0, 20).map((current: any, i: number) => {
              const x = 100 + (i % 5) * 150;
              const y = 150 + Math.floor(i / 5) * 100;
              const length = Math.min(current.speed * 15, 40);
              const angle = current.direction * Math.PI / 180;
              const endX = x + length * Math.cos(angle);
              const endY = y + length * Math.sin(angle);
              const color = current.speed < 1 ? '#0040ff' : current.speed < 2 ? '#0080ff' : '#00ffff';
              
              return `
                <g>
                  <line x1="${x}" y1="${y}" x2="${endX}" y2="${endY}" 
                        stroke="${color}" stroke-width="3" opacity="0.9"/>
                  <polygon points="${endX},${endY} ${endX-4},${endY-8} ${endX+4},${endY-8}" 
                           fill="${color}" opacity="0.9" 
                           transform="rotate(${current.direction} ${endX} ${endY})"/>
                </g>
              `;
            }).join('')}
            
            <text x="20" y="30" fill="white" font-size="14" opacity="0.9">
              Ocean Currents: ${avgSpeed.toFixed(1)} kts avg, ${maxSpeed.toFixed(1)} kts max
            </text>
          </svg>
        `;
        
        setImageUrl(`data:image/svg+xml;base64,${btoa(svgContent)}`);
        setImageLoaded(true);
      }
    } catch (error) {
      console.error('Error fetching currents data:', error);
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
            alt="Ocean Currents Overlay"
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
            Ocean Currents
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
          <div>Current Vectors</div>
          <div>NOAA RTOFS</div>
          <div className={imageLoaded ? "text-green-400" : "text-yellow-400"}>
            {loading ? '⏳ Loading...' : imageLoaded ? '✓ Loaded' : '❌ No Data'}
          </div>
        </div>
      </Card>
    </>
  );
};

export default OceanCurrentsImageOverlay;
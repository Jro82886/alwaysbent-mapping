import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Eye, EyeOff } from 'lucide-react';
import { SSTImage } from '@/hooks/useDataFetching';
import { getCapeHenryPosition, MID_ATLANTIC_BIGHT_BOUNDS } from '@/components/GeographicAlignment';

interface SSTImageOverlayProps {
  sstImages: SSTImage[];
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
}

const SSTImageOverlay: React.FC<SSTImageOverlayProps> = ({ sstImages, visible, onVisibilityChange }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [opacity, setOpacity] = useState(0.7);

  useEffect(() => {
    if (isPlaying && sstImages.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % sstImages.length);
      }, 2000);
      return () => clearInterval(timer);
    }
  }, [isPlaying, sstImages.length]);

  if (!visible || !sstImages.length) return null;

  const currentImage = sstImages[currentIndex];
  
  // Calculate Cape Henry position using geographic coordinates
  const capeHenryPos = getCapeHenryPosition();
  console.log('Cape Henry should be at:', capeHenryPos);

  return (
    <>
      {/* Image Overlay - positioned using precise coordinate calculation */}
      {/* Full Screen Unzoomed Image Overlay */}
      <div 
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          opacity: opacity,
          // Full screen unzoomed - no transforms or positioning adjustments
          left: '0',
          top: '0',
          width: '100vw',
          height: '100vh'
        }}
      >
        <img
          src={currentImage.img}
          alt="SST Overlay"
          className="w-full h-full"
          style={{ 
            opacity: opacity,
            mixBlendMode: 'multiply',
            objectFit: 'cover', // Cover full screen maintaining aspect ratio
          }}
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            console.error('Failed to load SST image:', currentImage.img);
            setImageLoaded(false);
          }}
        />
      </div>

      {/* Controls */}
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
            SST {currentIndex + 1}/{sstImages.length}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Button size="sm" variant="outline" onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}>
              ←
            </Button>
            <Button size="sm" variant={isPlaying ? "default" : "outline"} onClick={() => setIsPlaying(!isPlaying)}>
              {isPlaying ? '⏸' : '▶'}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setCurrentIndex(Math.min(sstImages.length - 1, currentIndex + 1))}>
              →
            </Button>
          </div>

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
          <div>{currentImage.title || 'SST Image'}</div>
          <div>{currentImage.source || 'NOAA CoastWatch'}</div>
          <div className={imageLoaded ? "text-green-400" : "text-yellow-400"}>
            {imageLoaded ? '✓ Loaded' : '⏳ Loading...'}
          </div>
        </div>
      </Card>
    </>
  );
};

export default SSTImageOverlay;
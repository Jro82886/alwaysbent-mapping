import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';
import SSTModelSelector from './SSTModelSelector';

interface SSTImage {
  img: string;
  thumb: string;
  img_mtime: string;
  pass_time: string;
}

interface SSTGeoreferencedOverlayProps {
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
}

const SSTGeoreferencedOverlay: React.FC<SSTGeoreferencedOverlayProps> = ({ 
  visible, 
  onVisibilityChange 
}) => {
  const [sstImages, setSstImages] = useState<SSTImage[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [opacity, setOpacity] = useState(0.7);
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('mur');
  const [showSettings, setShowSettings] = useState(false);
  const [tempRange, setTempRange] = useState({ min: 50, max: 86 });

  useEffect(() => {
    const fetchSSTImages = async () => {
      if (!visible) return;
      
      setLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke('coastwatch-oceanographic', {
          body: { 
            layer: 'sst', 
            model: selectedModel,
            region: 'east_coast',
            bounds: '-85,25,-65,45'
          }
        });
        if (error) throw error;
        
        if (data && data.data && Array.isArray(data.data)) {
          setSstImages(data.data.slice(0, 10));
        }
      } catch (error) {
        console.error('Error fetching SST images:', error);
        // Use NOAA CoastWatch fallback URL for real SST imagery
        setSstImages([{
          img: 'https://coastwatch.noaa.gov/erddap/wms/jplMURSST41/request?service=WMS&version=1.3.0&request=GetMap&layers=jplMURSST41:analysed_sst&styles=&crs=CRS:84&bbox=-85,25,-65,45&width=800&height=600&format=image/png&colorscalerange=285,305',
          thumb: '',
          img_mtime: new Date().toISOString(),
          pass_time: new Date().toISOString()
        }]);
      } finally {
        setLoading(false);
      }
    };

    fetchSSTImages();
    if (visible) {
      setShowSettings(true);
    }
  }, [visible, selectedModel]);

  useEffect(() => {
    if (isPlaying && sstImages.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % sstImages.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [isPlaying, sstImages.length]);

  if (!visible || !sstImages.length) return null;

  const currentImage = sstImages[currentIndex];

  return (
    <React.Fragment>
      <div 
        className="absolute inset-0 pointer-events-none z-20"
        style={{ 
          opacity: opacity,
          backgroundImage: `url(${currentImage.img})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          mixBlendMode: 'multiply'
        }}
      >
        {/* WMS-style overlay that covers the map bounds */}
      </div>

      {showSettings && (
        <div className="fixed top-4 right-80 z-50 pointer-events-auto">
          <Card className="bg-black/90 border-gray-700 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-white font-semibold">SST Controls</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowSettings(false)}
                className="h-5 w-5 p-0 text-white"
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white">Opacity:</span>
                <Slider
                  value={[opacity]}
                  onValueChange={(value) => setOpacity(value[0])}
                  max={1}
                  min={0.1}
                  step={0.1}
                  className="w-20"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-xs text-white">Temp:</span>
                <Input
                  type="number"
                  value={tempRange.min}
                  onChange={(e) => setTempRange(prev => ({ ...prev, min: Number(e.target.value) }))}
                  className="w-16 h-6 text-xs"
                />
                <span className="text-xs text-white">-</span>
                <Input
                  type="number"
                  value={tempRange.max}
                  onChange={(e) => setTempRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                  className="w-16 h-6 text-xs"
                />
                <span className="text-xs text-white">°F</span>
              </div>

              <SSTModelSelector 
                selectedModel={selectedModel}
                onModelChange={setSelectedModel}
              />

              <div className="flex items-center gap-1">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                  className="h-6 w-6 p-0 text-xs"
                  disabled={currentIndex === 0}
                >
                  ←
                </Button>
                <Button 
                  size="sm" 
                  variant={isPlaying ? "default" : "outline"} 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="h-6 w-6 p-0 text-xs"
                >
                  {isPlaying ? '⏸' : '▶'}
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => setCurrentIndex(Math.min(sstImages.length - 1, currentIndex + 1))}
                  className="h-6 w-6 p-0 text-xs"
                  disabled={currentIndex === sstImages.length - 1}
                >
                  →
                </Button>
                <span className="text-xs text-white ml-2">
                  {currentIndex + 1}/{sstImages.length}
                </span>
              </div>

              <div className="text-center">
                <Badge variant={loading ? "secondary" : imageLoaded ? "default" : "destructive"} className="text-xs">
                  {loading ? "Loading..." : imageLoaded ? "Active" : "Error"}
                </Badge>
              </div>
            </div>
          </Card>
        </div>
      )}
    </React.Fragment>
  );
};

export default SSTGeoreferencedOverlay;
import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Play, Pause, SkipBack, SkipForward } from 'lucide-react';

interface HistoricalDataControlsProps {
  onTimeChange: (time: string) => void;
  isPlaying: boolean;
  onPlayToggle: () => void;
}

const HistoricalDataControls: React.FC<HistoricalDataControlsProps> = ({
  onTimeChange,
  isPlaying,
  onPlayToggle
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeStamps, setTimeStamps] = useState<string[]>([]);

  // Generate last 10 days of timestamps
  useEffect(() => {
    const generateTimestamps = () => {
      const timestamps: string[] = [];
      const now = new Date();
      
      for (let i = 9; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        date.setHours(12, 0, 0, 0); // Set to noon UTC
        timestamps.push(date.toISOString());
      }
      
      return timestamps;
    };

    const stamps = generateTimestamps();
    setTimeStamps(stamps);
    setCurrentIndex(stamps.length - 1); // Start with most recent
    onTimeChange(`[(${stamps[stamps.length - 1]})]`);
  }, [onTimeChange]);

  // Auto-play functionality
  useEffect(() => {
    if (isPlaying && timeStamps.length > 0) {
      const timer = setInterval(() => {
        setCurrentIndex(prev => {
          const next = (prev + 1) % timeStamps.length;
          onTimeChange(`[(${timeStamps[next]})]`);
          return next;
        });
      }, 3000); // Change every 3 seconds

      return () => clearInterval(timer);
    }
  }, [isPlaying, timeStamps, onTimeChange]);

  const handlePrevious = () => {
    if (timeStamps.length === 0) return;
    const newIndex = currentIndex > 0 ? currentIndex - 1 : timeStamps.length - 1;
    setCurrentIndex(newIndex);
    onTimeChange(`[(${timeStamps[newIndex]})]`);
  };

  const handleNext = () => {
    if (timeStamps.length === 0) return;
    const newIndex = (currentIndex + 1) % timeStamps.length;
    setCurrentIndex(newIndex);
    onTimeChange(`[(${timeStamps[newIndex]})]`);
  };

  const formatDisplayDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: '2-digit'
    });
  };

  if (timeStamps.length === 0) return null;

  return (
    <Card className="w-80 bg-slate-800/95 border-slate-700">
      <CardContent className="p-4 space-y-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Historical Data (10-Day)
        </h3>
        
        {/* Current Date Display */}
        <div className="text-center">
          <Badge variant="secondary" className="text-sm">
            {formatDisplayDate(timeStamps[currentIndex])}
          </Badge>
          <div className="text-xs text-slate-400 mt-1">
            Day {currentIndex + 1} of {timeStamps.length}
          </div>
        </div>

        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={handlePrevious}
            className="h-8 w-8 p-0"
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          
          <Button
            size="sm"
            variant={isPlaying ? "default" : "outline"}
            onClick={onPlayToggle}
            className="h-8 w-12"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleNext}
            className="h-8 w-8 p-0"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        {/* Timeline Indicator */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>10 days ago</span>
            <span>Today</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div 
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / timeStamps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Quick Jump Buttons */}
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setCurrentIndex(timeStamps.length - 1);
              onTimeChange(`[(${timeStamps[timeStamps.length - 1]})]`);
            }}
            className="flex-1 text-xs"
          >
            Latest
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setCurrentIndex(0);
              onTimeChange(`[(${timeStamps[0]})]`);
            }}
            className="flex-1 text-xs"
          >
            Oldest
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default HistoricalDataControls;
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';

interface SSTCalibrationControlsProps {
  position: {
    top: number;
    left: number;
    width: number;
    height: number;
    rotation: number;
    skewX: number;
    skewY: number;
  };
  onPositionChange: (key: string, value: number) => void;
  onReset: () => void;
  visible: boolean;
  onToggle: () => void;
}

const SSTCalibrationControls: React.FC<SSTCalibrationControlsProps> = ({
  position,
  onPositionChange,
  onReset,
  visible,
  onToggle
}) => {
  if (!visible) {
    return (
      <Button
        onClick={onToggle}
        className="fixed top-4 right-4 z-50 bg-blue-600 hover:bg-blue-700"
        size="sm"
      >
        Calibrate SST
      </Button>
    );
  }

  return (
    <Card className="fixed top-4 right-4 z-50 w-80 bg-white/95 backdrop-blur">
      <CardContent className="p-4 space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-sm">SST Overlay Calibration</h3>
          <Button onClick={onToggle} variant="ghost" size="sm">×</Button>
        </div>
        
        <div className="space-y-2">
          <label className="text-xs font-medium">Top: {position.top}%</label>
          <Slider
            value={[position.top]}
            onValueChange={([value]) => onPositionChange('top', value)}
            min={-20}
            max={80}
            step={0.5}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium">Left: {position.left}%</label>
          <Slider
            value={[position.left]}
            onValueChange={([value]) => onPositionChange('left', value)}
            min={-20}
            max={80}
            step={0.5}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium">Width: {position.width}%</label>
          <Slider
            value={[position.width]}
            onValueChange={([value]) => onPositionChange('width', value)}
            min={20}
            max={100}
            step={1}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium">Height: {position.height}%</label>
          <Slider
            value={[position.height]}
            onValueChange={([value]) => onPositionChange('height', value)}
            min={20}
            max={100}
            step={1}
            className="w-full"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs font-medium">Rotation: {position.rotation}°</label>
          <Slider
            value={[position.rotation]}
            onValueChange={([value]) => onPositionChange('rotation', value)}
            min={-15}
            max={15}
            step={0.1}
            className="w-full"
          />
        </div>

        <Button onClick={onReset} variant="outline" size="sm" className="w-full">
          Reset to Default
        </Button>
      </CardContent>
    </Card>
  );
};

export default SSTCalibrationControls;
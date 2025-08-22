import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Play, Pause } from 'lucide-react';
import { UILayerSpecV2 } from '@/types/layer-specs-v2';

interface TimeModelBrowserProps {
  spec: UILayerSpecV2;
  selectedVariant: string;
  frameIndex: number;
  frames: Date[];
  isPlaying: boolean;
  onVariantChange: (variantId: string) => void;
  onFrameChange: (index: number) => void;
  onPlayToggle: () => void;
}

export const TimeModelBrowser: React.FC<TimeModelBrowserProps> = ({
  spec,
  selectedVariant,
  frameIndex,
  frames,
  isPlaying,
  onVariantChange,
  onFrameChange,
  onPlayToggle
}) => {
  const hasMultipleVariants = spec.timeModel.variants && spec.timeModel.variants.length > 1;
  const currentFrame = frames[frameIndex];

  return (
    <div className="ml-6 space-y-3 py-2 border-l border-gray-700 pl-3">
      {/* Model/Variant Selector */}
      {hasMultipleVariants && (
        <div className="space-y-1">
          <label className="text-xs text-gray-400">Model</label>
          <Select value={selectedVariant} onValueChange={onVariantChange}>
            <SelectTrigger className="h-7 text-xs bg-gray-800 border-gray-600">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {spec.timeModel.variants!.map(variant => (
                <SelectItem key={variant.id} value={variant.id} className="text-xs">
                  {variant.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Time Controls */}
      {frames.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-gray-400">Time</label>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={onPlayToggle}
                className="h-6 w-6 p-0 text-gray-400 hover:text-white"
              >
                {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              </Button>
              <span className="text-xs text-gray-500">
                {frameIndex + 1}/{frames.length}
              </span>
            </div>
          </div>
          
          <Slider
            value={[frameIndex]}
            onValueChange={([value]) => onFrameChange(value)}
            max={frames.length - 1}
            min={0}
            step={1}
            className="w-full"
          />
          
          <div className="text-xs text-gray-500 text-center">
            {currentFrame ? currentFrame.toLocaleDateString() + ' ' + currentFrame.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '—'}
          </div>
        </div>
      )}
    </div>
  );
};
import React, { useState, useCallback, useMemo } from 'react';
import { debounce } from 'lodash';

interface PerformanceOptimizerProps {
  children: React.ReactNode;
  onTimeChange?: (time: Date) => void;
}

export function PerformanceOptimizer({ children, onTimeChange }: PerformanceOptimizerProps) {
  const [timeValue, setTimeValue] = useState(new Date());

  // Debounced time slider - 200ms delay
  const debouncedTimeChange = useMemo(
    () => debounce((time: Date) => {
      onTimeChange?.(time);
    }, 200),
    [onTimeChange]
  );

  const handleTimeChange = useCallback((time: Date) => {
    setTimeValue(time);
    debouncedTimeChange(time);
  }, [debouncedTimeChange]);

  // Lazy loading for heavy layers
  const LazyLayer = React.lazy(() => import('./HeavyLayerComponent'));

  return (
    <div className="performance-optimized">
      {children}
      
      {/* Time slider with debouncing */}
      <div className="time-controls">
        <input
          type="range"
          min={0}
          max={24}
          step={0.5}
          value={timeValue.getHours()}
          onChange={(e) => {
            const newTime = new Date(timeValue);
            newTime.setHours(parseFloat(e.target.value));
            handleTimeChange(newTime);
          }}
          className="w-full"
        />
      </div>

      {/* Lazy loaded heavy components */}
      <React.Suspense fallback={<div>Loading layer...</div>}>
        <LazyLayer />
      </React.Suspense>
    </div>
  );
}

// Mobile performance optimizations
export function useMobileOptimization() {
  const [isMobile] = useState(() => window.innerWidth < 768);
  
  return {
    // Reduce tile resolution on mobile
    tileSize: isMobile ? 256 : 512,
    // Lower max zoom for better performance
    maxZoom: isMobile ? 16 : 18,
    // Reduce update frequency on mobile
    updateInterval: isMobile ? 1000 : 500,
    // Enable hardware acceleration
    preferCanvas: !isMobile
  };
}
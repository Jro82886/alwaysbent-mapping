import React, { useState, useRef, useEffect } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SwipeablePanelProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const SwipeableLayerPanel: React.FC<SwipeablePanelProps> = ({
  isOpen,
  onClose,
  title,
  children
}) => {
  const isMobile = useIsMobile();
  const panelRef = useRef<HTMLDivElement>(null);
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isMobile || !panelRef.current) return;

    const panel = panelRef.current;
    
    const handleTouchStart = (e: TouchEvent) => {
      setStartY(e.touches[0].clientY);
      setCurrentY(e.touches[0].clientY);
      setIsDragging(true);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      
      const newY = e.touches[0].clientY;
      setCurrentY(newY);
      
      const deltaY = newY - startY;
      if (deltaY > 0) { // Only allow downward swipe
        panel.style.transform = `translateY(${deltaY}px)`;
      }
    };

    const handleTouchEnd = () => {
      if (!isDragging) return;
      
      const deltaY = currentY - startY;
      const threshold = 100; // Swipe threshold
      
      if (deltaY > threshold) {
        onClose();
      }
      
      // Reset transform
      panel.style.transform = 'translateY(0)';
      setIsDragging(false);
    };

    panel.addEventListener('touchstart', handleTouchStart, { passive: true });
    panel.addEventListener('touchmove', handleTouchMove, { passive: true });
    panel.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      panel.removeEventListener('touchstart', handleTouchStart);
      panel.removeEventListener('touchmove', handleTouchMove);
      panel.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isMobile, isDragging, startY, currentY, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose}>
      <div
        ref={panelRef}
        className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-xl transition-transform duration-300"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxHeight: '80vh',
          transform: isOpen ? 'translateY(0)' : 'translateY(100%)'
        }}
      >
        {/* Drag Handle */}
        <div className="flex justify-center py-3 border-b border-slate-700">
          <div className="w-12 h-1 bg-slate-600 rounded-full" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            ✕
          </Button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-96">
          {children}
        </div>
      </div>
    </div>
  );
};

interface LayerToggleProps {
  label: string;
  icon: string;
  enabled: boolean;
  onToggle: () => void;
  description?: string;
}

export const LayerToggle: React.FC<LayerToggleProps> = ({
  label,
  icon,
  enabled,
  onToggle,
  description
}) => {
  return (
    <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
      <div className="flex items-center space-x-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <h3 className="text-white font-medium">{label}</h3>
          {description && (
            <p className="text-slate-400 text-sm">{description}</p>
          )}
        </div>
      </div>
      
      <Button
        variant={enabled ? 'default' : 'outline'}
        size="sm"
        onClick={onToggle}
        className={`min-w-16 ${enabled ? 'bg-emerald-600 hover:bg-emerald-700' : 'border-slate-600 text-slate-300'}`}
      >
        {enabled ? 'ON' : 'OFF'}
      </Button>
    </div>
  );
};
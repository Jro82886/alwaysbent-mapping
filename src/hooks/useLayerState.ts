import { useState, useEffect } from 'react';
import { LayerSpec } from '@/layers/layer-specs';

interface LayerState {
  visible: boolean;
  opacity: number;
}

export const useLayerState = (layers: LayerSpec[]) => {
  const [layerStates, setLayerStates] = useState<Record<string, LayerState>>(() => {
    // Try to load from localStorage first
    const saved = localStorage.getItem('fishing-app-layer-states');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.warn('Failed to parse saved layer states');
      }
    }
    
    // Default state from layer specs
    // Default state from layer specs
    const initial: Record<string, LayerState> = {};
    layers.forEach(layer => {
      initial[layer.title] = { 
        visible: layer.visible || false, 
        opacity: layer.opacity || 0.75 
      };
    });
    return initial;
  });

  // Save to localStorage whenever states change
  useEffect(() => {
    localStorage.setItem('fishing-app-layer-states', JSON.stringify(layerStates));
  }, [layerStates]);

  const toggleLayer = (layerTitle: string) => {
    setLayerStates(prev => ({
      ...prev,
      [layerTitle]: {
        ...prev[layerTitle],
        visible: !prev[layerTitle]?.visible
      }
    }));
  };

  const setOpacity = (layerTitle: string, opacity: number) => {
    setLayerStates(prev => ({
      ...prev,
      [layerTitle]: {
        ...prev[layerTitle],
        opacity
      }
    }));
  };

  const resetLayers = () => {
    const initial: Record<string, LayerState> = {};
    layers.forEach(layer => {
      initial[layer.title] = { 
        visible: layer.visible || false, 
        opacity: layer.opacity || 0.75 
      };
    });
    setLayerStates(initial);
  };

  return {
    layerStates,
    toggleLayer,
    setOpacity,
    resetLayers
  };
};
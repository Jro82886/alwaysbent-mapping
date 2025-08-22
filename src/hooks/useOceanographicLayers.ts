import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export interface LayerModel {
  id: string;
  name: string;
  description?: string;
}

export interface OceanographicLayer {
  id: string;
  name: string;
  enabled: boolean;
  models: LayerModel[];
  selectedModel: string;
  expanded?: boolean;
  data?: any[];
  loading?: boolean;
}

const initialLayers: OceanographicLayer[] = [
  {
    id: 'sst',
    name: 'Sea Surface Temperature',
    enabled: false,
    selectedModel: 'mur',
    expanded: false,
    models: [
      { id: 'mur', name: 'MUR SST', description: 'Multi-scale Ultra-high Resolution' },
      { id: 'avhrr', name: 'AVHRR SST', description: 'Advanced Very High Resolution Radiometer' },
      { id: 'modis', name: 'MODIS SST', description: 'Moderate Resolution Imaging Spectroradiometer' }
    ]
  },
  {
    id: 'chlorophyll',
    name: 'Chlorophyll-a',
    enabled: false,
    selectedModel: 'viirs',
    expanded: false,
    models: [
      { id: 'viirs', name: 'VIIRS CHL', description: 'Visible Infrared Imaging Radiometer Suite' },
      { id: 'modis', name: 'MODIS CHL', description: 'MODIS Aqua Chlorophyll' },
      { id: 'olci', name: 'OLCI CHL', description: 'Ocean and Land Colour Instrument' }
    ]
  },
  {
    id: 'salinity',
    name: 'Sea Surface Salinity',
    enabled: false,
    selectedModel: 'smos',
    expanded: false,
    models: [
      { id: 'smos', name: 'SMOS SSS', description: 'Soil Moisture and Ocean Salinity' },
      { id: 'smap', name: 'SMAP SSS', description: 'Soil Moisture Active Passive' }
    ]
  },
  {
    id: 'sea_level',
    name: 'Sea Surface Height',
    enabled: false,
    selectedModel: 'altimetry',
    expanded: false,
    models: [
      { id: 'altimetry', name: 'Altimetry SSH', description: 'Satellite Altimetry Sea Surface Height' },
      { id: 'anomaly', name: 'SSH Anomaly', description: 'Sea Surface Height Anomaly' }
    ]
  },
  {
    id: 'waves',
    name: 'Wave Height',
    enabled: false,
    selectedModel: 'wavewatch',
    expanded: false,
    models: [
      { id: 'wavewatch', name: 'WaveWatch III', description: 'NOAA Wave Model' },
      { id: 'altimetry', name: 'Altimeter Waves', description: 'Satellite Altimeter Wave Height' }
    ]
  }
];

export const useOceanographicLayers = () => {
  const [layers, setLayers] = useState<OceanographicLayer[]>(initialLayers);

  const toggleLayer = useCallback((layerId: string) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, enabled: !layer.enabled, loading: !layer.enabled }
        : layer
    ));
  }, []);

  const selectModel = useCallback((layerId: string, modelId: string) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, selectedModel: modelId, loading: true }
        : layer
    ));
  }, []);

  const toggleExpanded = useCallback((layerId: string) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, expanded: !layer.expanded }
        : layer
    ));
  }, []);

  const fetchLayerData = useCallback(async (layerId: string, model?: string) => {
    const layer = layers.find(l => l.id === layerId);
    if (!layer) return;

    const selectedModel = model || layer.selectedModel;
    
    try {
      const { data, error } = await supabase.functions.invoke('coastwatch-oceanographic', {
        body: { 
          layer: layerId, 
          model: selectedModel,
          region: 'east_coast'
        }
      });

      if (error) throw error;

      setLayers(prev => prev.map(l => 
        l.id === layerId 
          ? { ...l, data: data.data, loading: false }
          : l
      ));

      return data;
    } catch (error) {
      console.error(`Error fetching ${layerId} data:`, error);
      setLayers(prev => prev.map(l => 
        l.id === layerId 
          ? { ...l, loading: false }
          : l
      ));
      return null;
    }
  }, [layers]);

  return {
    layers,
    toggleLayer,
    selectModel,
    toggleExpanded,
    fetchLayerData
  };
};
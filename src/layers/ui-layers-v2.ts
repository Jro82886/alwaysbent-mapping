import { UILayerSpecV2, EdgeOverviewData } from '@/types/layer-specs-v2';
import { supabase } from '@/lib/supabase';
import { createSSTMosaicRule, createChlMosaicRule } from '@/utils/mosaicRules';

// Frame providers - get available timestamps for each variant
export const loadSSTFrames = async (variantId: string): Promise<Date[]> => {
  try {
    const { data, error } = await supabase.functions.invoke('rutgers-sst', {
      body: { 
        action: 'getFrames',
        variant: variantId,
        region: 'northeast',
        maxFrames: 10
      }
    });
    
    if (error) throw error;
    
    return (data?.frames || []).map((f: string) => new Date(f));
  } catch (error) {
    console.error('Failed to load SST frames:', error);
    // Return mock frames for development
    const now = new Date();
    return Array.from({length: 10}, (_, i) => 
      new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    );
  }
};

export const loadChlFrames = async (variantId: string): Promise<Date[]> => {
  try {
    const { data, error } = await supabase.functions.invoke('coastwatch-oceanographic', {
      body: { 
        action: 'getFrames',
        product: 'chlorophyll',
        variant: variantId,
        maxFrames: 10
      }
    });
    
    if (error) throw error;
    
    return (data?.frames || []).map((f: string) => new Date(f));
  } catch (error) {
    console.error('Failed to load Chlorophyll frames:', error);
    // Return mock frames for development
    const now = new Date();
    return Array.from({length: 10}, (_, i) => 
      new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
    );
  }
};

export const loadCurrentFrames = async (variantId: string): Promise<Date[]> => {
  try {
    const { data, error } = await supabase.functions.invoke('noaa-rtofs-currents', {
      body: { 
        action: 'getFrames',
        maxFrames: 5
      }
    });
    
    if (error) throw error;
    
    return (data?.frames || []).map((f: string) => new Date(f));
  } catch (error) {
    console.error('Failed to load current frames:', error);
    // Return mock frames for development
    const now = new Date();
    return Array.from({length: 5}, (_, i) => 
      new Date(now.getTime() - i * 6 * 60 * 60 * 1000) // 6-hour intervals
    );
  }
};
export const loadWindFrames = async (variantId: string): Promise<Date[]> => {
  try {
    const { data, error } = await supabase.functions.invoke('weather-data', {
      body: { 
        action: 'getFrames',
        product: 'wind',
        maxFrames: 5
      }
    });
    
    if (error) throw error;
    
    return (data?.frames || []).map((f: string) => new Date(f));
  } catch (error) {
    console.error('Failed to load wind frames:', error);
    // Return mock frames for development
    const now = new Date();
    return Array.from({length: 5}, (_, i) => 
      new Date(now.getTime() - i * 6 * 60 * 60 * 1000) // 6-hour intervals
    );
  }
};

// Edge computation functions
export const computeSSTSharpEdge = async (opts: {variantId: string; time: Date}): Promise<GeoJSON.LineString> => {
  try {
    const { data, error } = await supabase.functions.invoke('edges-sst', {
      body: {
        variant: opts.variantId,
        time: opts.time.toISOString(),
        region: 'northeast'
      }
    });
    
    if (error) throw error;
    
    return data?.edgeLine || {
      type: "LineString",
      coordinates: [[-74.0, 40.0], [-73.5, 40.2], [-73.0, 40.1]]
    };
  } catch (error) {
    console.error('Failed to compute SST edge:', error);
    // Return mock edge line
    return {
      type: "LineString",
      coordinates: [[-74.0, 40.0], [-73.5, 40.2], [-73.0, 40.1]]
    };
  }
};

export const summarizeSSTEdge = async (opts: {variantId: string; time: Date}): Promise<EdgeOverviewData> => {
  try {
    const { data, error } = await supabase.functions.invoke('edges-sst', {
      body: {
        variant: opts.variantId,
        time: opts.time.toISOString(),
        region: 'northeast',
        action: 'overview'
      }
    });
    
    if (error) throw error;
    
    return data?.overview || {
      gradientMax: "2.8 °C / km",
      edgeLengthNm: "85 nm",
      region: "Hudson to Montauk",
      notes: "Strong thermal front with good fishing potential"
    };
  } catch (error) {
    console.error('Failed to get SST edge overview:', error);
    return {
      gradientMax: "2.8 °C / km",
      edgeLengthNm: "85 nm", 
      region: "Hudson to Montauk",
      notes: "Strong thermal front with good fishing potential"
    };
  }
};

export const computeChlSharpEdge = async (opts: {variantId: string; time: Date}): Promise<GeoJSON.LineString> => {
  // Mock implementation - similar to SST but for chlorophyll
  return {
    type: "LineString",
    coordinates: [[-74.2, 39.8], [-73.7, 40.0], [-73.2, 39.9]]
  };
};

export const summarizeChlEdge = async (opts: {variantId: string; time: Date}): Promise<EdgeOverviewData> => {
  return {
    gradientMax: "1.2 mg/m³ / km",
    edgeLengthNm: "92 nm",
    region: "Continental Shelf Edge",
    notes: "Chlorophyll bloom boundary - high productivity zone"
  };
};

export const UI_LAYERS_V2: UILayerSpecV2[] = [
  {
    key: "sst",
    group: "Environmental",
    order: 10,
    label: "Sea Surface Temperature (SST)",
    defaultOn: true,
    hasOpacity: true,
    timeModel: {
      enabled: true,
      autoCycle: true,
      maxFrames: 10,
      variants: [
        { id: "avhrr_masked", label: "AVHRR (Masked)" },
        { id: "avhrr_unmasked", label: "AVHRR (Unmasked)" },
        { id: "ghrsst", label: "GHRSST" },
        { id: "doppio", label: "DOPPIO Model" }
      ],
      getFrames: loadSSTFrames,
      initialVariantId: "avhrr_masked"
    },
    edge: {
      enabled: true,
      label: "Find Sharpest Edge",
      compute: computeSSTSharpEdge,
      overview: summarizeSSTEdge
    }
  },
  {
    key: "chlorophyll",
    group: "Environmental",
    order: 20,
    label: "Chlorophyll Concentration",
    hasOpacity: true,
    timeModel: {
      enabled: true,
      autoCycle: true,
      maxFrames: 10,
      variants: [
        { id: "viirs_masked", label: "VIIRS (Masked)" },
        { id: "viirs_unmasked", label: "VIIRS (Unmasked)" },
        { id: "modis", label: "MODIS (Archive)" }
      ],
      getFrames: loadChlFrames,
      initialVariantId: "viirs_masked"
    },
    edge: {
      enabled: true,
      label: "Find Sharpest Edge",
      compute: computeChlSharpEdge,
      overview: summarizeChlEdge
    }
  },
  {
    key: "salinity_surface",
    group: "Environmental",
    order: 30,
    label: "Surface Salinity",
    hasOpacity: true,
    timeModel: { enabled: false, getFrames: async () => [] }
  },
  {
    key: "thermocline_depth",
    group: "Environmental",
    order: 40,
    label: "Thermocline Depth",
    hasOpacity: true,
    timeModel: { enabled: false, getFrames: async () => [] }
  },
  {
    key: "currents_surface",
    group: "Environmental",
    order: 50,
    label: "Surface Currents",
    hasOpacity: true,
    timeModel: { enabled: true, maxFrames: 5, getFrames: loadCurrentFrames }
  },
  {
    key: "wind_vectors_surface",
    group: "Environmental",
    order: 60,
    label: "Wind Vectors",
    hasOpacity: true,
    timeModel: { enabled: true, maxFrames: 5, getFrames: loadWindFrames }
  },
  {
    key: "bathymetry_gebco",
    group: "Environmental",
    order: 70,
    label: "Bathymetry (Seafloor Depth)",
    hasOpacity: true,
    timeModel: { enabled: false, getFrames: async () => [] }
  }
];
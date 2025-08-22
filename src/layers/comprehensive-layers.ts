// Complete layer definitions with real URLs and layer names
export const OCEAN_DATA_ENDPOINTS = {
  // NOAA RTOFS (Real-Time Ocean Forecast System)
  rtofs: {
    base: "https://nomads.ncep.noaa.gov/dods/rtofs/rtofs_global",
    layers: {
      sst: "rtofs_glo_3dz_f006_6hrly",
      salinity: "rtofs_glo_3dz_f006_6hrly", 
      currents: "rtofs_glo_3dz_f006_6hrly"
    }
  },
  
  // Rutgers Ocean Modeling
  rutgers: {
    base: "https://tds.marine.rutgers.edu/thredds/wms/cool/avhrr",
    layers: {
      sst: "AVHRR_SST_DAILY",
      chlor_a: "MODIS_AQUA_L3_CHL_DAILY"
    }
  },
  
  // NOAA CoastWatch
  coastwatch: {
    base: "https://coastwatch.pfeg.noaa.gov/erddap/griddap",
    layers: {
      murSst: "jplMURSST41",
      chlorophyll: "erdMH1chla8day",
      currents: "oscar_vel15"
    }
  },
  
  // NASA Ocean Color
  oceancolor: {
    base: "https://oceandata.sci.gsfc.nasa.gov/wms/getmap",
    layers: {
      chlor_a: "MODISA_L3m_CHL_Monthly_4km_R2022.0",
      sst: "MODISA_L3m_SST_Monthly_4km_R2019.0"
    }
  }
};

export const LAYER_SPECS = {
  // Temperature layers
  rutgers_sst: {
    url: OCEAN_DATA_ENDPOINTS.rutgers.base,
    layers: OCEAN_DATA_ENDPOINTS.rutgers.layers.sst,
    title: "SST (Rutgers AVHRR)",
    category: "temperature",
    opacity: 0.9,
    timeEnabled: true,
    projection: "EPSG:3857"
  },
  
  coastwatch_mur: {
    url: OCEAN_DATA_ENDPOINTS.coastwatch.base,
    layers: OCEAN_DATA_ENDPOINTS.coastwatch.layers.murSst,
    title: "SST (CoastWatch MUR)",
    category: "temperature", 
    opacity: 0.75,
    timeEnabled: true,
    projection: "EPSG:3857"
  },
  
  rtofs_sst: {
    url: OCEAN_DATA_ENDPOINTS.rtofs.base,
    layers: OCEAN_DATA_ENDPOINTS.rtofs.layers.sst,
    title: "SST Forecast (RTOFS)",
    category: "temperature",
    opacity: 0.6,
    timeEnabled: true,
    projection: "EPSG:3857"
  },
  
  // Salinity layers
  rtofs_salinity: {
    url: OCEAN_DATA_ENDPOINTS.rtofs.base,
    layers: OCEAN_DATA_ENDPOINTS.rtofs.layers.salinity,
    title: "Salinity (RTOFS)",
    category: "salinity",
    opacity: 0.7,
    timeEnabled: true,
    projection: "EPSG:3857"
  },
  
  // Chlorophyll layers
  rutgers_chl: {
    url: OCEAN_DATA_ENDPOINTS.rutgers.base,
    layers: OCEAN_DATA_ENDPOINTS.rutgers.layers.chlor_a,
    title: "Chlorophyll (Rutgers MODIS)",
    category: "biology",
    opacity: 0.8,
    timeEnabled: true,
    projection: "EPSG:3857"
  },
  
  coastwatch_chl: {
    url: OCEAN_DATA_ENDPOINTS.coastwatch.base,
    layers: OCEAN_DATA_ENDPOINTS.coastwatch.layers.chlorophyll,
    title: "Chlorophyll (CoastWatch)",
    category: "biology",
    opacity: 0.75,
    timeEnabled: true,
    projection: "EPSG:3857"
  },
  
  // Current layers
  rtofs_currents: {
    url: OCEAN_DATA_ENDPOINTS.rtofs.base,
    layers: OCEAN_DATA_ENDPOINTS.rtofs.layers.currents,
    title: "Ocean Currents (RTOFS)",
    category: "currents",
    opacity: 0.8,
    timeEnabled: true,
    projection: "EPSG:3857"
  },
  
  oscar_currents: {
    url: OCEAN_DATA_ENDPOINTS.coastwatch.base,
    layers: OCEAN_DATA_ENDPOINTS.coastwatch.layers.currents,
    title: "Surface Currents (OSCAR)",
    category: "currents",
    opacity: 0.7,
    timeEnabled: true,
    projection: "EPSG:3857"
  }
};

// Thermocline calculation utilities
export const THERMOCLINE_UTILS = {
  calculateDepth: (temperatureProfile: number[]) => {
    // Find maximum temperature gradient
    let maxGradient = 0;
    let thermoclineDepth = 0;
    
    for (let i = 1; i < temperatureProfile.length; i++) {
      const gradient = Math.abs(temperatureProfile[i] - temperatureProfile[i-1]);
      if (gradient > maxGradient) {
        maxGradient = gradient;
        thermoclineDepth = i * 10; // Assuming 10m intervals
      }
    }
    
    return { depth: thermoclineDepth, strength: maxGradient };
  },
  
  detectBoundaryAlignment: (sstGradient: number, chlGradient: number, salinityGradient: number) => {
    const threshold = 0.1;
    const alignments = [];
    
    if (Math.abs(sstGradient - chlGradient) < threshold) alignments.push('sst-chl');
    if (Math.abs(sstGradient - salinityGradient) < threshold) alignments.push('sst-salinity');
    if (Math.abs(chlGradient - salinityGradient) < threshold) alignments.push('chl-salinity');
    
    return alignments;
  }
};
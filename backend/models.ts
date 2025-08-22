export type WmsSource = {
  id: "sst_masked"|"sst_unmasked"|"chl_masked"|"chl_unmasked";
  capsUrl: string;
  layerName: string;   // e.g., "sst" or "chlor_a"
  title: string;
};

export type UserPrefs = {
  activeLayerId: string;
  opacity: number; // 0..1
  timeIdx: number; // 0..9
  extent: [number,number,number,number];
};

export const WMS_SOURCES: WmsSource[] = [
  { 
    id: "sst_masked", 
    capsUrl: "https://marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his/ESPRESSO_Real-Time_v2_History_Best?service=WMS&request=GetCapabilities", 
    layerName: "temp", 
    title: "SST (Masked)" 
  },
  { 
    id: "sst_unmasked", 
    capsUrl: "https://marine.rutgers.edu/thredds/wms/roms/espresso/2009_da/his/ESPRESSO_Real-Time_v2_History_Best?service=WMS&request=GetCapabilities", 
    layerName: "temp", 
    title: "SST (Unmasked)" 
  },
  { 
    id: "chl_masked", 
    capsUrl: "https://nomads.ncep.noaa.gov/thredds/wms/gfs_0p25/gfs20250101/gfs_0p25_00z?service=WMS&request=GetCapabilities", 
    layerName: "Temperature_surface", 
    title: "Chlorophyll (Masked)" 
  },
  { 
    id: "chl_unmasked", 
    capsUrl: "https://nomads.ncep.noaa.gov/thredds/wms/gfs_0p25/gfs20250101/gfs_0p25_00z?service=WMS&request=GetCapabilities", 
    layerName: "Temperature_surface", 
    title: "Chlorophyll (Unmasked)" 
  }
];
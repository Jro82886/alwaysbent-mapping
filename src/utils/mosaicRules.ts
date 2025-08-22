// ArcGIS ImageServer mosaicRule factories for different data selection strategies

export type Variant = "AVHRR" | "VIIRS" | "GHRSST" | "DOPPIO" | "avhrr_masked" | "avhrr_unmasked" | "viirs_masked" | "viirs_unmasked" | "modis";
export type MsRule = Record<string, unknown>;

// Filter by model + time, put newest on top (ByAttribute + sortField)
export const mosaicByModelAndTime = (variant: Variant, isoTime?: string): MsRule => ({
  "mosaicMethod": "esriMosaicAttribute",
  "where": [
    variant ? `Model = '${variant}'` : "1=1",
    isoTime ? `AND (AcquisitionTime <= DATE '${isoTime.replace('T',' ').replace('Z','')}' )` : ""
  ].join(" "),
  "sortField": "AcquisitionTime",
  "sortValue": "DESC",
  "ascending": false,
  "operation": "MT_FIRST"  // first-on-top
});

// Snap to a single slice by time window (ClosestToDate)
export const mosaicClosestToTime = (isoTime: string): MsRule => ({
  "mosaicMethod": "esriMosaicAttribute",
  "where": "1=1",
  "sortField": "AcquisitionTime",
  "sortValue": isoTime.replace('T',' ').replace('Z',''),
  "ascending": true,
  "operation": "MT_FIRST"
});

// Lock to specific raster IDs (if your catalog exposes ObjectIDs)
export const mosaicLockIds = (objectIds: number[]): MsRule => ({
  "mosaicMethod": "esriMosaicLockRaster",
  "lockRasterIds": objectIds,
  "ascending": false,
  "operation": "MT_FIRST"
});

// SST-specific mosaic rule factory
export const createSSTMosaicRule = (variantId: string, time?: Date): MsRule => {
  if (!time) {
    return mosaicByModelAndTime(variantId as Variant);
  }
  
  const isoTime = time.toISOString();
  
  // Handle different SST variants
  switch (variantId) {
    case "avhrr_masked":
      return {
        ...mosaicByModelAndTime("AVHRR", isoTime),
        "where": `Model = 'AVHRR' AND Masked = 1 AND AcquisitionTime <= DATE '${isoTime.replace('T',' ').replace('Z','')}'`
      };
    case "avhrr_unmasked":
      return {
        ...mosaicByModelAndTime("AVHRR", isoTime),
        "where": `Model = 'AVHRR' AND Masked = 0 AND AcquisitionTime <= DATE '${isoTime.replace('T',' ').replace('Z','')}'`
      };
    case "ghrsst":
      return mosaicByModelAndTime("GHRSST", isoTime);
    case "doppio":
      return mosaicByModelAndTime("DOPPIO", isoTime);
    default:
      return mosaicClosestToTime(isoTime);
  }
};

// Chlorophyll-specific mosaic rule factory
export const createChlMosaicRule = (variantId: string, time?: Date): MsRule => {
  if (!time) {
    return mosaicByModelAndTime(variantId as Variant);
  }
  
  const isoTime = time.toISOString();
  
  switch (variantId) {
    case "viirs_masked":
      return {
        ...mosaicByModelAndTime("VIIRS", isoTime),
        "where": `Model = 'VIIRS' AND Masked = 1 AND AcquisitionTime <= DATE '${isoTime.replace('T',' ').replace('Z','')}'`
      };
    case "viirs_unmasked":
      return {
        ...mosaicByModelAndTime("VIIRS", isoTime),
        "where": `Model = 'VIIRS' AND Masked = 0 AND AcquisitionTime <= DATE '${isoTime.replace('T',' ').replace('Z','')}'`
      };
    case "modis":
      return mosaicByModelAndTime("modis" as Variant, isoTime);
    default:
      return mosaicClosestToTime(isoTime);
  }
};
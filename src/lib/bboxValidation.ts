// Bbox validation utilities

export function validateBbox(bbox: any): string | null {
  if (!Array.isArray(bbox) || bbox.length !== 4) {
    return "bbox must be [lonMin,latMin,lonMax,latMax]";
  }
  
  const [w, s, e, n] = bbox.map(Number);
  if (![w, s, e, n].every(Number.isFinite)) {
    return `bbox must be numbers; got ${JSON.stringify(bbox)}`;
  }
  
  if (w <= -180 || e >= 180 || s <= -90 || n >= 90) {
    return "bbox out of WGS84 range";
  }
  
  if (w >= e) {
    return `lonMin must be < lonMax (got ${w} ≥ ${e})`;
  }
  
  if (s >= n) {
    return `latMin must be < latMax (got ${s} ≥ ${n})`;
  }
  
  // Optional: ensure it's not tiny/zero area
  if ((e - w) < 0.01 || (n - s) < 0.01) {
    return "bbox too small (zoom out a bit)";
  }
  
  return null;
}

// Known good test bboxes
export const TEST_BBOXES = {
  NJ_SHELF: [-75.5, 38.5, -72.5, 40.5],
  HUDSON_LINDENKOHL: [-73.9, 39.3, -72.7, 40.1],
  HATTERAS_POINT: [-76.0, 34.8, -74.5, 35.9],
  MID_ATLANTIC: [-76, 38, -72, 41]
} as const;
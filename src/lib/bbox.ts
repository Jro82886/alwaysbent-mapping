// ---- Types ----
export type BBox4326 = [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]

// ---- Validation ----
export function isValidBBOX(b: BBox4326): boolean {
  if (!Array.isArray(b) || b.length !== 4) return false;
  const [minLon, minLat, maxLon, maxLat] = b;
  if (
    !isFinite(minLon) || !isFinite(minLat) ||
    !isFinite(maxLon) || !isFinite(maxLat)
  ) return false;

  if (minLon >= maxLon || minLat >= maxLat) return false;

  return (
    minLon >= -180 && maxLon <= 180 &&
    minLat >=  -90 && maxLat <=  90
  );
}

// ---- Clamp to world (prevents server errors on edge pans) ----
export function clampWorld(b: BBox4326): BBox4326 {
  let [minLon, minLat, maxLon, maxLat] = b;
  minLon = Math.max(-180, Math.min(180, minLon));
  maxLon = Math.max(-180, Math.min(180, maxLon));
  minLat = Math.max(-90,  Math.min(90,  minLat));
  maxLat = Math.max(-90,  Math.min(90,  maxLat));
  return [minLon, minLat, maxLon, maxLat];
}

// ---- Normalize (fixes accidentally flipped boxes) ----
export function normalizeBBOX(b: BBox4326): BBox4326 {
  let [minLon, minLat, maxLon, maxLat] = b;
  if (minLon > maxLon) [minLon, maxLon] = [maxLon, minLon];
  if (minLat > maxLat) [minLat, maxLat] = [maxLat, minLat];
  return clampWorld([minLon, minLat, maxLon, maxLat]);
}

// ---- Leaflet helpers ----
export function toLatLngBounds(b: BBox4326): L.LatLngBounds {
  const [minLon, minLat, maxLon, maxLat] = normalizeBBOX(b);
  return L.latLngBounds([minLat, minLon], [maxLat, maxLon]);
}

// Expand by a percentage (e.g., 0.1 = +10% each side)
export function expandBBOX(b: BBox4326, pct = 0.1): BBox4326 {
  const [minLon, minLat, maxLon, maxLat] = normalizeBBOX(b);
  const dLon = (maxLon - minLon) * pct;
  const dLat = (maxLat - minLat) * pct;
  return clampWorld([minLon - dLon, minLat - dLat, maxLon + dLon, maxLat + dLat]);
}
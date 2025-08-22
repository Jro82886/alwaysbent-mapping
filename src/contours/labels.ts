/**
 * Returns label text for a bathymetric contour feature using fathoms,
 * with spacing rules:
 *  - 0–200 m: label every contour (≈1 fm)
 *  - 200–1000 m: label every 10 fm
 *  - >1000 m: label every 50 fm
 *
 * Works with props having DEPTH_M or DEPTH (meters) or DEPTH_FATHOMS if present.
 */
export function fathomLabel(props: Record<string, any>): string {
  // try multiple common keys
  const mRaw = props.DEPTH_M ?? props.depth_m ?? props.DEPTH ?? props.Depth ?? null;
  const m = Number(mRaw);
  if (!Number.isFinite(m)) return "";

  // meters -> fathoms
  const f = Math.round(m / 1.8288);

  if (m <= 200) return `${f} fm`;
  if (m <= 1000) return f % 10 === 0 ? `${f} fm` : "";
  return f % 50 === 0 ? `${f} fm` : "";
}

/**
 * Utility to convert meters to fathoms
 */
export function metersToFathoms(meters: number): number {
  return meters / 1.8288;
}

/**
 * Utility to convert fathoms to meters
 */
export function fathomsToMeters(fathoms: number): number {
  return fathoms * 1.8288;
}
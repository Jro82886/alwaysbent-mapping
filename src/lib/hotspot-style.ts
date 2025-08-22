// Hotspot color ramp and styling utilities
export const HS_BREAKS = [10, 25, 40, 55, 70, 85]; // 6 bins
export const HS_COLORS = [
  "#f1eef6", // 0-10  (very low)
  "#bdc9e1", // 10-25 (low)
  "#74a9cf", // 25-40 (ok)
  "#2b8cbe", // 40-55 (good)
  "#045a8d", // 55-70 (great)
  "#08306b", // 70-85+
];

export function colorForScore(score: number) {
  if (score < HS_BREAKS[0]) return HS_COLORS[0];
  if (score < HS_BREAKS[1]) return HS_COLORS[1];
  if (score < HS_BREAKS[2]) return HS_COLORS[2];
  if (score < HS_BREAKS[3]) return HS_COLORS[3];
  if (score < HS_BREAKS[4]) return HS_COLORS[4];
  return HS_COLORS[5];
}

// Leaflet style function for hotspot features
export function getHotspotStyle(feature: any) {
  const score = feature.properties?.score ?? 0;
  return {
    color: colorForScore(score),
    weight: 1,
    opacity: 1,
    fillOpacity: 0.35
  };
}

// Point marker style for hotspot points
export function getHotspotPointStyle(feature: any) {
  const score = feature.properties?.score ?? 0;
  return {
    radius: 5,
    color: colorForScore(score),
    weight: 1,
    fillOpacity: 0.7
  };
}
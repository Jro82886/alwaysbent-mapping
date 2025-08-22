import type { NextApiRequest, NextApiResponse } from "next";

// No-op placeholder API for recreational vessels
// Returns empty GeoJSON FeatureCollection until AIS Hub is ready
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Check if feature is enabled
  const enabled = process.env.NEXT_PUBLIC_ENABLE_REC_VESSELS === "true";
  
  if (!enabled) {
    // Return empty GeoJSON when disabled
    return res.status(200).json({
      type: "FeatureCollection",
      features: [],
      metadata: {
        enabled: false,
        message: "Recreational vessel tracking is currently disabled"
      }
    });
  }

  // When enabled, this would contain actual AIS Hub integration
  // For now, return empty even when enabled (safe fallback)
  res.status(200).json({
    type: "FeatureCollection", 
    features: [],
    metadata: {
      enabled: true,
      message: "No recreational vessels found in area",
      timestamp: new Date().toISOString()
    }
  });
}
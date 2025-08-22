import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Check if feature is enabled
  const enabled = process.env.NEXT_PUBLIC_ENABLE_COM_VESSELS === "true";
  
  if (!enabled) {
    // Return empty GeoJSON when disabled
    return res.status(200).json({ 
      type: "FeatureCollection", 
      features: [] 
    });
  }

  // Placeholder until commercial vessel feed is ready
  res.status(200).json({ 
    type: "FeatureCollection", 
    features: [] 
  });
}
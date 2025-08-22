import { Router } from "express";
import fetch from "node-fetch";

export const depth = Router();

// Get depth at a specific point using ArcGIS ImageServer identify
depth.get("/point", async (req, res) => {
  try {
    const { lat, lng } = req.query as any;
    
    if (!lat || !lng) {
      return res.status(400).json({ error: "lat,lng required" });
    }

    const bathyUrl = process.env.VITE_BATHY_IMAGE_URL || process.env.BATHY_IMAGE_URL;
    if (!bathyUrl) {
      return res.status(500).json({ error: "BATHY_IMAGE_URL not configured" });
    }

    // Build identify request via secure proxy
    const apiBase = process.env.API_BASE || "http://localhost:8080";
    const identifyUrl = `${apiBase}/api/secure/get?url=` +
      encodeURIComponent(`${bathyUrl.replace(/\/$/, "")}/identify`) +
      `&geometry=${lng},${lat}&geometryType=esriGeometryPoint&sr=4326&f=json&returnGeometry=false`;

    console.log(`[DEPTH] Identifying depth at ${lat},${lng}`);
    
    const response = await fetch(identifyUrl);
    const data = await response.json().catch(() => null);
    
    if (!response.ok || !data) {
      console.error(`[DEPTH] Identify failed: ${response.status}`);
      return res.status(502).json({ error: "identify_failed" });
    }

    // Extract depth value (ArcGIS returns different formats)
    let depthM = null;
    if (data.value !== undefined) {
      depthM = data.value;
    } else if (data.results && data.results[0] && data.results[0].attributes) {
      // Try common depth field names
      const attrs = data.results[0].attributes;
      depthM = attrs.depth || attrs.Depth || attrs.DEPTH || attrs.value || attrs.Pixel_Value;
    }

    res.json({ 
      depth_m: depthM,
      depth_ft: depthM ? depthM * 3.28084 : null,
      depth_fathoms: depthM ? depthM / 1.8288 : null
    });
    
  } catch (error) {
    console.error("[DEPTH] Error:", error);
    res.status(500).json({ 
      error: "depth_error", 
      message: error instanceof Error ? error.message : "Unknown error" 
    });
  }
});
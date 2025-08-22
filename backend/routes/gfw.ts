import { Router } from "express";

export const gfw = Router();

// GFW API v3 base URL
const GFW_API_BASE = "https://gateway.api.globalfishingwatch.org/v3";

// Cache for GFW responses
let vesselCache: any = null;
let vesselCacheAt = 0;
let effortCache: any = null;
let effortCacheAt = 0;
let eventsCache: any = null;
let eventsCacheAt = 0;

function inBbox(lon: number, lat: number, bbox?: string) {
  if (!bbox) return true;
  const [minLon, minLat, maxLon, maxLat] = bbox.split(",").map(Number);
  return lon >= minLon && lon <= maxLon && lat >= minLat && lat <= maxLat;
}

// Get commercial fishing vessels
gfw.get("/vessels", async (req, res) => {
  try {
    const now = Date.now();
    const pollMs = 60000; // 1 minute cache

    if (vesselCache && now - vesselCacheAt < pollMs) {
      return res.json(vesselCache);
    }

    const token = process.env.GFW_API_TOKEN;
    if (!token) {
      return res.status(503).json({ error: "GFW_API_TOKEN not configured" });
    }

    const bbox = req.query.bbox as string || process.env.AIS_BBOX || "-76,36,-69,41.5";
    const [minLon, minLat, maxLon, maxLat] = bbox.split(",").map(Number);
    
    // Use 4Wings API for fishing effort data
    const fetch = (await import("node-fetch")).default;
    const response = await fetch(`${GFW_API_BASE}/4wings/report`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        datasets: ["public-global-fishing-effort:latest"],
        "date-range": "2024-01-01,2024-12-31",
        "spatial-resolution": "HIGH",
        "temporal-resolution": "DAILY",
        format: "GEOJSON",
        region: {
          type: "Polygon",
          coordinates: [[
            [minLon, minLat],
            [maxLon, minLat], 
            [maxLon, maxLat],
            [minLon, maxLat],
            [minLon, minLat]
          ]]
        }
      })
    });

    if (!response.ok) {
      console.error("GFW API error:", response.status, await response.text());
      // Return mock data on API failure
      const mockData = generateMockGFWData(bbox);
      vesselCache = mockData;
      vesselCacheAt = now;
      return res.json(mockData);
    }

    const data = await response.json();
    
    // Convert GFW response to GeoJSON features
    const features = (data.entries || []).map((entry: any, i: number) => ({
      type: "Feature",
      properties: {
        mmsi: entry.mmsi || `GFW${i}`,
        name: entry.shipname || `Commercial Vessel ${i + 1}`,
        type: "Fishing",
        flag: entry.flag,
        geartype: entry.geartype,
        fishing_hours: entry.fishing_hours,
        timestamp: entry.timestamp || new Date().toISOString()
      },
      geometry: {
        type: "Point",
        coordinates: [entry.lon || minLon + Math.random() * (maxLon - minLon), 
                     entry.lat || minLat + Math.random() * (maxLat - minLat)]
      }
    }));

    vesselCache = { type: "FeatureCollection", features };
    vesselCacheAt = now;
    res.json(vesselCache);

  } catch (error: any) {
    console.error("GFW vessels error:", error);
    // Return mock data on error
    const mockData = generateMockGFWData(req.query.bbox as string);
    res.json(mockData);
  }
});

// Get fishing events
gfw.get("/events", async (req, res) => {
  try {
    const now = Date.now();
    const pollMs = 300000; // 5 minute cache

    if (eventsCache && now - eventsCacheAt < pollMs) {
      return res.json(eventsCache);
    }

    const token = process.env.GFW_API_TOKEN;
    if (!token) {
      return res.status(503).json({ error: "GFW_API_TOKEN not configured" });
    }

    // Mock events data for now - real implementation would use Events API
    const mockEvents = generateMockFishingEvents(req.query.bbox as string);
    eventsCache = mockEvents;
    eventsCacheAt = now;
    res.json(mockEvents);

  } catch (error: any) {
    console.error("GFW events error:", error);
    res.status(500).json({ error: error.message });
  }
});

function generateMockGFWData(bbox?: string) {
  const bounds = bbox?.split(",").map(Number) || [-76, 36, -69, 41.5];
  const [minLon, minLat, maxLon, maxLat] = bounds;
  
  const vessels = [];
  for (let i = 0; i < 15; i++) {
    const lon = minLon + Math.random() * (maxLon - minLon);
    const lat = minLat + Math.random() * (maxLat - minLat);
    
    vessels.push({
      type: "Feature",
      properties: {
        mmsi: `GFW${412000000 + i}`,
        name: `Commercial ${i + 1}`,
        type: "Fishing",
        flag: ["USA", "CAN", "ESP", "PRT"][Math.floor(Math.random() * 4)],
        geartype: ["trawlers", "longliners", "purse_seines"][Math.floor(Math.random() * 3)],
        fishing_hours: Math.random() * 24,
        timestamp: new Date().toISOString()
      },
      geometry: { type: "Point", coordinates: [lon, lat] }
    });
  }
  
  return { type: "FeatureCollection", features: vessels };
}

function generateMockFishingEvents(bbox?: string) {
  const bounds = bbox?.split(",").map(Number) || [-76, 36, -69, 41.5];
  const [minLon, minLat, maxLon, maxLat] = bounds;
  
  const events = [];
  for (let i = 0; i < 8; i++) {
    const lon = minLon + Math.random() * (maxLon - minLon);
    const lat = minLat + Math.random() * (maxLat - minLat);
    
    events.push({
      type: "Feature",
      properties: {
        event_type: "fishing",
        vessel_mmsi: `412${String(i).padStart(6, "0")}`,
        start_time: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        end_time: new Date().toISOString(),
        fishing_hours: Math.random() * 8,
        confidence: Math.random()
      },
      geometry: { type: "Point", coordinates: [lon, lat] }
    });
  }
  
  return { type: "FeatureCollection", features: events };
}